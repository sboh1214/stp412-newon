import type { PollDef } from "@/lib/types";

/**
 * 질문과 선택지는 본문 '재난 앞에서도 닫힌 문'과 '남쪽의 시선' 대목의 쟁점에서 가져왔다
 * (세 차례 제안에 대한 무응답, 국제기구·주변국을 거친 지원 검토, '북한이 거부하더라도 계속 제안해야 한다'는 조사 문항).
 * base 는 2040년 독자 투표 결과로 설정한 가상 득표 수이며, 본문의 통일연구원 조사 수치와는 별개다.
 */
export const kimJuaePoll: PollDef = {
  id: "kim-juae-disaster-aid",
  question: "북한이 응답하지 않아도 재난 지원을 계속 제안해야 할까?",
  description:
    "정부는 분화 직후 방진 마스크와 의약품, 남북 공동 조사단을 세 차례 제안했지만 북한은 응답하지 않았습니다. 당신의 생각에 가장 가까운 것을 골라 주세요.",
  options: [
    { key: "keep", label: "계속 제안해야 한다", hint: "북한이 거부하더라도", base: 2360 },
    { key: "via", label: "국제기구·주변국을 거쳐 지원", hint: "정부가 지금 검토하는 방안", base: 1890 },
    { key: "stop", label: "더 제안할 필요는 없다", hint: "세 차례 제안에 응답이 없었다", base: 1140 },
  ],
};
