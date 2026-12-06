import type { PollDef } from "@/lib/types";

/**
 * 선택지는 본문이 다루는 세 가지 등록(동의 등록, 범위를 제한한 동의, 거부 등록)에서 가져왔다.
 * base 는 2040년 독자 투표 결과로 설정한 가상 득표 수다(본문의 등록 증가율과는 별개의 값).
 */
export const memoryConsentPoll: PollDef = {
  id: "memory-evidence-consent",
  question: "죽은 뒤 내 기억을 판독해도 될까?",
  description: "결정 뒤 한 달 동안 '사후 기억 판독' 동의 등록과 거부 등록이 함께 늘었습니다. 당신이라면 어떻게 하시겠어요?",
  options: [
    { key: "consent", label: "동의를 등록한다", hint: "범위 제한 없이 판독 허용", base: 1180 },
    { key: "scoped", label: "범위를 정해 동의한다", hint: "C 회장처럼 '유언과 재산'만", base: 2940 },
    { key: "refuse", label: "거부를 등록한다", hint: "어떤 기억도 판독하지 않게", base: 1760 },
    { key: "undecided", label: "아직 정하지 못했다", hint: "기억이 누구의 것인지 법도 답하지 못했다", base: 1320 },
  ],
};
