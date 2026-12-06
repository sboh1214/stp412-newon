import type { PollDef } from "@/lib/types";

/** 종목을 고르게 하는 질문은 피하고, 산업의 방향을 묻는다. */
export const samsungBioPoll: PollDef = {
  id: "samsung-bio-next-industry",
  question: "10년 뒤 한국 경제를 이끌 산업은?",
  description: "코스피 시가총액 1위가 반도체 기업에서 바이오 기업으로 바뀌었습니다. 2050년 한국의 주력 산업은 무엇일까요?",
  options: [
    { key: "bio", label: "바이오·헬스케어", hint: "고령화와 맞춤형 치료제 수요", base: 3120 },
    { key: "chip", label: "다시 반도체", hint: "호황은 돌아온다", base: 1480 },
    { key: "new", label: "에너지·우주 등 다른 산업", hint: "핵융합, 달기지 이후의 산업", base: 2260 },
    { key: "unsure", label: "잘 모르겠다", base: 640 },
  ],
};
