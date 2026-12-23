import type { PollDef } from "@/lib/types";

/**
 * 팀 시안의 독자 투표 두 문항. 질문·선택지·보조 설명은 시안 그대로다.
 * base 는 '2040년 독자 투표 결과'로 보여 줄 가상 득표 수(설정값)다.
 */
export const nisPoll: PollDef = {
  id: "ghost-citizens-nis",
  question: "국정원의 '북 연계' 판단, 어떻게 보나요?",
  options: [
    { key: "trust", label: "믿는다", hint: "국정원이 보고한 정황으로 충분하다", base: 1840 },
    { key: "hold", label: "근거 공개 전까지 판단 보류", hint: "기밀이라도 더 많은 근거가 필요하다", base: 3120 },
    { key: "distrust", label: "믿지 않는다", hint: "정치적 의도가 있다고 본다", base: 1460 },
  ],
};

export const blamePoll: PollDef = {
  id: "ghost-citizens-blame",
  question: "이번 사태의 가장 큰 책임은 어디에 있나요?",
  options: [
    { key: "former", label: "전 정부", hint: "도용된 명의 대부분이 되살아난 시기의 관리 책임", base: 1930 },
    { key: "current", label: "현 정부", hint: "출범 뒤에도 이상 징후를 놓친 책임", base: 2210 },
    { key: "system", label: "제도 자체", hint: "누가 집권했어도 막기 어려웠던 비대면 본인확인의 허점", base: 2580 },
  ],
};
