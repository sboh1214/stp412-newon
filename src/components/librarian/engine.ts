/**
 * AI 뉴스 사서의 두뇌. 브라우저 안에서만 도는 검색형 사서다(LLM·외부 API 없음).
 *
 * - 근거는 이 지면에 실린 기사뿐이다: 기사 등록부(ARTICLES)·본문(BODIES)·섹션 기사(SECTION_ITEMS).
 * - 답을 "짓지" 않는다. 지면의 문장을 골라 보여 주고, 팩트체크는 문장 속 수치를 견주어 판정한다.
 * - 본문 데이터가 크므로 이 파일은 패널을 처음 열 때 동적 import 로 불러온다.
 *
 * 질의 처리(한국어): 어절에서 조사를 떼고 → 어간 + 글자 바이그램을 특징으로 삼아 →
 * 희귀한 특징일수록 무겁게(IDF) 쳐서 문장별 "덮임 비율"을 구한다. 기사 제목·키워드(meta.keywords)가
 * 맞으면 그 기사의 모든 문장에 가산점을 준다.
 */
import { ARTICLES, BODIES, MAIN, TOP10 } from "@/content/articles";
import { SECTION_ITEMS, getSection, itemsOf } from "@/content/sections";
import { articleHref, articleLabel, itemHref, resolveRefs } from "@/lib/refs";
import type { Block } from "@/lib/types";

/* ───────────────────────── 공개 타입 ───────────────────────── */

export type Mode = "search" | "fact";

/** 추천 질문 칩 */
export interface Chip {
  label: string;
  query: string;
  mode: Mode;
}

/** 기사 추천 카드 */
export interface Card {
  id: string;
  title: string;
  /** "10대 뉴스 3", "사회", "오피니언" 등 */
  label: string;
  href: string;
  /** 원고 준비 중인 기사. 내용을 보여 주지 않는다. */
  pending: boolean;
  /** 지면에서 그대로 옮긴 근거 문장 */
  excerpts: string[];
}

/** 팩트체크 근거 문장 */
export interface Evidence {
  text: string;
  title: string;
  label: string;
  href: string;
}

export type Verdict = "match" | "differ" | "unknown";

export const VERDICT_LABEL: Record<Verdict, string> = {
  match: "지면과 일치",
  differ: "지면과 다름",
  unknown: "지면에서 확인되지 않음",
};

export interface SearchAnswer {
  kind: "search";
  /** found = 맞는 기사 있음, weak = 가까운 기사만 있음, none = 지면에 없음 */
  level: "found" | "weak" | "none";
  lead: string;
  /** 카드 묶음 위에 붙이는 작은 제목 */
  cardsTitle: string;
  cards: Card[];
  /** 발췌문에서 강조할 낱말 */
  terms: string[];
  /** 읽어 주기용 문장 */
  say: string;
}

export interface FactAnswer {
  kind: "fact";
  verdict: Verdict;
  claim: string;
  lead: string;
  /** 수치별 판정 설명 */
  details: string[];
  /** 근거 문장 묶음의 제목. 판정 근거인지, 그저 가까운 문장인지 구분한다. */
  evidenceTitle: string;
  evidence: Evidence[];
  terms: string[];
  /** 글자 입력 모드에서 주장으로 알아듣고 팩트체크로 넘긴 경우 */
  auto: boolean;
  say: string;
}

export type Answer = SearchAnswer | FactAnswer;

/* ───────────────────────── 색인 ───────────────────────── */

type UnitKind = "title" | "lead" | "body" | "heading";

interface Doc {
  id: string;
  title: string;
  label: string;
  href: string;
  pending: boolean;
  /** 띄어쓰기를 없앤 키워드 */
  keywords: string[];
  /** 제목·부제·키워드를 이어 붙인 문자열(띄어쓰기 없음) */
  head: string;
  /** 발췌할 문장이 없을 때 대신 보여 줄 요약 첫 문장 */
  fallback: string;
}

/** 색인 단위: 문장 하나(또는 제목·목록 항목·표의 한 줄) */
interface Unit {
  doc: number;
  kind: UnitKind;
  text: string;
  /** 소문자화하고 한글·영문·숫자만 남긴 문자열 */
  compact: string;
  order: number;
  quantities?: Quantity[];
}

/** 화면 표기용 정리: 굵게 표시와 각주 번호를 걷어 낸다. */
function clean(text: string): string {
  return text
    .replace(/\*\*/g, "")
    .replace(/\[\d+\]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function compactOf(text: string): string {
  return text.toLowerCase().replace(/[^0-9a-z가-힣%]/g, "");
}

/** 문단을 문장으로 나눈다. 마침표·물음표·느낌표(+닫는 따옴표) 뒤의 공백이 경계다. */
function splitSentences(text: string): string[] {
  const parts = clean(text)
    .replace(/([.!?]["”’'」)]*)\s+(?=\S)/g, "$1\n")
    .split("\n");
  const out: string[] = [];
  for (const p of parts) {
    // 너무 짧은 조각("1." 같은 번호 등)은 앞 문장에 붙인다.
    if (out.length > 0 && (p.length < 8 || out[out.length - 1].length < 8)) {
      out[out.length - 1] += ` ${p}`;
    } else {
      out.push(p);
    }
  }
  return out.filter((s) => s.length > 0);
}

/** 본문 블록에서 색인할 글을 뽑는다: p·list·quote·table·h2(h3 포함). 이미지·note 는 제외. */
function blockTexts(block: Block): { kind: UnitKind; text: string }[] {
  switch (block.type) {
    case "p":
    case "quote":
      return splitSentences(block.text).map((text) => ({ kind: "body" as const, text }));
    case "h2":
    case "h3":
      return [{ kind: "heading", text: clean(block.text) }];
    case "list":
      return block.items.flatMap((item) => splitSentences(item).map((text) => ({ kind: "body" as const, text })));
    case "table": {
      const rows = block.rows.map((row) => ({ kind: "body" as const, text: clean(row.join(" · ")) }));
      return block.caption ? [{ kind: "body" as const, text: clean(block.caption) }, ...rows] : rows;
    }
    default:
      return [];
  }
}

interface Index {
  docs: Doc[];
  units: Unit[];
}

function buildIndex(): Index {
  const docs: Doc[] = [];
  const units: Unit[] = [];
  const seen: Set<string>[] = [];
  const bySlug = new Map<string, number>();

  const addUnit = (doc: number, kind: UnitKind, text: string) => {
    const compact = compactOf(text);
    if (compact.length < 2 || seen[doc].has(compact)) return;
    seen[doc].add(compact);
    units.push({ doc, kind, text, compact, order: units.length });
  };

  for (const a of ARTICLES) {
    const pending = a.status === "pending";
    const summary = pending ? [] : splitSentences(a.summary);
    const doc = docs.length;
    docs.push({
      id: a.slug,
      title: a.title,
      label: articleLabel(a),
      href: articleHref(a.slug),
      pending,
      keywords: a.keywords.map(compactOf).filter((k) => k.length >= 2),
      head: compactOf([a.title, a.subtitle ?? "", ...a.keywords].join(" ")),
      fallback: summary[0] ?? "",
    });
    seen.push(new Set());
    bySlug.set(a.slug, doc);

    addUnit(doc, "title", clean(a.title));
    // 원고 준비 중인 기사는 제목만 색인한다. 내용을 지어내지 않는다.
    if (pending) continue;
    if (a.subtitle) addUnit(doc, "lead", clean(a.subtitle));
    for (const s of summary) addUnit(doc, "lead", s);

    const body = BODIES[a.slug];
    if (!body) continue;
    const blocks = [...body.blocks, ...(body.steps ?? []).flat(), ...(body.tail ?? [])];
    for (const b of blocks) {
      for (const t of blockTexts(b)) addUnit(doc, t.kind, t.text);
    }
  }

  for (const item of SECTION_ITEMS) {
    const linked = item.articleSlug ? bySlug.get(item.articleSlug) : undefined;
    if (linked !== undefined) {
      // 개별 기사 페이지가 있는 섹션 기사는 그 기사에 합친다.
      if (docs[linked].pending) continue;
      addUnit(linked, "lead", clean(item.title));
      for (const s of splitSentences(item.summary)) addUnit(linked, "lead", s);
      continue;
    }
    const summary = splitSentences(item.summary);
    const doc = docs.length;
    docs.push({
      id: item.id,
      title: item.title,
      label: getSection(item.section)?.name ?? "",
      href: itemHref(item),
      pending: false,
      keywords: [],
      head: compactOf(item.title),
      fallback: summary[0] ?? "",
    });
    seen.push(new Set());
    addUnit(doc, "title", clean(item.title));
    for (const s of summary) addUnit(doc, "lead", s);
  }

  return { docs, units };
}

const INDEX = buildIndex();

/* ───────────────────────── 질의 분석 ───────────────────────── */

/** 어절 끝에서 떼어 낼 조사·어미(긴 것부터). 떼고 남는 말이 두 글자 이상일 때만 뗀다. */
const PARTICLES = [
  "이라고는", "에서부터", "으로부터", "이라는", "이라고", "에서는", "에서도", "에게서", "으로는", "으로도", "으로써",
  "으로서", "까지는", "부터는", "입니다", "이에요", "인가요", "이었다", "에서", "에게", "에는", "에도", "으로", "부터",
  "까지", "처럼", "보다", "이란", "라는", "라고", "이나", "이며", "이고", "이다", "이야", "예요", "였다", "한테", "와의",
  "과의", "로는", "로도", "로써", "로서", "에의", "은", "는", "이", "가", "을", "를", "의", "에", "와", "과", "도", "로",
  "만", "란", "야", "랑",
];

/** 내용이 없는 말: 물음말·부탁하는 말·사서에게 건네는 말 */
const STOPWORDS = new Set([
  "뭐", "뭐야", "뭐예요", "뭐지", "뭘", "뭔가요", "뭔지", "무엇", "무엇인가요", "무엇인지", "무슨", "어떤", "어떻게", "어때",
  "어떤가요", "왜", "언제", "어디", "어디서", "누가", "누구", "몇", "얼마", "얼마나", "알려", "알려줘", "알려주세요",
  "알려줄래", "찾아", "찾아줘", "찾아주세요", "찾아줄래", "보여", "보여줘", "보여주세요", "말해", "말해줘", "설명해",
  "설명해줘", "설명해주세요", "설명", "줘", "주세요", "줄래", "해줘", "해주세요", "궁금해", "궁금해요", "궁금한데",
  "대해", "대해서", "대한", "관해", "관해서", "관한", "관련", "관련된", "관련해", "기사", "기사들", "뉴스", "소식",
  "내용", "있어", "있나요", "있니", "있어요", "있는지", "있었어", "없어", "됐어", "됐나요", "했어", "했나요", "한",
  "좀", "그", "이", "저", "것", "거", "수", "등", "및", "또", "더", "그리고", "그런데", "혹시", "요즘", "이번", "오늘",
  "맞아", "맞나요", "맞지", "맞죠", "사실", "사실이야", "진짜", "정말", "팩트체크", "팩트", "체크", "사서", "사서님",
  "뜻", "의미", "정리해", "정리해줘", "요약", "요약해", "요약해줘", "하는", "하다", "이다", "인", "인지", "일까",
  "였다", "이었다", "했다", "됐다", "한다", "된다", "있다", "없다", "였어", "이야", "이래", "이상", "이하", "정도", "동안",
]);

/** '하다·되다' 꼴 서술어의 어미(긴 것부터). "분화했어" → "분화" */
const VERB_ENDINGS = [
  "했었어요", "했습니다", "됐습니다", "했어요", "했나요", "됐어요", "됐나요", "하나요", "했어", "했나", "했니", "했지",
  "했다", "됐어", "됐나", "됐니", "됐다", "한다", "된다", "하니", "해요", "돼요",
];

function stripParticle(word: string): string {
  for (const e of VERB_ENDINGS) {
    if (word.length - e.length >= 2 && word.endsWith(e)) return word.slice(0, -e.length);
  }
  for (const p of PARTICLES) {
    if (word.length - p.length >= 2 && word.endsWith(p)) return word.slice(0, -p.length);
  }
  return word;
}

interface Feature {
  s: string;
  /** 가중치 × IDF */
  w: number;
}

interface Analysis {
  stems: string[];
  features: Feature[];
  total: number;
  /** 질의 전체를 띄어쓰기 없이 이은 것(키워드 포함 여부 확인용) */
  compact: string;
}

const dfCache = new Map<string, number>();

/** 이 문자열이 들어 있는 문장 수 */
function dfOf(s: string): number {
  let df = dfCache.get(s);
  if (df === undefined) {
    df = 0;
    for (const u of INDEX.units) if (u.compact.includes(s)) df += 1;
    dfCache.set(s, df);
  }
  return df;
}

/** 드문 말일수록 큰 값. 문자열이 들어 있는 문장 수(df)로 구한다. */
function idf(s: string): number {
  return Math.log((INDEX.units.length + 1) / (dfOf(s) + 1)) + 0.2;
}

/** 문장을 맺는 서술어인가("얻었다", "머무른다", "산다"). '분화했다'처럼 명사+하다 꼴은 명사가 남으므로 제외한다. */
function isPredicate(word: string): boolean {
  return /(다|요|죠)$/.test(word) && !VERB_ENDINGS.some((e) => word.length - e.length >= 2 && word.endsWith(e));
}

/**
 * @param lightPredicate 문장 끝 서술어("…을 얻었다")의 무게를 줄인다. 수치를 견주는 팩트체크에서는
 *   대상(누구의 수치인가)이 중요하고, 서술어는 지면과 표현이 조금만 달라도("얻는 데 그쳤고") 어긋나기 때문이다.
 */
function analyze(text: string, lightPredicate = false): Analysis {
  const words = text
    .toLowerCase()
    .replace(/[^0-9a-z가-힣%\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean);
  const stems: string[] = [];
  /** 무게를 줄일 서술어의 자리(stems 의 인덱스). 없으면 -1 */
  let light = -1;
  words.forEach((w, at) => {
    if (STOPWORDS.has(w)) return;
    const stem = stripParticle(w);
    if (STOPWORDS.has(stem)) return;
    if (lightPredicate && at === words.length - 1 && stems.length > 0 && isPredicate(w)) light = stems.length;
    stems.push(stem);
  });

  const weights = new Map<string, number>();
  /** 낱말 안에서 나온 특징(어절 경계를 넘는 바이그램과 구분) */
  const inner = new Set<string>();
  const add = (s: string, w: number, within: boolean) => {
    if (s.length < 2) return;
    weights.set(s, Math.max(weights.get(s) ?? 0, w));
    if (within) inner.add(s);
  };
  stems.forEach((stem, i) => {
    const k0 = i === light ? 0.2 : 1;
    if (stem.length === 2) add(stem, 2 * k0, true);
    else if (stem.length > 2) {
      add(stem, 1.5 * k0, true);
      for (let k = 0; k < stem.length - 1; k += 1) add(stem.slice(k, k + 2), k0, true);
    }
    // 어절 경계를 넘는 바이그램: "달 기지" ↔ "달기지" 같은 띄어쓰기 차이를 잡는다.
    const next = stems[i + 1];
    if (next && i + 1 !== light) {
      add(stem[stem.length - 1] + next[0], stem.length === 1 || next.length === 1 ? 1 : 0.5, false);
    }
  });

  // 어절 경계 바이그램은 지면 어디에도 없으면 버린다. 띄어쓰기 차이를 잡으려는 것일 뿐이라,
  // 지면에 없는 조합("여당 총선"의 ‘당총’)을 남겨 두면 맞는 문장의 덮임 비율만 깎는다.
  const features = [...weights]
    .filter(([s]) => inner.has(s) || dfOf(s) > 0)
    .map(([s, w]) => ({ s, w: w * idf(s) }));
  return {
    stems,
    features,
    total: features.reduce((sum, f) => sum + f.w, 0),
    compact: compactOf(text),
  };
}

/** 질의 특징 가운데 이 문자열이 덮는 비율(0~1) */
function coverage(an: Analysis, compact: string): number {
  if (an.total === 0) return 0;
  let hit = 0;
  for (const f of an.features) if (compact.includes(f.s)) hit += f.w;
  return hit / an.total;
}

/** 기사 키워드(meta.keywords) 가중: 질의가 키워드를 통째로 담으면 1, 일부만 겹치면 0.5 */
function keywordScore(an: Analysis, doc: Doc): number {
  let best = 0;
  for (const k of doc.keywords) {
    if (an.compact.includes(k)) return 1;
    if (an.stems.some((s) => s.length >= 2 && k.includes(s))) best = 0.5;
  }
  return best;
}

/** 질문의 낱말 가운데 이 기사의 키워드가 덮는 글자 비율(0~1) */
function keywordShare(an: Analysis, doc: Doc): number {
  const asked = an.stems.join("").length;
  if (asked === 0) return 0;
  let longest = 0;
  for (const k of doc.keywords) if (k.length > longest && an.compact.includes(k)) longest = k.length;
  return Math.min(1, longest / asked);
}

/* ───────────────────────── 수(숫자+단위) ───────────────────────── */

interface Quantity {
  value: number;
  /** 정규화한 단위. 단위가 없으면 "" */
  unit: string;
  /** 지면에 적힌 그대로. 예: "14만 2천여 명" */
  raw: string;
  start: number;
  end: number;
}

const MULTIPLIER: Record<string, number> = { 천: 1e3, 만: 1e4, 억: 1e8, 조: 1e12 };

/** 긴 단위부터 맞춘다. */
const UNITS = [
  "%포인트", "퍼센트포인트", "킬로미터", "학년도", "퍼센트", "개월", "년간", "년대", "시간", "달러", "가구", "마리",
  "개국", "㎞", "km", "명", "원", "석", "건", "배", "년", "월", "일", "분", "초", "세", "살", "위", "개", "곳", "대",
  "회", "번", "종", "톤", "쌍", "편", "권", "주", "표", "점", "%", "℃", "도",
];

const UNIT_ALIAS: Record<string, string> = {
  퍼센트: "%",
  퍼센트포인트: "%포인트",
  살: "세",
  년간: "년",
  km: "㎞",
  킬로미터: "㎞",
  "℃": "도",
};

/** 어림해 말하지 않는 단위(날짜·의석·순위 등). 이 단위는 정확히 같아야 일치로 본다. */
const EXACT_UNITS = new Set(["연도", "월", "일", "석", "위", "세", "학년도", "년대", "분", "초", "회", "번"]);

const NUMBER = /\d[\d,]*(?:\.\d+)?/g;

function toNumber(s: string): number {
  return parseFloat(s.replace(/,/g, ""));
}

/** 문장에서 수(숫자+단위)를 뽑는다. "14만 2천여 명" → 142000 명, "1조 400억 원" → 1.04조 원 */
function parseQuantities(text: string): Quantity[] {
  const out: Quantity[] = [];
  NUMBER.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = NUMBER.exec(text))) {
    const start = m.index;
    let pos = NUMBER.lastIndex;
    let num = toNumber(m[0]);
    let total = 0;
    for (;;) {
      const mult = MULTIPLIER[text[pos]];
      if (!mult) {
        total += num;
        break;
      }
      total += num * mult;
      pos += 1;
      // "14만 2천", "22만 2,000", "1조 400억"처럼 더 작은 자리 수가 이어지면 합친다.
      const more = /^\s?(\d[\d,]*(?:\.\d+)?)/.exec(text.slice(pos));
      if (!more || toNumber(more[1]) >= mult) break;
      num = toNumber(more[1]);
      pos += more[0].length;
    }
    let end = pos;
    let unit = "";
    const tail = /^(여)?\s?/.exec(text.slice(pos));
    const unitAt = pos + (tail ? tail[0].length : 0);
    const rest = text.slice(unitAt);
    for (const u of UNITS) {
      if (!rest.toLowerCase().startsWith(u)) continue;
      // 영문 단위는 낱말 중간이면 안 된다(예: "kmart").
      if (/^[a-z]/.test(u) && /^[a-z]/i.test(rest.slice(u.length))) continue;
      unit = UNIT_ALIAS[u] ?? u;
      end = unitAt + u.length;
      break;
    }
    if (unit === "년" && total >= 1000) unit = "연도";
    // 날짜의 ‘일’(14일)과 기간의 ‘일’(67일이 지났다, 5일 동안)을 구분한다. 서로 견주면 안 된다.
    if (unit === "일") {
      const after = /^(간|\s?동안|\s?만에|이\s?지났|\s?넘게|\s?이상|\s?가까이|째)/.exec(text.slice(end));
      if (after) {
        unit = "일간";
        if (after[1] === "간") end += 1;
      }
    }
    out.push({ value: total, unit, raw: text.slice(start, end).trim(), start, end });
    NUMBER.lastIndex = Math.max(end, NUMBER.lastIndex);
  }
  // "60~64세"의 60처럼 범위 앞쪽 수는 뒤쪽 수의 단위를 물려받는다.
  for (let i = 0; i < out.length - 1; i += 1) {
    if (out[i].unit === "" && /^\s?[~∼～\-–]\s?$/.test(text.slice(out[i].end, out[i + 1].start))) {
      out[i].unit = out[i + 1].unit;
    }
  }
  return out;
}

function quantitiesOf(u: Unit): Quantity[] {
  if (!u.quantities) u.quantities = parseQuantities(u.text);
  return u.quantities;
}

function sigDigits(v: number): number {
  return v.toExponential().split("e")[0].replace(".", "").replace(/0+$/, "").length || 1;
}

function near(a: number, b: number): boolean {
  return Math.abs(a - b) <= 1e-9 * Math.max(Math.abs(a), Math.abs(b), 1);
}

function floorTo(v: number, digits: number): number {
  const mag = 10 ** (Math.floor(Math.log10(v)) - digits + 1);
  return Math.floor(v / mag + 1e-9) * mag;
}

/** round 는 a 가 b 를 어림한 값인가(자릿수를 줄여 반올림하거나 버린 값, 오차 5% 이내) */
function isRoundingOf(round: number, fine: number, unit: string): boolean {
  if (EXACT_UNITS.has(unit) || round <= 0 || fine <= 0) return false;
  const d = sigDigits(round);
  if (d >= sigDigits(fine)) return false;
  if (Math.abs(round - fine) / fine > 0.05) return false;
  return near(Number(fine.toPrecision(d)), round) || near(floorTo(fine, d), round);
}

/**
 * 주장한 수(claim)와 지면의 수(paper)의 관계.
 * exact = 같음, rounded = 주장이 지면 수치를 어림한 것, finer = 지면이 더 어림해 적혀 있어 확인 불가, differ = 다름
 */
function relate(claim: number, paper: number, unit: string): "exact" | "rounded" | "finer" | "differ" {
  if (near(claim, paper)) return "exact";
  if (isRoundingOf(claim, paper, unit)) return "rounded";
  if (isRoundingOf(paper, claim, unit)) return "finer";
  return "differ";
}

/* ───────────────────────── 기사 추천 ───────────────────────── */

/** 두 문장이 거의 같은가: 짧은 쪽의 글자 바이그램 대부분이 긴 쪽에 들어 있으면 같은 문장으로 본다. */
function similar(a: string, b: string): boolean {
  const [short, long] = a.length <= b.length ? [a, b] : [b, a];
  if (long.includes(short)) return true;
  if (short.length < 4) return false;
  let hit = 0;
  for (let i = 0; i < short.length - 1; i += 1) if (long.includes(short.slice(i, i + 2))) hit += 1;
  return hit / (short.length - 1) >= 0.8;
}

const KIND_RANK: Record<UnitKind, number> = { title: 0, lead: 1, body: 2, heading: 3 };

/** "몇 명", "얼마" 같은 물음에서 독자가 알고 싶어 하는 단위 */
function askedUnits(text: string): string[] {
  const units: string[] = [];
  const m = /몇\s?(%포인트|퍼센트|개월|시간|가구|마리|명|석|건|배|년|월|일|분|세|살|위|개|곳|대|회|번|종|%)/.exec(text);
  if (m) units.push(UNIT_ALIAS[m[1]] ?? m[1]);
  else if (/몇\s?사람/.test(text)) units.push("명");
  if (/얼마(?!나\s?(많|오래|자주))/.test(text)) units.push("원", "달러", "%", "명", "건");
  if (/며칠/.test(text) || units.includes("일")) units.push("일", "일간");
  if (/언제/.test(text)) units.push("월", "일", "연도");
  if (/몇\s?(년|월|일)/.test(text) && !units.includes("연도")) units.push("연도");
  return units;
}

function picks(): Card[] {
  // 지면에 없는 질문에는 관련 없는 발췌 대신 오늘 지면의 주요 기사를 권한다.
  const metas = [MAIN[0], TOP10[0], TOP10[1]].filter(Boolean);
  return metas.map((a) => ({
    id: a.slug,
    title: a.title,
    label: articleLabel(a),
    href: articleHref(a.slug),
    pending: a.status === "pending",
    excerpts: a.status === "pending" ? [] : splitSentences(a.summary).slice(0, 1),
  }));
}

/** 받침이 있으면 첫째, 없으면 둘째 조사를 붙인다. */
function josa(word: string, withFinal: string, withoutFinal: string): string {
  const code = word.charCodeAt(word.length - 1);
  if (code < 0xac00 || code > 0xd7a3) return `${word}${withoutFinal}`;
  return `${word}${(code - 0xac00) % 28 === 0 ? withoutFinal : withFinal}`;
}

function search(text: string): SearchAnswer {
  const units = askedUnits(text);
  const an = analyze(
    text
      .replace(/몇\s?[가-힣%]{1,4}/g, " ")
      .replace(/(얼마|며칠)[가-힣]*/g, " "),
  );
  const terms = an.stems.filter((s) => s.length >= 2);

  if (an.features.length === 0) {
    return {
      kind: "search",
      level: "none",
      lead: "무엇을 찾아 드릴지 조금만 더 말씀해 주시겠어요? 궁금한 낱말이나 사건을 알려 주시면 지면에서 찾아 드릴게요.",
      cardsTitle: "오늘 지면의 주요 기사",
      cards: picks(),
      terms: [],
      say: "무엇을 찾아 드릴지 조금만 더 말씀해 주시겠어요?",
    };
  }
  const wantsDefinition = /(뭐|무엇|뭔|뜻|의미|설명|란\??$)/.test(text);
  /** "언제?"에는 연도만 적힌 문장보다 날짜(○월 ○일)가 적힌 문장을 앞세운다. */
  const wantsDate = /언제|며칠\s?날|몇\s?월/.test(text);
  const hasDate = (u: Unit) => quantitiesOf(u).some((q, i, all) => q.unit === "월" && all[i + 1]?.unit === "일");

  const { docs } = INDEX;
  const docCov = docs.map((d) => coverage(an, d.head));
  const kw = docs.map((d) => keywordScore(an, d));

  interface Scored {
    unit: Unit;
    cov: number;
    score: number;
    answers: boolean;
  }
  const byDoc: Scored[][] = docs.map(() => []);
  for (const unit of INDEX.units) {
    const cov = coverage(an, unit.compact);
    const base = docCov[unit.doc] + kw[unit.doc];
    if (cov === 0 && base === 0) continue;
    let score = cov + 0.5 * docCov[unit.doc] + 0.35 * kw[unit.doc];
    // "몇 명?"이라고 물었으면 그 단위의 수가 든 문장을 앞세운다.
    const answers = units.length > 0 && quantitiesOf(unit).some((q) => units.includes(q.unit));
    if (answers) score += Math.min(1, cov + docCov[unit.doc]);
    if (answers && wantsDate && cov > 0 && hasDate(unit)) score += 0.3;
    // "~가 뭐야?"에는 그 말을 풀이하는 문장(○○은/는 …)을 앞세운다.
    if (wantsDefinition) {
      if (terms.some((t) => unit.compact.includes(`이른바${t}`))) score += 0.45;
      else if (terms.some((t) => new RegExp(`^${t}(은|는|이란|란)`).test(unit.compact))) score += 0.3;
    }
    byDoc[unit.doc].push({ unit, cov, score, answers });
  }

  const ranked = docs
    .map((doc, i) => {
      const list = byDoc[i].sort(
        (a, b) => b.score - a.score || KIND_RANK[a.unit.kind] - KIND_RANK[b.unit.kind] || a.unit.order - b.unit.order,
      );
      const bestCov = list.reduce((mx, s) => Math.max(mx, s.cov), 0);
      return {
        doc,
        list,
        score: list[0]?.score ?? 0,
        // 이 기사가 질문과 얼마나 맞는가: 문장·제목·키워드 가운데 가장 강한 근거
        // (키워드가 질문의 절반도 못 덮으면 — ‘우주 쓰레기’의 ‘우주’ — 키워드만으로 맞는 기사라 하지 않는다.)
        rel: Math.max(bestCov, docCov[i], kw[i] >= 1 && keywordShare(an, doc) >= 0.5 ? 0.8 : 0),
      };
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score);

  const top = ranked[0];
  const level: SearchAnswer["level"] = !top || top.rel < 0.3 ? "none" : top.rel < 0.55 ? "weak" : "found";

  if (level === "none") {
    return {
      kind: "search",
      level,
      lead: "그 내용은 NEW:ON 지면에 실려 있지 않아서 제가 답해 드릴 수 없어요. 지면에 없는 이야기는 지어내지 않습니다. 대신 오늘 지면의 주요 기사를 권해 드릴게요.",
      cardsTitle: "오늘 지면의 주요 기사",
      cards: picks(),
      terms: [],
      say: "그 내용은 NEW:ON 지면에 실려 있지 않아서 제가 답해 드릴 수 없어요.",
    };
  }

  const floor = level === "found" ? 0.45 : 0.3;
  const chosen = ranked.filter((r) => r.rel >= floor && r.score >= 0.55 * top.score).slice(0, 3);

  /** "몇 명?"에 답이 되는 수치. 발췌문에서 강조한다. */
  const marks: string[] = [];
  const cards: Card[] = chosen.map(({ doc, list }) => {
    const excerpts: string[] = [];
    const shown: string[] = [];
    if (!doc.pending) {
      // 제목과 소제목은 근거 문장으로 보여 주지 않는다(문장이 아니다).
      const body = list.filter((s) => s.unit.kind !== "title" && s.unit.kind !== "heading" && (s.cov > 0 || s.answers));
      const show = (s: Scored) => {
        shown.push(s.unit.compact);
        excerpts.push(s.unit.text);
        if (s.answers) for (const q of quantitiesOf(s.unit)) if (units.includes(q.unit)) marks.push(q.raw);
      };
      const first = body[0];
      if (first) {
        show(first);
        // 요약과 본문에 같은 문장이 겹쳐 실린 경우 하나만 보여 준다.
        const rest = body.slice(1).filter((s) => !shown.some((c) => similar(c, s.unit.compact)));
        // 첫 문장이 질문의 낱말 일부만 담았으면(‘핵융합 폐열’의 ‘핵융합’만), 빠진 낱말이 든 문장을 둘째로 고른다.
        // 기사 제목에 이미 나온 낱말(‘달기지’)은 빠진 것으로 치지 않고, 여럿이면 드문 말부터 찾는다.
        const titled = compactOf(doc.title);
        const missing = terms
          .filter((t) => !first.unit.compact.includes(t) && !titled.includes(t))
          .sort((a, b) => idf(b) - idf(a));
        let second: Scored | undefined;
        for (const t of missing) {
          second = rest.find((s) => s.unit.compact.includes(t));
          if (second) break;
        }
        if (!second && rest[0] && rest[0].score >= 0.7 * first.score) second = rest[0];
        if (second) show(second);
      }
      if (excerpts.length === 0 && doc.fallback) excerpts.push(doc.fallback);
    }
    return { id: doc.id, title: doc.title, label: doc.label, href: doc.href, pending: doc.pending, excerpts };
  });

  // 조사는 따옴표 안 마지막 글자의 받침에 맞춘다(‘연금런’과, ‘달기지’와).
  const foundText = chosen.map((r) => r.doc.head).join(" ") + compactOf(cards.flatMap((c) => c.excerpts).join(" "));
  const words = terms
    .filter((t) => foundText.includes(t))
    .slice(0, 3)
    // 독자가 쓴 표기(POSTECH)를 살린다. 색인은 소문자로 돼 있다.
    .map((t) => new RegExp(t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i").exec(text)?.[0] ?? t)
    .join(" ");
  const topic = words ? `‘${words}’${josa(words, "과", "와").slice(words.length)}` : "말씀하신 내용과";
  // 기사 제목을 그대로 물은 경우(관련 기사 칩 등)에는 낱말을 되뇌지 않는다.
  const asked = compactOf(text);
  const byTitle = asked.length >= 8 && chosen.some((r) => compactOf(r.doc.title).startsWith(asked));
  // 찾은 기사가 모두 원고 준비 중이면 보여 줄 문장이 없으므로 '근거 문장' 안내를 붙이지 않는다(문구만 다르고 판정은 같다).
  const evidence = cards.every((c) => c.pending) ? "" : " 근거가 된 문장을 함께 보여 드릴게요.";
  const lead =
    level !== "found"
      ? "꼭 맞는 기사는 지면에서 찾지 못했어요. 가장 가까운 기사를 권해 드릴게요."
      : byTitle
        ? `그 제목의 기사를 지면에서 찾았어요.${evidence}`
        : `${topic} 맞는 기사를 지면에서 ${cards.length}건 찾았어요.${evidence}`;
  const first = cards[0];
  const say = `${lead} ${first.title}. ${first.pending ? "이 기사는 원고 준비 중입니다." : (first.excerpts[0] ?? "")}`;

  return {
    kind: "search",
    level,
    lead,
    cardsTitle: level === "found" ? "지면에서 찾은 기사" : "가까운 기사",
    cards,
    terms: [...marks, ...terms],
    say,
  };
}

/* ───────────────────────── 팩트체크 ───────────────────────── */

/** 문장을 절로 나눈다(쉼표·쌍반점, '~했고/~으며/~지만' 뒤). 괄호 안은 앞 절에 붙인다. */
function clauseSpans(text: string): [number, number][] {
  const spans: [number, number][] = [];
  let start = 0;
  let depth = 0;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (ch === "(") depth += 1;
    else if (ch === ")") depth = Math.max(0, depth - 1);
    if (depth > 0) continue;
    // 수 안의 쉼표("2,000")와 수를 늘어놓는 쉼표("28%, 34%")에서는 나누지 않는다.
    const comma = (ch === "," && !/^\s?(약\s?)?\d/.test(text.slice(i + 1, i + 5))) || ch === ";";
    const connective = ch === " " && /(했고|됐고|었고|았고|였고|렸고|졌고|쳤고|으며|하며|지만)$/.test(text.slice(Math.max(0, i - 2), i));
    if (comma || connective) {
      if (i > start) spans.push([start, i]);
      start = i + 1;
    }
  }
  if (text.length > start) spans.push([start, text.length]);
  return spans;
}

/** 수치를 늘어놓을 때 사이에 오는 말: "28%, 34%", "2명과 4명", "60~64세" */
const LIST_GAP = /^\s?[,·~∼～\-–]?\s?(와|과|및|또는|에서|부터)?\s?(약\s?)?$/;

interface Bound {
  q: Quantity;
  /** 주장의 낱말 바로 뒤에 붙은 수치(true)인지, 누구의 수치인지 알 수 없는 수치(false)인지 */
  strong: boolean;
}

/**
 * 문장 속 수치 가운데 주장의 대상과 견줄 수 있는 것을 고른다. 다른 대상에 붙은 수치는 버린다.
 *   "야당은 158석을 얻었고, 여당은 … 41석"  → '여당' 주장: 41석(158석은 야당 절의 수치라 버린다)
 *   "한국인 우주인 2명을 포함한 연구원 4명" → '한국인' 주장: 2명(그 뒤 4명은 '연구원'에 붙은 수치라 버린다)
 *   "각각 28%, 34% 늘었다"                  → 늘어놓은 수치는 함께 쓴다
 * 주장의 낱말보다 앞에 놓인 수치("월 4만 2,000원인 표준 보험료")와, 주장의 낱말이 어느 절에도
 * 수치와 함께 나오지 않는 문장의 수치는 누구 것인지 가릴 수 없으므로 그대로 둔다(strong = false).
 */
function boundQuantities(an: Analysis, unit: Unit, wanted: (q: Quantity) => boolean): Bound[] {
  const same = quantitiesOf(unit).filter(wanted);
  // "300석 가운데 118석", "10명 중 4명"의 앞쪽 수는 전체(분모)다. 다른 수치가 있으면 견주지 않는다.
  const parts = same.filter((q) => !/^\s?(가운데|중에서|중에|중\s)/.test(unit.text.slice(q.end)));
  const all = parts.length > 0 ? parts : same;
  if (all.length === 0) return [];
  const lower = unit.text.toLowerCase();
  const out: Bound[] = [];
  const loose: Quantity[] = [];
  let anchored = false;
  for (const [from, to] of clauseSpans(unit.text)) {
    const qs = all.filter((q) => q.start >= from && q.start < to);
    if (qs.length === 0) continue;
    // 이 절에서 주장의 낱말이 나온 자리
    const hits: number[] = [];
    for (const f of an.features) {
      for (let at = lower.indexOf(f.s, from); at >= 0 && at + f.s.length <= to; at = lower.indexOf(f.s, at + 1)) hits.push(at);
    }
    if (hits.length === 0) {
      loose.push(...qs);
      continue;
    }
    const firstHit = Math.min(...hits);
    let prev: Quantity | null = null;
    let prevBound: boolean = false;
    for (const q of qs) {
      if (q.start < firstHit) {
        out.push({ q, strong: false });
        prev = q;
        prevBound = false;
        continue;
      }
      const since: number = prev ? prev.end : from;
      const named: boolean = hits.some((h) => h >= since && h <= q.start);
      const listed: boolean = prev !== null && prevBound && LIST_GAP.test(unit.text.slice(prev.end, q.start));
      if (named || listed) {
        out.push({ q, strong: true });
        anchored = true;
      }
      prev = q;
      prevBound = named || listed;
    }
  }
  // 주장의 낱말이 없는 절의 수치: 다른 절에서 대상의 수치가 정해졌으면 버리고, 아니면 그대로 둔다.
  if (!anchored) for (const q of loose) out.push({ q, strong: false });
  return out;
}

/** 이 지면의 발행일(2040년 12월 20일). 달 없이 적힌 ‘지난 ○일’을 풀 때 쓴다. */
const PAPER_MONTH = 12;
const PAPER_DAY = 20;

/** 팩트체크 답변마다 붙이는 한 줄. 판정이 "이 지면 기준"임을 밝힌다. */
export const BASIS =
  "판정은 NEW:ON 2040년 12월 20일자 지면 기준입니다. 문장 속 수치를 견준 결과이니 근거 문장을 함께 확인해 주세요.";

function evidenceOf(u: Unit): Evidence {
  const d = INDEX.docs[u.doc];
  return { text: u.text, title: d.title, label: d.label, href: d.href };
}

function factCheck(claim: string, auto: boolean): FactAnswer {
  const claimed = parseQuantities(claim);
  // 주제 = 주장에서 수를 뺀 나머지 말
  let topicText = claim;
  // 수에 붙은 조사·어미("2,000원인", "158석이다")도 함께 걷어 낸다.
  for (const q of [...claimed].reverse()) {
    topicText = `${topicText.slice(0, q.start)} ${topicText.slice(q.end).replace(/^[가-힣]+/, "")}`;
  }
  /** 지면 문장을 그대로 옮긴 주장인지 볼 때 쓰는 문자열 */
  const quoted = compactOf(claim).length >= 8 ? compactOf(claim) : "\u0000";
  // 수치가 든 주장에서는 문장 끝 서술어의 무게를 줄인다(analyze 의 설명 참고).
  const an = analyze(topicText, claimed.length > 0);
  const terms = an.stems.filter((s) => s.length >= 2);

  const answer = (
    verdict: Verdict,
    lead: string,
    details: string[],
    evidenceTitle: string,
    evidence: Unit[],
    marks: string[] = [],
  ): FactAnswer => ({
    kind: "fact",
    verdict,
    claim,
    lead,
    details,
    evidenceTitle,
    evidence: evidence.slice(0, 3).map(evidenceOf),
    terms: [...marks, ...terms],
    auto,
    say: `이 지면 기준으로 ${VERDICT_LABEL[verdict]}입니다. ${lead}`,
  });

  if (an.features.length === 0) {
    return answer(
      "unknown",
      "무엇에 관한 주장인지 알기 어려워요. ‘유령 국민은 14만 명이다’처럼 대상과 수치를 함께 말씀해 주시면 지면에서 확인해 드릴게요.",
      [],
      "",
      [],
    );
  }

  // 같은 주제를 다루는 문장 고르기. 원고 준비 중인 기사는 근거로 쓰지 않는다.
  const { docs } = INDEX;
  const docCov = docs.map((d) => (d.pending ? 0 : coverage(an, d.head)));
  interface Cand {
    unit: Unit;
    cov: number;
    topic: number;
  }
  const scored: Cand[] = [];
  for (const unit of INDEX.units) {
    if (docs[unit.doc].pending) continue;
    const cov = coverage(an, unit.compact);
    const dc = docCov[unit.doc];
    // 제목·부제·요약은 그 기사의 주제를 대표하므로, 기사가 주제와 맞으면 가산한다.
    // (요약 문장은 주장의 낱말을 되풀이하지 않아도 그 기사의 핵심 수치를 담고 있어 견줄 대상에 넣는다.)
    const topic = cov + 0.6 * dc + (unit.kind !== "body" && unit.kind !== "heading" && dc >= 0.5 ? 0.45 : 0);
    if (topic > 0) scored.push({ unit, cov, topic });
  }
  scored.sort(
    (a, b) => b.topic - a.topic || KIND_RANK[a.unit.kind] - KIND_RANK[b.unit.kind] || a.unit.order - b.unit.order,
  );
  const cands = scored.filter((c) => c.topic >= 0.75 || c.unit.compact.includes(quoted)).slice(0, 60);
  /** 가까운 문장 두 개. 제목보다 문장을 앞세운다. */
  const sentencesOf = (list: Cand[]): Unit[] => {
    const body = list.filter((c) => c.unit.kind !== "title");
    return (body.length > 0 ? body : list).slice(0, 2).map((c) => c.unit);
  };
  const nearby = scored.filter((c) => c.cov >= 0.4).slice(0, 2).map((c) => c.unit);

  if (cands.length === 0) {
    return answer(
      "unknown",
      "이 주장과 같은 주제를 다룬 문장을 지면에서 찾지 못했어요. 지면에 없는 내용은 맞다, 틀리다 말씀드릴 수 없습니다.",
      [],
      nearby.length > 0 ? "판정 근거는 아니지만 가장 가까운 문장" : "",
      nearby,
    );
  }

  // 수치가 없는 주장: 거의 같은 문장이 지면에 있을 때만 일치로 본다.
  const numbered = claimed.filter((q) => q.unit !== "" || claimed.length === 1);
  if (numbered.length === 0) {
    const best = [...scored].sort((a, b) => b.cov - a.cov)[0];
    if (best.cov >= 0.92 && an.features.length >= 4) {
      return answer("match", "지면에 거의 같은 문장이 실려 있어요.", [], "판정 근거 문장", [best.unit]);
    }
    return answer(
      "unknown",
      "저는 문장 속 수치를 견주어 판정하는데, 이 주장에는 견줄 수치가 없어요. 같은 주제를 다룬 지면의 문장을 보여 드릴 테니 직접 견주어 보세요.",
      [],
      "판정 근거는 아니지만 가장 가까운 문장",
      sentencesOf(cands),
    );
  }

  // 주장한 수마다 같은 단위의 지면 수치와 견준다.
  const details: string[] = [];
  const evidence: Unit[] = [];
  const marks: string[] = [];
  const pushEvidence = (u: Unit) => {
    if (!evidence.includes(u)) evidence.push(u);
  };
  let matched = 0;
  let differed = 0;

  /**
   * "12월 17일"처럼 달과 날을 함께 말했는데 지면에는 "지난 17일"·"이달 4일"처럼 달 없이 적힌 경우.
   * 이 지면은 12월 20일자이므로 ‘지난 ○일’·‘이달 ○일’은 12월이다. 그 밖의 달 없는 날짜("이틀 뒤인 16일")는
   * 앞 문장의 달을 잇는 것일 수 있어 추정하지 않는다.
   */
  const thisMonthDay = (month: Quantity): { unit: Unit; raw: string } | null => {
    const day = claimed.find((q) => q.unit === "일" && q.start >= month.end && /^\s*$/.test(claim.slice(month.end, q.start)));
    if (!day || day.value > PAPER_DAY) return null;
    for (const c of cands) {
      for (const q of quantitiesOf(c.unit)) {
        if (q.unit !== "일" || !near(q.value, day.value)) continue;
        const lead = /(지난|이달)\s?$/.exec(c.unit.text.slice(0, q.start));
        if (lead) return { unit: c.unit, raw: `${lead[1]} ${q.raw}` };
      }
    }
    return null;
  };

  for (const cq of numbered) {
    const pairs: { c: Cand; q: Quantity; strong: boolean; rel: ReturnType<typeof relate> }[] = [];
    // 단위를 말하지 않은 수는 값이 같은 지면 수치만 찾는다.
    const wanted = (x: Quantity) => cq.unit === "" || x.unit === cq.unit;
    for (const c of cands) {
      // 지면 문장을 그대로 옮긴 주장이면 그 문장의 수치를 모두 견준다.
      const bound = c.unit.compact.includes(quoted)
        ? quantitiesOf(c.unit).filter(wanted).map((q) => ({ q, strong: true }))
        : boundQuantities(an, c.unit, wanted);
      for (const { q, strong } of bound) pairs.push({ c, q, strong, rel: relate(cq.value, q.value, q.unit) });
    }
    /** 같은 기사에서 q 를 더 자세히 적은 수치(예: 제목 "14만 명" → 본문 "14만 2천여 명") */
    // 앞자리가 같은 줄임("14만" ← "14만 2천")만 인정한다. 올림("30%" ← "29%")은 서로 다른 수치일 수 있다.
    const finerOf = (from: { c: Cand; q: Quantity }) =>
      pairs.find(
        (p) =>
          p.c.unit.doc === from.c.unit.doc &&
          p.q.unit === from.q.unit &&
          isRoundingOf(from.q.value, p.q.value, p.q.unit) &&
          near(floorTo(p.q.value, sigDigits(from.q.value)), from.q.value),
      );

    if (cq.unit !== "" && !pairs.some((p) => p.rel === "exact" || p.rel === "rounded")) {
      // 주제가 가장 잘 맞는 기사의 제목·요약에 같은 수치가 있으면 확인에 쓴다
      // (요약 문장은 주장의 낱말을 되풀이하지 않아도 그 기사의 핵심 수치를 담고 있다).
      const home = cands[0].unit.doc;
      for (const c of scored) {
        if (c.unit.doc !== home || c.unit.kind === "body" || c.unit.kind === "heading" || cands.includes(c)) continue;
        for (const q of quantitiesOf(c.unit)) {
          if (q.unit !== cq.unit) continue;
          const rel = relate(cq.value, q.value, q.unit);
          if (rel === "exact" || rel === "rounded") pairs.push({ c, q, strong: false, rel });
        }
      }
    }
    const exact = pairs.find((p) => p.rel === "exact" && p.strong) ?? pairs.find((p) => p.rel === "exact");
    const rounded = pairs.find((p) => p.rel === "rounded" && p.strong) ?? pairs.find((p) => p.rel === "rounded");
    if (exact) {
      matched += 1;
      pushEvidence(exact.c.unit);
      marks.push(exact.q.raw);
      const finer = finerOf(exact);
      if (finer) {
        pushEvidence(finer.c.unit);
        marks.push(finer.q.raw);
        details.push(`‘${cq.raw}’: 지면에도 같은 수치가 실려 있어요. 더 자세히는 ‘${finer.q.raw}’입니다.`);
      } else {
        details.push(`‘${cq.raw}’: 지면에도 같은 수치가 실려 있어요.`);
      }
      continue;
    }
    if (rounded) {
      matched += 1;
      pushEvidence(rounded.c.unit);
      marks.push(rounded.q.raw);
      details.push(`‘${cq.raw}’: 지면에 실린 ‘${rounded.q.raw}’에 가까운 어림값이라 지면과 맞아요.`);
      continue;
    }
    if (cq.unit === "") {
      details.push(`‘${cq.raw}’: 단위가 없어 견줄 수치를 정하지 못했어요. ‘명’, ‘원’처럼 단위를 함께 말씀해 주세요.`);
      continue;
    }
    if (cq.unit === "월") {
      const bare = thisMonthDay(cq);
      if (bare) {
        pushEvidence(bare.unit);
        marks.push(bare.raw);
        const note = `이 지면은 ${PAPER_MONTH}월 ${PAPER_DAY}일자라서 근거 문장의 ‘${bare.raw}’은 ${PAPER_MONTH}월을 뜻해요.`;
        if (near(cq.value, PAPER_MONTH)) {
          matched += 1;
          details.push(`‘${cq.raw}’: ${note}`);
        } else {
          differed += 1;
          details.push(`‘${cq.raw}’: 지면과 달라요. ${note}`);
        }
        continue;
      }
    }
    // 주제가 가장 잘 맞는 문장(들)의 같은 단위 수치와 견준다. 여럿이면 주장과 가장 가까운 값.
    const usable = pairs.filter((p) => !(p.c.cov < 0.5 && p.c.unit.kind === "body"));
    const lead = usable[0];
    if (!lead) {
      const unitName = cq.unit === "일간" ? "기간(일)" : cq.unit === "연도" ? "연도" : `‘${cq.unit}’`;
      details.push(`‘${cq.raw}’: 같은 주제의 문장에서 견줄 ${unitName} 수치를 찾지 못했어요.`);
      continue;
    }
    const near85 = usable.filter((p) => p.c.topic >= 0.85 * lead.c.topic);
    // 주장의 대상에 바로 붙은 수치가 있으면 그것과 견준다("2027학년도 43% … 수능 위주 전형의 비중은 7%"의 7%).
    const bound = near85.filter((p) => p.strong);
    const pool = bound.length > 0 ? bound : near85;
    const closest = pool.reduce((a, b) =>
      Math.abs(Math.log((b.q.value || 1) / (cq.value || 1))) < Math.abs(Math.log((a.q.value || 1) / (cq.value || 1))) ? b : a,
    );
    if (closest.rel === "finer") {
      pushEvidence(closest.c.unit);
      marks.push(closest.q.raw);
      details.push(`‘${cq.raw}’: 지면에는 ‘${closest.q.raw}’까지만 실려 있어 더 자세한 수치는 확인되지 않아요.`);
      continue;
    }
    differed += 1;
    const finer = finerOf(closest);
    const shown = finer ?? closest;
    if (finer) pushEvidence(finer.c.unit);
    pushEvidence(closest.c.unit);
    // 같은 문장에 견줄 수치가 여럿이면 모두 적는다(가까운 값 하나만 적으면 그것이 지면의 답처럼 읽힌다).
    const raws = finer
      ? [shown.q.raw]
      : [...new Set(pool.filter((p) => p.c.unit === closest.c.unit).sort((a, b) => a.q.start - b.q.start).map((p) => p.q.raw))];
    marks.push(...raws, closest.q.raw);
    details.push(`‘${cq.raw}’: 지면과 달라요. 아래 근거 문장에 실린 수치는 ${raws.map((r) => `‘${r}’`).join(", ")}입니다.`);
  }

  if (differed > 0) {
    return answer(
      "differ",
      "말씀하신 수치가 지면에 실린 수치와 달라요. 아래 근거 문장을 함께 확인해 주세요.",
      details,
      "판정 근거 문장",
      evidence,
      marks,
    );
  }
  if (matched === numbered.length) {
    return answer("match", "말씀하신 수치가 지면에 실린 문장과 맞아요.", details, "판정 근거 문장", evidence, marks);
  }
  const shown = evidence.length > 0 ? evidence : sentencesOf(cands);
  return answer(
    "unknown",
    "같은 주제의 기사는 있지만, 이 수치를 확인해 줄 문장은 지면에서 찾지 못했어요.",
    details,
    evidence.length > 0 ? "확인에 쓴 문장" : "판정 근거는 아니지만 가장 가까운 문장",
    shown,
    marks,
  );
}

/* ───────────────────────── 진입점 ───────────────────────── */

const FACT_PREFIX = /^\s*팩트\s?체크\s*(해\s?줘|해\s?주세요|해\s?봐|부탁해)?\s*[:：,]?\s*/;
const FACT_SUFFIX =
  /\s*(이|가|은|는|이라는데|라는데|이라던데|라던데)?\s*(맞아|맞아요|맞나요|맞습니까|맞지|맞죠|맞니|사실이야|사실이에요|사실인가요|사실이니|사실일까|진짜야|진짜예요|진짜인가요|정말이야|정말인가요)\s*[?？.!]*\s*$/;
const DECLARATIVE = /(다|이다|였다|했다|한다|됐다|있다|이래|래|라던데|라는데|대)\s*[.!]?\s*$/;
const QUESTION = /[?？]|뭐|무엇|몇|얼마|언제|어디|누가|누구|왜|어떻게|알려|찾아|보여|설명|궁금/;

/**
 * 독자의 말을 받아 답을 돌려준다.
 * 글자 입력이 '기사 찾기'로 들어와도 "팩트체크 …"로 시작하거나 "… 맞아?"로 끝나거나
 * 수치를 담은 단정문이면 주장으로 알아듣고 팩트체크로 넘긴다(음성으로 한 번에 말할 수 있게).
 * @param strict 추천 질문 칩처럼 모드가 정해진 물음. 기사 제목("… 1조 원 새 나갔다")을 주장으로 넘기지 않는다.
 */
export function ask(input: string, mode: Mode, strict = false): Answer {
  const text = input.replace(/\s+/g, " ").trim();
  const prefixed = FACT_PREFIX.test(text);
  const suffixed = FACT_SUFFIX.test(text);
  const claim = text
    .replace(FACT_PREFIX, "")
    .replace(FACT_SUFFIX, "")
    .replace(/^["“”'‘’]+|["“”'‘’.!]+$/g, "")
    // "…산다는데 맞아?" → "…산다"
    .replace(/(다|라)(는데|던데)$/, "$1")
    .trim();

  if (mode === "fact") return factCheck(claim || text, false);
  if (strict) return search(text);
  if (prefixed || suffixed) return factCheck(claim || text, false);
  if (DECLARATIVE.test(text) && !QUESTION.test(text) && parseQuantities(text).some((q) => q.unit !== "")) {
    return factCheck(claim || text, true);
  }
  return search(text);
}

/* ───────────────────────── 추천 질문 ───────────────────────── */

function shorten(title: string, max: number): string {
  const first = title.split(/…|\.\.\./)[0].trim() || title;
  if (first.length <= max) return first;
  // 낱말 중간에서 끊지 않는다.
  const cut = first.slice(0, max + 1);
  const at = cut.lastIndexOf(" ");
  return `${(at >= max / 2 ? cut.slice(0, at) : first.slice(0, max)).replace(/[,·\s]+$/, "")}…`;
}

const DEFAULT_CHIPS: Chip[] = [
  { label: "연금런이 뭐야?", query: "연금런이 뭐야?", mode: "search" },
  { label: "달기지에는 몇 명이 있어?", query: "달기지에는 몇 명이 있어?", mode: "search" },
  { label: "팩트체크: 태양폭풍으로 데이터센터가 3시간 멈췄다", query: "태양폭풍으로 데이터센터가 3시간 멈췄다", mode: "fact" },
  { label: "태양폭풍 때 무슨 일이 있었어?", query: "태양폭풍 때 무슨 일이 있었어?", mode: "search" },
];

/** 지금 보고 있는 페이지에 맞춘 추천 질문. 기사 페이지에서는 그 기사와 관련기사를 중심으로 만든다. */
export function suggest(pathname: string): Chip[] {
  const article = /\/article\/([^/]+)/.exec(pathname)?.[1];
  if (article) {
    const meta = ARTICLES.find((a) => a.slug === article);
    if (meta) {
      const chips: Chip[] = meta.keywords
        .slice(0, 2)
        .map((k) => ({ label: `‘${k}’ 기사 찾아 줘`, query: `${k} 기사 찾아 줘`, mode: "search" as const }));
      // 이 기사에 실린 수치 한 문장을 팩트체크 예시로 권한다(지면 문장 그대로).
      const doc = INDEX.docs.findIndex((d) => d.id === article);
      const sentences = INDEX.units.filter(
        (u) => u.doc === doc && u.kind !== "title" && u.kind !== "heading" && u.text.length <= 90,
      );
      const withUnit = (units: string[] | null) =>
        sentences.filter((u) => quantitiesOf(u).some((q) => (units ? units.includes(q.unit) : q.unit !== "")));
      // 사람·돈·비율처럼 견주기 쉬운 수치를 먼저, 없으면 단위가 붙은 아무 수치나 고른다.
      const main = withUnit(["명", "원", "석", "건", "%", "배"]);
      const samples = main.length > 0 ? main : withUnit(null);
      // 칩에 통째로 들어가는 짧은 문장을 먼저 고른다.
      const sample = samples.find((u) => u.text.length <= 36) ?? samples[0];
      if (sample) chips.push({ label: `팩트체크: ${shorten(sample.text, 36)}`, query: sample.text, mode: "fact" });
      for (const ref of resolveRefs(meta.related).slice(0, 2)) {
        chips.push({ label: `관련: ${shorten(ref.title, 20)}`, query: ref.title, mode: "search" });
      }
      return chips;
    }
  }

  const section = /\/section\/([^/]+)/.exec(pathname)?.[1];
  if (section) {
    const items = itemsOf(section as Parameters<typeof itemsOf>[0]).slice(0, 4);
    if (items.length > 0) {
      return items.map((i) => ({ label: shorten(i.title, 22), query: i.title, mode: "search" as const }));
    }
  }

  if (/\/top10(\/|$)/.test(pathname)) {
    const chips: Chip[] = TOP10.slice(0, 3)
      .filter((a) => a.keywords.length > 0)
      .map((a) => ({ label: `‘${a.keywords[0]}’ 기사 찾아 줘`, query: `${a.keywords[0]} 기사 찾아 줘`, mode: "search" as const }));
    return [...chips, DEFAULT_CHIPS[2]];
  }

  return DEFAULT_CHIPS;
}
