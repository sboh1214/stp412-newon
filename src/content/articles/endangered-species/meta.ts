import type { ArticleMeta } from "@/lib/types";

export const meta: ArticleMeta = {
  slug: "endangered-species",
  kind: "opinion",
  section: "opinion",
  title: "구상나무를 다시 심기 전에",
  byline: "양재빈 | 제주대학교 생명과학과 교수",
  summary:
    "구상나무가 국가 적색목록에서 ‘야생 절멸’로 판정됐다. 복원 기술은 마지막 안전장치일 수는 있어도, 사라짐을 허락하는 핑계가 되어서는 안 된다.",
  status: "published",
  cover: {
    src: "/images/gusang-hallasan.jpg",
    alt: "구름이 걸린 바위 봉우리 아래 초록 숲이 펼쳐져 있고, 가운데에 짙은 침엽수 한 그루가 서 있다.",
    caption: "이미지 출처: 세계유산본부",
    width: 1200,
    height: 675,
  },
  related: ["society-ski-resorts", "culture-warm-christmas-fashion", "politics-marine-city-relocation"],
  keywords: ["구상나무", "절멸", "복원", "한라산", "지리산", "기후", "생물종", "오피니언"],
};
