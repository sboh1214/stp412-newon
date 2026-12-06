import type { PollDef } from "@/lib/types";

/** 질문·선택지·보조 설명은 팀 시안 그대로. base 는 2040년 독자 투표 결과로 설정한 가상 득표 수. */
export const moonPoll: PollDef = {
  id: "moon-base-resources",
  question: "달의 물과 자원은 누구의 것일까?",
  options: [
    { key: "first", label: "먼저 개발한 나라·기업", hint: "투자하고 캐낸 쪽이 쓴다", base: 1640 },
    { key: "common", label: "인류 공동의 자산", hint: "이익을 국제적으로 나눈다", base: 2470 },
    { key: "rules", label: "국제 규칙부터 만들어야", hint: "합의 전까지 상업 채굴 유보", base: 3180 },
  ],
};
