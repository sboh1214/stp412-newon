/**
 * NEW:ON 콘텐츠 데이터 모델.
 *
 * - 기사 "글"은 전부 순수 데이터(Block[])로 둔다. 화면 렌더링과 AI 뉴스 사서의
 *   검색 색인이 같은 데이터를 쓴다.
 * - 인터랙티브 요소(그래프·계산기 등)는 각 기사 폴더의 클라이언트 컴포넌트가 맡는다.
 */

export type SectionId =
  | "opinion"
  | "society"
  | "science"
  | "politics"
  | "world"
  | "economy"
  | "entertainment"
  | "sports"
  | "culture";

export interface SectionDef {
  id: SectionId;
  name: string;
  /** 섹션 인덱스 상단에 쓰는 한 줄 소개 */
  blurb: string;
}

/**
 * 본문 블록. text 안에서는 두 가지 인라인 표기만 쓴다.
 *   **굵게**      → <strong>
 *   [3]           → 원고의 출처 각주 번호. 화면에는 그리지 않는다
 */
export type Block =
  | { type: "p"; text: string }
  | { type: "h2"; text: string }
  | { type: "h3"; text: string }
  | { type: "quote"; text: string; cite?: string }
  | { type: "list"; items: string[] }
  | { type: "table"; head: string[]; rows: string[][]; caption?: string }
  | {
      type: "image";
      /** public/ 기준 경로. 예: "/images/pension-queue.jpg" */
      src: string;
      alt: string;
      caption: string;
      width: number;
      height: number;
    }
  | { type: "note"; text: string };

/** 출처 표의 "구분" 값. 실제 = 2026년 12월까지 확인된 자료, 가상 = 2040년 지면을 위한 설정 */
export interface SourceRow {
  n: number;
  claim: string;
  /** 출처 설명. 링크는 links 로 분리한다. */
  source: string;
  links?: { label: string; href: string }[];
  kind: string;
}

export interface ArticleBody {
  /** 스크롤리 앞(또는 일반 기사 전체)에 오는 본문 */
  blocks: Block[];
  /** 스크롤리 기사: i번째 단계의 글. 오른쪽 고정 그래프의 i번째 그림과 짝을 이룬다. */
  steps?: Block[][];
  /** 스크롤리 뒤에 오는 본문 */
  tail?: Block[];
  sources?: SourceRow[];
  /** 출처 표 아래 "추정 근거" 등 부가 설명 */
  sourceNotes?: Block[];
  /** 참고문헌(링크 목록) */
  references?: { label: string; href: string }[];
  /** 출처·참고자료 팝업에 함께 보여 줄 블록(칼럼의 참고 자료 표 등) */
  sourceBlocks?: Block[];
}

export type ArticleKind = "main" | "top10" | "opinion";

export interface ArticleMeta {
  slug: string;
  kind: ArticleKind;
  section: SectionId;
  /** 10대 뉴스 순위 (kind === "top10") */
  rank?: number;
  /** 10대 뉴스 분야 라벨. 예: "정치·사회", "한반도" */
  category?: string;
  title: string;
  subtitle?: string;
  /** 예: "양재빈 기자", "장수영 | 화학공학자" */
  byline: string;
  /** 카드·목록·AI 사서용 요약 (1~3문장) */
  summary: string;
  /** published = 본문 게재, pending = 원고 준비 중(자리만 마련) */
  status: "published" | "pending";
  /** 대표 이미지 (public/ 기준 경로). 없으면 CoverArt 로 대체 */
  cover?: { src: string; alt: string; caption?: string; width: number; height: number };
  /** 관련기사: 기사 slug 또는 섹션 기사 id("society-solo-christmas" 등) */
  related: string[];
  keywords: string[];
}

/** 섹션 인덱스에 실리는 기사(헤드라인 + 요약). 본문이 있는 기사는 articleSlug 로 연결된다. */
export interface SectionItem {
  id: string;
  section: SectionId;
  title: string;
  summary: string;
  articleSlug?: string;
  related?: string[];
  /** 섹션 인덱스에서 기사 옆에 싣는 그림 (public/ 기준 경로) */
  image?: { src: string; alt: string; caption: string; width: number; height: number };
}

export interface PollOption {
  key: string;
  label: string;
  hint?: string;
  /** 2040년 독자 투표 결과(가상 설정값): 득표 수 */
  base: number;
}

export interface PollDef {
  /** localStorage 키에 쓰이는 고유 id */
  id: string;
  question: string;
  description?: string;
  options: PollOption[];
}
