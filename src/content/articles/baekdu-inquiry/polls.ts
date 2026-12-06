import type { PollDef } from "@/lib/types";

/** 질문과 선택지는 본문의 세 입장(야당, 정부·여당, 전문가)에서 가져왔다. base 는 2040년 독자 투표 결과로 설정한 가상 득표 수다. */
export const inquiryPoll: PollDef = {
  id: "baekdu-inquiry-compensation",
  question: "인과관계가 확인되지 않은 건강 피해, 무엇이 먼저일까?",
  description: "분화 뒤 호흡기 질환과 갑상선 이상을 호소하는 주민들에 대해, 당신의 생각에 가장 가까운 것을 골라 주세요.",
  options: [
    { key: "care", label: "검진·치료부터 지원", hint: "원인은 지원하면서 가린다", base: 3640 },
    { key: "proof", label: "인과관계 확인이 먼저", hint: "근거가 확인된 뒤 보상", base: 1720 },
    { key: "track", label: "노출 주민 장기 추적조사", hint: "등록해 두고 수년간 살핀다", base: 2480 },
  ],
};
