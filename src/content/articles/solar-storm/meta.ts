import type { ArticleMeta } from "@/lib/types";

export const meta: ArticleMeta = {
  slug: "solar-storm",
  kind: "main",
  section: "science",
  title: "태양폭풍에 궤도 데이터센터 9시간 ‘먹통’… 국내 AI 비서·자율주행 동시 마비",
  // 부제는 팀 원고 요약의 셋째·넷째 문장 범위 안에서 줄여 쓴 것이다.
  subtitle: "우주 기상에 취약성 드러나… 정부, 지상 예비시설·연산 분산 의무화 검토",
  byline: "NEW:ON 과학기술팀",
  summary: "지난 17일 발생한 강력한 태양폭풍으로 지구 저궤도에 구축된 주요 데이터센터와 위성 통신망 일부가 약 9시간 동안 작동을 멈췄다. 이로 인해 해당 시설의 연산 자원에 의존하던 국내 개인 AI 비서와 기업용 AI 서비스가 중단됐으며, 실시간 교통 관제망과 연결된 일부 자율주행 차량은 운행을 중단하거나 안전모드로 전환됐다.",
  status: "published",
  cover: {
    src: "/images/covers/solar-storm.svg",
    alt: "어두운 우주를 배경으로 왼쪽 위 태양에서 퍼져 나온 폭풍의 물결이 지구 저궤도에 떠 있는 궤도 데이터센터 세 기를 덮치는 그림. 가운데 데이터센터의 표시등이 꺼지고 지상으로 내려가던 통신 선이 끊겨 있다.",
    caption: "[그래픽] 태양폭풍이 지구 저궤도의 궤도 데이터센터를 덮치는 모습을 그린 개념도. 크기와 거리는 실제 비율과 다르다. · NEW:ON 제작",
    width: 1600,
    height: 900
  },
  related: [
    "fusion",
    "world-orbit-550",
    "world-corporate-belligerent"
  ],
  keywords: [
    "태양폭풍",
    "궤도 데이터센터",
    "우주 기상",
    "AI 비서",
    "자율주행",
    "먹통",
    "인프라"
  ]
};
