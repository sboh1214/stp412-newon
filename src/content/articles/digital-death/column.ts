/**
 * 칼럼 삽화에 쓰는 문구. 전부 칼럼 본문(body.ts)과 참고 자료 표에 있는 내용을 정리한 것이고,
 * 새 사실·수치는 넣지 않았다. 본문 문장은 body.ts 에 그대로 있고 여기서는 고치지 않는다.
 * (작은따옴표는 원고와 같은 곧은 따옴표를 쓴다.)
 *
 * kind 는 참고 자료 표의 구분을 따른다.
 *   real    = 표에서 '실제'로 적은 자료
 *   fiction = 2040년 지면을 위한 가상 설정
 *   claim   = 필자의 주장·제안(사실 자료가 아님)
 */
export type FactKind = "real" | "fiction" | "claim";

export interface Fact {
  kind: FactKind;
  text: string;
  /** 참고 자료 표의 출처(실제 자료일 때) */
  source?: string;
}

/** 본문 중간의 큰 인용. text 는 본문 문장 그대로이며, 그 문장이 든 문단 앞에 놓는다. */
export const pullQuotes: string[] = [
  "보험사 AI 사건이 보여 줬듯, 정말 무서운 것은 원본이 아니라 원본을 먹고 자란 판단이다.",
  "잊혀질 권리는 결국 내 데이터의 처음과 끝을 내가 설계할 권리다.",
];

/** 삽화가 들어갈 자리: 이 소제목(h2) 앞에 놓는다. */
export const figureBefore = {
  where: "돌려받을 절차가 없다",
  flow: "맡아 둔 데이터에는 돌려줄 날이 있다",
} as const;

/* ───────── 삽화 1: 사진 한 장이 사는 곳 ───────── */

export type StepKey = "original" | "replicas" | "index" | "ai";

/** 칼럼이 '지워 주세요'라는 요구에 들어가야 한다고 적은 것. 1번은 원본을 내리는 일, 2~4번은 칼럼의 세 가지 확인. */
export const deleteSteps: { key: StepKey; label: string }[] = [
  { key: "original", label: "원본 게시물을 내린다" },
  { key: "replicas", label: "모든 복제본과 백업에 묘비가 닿았는지 확인한다" },
  { key: "index", label: "검색과 추천 색인에서 빠졌는지 확인한다" },
  { key: "ai", label: "그 영상으로 학습한 AI가 더는 그 영향을 쓰지 않는지 확인한다" },
];

export interface Place {
  key: string;
  name: string;
  /** 이 단계를 켜야 '확인됨'이 된다. 없으면 칼럼이 확인 항목으로 따로 적지 않은 곳. */
  step?: StepKey;
  /** 단계를 켰을 때의 표시. 기본은 '확인됨'. */
  doneLabel?: string;
  facts: Fact[];
}

export const places: Place[] = [
  {
    key: "original",
    name: "원본 게시물",
    step: "original",
    doneLabel: "내림",
    facts: [{ kind: "claim", text: "원본 게시물을 내리는 것만으로는 삭제가 끝나지 않는다." }],
  },
  {
    key: "replicas",
    name: "복제본과 백업",
    step: "replicas",
    facts: [
      {
        kind: "real",
        source: "Apache Cassandra 문서",
        text: "분산 데이터베이스는 삭제 요청이 와도 데이터를 바로 없애지 않고 '지워졌다'는 표시인 툼스톤, 우리말로 묘비를 남긴다. 이 묘비가 모든 복제본에 닿기 전에 정리되면 지운 데이터가 되살아나기도 한다.",
      },
    ],
  },
  {
    key: "index",
    name: "검색·추천 색인",
    step: "index",
    facts: [{ kind: "claim", text: "검색과 추천 색인에서 빠졌는지 확인돼야 한다." }],
  },
  {
    key: "broker",
    name: "데이터 중개업체의 사본",
    facts: [
      {
        kind: "claim",
        text: "칼럼이 사진이 사는 곳으로 꼽았다. 확인해야 할 것으로 든 세 가지에는 따로 적지 않아, 이 그림에서는 어느 단계와도 잇지 않았다.",
      },
    ],
  },
  {
    key: "ai",
    name: "그 영상으로 학습한 AI",
    step: "ai",
    facts: [
      {
        kind: "real",
        source: "Bourtoule 외(2019)",
        text: "모델이 이미 학습한 데이터는 표의 한 줄처럼 지울 수 없어, 그 영향을 없애려면 보통 처음부터 다시 학습시켜야 한다. 이 비용을 줄이려는 '기계 망각' 연구가 2019년 나왔다.",
      },
      { kind: "fiction", text: "2040년에도 이 문제는 완전히 풀리지 않았다." },
    ],
  },
];

/* ───────── 삽화 2: 유년 기록 반환제 ───────── */

/** 칼럼에 적힌 절차만 순서대로 옮겼다. */
export const flowSteps: { title: string; text: string }[] = [
  {
    title: "올릴 때",
    text: "미성년자가 나오는 기록에는 부모가 올렸더라도 처음부터 '반환일'을 붙여 둔다.",
  },
  {
    title: "반환일",
    text: "본인이 성인이 되는 날 그 기록의 통제권이 자동으로 본인에게 넘어간다. 플랫폼은 얼굴 인식으로 찾은 기록 목록을 본인에게 건넨다.",
  },
  {
    title: "본인의 선택",
    text: "본인은 하나하나 '남김', '비공개', '삭제'를 고른다.",
  },
  {
    title: "삭제 영수증",
    text: "삭제를 고른 기록은 정해진 기한 안에 모든 복제본과 색인, AI 학습 데이터에서 빠져야 하고, 플랫폼은 그 과정을 적은 '삭제 영수증'을 발급해야 한다.",
  },
];

export type Choice = "keep" | "private" | "delete";

export const choices: { key: Choice; label: string }[] = [
  { key: "keep", label: "남김" },
  { key: "private", label: "비공개" },
  { key: "delete", label: "삭제" },
];

/** 예시 기록. 이름은 칼럼에 나온 기록 종류(사진, 떼쓰기 쇼츠, 육아 브이로그 영상)에서만 가져왔다. */
export const sampleRecords: { key: string; name: string }[] = [
  { key: "photo", name: "소셜미디어에 올린 사진" },
  { key: "shorts", name: "떼쓰기 쇼츠" },
  { key: "vlog", name: "육아 브이로그 영상" },
];

/** 삭제를 고른 기록이 빠져야 하는 곳(칼럼 문장 그대로의 세 곳). */
export const receiptTargets: string[] = ["모든 복제본", "색인", "AI 학습 데이터"];
