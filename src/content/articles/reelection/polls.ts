import type { PollDef } from "@/lib/types";

/**
 * 질문·선택지·보조 설명은 팀 인터랙티브 시안 그대로다.
 * base 는 '2040년 독자 투표 결과'로 보여 주는 가상 득표 수(지면 설정값)다.
 */
export const reelectionChancePoll: PollDef = {
  id: "reelection-chance",
  question: "현 대통령의 재선 가능성은?",
  options: [
    { key: "high", label: "높다", hint: "연금개혁이 성과를 내면 반등할 수 있다", base: 870 },
    { key: "even", label: "반반이다", hint: "남은 2년여에 달렸다", base: 2140 },
    { key: "low", label: "낮다", hint: "전임 정부와 같은 길을 걷고 있다", base: 3420 },
  ],
};

export const electionCyclePoll: PollDef = {
  id: "reelection-cycle",
  question: "대선과 총선 주기, 어떻게 해야 할까?",
  options: [
    { key: "separate", label: "지금처럼 따로 치른다", hint: "총선은 정부에 대한 중간평가 기회다", base: 2360 },
    { key: "together", label: "같은 해에 함께 치른다", hint: "대통령과 국회의 임기를 맞춰 여소야대를 줄인다", base: 2890 },
    { key: "single", label: "5년 단임제로 되돌린다", hint: "재선을 의식한 국정 운영을 막는다", base: 1080 },
  ],
};
