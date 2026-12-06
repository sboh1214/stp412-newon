import type { PollDef } from "@/lib/types";

/** 질문·선택지·보조 설명은 팀 시안 그대로. base 는 2040년 독자 투표 결과(가상 설정값)의 득표 수. */
export const admissionsPoll: PollDef = {
  id: "admissions-2040-fairness",
  question: "자율심층평가, 수능보다 공정할까?",
  options: [
    { key: "fair", label: "더 공정하다", hint: "다양한 역량을 볼 수 있다", base: 1620 },
    { key: "csat", label: "수능이 더 공정했다", hint: "같은 시험, 같은 기준이 낫다", base: 2240 },
    { key: "fix", label: "보완하면 괜찮다", hint: "기준 공개·공교육 지원이 전제", base: 3410 },
  ],
};
