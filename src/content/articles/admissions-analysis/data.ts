/**
 * 「2041학년도 대학별 자율심층평가 분석」의 비교 데이터.
 * 본문 표(body.ts)와 인터랙티브(Figures.tsx)가 같은 데이터를 쓴다.
 *
 * - 대학별 평가 방식(method·format)은 팀 원고에 있는 내용이다
 *   (10대 뉴스 9위 대입 기사, 사회면 POSTECH 기사, 이 기사의 요약 문단).
 * - 여섯 가지 '준비 유형' 분류, 대학별 대응(needs), 평가 일정(from·to)은
 *   지면을 위해 덧붙인 가상 설정이다. 실제 대학의 전형·일정과 무관하다.
 */

export type PrepKey = "oral" | "camp" | "portfolio" | "debate" | "situation" | "project";
export type UniKey = "snu" | "kaist" | "postech" | "yonsei" | "korea" | "skku";

export interface Prep {
  key: PrepKey;
  name: string;
  desc: string;
}

/** 수험생이 따로 준비해야 하는 평가 유형 여섯 가지 */
export const PREPS: Prep[] = [
  { key: "oral", name: "제시문 구술", desc: "제시문을 읽고 교수 앞에서 판단의 근거를 설명한다" },
  { key: "camp", name: "합숙 팀 연구", desc: "2박 3일 동안 팀을 이뤄 처음 접하는 과제를 푼다" },
  { key: "portfolio", name: "포트폴리오", desc: "고교 3년간의 활동 기록을 정리하고 그 과정을 설명한다" },
  { key: "debate", name: "토론", desc: "다른 지원자들과 한 주제를 놓고 토론한다" },
  { key: "situation", name: "상황면접", desc: "주어진 상황에서 어떻게 판단하고 대처할지 답한다" },
  { key: "project", name: "프로젝트 결과물", desc: "기업·지역사회가 낸 과제를 풀어 결과물을 낸다" },
];

/** 달력의 날짜. 2040년 11~12월만 다룬다. */
export interface Day {
  m: 11 | 12;
  d: number;
}

export interface Uni {
  key: UniKey;
  /** 화면에 쓰는 이름 */
  name: string;
  /** 2041학년도 자율심층평가의 중심 평가 */
  method: string;
  /** 진행 방식 */
  format: string;
  /** 준비해야 하는 유형 */
  needs: PrepKey[];
  /** 2041학년도에 더해 강화한 유형 */
  added?: PrepKey;
  /** 평가 일정(가상 설정). 하루짜리는 from 과 to 가 같다. */
  from: Day;
  to: Day;
  /** 달력 막대에 쓰는 평가 이름 */
  event: string;
}

export const UNIS: Uni[] = [
  {
    key: "snu",
    name: "서울대",
    method: "심층 구술평가",
    format: "제시문을 검토한 뒤 교수 3명과 약 40분간 질의응답",
    needs: ["oral"],
    from: { m: 12, d: 8 },
    to: { m: 12, d: 8 },
    event: "구술",
  },
  {
    key: "kaist",
    name: "KAIST",
    method: "합숙형 프로젝트",
    format: "캠퍼스에서 2박 3일간 생활하며 6명 안팎이 한 팀으로 공동 연구 과제 수행",
    needs: ["camp"],
    from: { m: 11, d: 30 },
    to: { m: 12, d: 2 },
    event: "합숙",
  },
  {
    key: "postech",
    name: "POSTECH",
    method: "합숙형 자율심층평가",
    format: "교내에서 2박 3일간 생활하며 공동 연구 프로젝트, 과학기술 문제 해결 과제, 심층 토론",
    needs: ["camp", "debate"],
    from: { m: 12, d: 14 },
    to: { m: 12, d: 16 },
    event: "합숙",
  },
  {
    key: "yonsei",
    name: "연세대",
    method: "포트폴리오 기반 심층면접, 토론",
    format: "고교 3년간의 활동을 기록한 포트폴리오로 심층면접, 올해 토론 평가 강화",
    needs: ["portfolio", "debate"],
    added: "debate",
    from: { m: 12, d: 1 },
    to: { m: 12, d: 1 },
    event: "면접·토론",
  },
  {
    key: "korea",
    name: "고려대",
    method: "집단토론·상황면접, 전공 연계 포트폴리오",
    format: "집단토론과 상황면접, 올해 전공 연계 포트폴리오 평가 강화",
    needs: ["debate", "situation", "portfolio"],
    added: "portfolio",
    from: { m: 11, d: 17 },
    to: { m: 11, d: 17 },
    event: "토론·면접",
  },
  {
    key: "skku",
    name: "성균관대",
    method: "프로젝트 기반 실무평가",
    format: "기업이나 지역사회가 제시한 과제를 해결",
    needs: ["project"],
    from: { m: 11, d: 24 },
    to: { m: 11, d: 24 },
    event: "실무평가",
  },
];

/** 기사 속 정모(18)군의 지원 대학. 도구의 처음 선택값으로 쓴다. */
export const DEFAULT_PICK: UniKey[] = ["snu", "kaist", "yonsei", "korea"];

export const prepName = (key: PrepKey): string => PREPS.find((p) => p.key === key)?.name ?? key;

/* ───────── 달력 계산 ───────── */

/** 달력 첫 칸: 2040년 11월 12일 월요일. 6주(42일)를 그린다. */
export const CAL_WEEKS = 6;
/** 2040년 11월 15일(목) 수능, 12월 20일(목) 지면 발행일 */
export const CSAT: Day = { m: 11, d: 15 };
export const TODAY: Day = { m: 12, d: 20 };

/** 11월 12일(월)을 0으로 한 날짜 번호. 11월은 30일까지다. */
export const dayNo = ({ m, d }: Day): number => (m === 11 ? d - 12 : d + 18);

/** 날짜 번호를 다시 날짜로 */
export const dayOf = (no: number): Day => (no <= 18 ? { m: 11, d: no + 12 } : { m: 12, d: no - 18 });

const WEEKDAYS = ["월", "화", "수", "목", "금", "토", "일"];
export const weekdayOf = (day: Day): string => WEEKDAYS[dayNo(day) % 7];

export const dayLabel = (day: Day): string => `${day.m}월 ${day.d}일(${weekdayOf(day)})`;

export const rangeLabel = (u: Uni): string =>
  dayNo(u.from) === dayNo(u.to) ? dayLabel(u.from) : `${dayLabel(u.from)}~${dayLabel(u.to)}`;

/* ───────── 준비 부담 계산 ───────── */

export interface Burden {
  /** 대학별 요구를 모두 더한 수(겹쳐도 따로 센다) */
  demands: number;
  /** 실제로 준비해야 하는 서로 다른 유형 */
  kinds: PrepKey[];
  /** 고른 대학 두 곳 이상이 함께 요구하는 유형 */
  shared: PrepKey[];
}

export function burdenOf(picked: UniKey[]): Burden {
  const unis = UNIS.filter((u) => picked.includes(u.key));
  const count = (key: PrepKey) => unis.filter((u) => u.needs.includes(key)).length;
  return {
    demands: unis.reduce((sum, u) => sum + u.needs.length, 0),
    kinds: PREPS.filter((p) => count(p.key) >= 1).map((p) => p.key),
    shared: PREPS.filter((p) => count(p.key) >= 2).map((p) => p.key),
  };
}

/** 이 대학을 더하면 새로 준비해야 하는 유형 수 */
export function extraKinds(picked: UniKey[], key: UniKey): number {
  return burdenOf([...picked, key]).kinds.length - burdenOf(picked).kinds.length;
}

export interface Schedule {
  /** 평가장에 있어야 하는 날(겹친 날은 한 번만 센다) */
  days: number;
  /** 평가가 있는 주말 수 (수능 뒤 주말은 모두 다섯 번) */
  weekends: number;
  /** 날짜가 겹치는 대학 쌍 */
  clashes: [Uni, Uni][];
}

export function scheduleOf(picked: UniKey[]): Schedule {
  const unis = UNIS.filter((u) => picked.includes(u.key));
  const days = new Set<number>();
  const weeks = new Set<number>();
  for (const u of unis) {
    for (let n = dayNo(u.from); n <= dayNo(u.to); n++) {
      days.add(n);
      weeks.add(Math.floor(n / 7));
    }
  }
  const clashes: [Uni, Uni][] = [];
  unis.forEach((a, i) =>
    unis.slice(i + 1).forEach((b) => {
      if (dayNo(a.from) <= dayNo(b.to) && dayNo(b.from) <= dayNo(a.to)) clashes.push([a, b]);
    }),
  );
  return { days: days.size, weekends: weeks.size, clashes };
}
