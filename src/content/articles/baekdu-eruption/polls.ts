import type { PollDef } from "@/lib/types";

/** 질문·선택지·보조 설명은 팀 시안 그대로. base 는 2040년 독자 투표 결과로 설정한 가상 득표 수다. */
export const baekduPoll: PollDef = {
  id: "baekdu-eruption-aid",
  question: "북한 피해 복구, 어떻게 도와야 할까?",
  options: [
    { key: "direct", label: "정부가 직접 지원", hint: "구호 물자·장비를 남북 경로로", base: 1840 },
    { key: "intl", label: "국제기구를 통해 지원", hint: "투명성과 현장 접근을 우선", base: 3920 },
    { key: "watch", label: "공동 관측 협력이 먼저", hint: "다음 분화 대비 체계 구축", base: 2710 },
  ],
};
