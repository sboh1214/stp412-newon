import type { PollDef } from "@/lib/types";

/**
 * 1면 '많이 본 기사' 순위 (가상 설정). 기사 slug 또는 섹션 기사 id.
 * 1면 배치는 편집자가 중요도·시의성으로 정하고(공급자 중심), 이 순위는 독자가
 * 많이 읽은 기사(소비자 중심)를 따로 보여 준다.
 */
export const POPULAR: string[] = [
  "solar-storm",
  "pension-run",
  "childhood-shorts-insurance",
  "sports-faker-tenth",
  "admissions-analysis",
  "entertainment-moon-ambassador",
  "samsung-bio",
  "society-solo-christmas",
  "baekdu-inquiry",
  "culture-warm-christmas-fashion",
];

/** 1면 독자 투표. 톱기사(태양폭풍) 기사 페이지에서도 같은 투표를 쓴다. */
export const HOME_POLL: PollDef = {
  id: "solar-storm-backup",
  question: "핵심 AI 서비스의 ‘지상 예비시설’, 법으로 의무화해야 할까?",
  description:
    "17일 태양폭풍으로 궤도 데이터센터가 9시간 멈춘 뒤, 정부는 주요 AI 서비스의 지상 예비시설 확보와 핵심 연산 기능 분산을 의무화하는 방안을 검토하고 있습니다.",
  options: [
    { key: "mandate", label: "의무화해야 한다", hint: "비용이 들어도 멈추지 않는 것이 먼저", base: 6412 },
    { key: "critical", label: "교통·의료 등 필수 서비스만", hint: "생명·안전과 직결된 분야부터", base: 4875 },
    { key: "market", label: "기업 자율에 맡겨야 한다", hint: "요금 인상과 중복 투자가 우려", base: 1238 },
  ],
};

/** 10대 뉴스 특집 홈의 독자 투표 */
export const TOP10_POLL: PollDef = {
  id: "top10-pick",
  question: "당신이 꼽는 2040년 ‘올해의 뉴스’는?",
  description: "NEW:ON 편집국이 고른 10대 뉴스 가운데 가장 중요하다고 생각하는 뉴스 하나를 골라 주세요.",
  options: [
    { key: "reelection", label: "‘첫 재선 대통령’ 또 멀어지나", base: 1104 },
    { key: "ghost-citizens", label: "‘유령 국민’ 14만 명", base: 1867 },
    { key: "pension-run", label: "대한민국 덮친 ‘연금런’", base: 3920 },
    { key: "kim-juae", label: "김주애, 백두산 복구 지휘", base: 1512 },
    { key: "baekdu-eruption", label: "백두산 분화", base: 3344 },
    { key: "fusion", label: "핵융합 발전 상용화", base: 2891 },
    { key: "moon-base", label: "이휘소 달기지 개장", base: 2456 },
    { key: "memory-evidence", label: "사망자 뇌 기억, 상속 재판 증거로 첫 채택", base: 2375 },
    { key: "admissions-2040", label: "달라진 2040년 대입", base: 1690 },
    { key: "ttechang-unesco", label: "떼창, 유네스코 등재", base: 948 },
  ],
};

export interface YearEvent {
  date: string;
  /** 정렬용 (월*100+일). 날짜가 없는 달 단위 사건은 일을 0으로 둔다 */
  order: number;
  text: string;
  slug: string;
}

/** 10대 뉴스 연간 타임라인. 날짜와 내용은 각 기사 본문에 나온 것만 옮겼다. */
export const YEAR_EVENTS: YearEvent[] = [
  { date: "1월", order: 100, text: "경기북부경찰청, 지역화폐 ‘깡’ 조직 수사 중 ‘유령 국민’ 첫 단서 포착", slug: "ghost-citizens" },
  { date: "3월", order: 300, text: "정부 자문위원회, ‘신규 수급자 급여 조정 방안’ 공개… 연금런의 방아쇠", slug: "pension-run" },
  { date: "3월 12일", order: 312, text: "행정안전부 전수조사 발표: 실제 거주와 생존이 확인되지 않은 인물 14만 2천여 명", slug: "ghost-citizens" },
  { date: "2월", order: 200, text: "A그룹 창업주 C 회장 별세… 사라진 자필 유언장을 둘러싼 상속 분쟁 시작", slug: "memory-evidence" },
  { date: "4월", order: 400, text: "총선에서 여당 118석 그쳐 여소야대… 야당 158석 단독 과반", slug: "reelection" },
  { date: "4월", order: 410, text: "김주애, 국무위원회 제1부위원장에 올라 첫 국가 공식 직함", slug: "kim-juae" },
  { date: "6~8월", order: 600, text: "‘유령 국민’ 국정조사, 여야 이견으로 결과보고서 합의 불발", slug: "ghost-citizens" },
  { date: "8월", order: 800, text: "백두산 천지 주변 화산성 지진 급증… 분화 전조 관측", slug: "baekdu-eruption" },
  { date: "10월 14일", order: 1014, text: "백두산 분화(VEI 5 추정), 화산재 기둥 최고 25km", slug: "baekdu-eruption" },
  { date: "10월 16일", order: 1016, text: "화산재 남한 유입… 국내 항공 운항 약 닷새간 사실상 마비", slug: "baekdu-eruption" },
  { date: "10월", order: 1020, text: "국정원, 국정감사에서 ‘유령 국민’ 사태에 “북 연계 조직 개입” 보고", slug: "ghost-citizens" },
  { date: "10월 15일", order: 1015, text: "김주애, 재해복구 중앙지휘부 책임자로 임명돼 복구 현장 지휘", slug: "kim-juae" },
  { date: "11월 20일", order: 1120, text: "서울가정법원, 사망자의 뇌에서 판독한 기억을 증거로 첫 채택", slug: "memory-evidence" },
  { date: "12월 4일", order: 1204, text: "유네스코, ‘한국의 떼창’ 인류무형문화유산 대표목록 등재 결정", slug: "ttechang-unesco" },
  { date: "12월 15일", order: 1215, text: "한국 주도 첫 상주형 달 연구거점 ‘이휘소 달기지’ 개장 기념행사", slug: "moon-base" },
  { date: "12월 20일", order: 1220, text: "조기노령연금 신청 역대 최대 발표, 광화문에서 연금 집회와 맞불 집회", slug: "pension-run" },
  { date: "12월 20일", order: 1221, text: "정부, 핵융합 발전소 추가 건설 담은 국가 에너지 전략 개편안 발표", slug: "fusion" },
  { date: "12월", order: 1230, text: "2041학년도 대입 결과 발표 앞둔 수험생들, ‘대학별 맞춤 준비’ 한창", slug: "admissions-2040" },
];
