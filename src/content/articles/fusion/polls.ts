import type { PollDef } from "@/lib/types";

/** 시안의 독자 투표. 질문·선택지·보조 설명은 시안 그대로, base 는 가상 득표 수. */
export const fusionPoll: PollDef = {
  id: "fusion-heat-quota",
  question: "바다의 열 몫, 누구에게 먼저?",
  options: [
    {
      key: "datacenter",
      label: "기존 데이터센터 우선",
      hint: "먼저 투자한 사업자의 배출 몫을 보장하고, 남는 몫을 발전소에 준다.",
      base: 1840,
    },
    {
      key: "fusion",
      label: "신규 핵융합 발전소 우선",
      hint: "국가 전력 공급을 위해 발전소에 먼저 배출 몫을 준다.",
      base: 2760,
    },
    {
      key: "ecology",
      label: "생태 여유분 먼저",
      hint: "바다에 남길 몫부터 확보하고, 산업시설은 나머지를 나눈다.",
      base: 3390,
    },
  ],
};
