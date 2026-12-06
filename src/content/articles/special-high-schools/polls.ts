import type { PollDef } from "@/lib/types";

/**
 * 칼럼이 던진 물음(고교 단계의 조기 전문화)에서 뽑은 투표.
 * 선택지는 칼럼에 나온 세 관점(일찍 흥미를 발견한 학생에게는 기회 / 전문교육을 넓히되 진로를 바꿀 환경 마련 /
 * 열다섯 살에게 지나치게 이른 선택)에서만 가져왔다. base 는 가상 설정값.
 */
export const highSchoolPoll: PollDef = {
  id: "special-high-schools-early",
  question: "고등학교 단계의 조기 전문화, 어떻게 보십니까?",
  description: "칼럼은 ‘열다섯 살의 학생이 자신의 적성과 진로를 얼마나 확신할 수 있을까’라고 물었습니다.",
  options: [
    { key: "chance", label: "좋은 기회다", hint: "일찍 흥미를 발견한 학생이 깊이 탐구할 수 있다", base: 1130 },
    {
      key: "flexible",
      label: "전문교육은 넓히되, 진로를 바꿀 길도 열어야 한다",
      hint: "진로를 탐색하고 변경할 수 있는 환경",
      base: 3470,
    },
    { key: "early", label: "지나치게 이르다", hint: "청소년기는 여러 분야를 경험하며 탐색하는 시기다", base: 2050 },
  ],
};
