import type { PollDef } from "@/lib/types";

export const pensionPoll: PollDef = {
  id: "pension-run-early",
  question: "조기 수령, 나라면?",
  description: "당신이 지금 60~64세라면 어떻게 하겠습니까?",
  options: [
    { key: "now", label: "지금 받는다", hint: "감액을 감수하고 조기 수령", base: 4210 },
    { key: "wait", label: "65세까지 기다린다", hint: "감액 없이 정상 수령", base: 3380 },
    { key: "unsure", label: "아직 모르겠다", base: 1290 },
  ],
};
