import type { PollDef } from "@/lib/types";

/**
 * 칼럼의 소제목 '인간이 이해하지 못하는 과학은 문제가 되는가'에서 뽑은 물음.
 * 선택지는 칼럼이 다룬 세 입장(이해는 필수 조건이 아니다 / 이유를 탐구하지 않게 되는 것이 문제다 /
 * 이해를 발견의 필수 조건으로 삼는다)에서만 가져왔다. base 는 가상 설정값.
 */
export const sciencePoll: PollDef = {
  id: "science-understanding-accept",
  question: "충분히 검증됐지만 인간이 이해하지 못하는 과학적 발견, 받아들일 수 있습니까?",
  description: "칼럼이 던진 물음 ‘인간이 이해하지 못하는 과학은 문제가 되는가’에 대한 독자의 생각을 묻습니다.",
  options: [
    { key: "accept", label: "받아들일 수 있다", hint: "인간의 이해가 발견의 필수 조건은 아니다", base: 1840 },
    {
      key: "inquire",
      label: "받아들이되, 왜 이해하지 못하는지 계속 물어야 한다",
      hint: "이유를 탐구하지 않게 되는 것이 문제다",
      base: 3260,
    },
    { key: "reject", label: "받아들이기 어렵다", hint: "인간이 이해할 수 있어야 한다", base: 920 },
  ],
};
