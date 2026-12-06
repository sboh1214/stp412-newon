import type { PollDef } from "@/lib/types";

export const childhoodRecordPoll: PollDef = {
  id: "childhood-shorts-insurance-use",
  question: "어린 시절의 디지털 기록, 보험 심사에 써도 될까?",
  description: "부모가 올린 영상과 내가 남긴 활동 기록을 보험사가 가입 심사에 쓰는 일, 어디까지 허용해야 할까요?",
  options: [
    { key: "ban", label: "전부 금지", hint: "미성년 시기의 기록은 심사에 쓸 수 없게", base: 4870 },
    { key: "self", label: "내가 직접 남긴 기록만", hint: "부모 등 타인이 올린 기록은 제외", base: 1920 },
    { key: "consent", label: "미리 알리고 동의받으면 허용", hint: "어떤 기록을 보는지 밝히는 조건으로", base: 1140 },
    { key: "public", label: "공개된 기록이면 허용", hint: "위험도에 맞는 보험료가 공정하다", base: 310 },
  ],
};
