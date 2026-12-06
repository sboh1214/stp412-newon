import type { PollDef } from "@/lib/types";

/** base 는 '2040년 독자 투표 결과(가상 설정값)'의 득표 수. */
export const burdenPoll: PollDef = {
  id: "admissions-analysis-burden",
  question: "대학마다 다른 자율심층평가, 복수 지원 부담은 어떻게 줄여야 할까?",
  description: "여러 대학에 함께 지원하는 수험생의 처지에서 골라 주세요.",
  options: [
    { key: "calendar", label: "평가 일정부터 조율한다", hint: "방식은 대학 자율, 날짜 겹침은 막는다", base: 2870 },
    { key: "common", label: "겹치는 유형은 한 번만 치른다", hint: "토론·포트폴리오 등은 대학들이 함께 평가", base: 2140 },
    { key: "autonomy", label: "지금처럼 대학에 맡긴다", hint: "대학마다 필요한 학생이 다르다", base: 1320 },
    { key: "csat", label: "수능 비중을 다시 높인다", hint: "시험 하나로 여러 대학에 지원", base: 960 },
  ],
};
