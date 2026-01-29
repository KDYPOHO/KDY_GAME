// 게임 상태 관리
let peer = null;
let connections = [];
let gameState = {
    isHost: false,
    roomCode: '',
    players: [],
    myName: '',
    currentRound: 0,
    totalRounds: GAME_CONFIG.ROUNDS,
    myEmotion: '',
    currentQuestion: null,
    playerChoices: {},
    playerVotes: {},
    scores: {}
};

// 화면 전환
function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    document.getElementById(screenId).classList.add('active');
}

// 방 만들기
function createRoom() {
    const name = document.getElementById('playerName').value.trim();
    if (!name) {
        alert('닉네임을 입력해주세요!');
        return;
    }

    gameState.myName = name;
    gameState.isHost = true;
    
    // PeerJS 초기화 (공개 서버 사용)
    peer = new Peer({
        config: {
            iceServers: [
                { urls: 'stun:stun.l.google.com:19302' },
                { urls: 'stun:global.stun.twilio.com:3478' }
            ]
        }
    });
    
    peer.on('open', (id) => {
        // 전체 Peer ID를 방 코드로 사용
        gameState.roomCode = id;
        gameState.hostPeerId = id;
        document.getElementById('roomCodeDisplay').textContent = id;
        console.log('방 생성됨. Peer ID:', id);
        
        gameState.players = [{ name: name, id: peer.id, isHost: true }];
        updatePlayersList();
        showScreen('lobbyScreen');
        
        // 호스트는 2명 이상이면 시작 가능
        updateStartButton();
    });
    
    peer.on('connection', (conn) => {
        console.log('새로운 연결:', conn.peer);
        handleConnection(conn);
    });
    
    peer.on('error', (err) => {
        console.error('Peer 에러:', err);
        alert('연결 오류가 발생했습니다: ' + err.type);
    });
}

// 방 참가 화면 표시
function showJoinRoom() {
    showScreen('joinScreen');
}

// 방 참가
function joinRoom() {
    const name = document.getElementById('playerName').value.trim();
    const roomCode = document.getElementById('roomCode').value.trim();
    
    if (!name || !roomCode) {
        alert('닉네임과 방 코드를 입력해주세요!');
        return;
    }
    
    gameState.myName = name;
    gameState.roomCode = roomCode;
    
    peer = new Peer({
        config: {
            iceServers: [
                { urls: 'stun:stun.l.google.com:19302' },
                { urls: 'stun:global.stun.twilio.com:3478' }
            ]
        }
    });
    
    peer.on('open', (id) => {
        console.log('Peer 생성됨:', id);
        console.log('호스트에게 연결 시도:', roomCode);
        
        // 전체 Peer ID로 연결
        const conn = peer.connect(roomCode);
        
        conn.on('open', () => {
            console.log('호스트에 연결 성공!');
            conn.send({
                type: 'join',
                player: { name: name, id: id }
            });
            showScreen('lobbyScreen');
            document.getElementById('roomCodeDisplay').textContent = roomCode;
        });
        
        conn.on('error', (err) => {
            console.error('연결 에러:', err);
            alert('방에 연결할 수 없습니다. 방 코드를 확인해주세요.');
        });
        
        handleConnection(conn);
    });
    
    peer.on('connection', (conn) => {
        console.log('역방향 연결:', conn.peer);
        handleConnection(conn);
    });
    
    peer.on('error', (err) => {
        console.error('Peer 에러:', err);
        alert('연결 오류: ' + err.type);
    });
}

// 연결 처리
function handleConnection(conn) {
    connections.push(conn);
    
    conn.on('data', (data) => {
        handleMessage(data, conn);
    });
    
    conn.on('close', () => {
        connections = connections.filter(c => c !== conn);
        if (gameState.isHost) {
            gameState.players = gameState.players.filter(p => p.id !== conn.peer);
            broadcastToAll({ type: 'playerList', players: gameState.players });
            updatePlayersList();
        }
    });
}

// 메시지 처리
function handleMessage(data, conn) {
    switch(data.type) {
        case 'join':
            if (gameState.isHost) {
                gameState.players.push(data.player);
                broadcastToAll({ type: 'playerList', players: gameState.players });
                updatePlayersList();
            }
            break;
            
        case 'playerList':
            gameState.players = data.players;
            updatePlayersList();
            break;
            
        case 'gameStart':
            startGameForAll(data.gameData);
            break;
            
        case 'choice':
            if (gameState.isHost) {
                gameState.playerChoices[data.playerId] = data.choice;
                checkAllChoicesMade();
            }
            break;
            
        case 'allChoicesMade':
            showVotingPhase(data.choices);
            break;
            
        case 'vote':
            if (gameState.isHost) {
                gameState.playerVotes[data.voterId] = data.votes;
                checkAllVotesMade();
            }
            break;
            
        case 'roundResult':
            showRoundResult(data.results, data.scores);
            break;
            
        case 'finalResult':
            showFinalResult(data.scores);
            break;
    }
}

// 모든 플레이어에게 브로드캐스트
function broadcastToAll(data) {
    connections.forEach(conn => {
        if (conn.open) {
            conn.send(data);
        }
    });
}

// 플레이어 목록 업데이트
function updatePlayersList() {
    const list = document.getElementById('playersList');
    const count = document.getElementById('playerCount');
    
    list.innerHTML = '';
    gameState.players.forEach(player => {
        const li = document.createElement('li');
        li.textContent = player.name + (player.isHost ? ' (방장)' : '');
        list.appendChild(li);
    });
    
    count.textContent = gameState.players.length;
    updateStartButton();
}

// 시작 버튼 활성화 체크
function updateStartButton() {
    const btn = document.getElementById('startGameBtn');
    if (gameState.isHost && gameState.players.length >= GAME_CONFIG.MIN_PLAYERS) {
        btn.disabled = false;
    } else {
        btn.disabled = true;
    }
}

// 방 코드 복사
function copyRoomCode() {
    const code = gameState.roomCode;
    navigator.clipboard.writeText(code).then(() => {
        alert('방 코드가 복사되었습니다!');
    });
}

// 방 나가기
function leaveRoom() {
    if (peer) {
        peer.destroy();
    }
    connections = [];
    gameState = {
        isHost: false,
        roomCode: '',
        players: [],
        myName: '',
        currentRound: 0,
        totalRounds: GAME_CONFIG.ROUNDS,
        myEmotion: '',
        currentQuestion: null,
        playerChoices: {},
        playerVotes: {},
        scores: {}
    };
    backToStart();
}

// 메인 화면으로
function backToStart() {
    showScreen('startScreen');
}

// 게임 시작
function startGame() {
    if (!gameState.isHost) return;
    
    // 각 플레이어에게 랜덤 감정 할당
    const selectedQuestions = [];
    const questionIndices = [...Array(questions.length).keys()];
    
    for (let i = 0; i < GAME_CONFIG.ROUNDS; i++) {
        const randomIndex = Math.floor(Math.random() * questionIndices.length);
        selectedQuestions.push(questions[questionIndices[randomIndex]]);
        questionIndices.splice(randomIndex, 1);
    }
    
    const gameData = {
        questions: selectedQuestions,
        emotionAssignments: {}
    };
    
    gameState.players.forEach(player => {
        const randomEmotion = emotions[Math.floor(Math.random() * emotions.length)];
        gameData.emotionAssignments[player.id] = randomEmotion;
        gameState.scores[player.id] = 0;
    });
    
    broadcastToAll({ type: 'gameStart', gameData: gameData });
    startGameForAll(gameData);
}

// 모든 플레이어 게임 시작
function startGameForAll(gameData) {
    gameState.currentRound = 1;
    gameState.questions = gameData.questions;
    gameState.myEmotion = gameData.emotionAssignments[peer.id];
    
    if (!gameState.scores[peer.id]) {
        gameData.emotionAssignments;
        Object.keys(gameData.emotionAssignments).forEach(id => {
            gameState.scores[id] = 0;
        });
    }
    
    showScreen('gameScreen');
    startRound();
}

// 라운드 시작
function startRound() {
    gameState.playerChoices = {};
    gameState.playerVotes = {};
    
    document.getElementById('currentRound').textContent = gameState.currentRound;
    document.getElementById('totalRounds').textContent = gameState.totalRounds;
    document.getElementById('myEmotion').textContent = gameState.myEmotion;
    
    gameState.currentQuestion = gameState.questions[gameState.currentRound - 1];
    
    document.getElementById('questionText').textContent = gameState.currentQuestion.question;
    
    const choiceBtns = document.querySelectorAll('.choice-btn');
    gameState.currentQuestion.choices.forEach((choice, index) => {
        choiceBtns[index].textContent = choice.text;
        choiceBtns[index].classList.remove('selected');
    });
    
    document.getElementById('questionPhase').classList.remove('hidden');
    document.getElementById('votingPhase').classList.add('hidden');
    document.getElementById('resultPhase').classList.add('hidden');
}

// 선택지 선택
function selectChoice(index) {
    const choiceBtns = document.querySelectorAll('.choice-btn');
    choiceBtns.forEach(btn => btn.classList.remove('selected'));
    choiceBtns[index].classList.add('selected');
    
    const choice = gameState.currentQuestion.choices[index];
    
    if (gameState.isHost) {
        gameState.playerChoices[peer.id] = { text: choice.text, emotion: choice.emotion };
        checkAllChoicesMade();
    } else {
        connections[0].send({
            type: 'choice',
            playerId: peer.id,
            choice: { text: choice.text, emotion: choice.emotion }
        });
    }
}

// 모든 선택 완료 체크
function checkAllChoicesMade() {
    if (Object.keys(gameState.playerChoices).length === gameState.players.length) {
        broadcastToAll({ type: 'allChoicesMade', choices: gameState.playerChoices });
        showVotingPhase(gameState.playerChoices);
    }
}

// 투표 단계 표시
function showVotingPhase(choices) {
    document.getElementById('questionPhase').classList.add('hidden');
    document.getElementById('votingPhase').classList.remove('hidden');
    
    const playerChoicesDiv = document.getElementById('playerChoices');
    playerChoicesDiv.innerHTML = '';
    
    gameState.players.forEach(player => {
        const choice = choices[player.id];
        const div = document.createElement('div');
        div.className = 'player-choice-item';
        div.innerHTML = `
            <h4>${player.name}</h4>
            <p>"${choice.text}"</p>
        `;
        playerChoicesDiv.appendChild(div);
    });
    
    const emotionButtonsDiv = document.getElementById('emotionButtons');
    emotionButtonsDiv.innerHTML = '';
    
    const availableEmotions = [...new Set(gameState.currentQuestion.choices.map(c => c.emotion))];
    
    gameState.tempVotes = {};
    
    gameState.players.forEach(player => {
        const container = document.createElement('div');
        container.style.marginBottom = '20px';
        
        const label = document.createElement('p');
        label.textContent = `${player.name}의 감정:`;
        label.style.fontWeight = 'bold';
        container.appendChild(label);
        
        const btnGroup = document.createElement('div');
        btnGroup.style.display = 'flex';
        btnGroup.style.gap = '10px';
        btnGroup.style.flexWrap = 'wrap';
        
        availableEmotions.forEach(emotion => {
            const btn = document.createElement('button');
            btn.className = 'emotion-btn';
            btn.textContent = emotion;
            btn.onclick = () => {
                btnGroup.querySelectorAll('.emotion-btn').forEach(b => b.classList.remove('selected'));
                btn.classList.add('selected');
                gameState.tempVotes[player.id] = emotion;
                checkAllVotesSelected();
            };
            btnGroup.appendChild(btn);
        });
        
        container.appendChild(btnGroup);
        emotionButtonsDiv.appendChild(container);
    });
}

// 모든 투표 선택 체크
function checkAllVotesSelected() {
    if (Object.keys(gameState.tempVotes).length === gameState.players.length) {
        submitVotes();
    }
}

// 투표 제출
function submitVotes() {
    if (gameState.isHost) {
        gameState.playerVotes[peer.id] = gameState.tempVotes;
        checkAllVotesMade();
    } else {
        connections[0].send({
            type: 'vote',
            voterId: peer.id,
            votes: gameState.tempVotes
        });
    }
}

// 모든 투표 완료 체크
function checkAllVotesMade() {
    if (Object.keys(gameState.playerVotes).length === gameState.players.length) {
        calculateRoundResults();
    }
}

// 라운드 결과 계산
function calculateRoundResults() {
    const results = {};
    const actualEmotions = {};
    
    gameState.players.forEach(player => {
        const choice = gameState.playerChoices[player.id];
        actualEmotions[player.id] = choice.emotion;
    });
    
    gameState.players.forEach(player => {
        let correctGuesses = 0;
        let totalGuessedCorrect = 0;
        
        Object.values(gameState.playerVotes).forEach(votes => {
            if (votes[player.id] === actualEmotions[player.id]) {
                correctGuesses++;
            }
        });
        
        const votesByPlayer = gameState.playerVotes[player.id];
        if (votesByPlayer) {
            gameState.players.forEach(p => {
                if (votesByPlayer[p.id] === actualEmotions[p.id]) {
                    totalGuessedCorrect++;
                }
            });
        }
        
        const hiddenScore = gameState.players.length - correctGuesses;
        const guessScore = totalGuessedCorrect;
        
        gameState.scores[player.id] += hiddenScore + guessScore;
        
        results[player.id] = {
            actualEmotion: actualEmotions[player.id],
            hiddenScore: hiddenScore,
            guessScore: guessScore,
            totalScore: gameState.scores[player.id]
        };
    });
    
    broadcastToAll({ type: 'roundResult', results: results, scores: gameState.scores });
    showRoundResult(results, gameState.scores);
}

// 라운드 결과 표시
function showRoundResult(results, scores) {
    document.getElementById('votingPhase').classList.add('hidden');
    document.getElementById('resultPhase').classList.remove('hidden');
    
    const resultDiv = document.getElementById('roundResult');
    resultDiv.innerHTML = '';
    
    gameState.players.forEach(player => {
        const result = results[player.id];
        const div = document.createElement('div');
        div.className = 'result-item';
        div.innerHTML = `
            <h4>${player.name}</h4>
            <p>실제 감정: ${result.actualEmotion}</p>
            <p>숨기기 점수: ${result.hiddenScore}점</p>
            <p>맞추기 점수: ${result.guessScore}점</p>
            <p>총점: ${result.totalScore}점</p>
        `;
        resultDiv.appendChild(div);
    });
    
    gameState.scores = scores;
}

// 다음 라운드
function nextRound() {
    if (gameState.currentRound >= gameState.totalRounds) {
        if (gameState.isHost) {
            broadcastToAll({ type: 'finalResult', scores: gameState.scores });
        }
        showFinalResult(gameState.scores);
    } else {
        gameState.currentRound++;
        if (gameState.isHost) {
            startRound();
        }
    }
}

// 최종 결과 표시
function showFinalResult(scores) {
    showScreen('finalScreen');
    
    const scoresDiv = document.getElementById('finalScores');
    scoresDiv.innerHTML = '';
    
    const sortedPlayers = gameState.players.sort((a, b) => scores[b.id] - scores[a.id]);
    
    sortedPlayers.forEach((player, index) => {
        const div = document.createElement('div');
        div.className = 'score-item' + (index === 0 ? ' winner' : '');
        div.innerHTML = `
            <div class="name">${index + 1}. ${player.name}</div>
            <div class="score">${scores[player.id]}점</div>
        `;
        scoresDiv.appendChild(div);
    });
}

// 다시 하기
function playAgain() {
    if (gameState.isHost) {
        startGame();
    }
}
