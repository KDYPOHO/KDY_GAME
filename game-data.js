// 감정 카드 데이터
const emotions = [
    '기쁨', '질투', '서운함', '기대', '불안', 
    '자랑스러움', '당황', '실망', '설렘', '짜증'
];

// 질문 및 선택지 데이터
const questions = [
    {
        question: "친한 친구가 약속을 갑자기 취소했어요. 당신은?",
        choices: [
            { text: "괜찮다고 하면서 다음에 보자고 말한다", emotion: "서운함" },
            { text: "이해한다고 하고 혼자 다른 일을 계획한다", emotion: "실망" },
            { text: "농담으로 \"너무하네~\"라고 말한다", emotion: "기쁨" },
            { text: "아무렇지 않은 척 \"응, 알았어\"라고 답한다", emotion: "불안" }
        ]
    },
    {
        question: "동료가 당신이 원하던 프로젝트를 맡게 되었어요. 당신은?",
        choices: [
            { text: "축하한다고 말하며 잘될 거라고 응원한다", emotion: "질투" },
            { text: "무심하게 \"축하해\"라고만 말한다", emotion: "서운함" },
            { text: "다음 기회를 기대하며 긍정적으로 받아들인다", emotion: "기대" },
            { text: "놀라워하며 어떻게 된 건지 물어본다", emotion: "당황" }
        ]
    },
    {
        question: "좋아하는 사람이 다른 사람과 즐겁게 대화하고 있어요. 당신은?",
        choices: [
            { text: "자연스럽게 대화에 끼어든다", emotion: "질투" },
            { text: "괜히 다른 일로 바쁜 척한다", emotion: "설렘" },
            { text: "멀리서 지켜보다가 나중에 말을 건다", emotion: "불안" },
            { text: "웃으면서 지켜본다", emotion: "기쁨" }
        ]
    },
    {
        question: "준비한 발표가 예상보다 훨씬 좋은 반응을 얻었어요. 당신은?",
        choices: [
            { text: "겸손하게 \"운이 좋았어요\"라고 말한다", emotion: "자랑스러움" },
            { text: "미소 지으며 고맙다고 말한다", emotion: "기쁨" },
            { text: "다음 발표도 잘해야겠다고 다짐한다", emotion: "기대" },
            { text: "놀라워하며 \"진짜요?\"라고 반응한다", emotion: "당황" }
        ]
    },
    {
        question: "중요한 시험 결과가 내일 발표되요. 당신은?",
        choices: [
            { text: "잠을 못 이루고 계속 생각한다", emotion: "불안" },
            { text: "잘 될 거라고 긍정적으로 생각한다", emotion: "기대" },
            { text: "일부러 다른 일로 정신을 돌린다", emotion: "긴장" },
            { text: "평소와 같이 행동한다", emotion: "기쁨" }
        ]
    },
    {
        question: "갑자기 예상치 못한 칭찬을 받았어요. 당신은?",
        choices: [
            { text: "\"별거 아닌데요\"라며 손사래친다", emotion: "당황" },
            { text: "\"감사합니다!\"라고 환하게 웃는다", emotion: "기쁨" },
            { text: "어색하게 미소 짓는다", emotion: "자랑스러움" },
            { text: "\"정말요?\"라고 되묻는다", emotion: "설렘" }
        ]
    },
    {
        question: "친구가 당신의 조언을 무시하고 실수를 했어요. 당신은?",
        choices: [
            { text: "\"그럴 줄 알았어\"라고 생각하며 괜찮다고 위로한다", emotion: "짜증" },
            { text: "\"다음엔 내 말 들어봐\"라고 농담처럼 말한다", emotion: "실망" },
            { text: "아무 말 없이 도와준다", emotion: "서운함" },
            { text: "\"괜찮아, 누구나 실수해\"라고 말한다", emotion: "기쁨" }
        ]
    },
    {
        question: "중요한 면접에 합격했다는 연락이 왔어요. 당신은?",
        choices: [
            { text: "소리 지르며 기뻐한다", emotion: "기쁨" },
            { text: "믿기지 않아 다시 확인한다", emotion: "당황" },
            { text: "조용히 미소 짓는다", emotion: "자랑스러움" },
            { text: "앞으로의 일정을 생각하며 설렌다", emotion: "설렘" }
        ]
    },
    {
        question: "SNS에서 친구들이 당신 없이 모임을 가진 걸 봤어요. 당신은?",
        choices: [
            { text: "\"재밌었겠네!\"라고 댓글을 단다", emotion: "서운함" },
            { text: "못 본 척하고 넘어간다", emotion: "질투" },
            { text: "다음엔 같이 가자고 말한다", emotion: "기대" },
            { text: "별생각 없이 좋아요를 누른다", emotion: "기쁨" }
        ]
    },
    {
        question: "준비한 깜짝 선물이 들통났어요. 당신은?",
        choices: [
            { text: "\"어떻게 알았어?!\"라며 웃는다", emotion: "당황" },
            { text: "\"에이, 비밀인데\"라며 아쉬워한다", emotion: "실망" },
            { text: "\"그래도 기대해줘\"라고 말한다", emotion: "기쁨" },
            { text: "\"다음엔 더 잘 숨길게\"라고 농담한다", emotion: "설렘" }
        ]
    }
];

// 게임 설정
const GAME_CONFIG = {
    MIN_PLAYERS: 2,
    MAX_PLAYERS: 8,
    ROUNDS: 5,
    ANSWER_TIME: 30000, // 30초
    VOTING_TIME: 45000  // 45초
};
