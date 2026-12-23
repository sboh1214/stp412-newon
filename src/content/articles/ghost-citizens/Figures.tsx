"use client";

import { Fragment, useState } from "react";
import { FigureFrame } from "@/components/charts/FigureFrame";
import { useElementSize, type Size } from "@/lib/useElementSize";
import styles from "./figures.module.css";

/*
 * 팀 인터랙티브 시안(유령 국민)의 그림과 도구를 지면 부품으로 옮긴 것.
 * 수치·라벨·설명문·계산식은 시안 그대로다. 색만 지면 토큰에 맞췄다
 * (시안의 인장 빨강 → var(--warn), 점선 사람 회색 → var(--soft)).
 */

/* ───────── 머리 그림: 주민등록표 위의 사람들 ───────── */

/** 14명 가운데 점선(서류 위에만 있는 사람)으로 그리는 자리 */
const GHOST_SEATS = [2, 5, 6, 9, 12];
const TONES = ["var(--deep)", "var(--soft)", "var(--ink)"];

function Person({ x, y, ghost, tone }: { x: number; y: number; ghost: boolean; tone: string }) {
  return (
    <g
      transform={`translate(${x} ${y})`}
      fill={ghost ? "none" : tone}
      fillOpacity={ghost ? undefined : 0.85}
      stroke={ghost ? "var(--soft)" : undefined}
      strokeWidth={ghost ? 2.5 : undefined}
      strokeDasharray={ghost ? "6 5" : undefined}
    >
      <rect x={-9} y={-44} width={8} height={44} rx={3} />
      <rect x={1} y={-44} width={8} height={44} rx={3} />
      <rect x={-17} y={-112} width={34} height={74} rx={13} />
      <circle cx={0} cy={-128} r={14} />
    </g>
  );
}

export function GhostHero() {
  const [ref, size] = useElementSize<HTMLDivElement>();
  // 그림 높이를 320 단위로 고정하고, 폭은 컨테이너 비율만큼 쓴다(좁은 화면에서 인장이 잘리지 않도록).
  const VH = 320;
  const scale = size.height > 0 ? size.height / VH : 1;
  const VW = size.width > 0 ? size.width / scale : 0;
  const step = 78;
  const count = Math.max(3, Math.floor((VW - 100) / step) + 1);
  const x0 = (VW - (count - 1) * step) / 2;
  const heads = [
    { text: "성명", at: 40 / 1200 },
    { text: "전입일", at: 300 / 1200 },
    { text: "전입 사유", at: 560 / 1200 },
    { text: "세대주와의 관계", at: 860 / 1200 },
  ];
  const headSize = Math.max(15, 11 / scale);
  const seatX = (i: number) => x0 + i * step + (i % 2 ? 6 : 0);
  // 인장은 시안의 자리(폭의 905/1200)에서 가장 가까운 점선 사람 위에 찍는다.
  // 속이 찬 사람 위에 찍히면 붉은 글자가 묻혀 읽기 어렵다.
  const sealTarget = Math.min(VW - 75, VW * (905 / 1200));
  const ghostXs = Array.from({ length: count }, (_, i) => i)
    .filter((i) => GHOST_SEATS.includes(i % 14) && seatX(i) >= 62 && seatX(i) <= VW - 62)
    .map(seatX);
  const sealX = ghostXs.length
    ? ghostXs.reduce((best, x) => (Math.abs(x - sealTarget) < Math.abs(best - sealTarget) ? x : best))
    : sealTarget;

  return (
    <div className={styles.hero}>
      <div className={styles.keys}>
        <div>
          <strong>14만 2천여 명</strong>
          <span>서류로만 살아 있던 명의</span>
        </div>
        <div>
          <strong>1조 400억 원</strong>
          <span>부정 수급액</span>
        </div>
        <div>
          <strong>3년</strong>
          <span>2037.1~2040.1 전입</span>
        </div>
      </div>
      <div
        ref={ref}
        className={styles.heroArt}
        role="img"
        aria-label="주민등록표 줄 위에 선 사람들 가운데 일부가 속이 빈 점선 윤곽으로 그려진 일러스트"
      >
        {VW > 0 ? (
          <svg viewBox={`0 0 ${VW} ${VH}`} aria-hidden="true">
            <g stroke="var(--line)" strokeWidth={1.5}>
              {[70, 120, 170, 220].map((y) => (
                <line key={y} x1={0} y1={y} x2={VW} y2={y} />
              ))}
            </g>
            <g fill="var(--soft)" fontSize={headSize} fontWeight={600} opacity={0.7}>
              {heads.map((h) => (
                <text key={h.text} x={Math.max(16, VW * h.at)} y={58}>
                  {h.text}
                </text>
              ))}
            </g>
            <rect x={0} y={282} width={VW} height={38} fill="var(--mute)" opacity={0.5} />
            {Array.from({ length: count }, (_, i) => (
              <Person
                key={i}
                x={seatX(i)}
                y={282 + (i % 3) * 2}
                ghost={GHOST_SEATS.includes(i % 14)}
                tone={TONES[i % TONES.length]}
              />
            ))}
            <g transform={`translate(${sealX} 150) rotate(-12)`}>
              <circle r={54} fill="none" stroke="var(--warn)" strokeWidth={5} />
              <circle r={45} fill="none" stroke="var(--warn)" strokeWidth={2} />
              <text textAnchor="middle" y={-4} fontSize={19} fontWeight={800} fill="var(--warn)">
                실거주
              </text>
              <text textAnchor="middle" y={20} fontSize={19} fontWeight={800} fill="var(--warn)">
                확인 불가
              </text>
            </g>
          </svg>
        ) : null}
      </div>
    </div>
  );
}

/* ───────── 인포그래픽 1: 타임라인 ───────── */

const TL: { date: string; label: string; title: string; text: string }[] = [
  {
    date: "2037.1",
    label: "첫 전입",
    title: "첫 명의 도용 전입",
    text: "해외로 떠난 뒤 연락이 끊긴 고령자 명의로 첫 온라인 전입신고가 이뤄진다. 이후 3년간 이런 전입이 해마다 늘었다.",
  },
  {
    date: "2039.6",
    label: "현 정부 출범",
    title: "정부 교체",
    text: "현 정부가 출범한다. 도용된 명의의 전입은 이후에도 7개월가량 이어졌다.",
  },
  {
    date: "2039.12",
    label: "예산 확정",
    title: "행정망 보안 예산 삭감",
    text: "현 정부의 첫 예산에서 행정망 보안 예산이 줄었다. 야당은 이를 이상 징후 방치의 근거로 든다.",
  },
  {
    date: "2040.1",
    label: "경찰 수사",
    title: "첫 단서",
    text: "경기북부경찰청이 지역화폐 '깡' 조직을 수사하다 결제 명의자 수백 명의 실거주가 확인되지 않는 점을 파악했다.",
  },
  {
    date: "2040.3.12",
    label: "전수조사 발표",
    title: "14만 2천여 명",
    text: "행정안전부가 실제 거주와 생존이 확인되지 않은 인물 14만 2천여 명, 5만 1천여 가구를 발표했다.",
  },
  {
    date: "2040.4",
    label: "국정원·총선",
    title: "안보 문제로 번지다",
    text: "국정원이 조사에 착수했다. 사태는 총선에서도 쟁점이 됐다.",
  },
  {
    date: "2040.6~8",
    label: "국정조사",
    title: "보고서 채택 무산",
    text: "총선 직후 야당 주도로 국정조사가 열렸지만 여야는 결과보고서에 합의하지 못했다.",
  },
  {
    date: "2040.10",
    label: "국정감사",
    title: '"북 연계 조직 개입"',
    text: "국정원이 자금 흐름과 민통선 출입증 사용 기록을 근거로 북한 연계 조직 개입을 보고했다. 북한은 날조라고 반발했다.",
  },
  {
    date: "2040.12.20",
    label: "오늘",
    title: "공방 계속",
    text: "배후의 실체도, 책임의 소재도 아직 가려지지 않았다.",
  },
];

export function GhostTimeline() {
  const [cur, setCur] = useState(4);
  const now = TL[cur];
  return (
    <div>
      <ol className={styles.track}>
        {TL.map((e, i) => (
          <li key={e.date}>
            <button type="button" aria-pressed={i === cur} onClick={() => setCur(i)}>
              <span className={styles.dot} aria-hidden="true" />
              <span className={styles.yr}>{e.date}</span>
              <span className={styles.lb}>{e.label}</span>
            </button>
            {/* 좁은 화면에서는 고른 시점 바로 아래에 설명을 편다 */}
            {i === cur ? (
              <div className={styles.inlineDetail}>
                <strong>{e.title}</strong>
                <p>{e.text}</p>
              </div>
            ) : null}
          </li>
        ))}
      </ol>
      <div className={styles.detail} aria-live="polite">
        <h3>{now.title}</h3>
        <p>{now.text}</p>
      </div>
    </div>
  );
}

/* ───────── 인터랙티브 1: 전산 대조 실습 ───────── */

interface Resident {
  /** 이름 */ n: string;
  /** 나이 */ a: number;
  /** 호수 */ h: string;
  /** 등록 */ r: string;
  /** 진료 */ m: string;
  /** 출입국 */ x: string;
  /** 결제 */ c: string;
  /** 급여 */ b: string;
  /** 유령 여부 */ g: boolean;
}

const RESIDENTS: Resident[] = [
  { n: "박○수", a: 63, h: "101호", r: "국내 전입 (2009)", m: "최근 1년 12회", x: "—", c: "교통카드 매일 사용", b: "기본소득", g: false },
  { n: "이○자", a: 81, h: "102호", r: "온라인 전입 (2038.4), 거주불명 해제", m: "2031년 이후 없음", x: "2031.5 출국, 입국 기록 없음", c: "지역화폐만, 같은 가맹점 반복", b: "기초연금·기본소득", g: true },
  { n: "김○옥", a: 74, h: "102호", r: "온라인 전입 (2038.4), 거주불명 해제", m: "2034년 이후 없음", x: "2034.9 출국, 입국 기록 없음", c: "지역화폐만, 같은 가맹점 반복", b: "기초연금·기본소득", g: true },
  { n: "최○희", a: 79, h: "103호", r: "국내 전입 (1998)", m: "최근 1년 31회", x: "—", c: "교통카드 주 2회", b: "기본소득·기초연금", g: false },
  { n: "정○민", a: 72, h: "201호", r: "온라인 전입 (2039.11), 거주불명 해제", m: "최근 1년 1회", x: "2033.2 출국, 2039.11 인천공항 입국", c: "카드·교통 다양", b: "기초연금·기본소득", g: false },
  { n: "강○훈", a: 68, h: "202호", r: "온라인 전입 (2037.9), 거주불명 해제", m: "2030년 이후 없음", x: "2030.3 출국, 입국 기록 없음", c: "지역화폐만, 가맹점 3곳 반복", b: "기초연금·기본소득", g: true },
  { n: "강○례", a: 66, h: "202호", r: "온라인 전입 (2039.2), 거주불명 해제", m: "2029년 이후 없음", x: "2029.7 출국, 입국 기록 없음", c: "지역화폐만, 가맹점 3곳 반복", b: "기초연금·기본소득", g: true },
  { n: "윤○호", a: 27, h: "203호", r: "국내 전입 (2036)", m: "최근 1년 3회", x: "2040.1 출국·입국", c: "교통카드 매일 사용", b: "기본소득", g: false },
  { n: "한○진", a: 85, h: "301호", r: "온라인 전입 (2038.12), 거주불명 해제", m: "2032년 이후 없음", x: "2032.4 출국, 입국 기록 없음", c: "지역화폐만", b: "기초연금·기본소득", g: true },
];

const VERDICT_IDLE = "아직 대조 전입니다.";

/** 전산 대조 결과 문장 (시안의 판정 문구 그대로) */
function verdictOf(marked: number[]) {
  const ghosts = RESIDENTS.filter((p) => p.g).length;
  const hit = marked.filter((i) => RESIDENTS[i].g).length;
  const wrong = marked.filter((i) => !RESIDENTS[i].g);
  let msg = `유령 ${ghosts}명 가운데 ${hit}명을 찾았습니다.`;
  if (wrong.length) {
    msg += ` 실존 주민 ${wrong.map((i) => RESIDENTS[i].n).join(", ")} 님을 잘못 의심했습니다.`;
    if (wrong.some((i) => RESIDENTS[i].n === "정○민")) {
      msg += " 정○민 님처럼 오래 해외에 있다가 최근 돌아와 거주불명을 푼 실존 주민도 있어, 기록이 적다는 것만으로는 유령이라 단정할 수 없습니다. 정○민 님에게는 입국 기록이 있습니다.";
    }
  } else if (hit === ghosts) {
    msg += " 출국한 뒤 돌아온 기록이 없는데 국내 주소로 전입하고, 수년째 진료 없이 지역화폐로만 결제한 사람들이 유령이었습니다.";
  }
  return msg;
}

export function ResidentCheck() {
  const [marked, setMarked] = useState<number[]>([]);
  const [done, setDone] = useState(false);

  const toggle = (i: number) => {
    if (done) return;
    setMarked((prev) => (prev.includes(i) ? prev.filter((k) => k !== i) : [...prev, i].sort((a, b) => a - b)));
  };

  return (
    <div className={styles.hunt}>
      <div className={styles.cards}>
        {RESIDENTS.map((p, i) => {
          const on = marked.includes(i);
          return (
            <button
              key={p.n}
              type="button"
              className={styles.rc}
              data-resident={i}
              aria-pressed={on}
              aria-disabled={done}
              onClick={() => toggle(i)}
            >
              <span className={styles.nm}>
                {p.n} ({p.a}세)<span>{p.h}</span>
              </span>
              <span className={styles.rows}>
                <span className={styles.k}>등록</span>
                <span>{p.r}</span>
                <span className={styles.k}>진료</span>
                <span>{p.m}</span>
                <span className={styles.k}>출입국</span>
                <span>{p.x}</span>
                <span className={styles.k}>결제</span>
                <span>{p.c}</span>
                <span className={styles.k}>급여</span>
                <span>{p.b}</span>
              </span>
              <span className={styles.foot}>
                <span className={styles.flag}>{on ? "의심 표시함" : ""}</span>
                {/* 확인란: 대조 전에는 빈 점선 원, 대조 뒤에는 인장 */}
                <span className={`${styles.stamp} ${done ? (p.g ? styles.bad : styles.ok) : ""}`}>
                  {done ? (
                    p.g ? (
                      <>
                        실체
                        <br />
                        없음
                      </>
                    ) : (
                      <>
                        실거주
                        <br />
                        확인
                      </>
                    )
                  ) : null}
                </span>
              </span>
            </button>
          );
        })}
      </div>
      <div className={styles.hbar}>
        <button type="button" className={styles.btn} data-action="check" onClick={() => setDone(true)}>
          전산 대조하기
        </button>
        <button
          type="button"
          className={`${styles.btn} ${styles.btnGhost}`}
          data-action="reset"
          onClick={() => {
            setMarked([]);
            setDone(false);
          }}
        >
          다시 하기
        </button>
        <span className={styles.cnt}>의심 표시 {marked.length}명</span>
      </div>
      <div className={styles.verdict} aria-live="polite">
        {done ? verdictOf(marked) : VERDICT_IDLE}
      </div>
    </div>
  );
}

/* ───────── 인포그래픽 2: 1조 400억 원의 구성 ───────── */

/** s = 칸이 좁아 막대 위에는 줄여 적는 이름(금액은 아래 설명 칸과 aria-label 에서 읽힌다) */
const MONEY: { k: string; s?: string; v: number; c: string; d: string }[] = [
  {
    k: "기초연금",
    v: 6900,
    c: "var(--teal)",
    d: "65세 이상 명의 약 10만 개로 매달 받은 기초연금(월 40만 원 안팎 가정). 현금으로 지급돼 차명 계좌를 거쳐 빠져나갔다.",
  },
  {
    k: "기본소득",
    v: 2700,
    c: "var(--teal-2)",
    d: "되살린 명의 14만여 개로 매달 지역화폐로 받은 기본소득. 위장 가맹점 수십 곳에서 결제하는 방식으로 현금화됐다.",
  },
  {
    k: "각종 수당",
    s: "수당",
    v: 800,
    c: "var(--mute)",
    d: "에너지 바우처, 노인 교통비 등 고령자에게 지급되는 각종 수당. 명의마다 금액은 작았지만 3년간 쌓였다.",
  },
];
const MONEY_TOTAL = MONEY.reduce((s, x) => s + x.v, 0);
/** 억 원 단위 금액 표기. 10400 → "1조 400억" */
const eok = (v: number) =>
  v >= 10000 ? `${Math.floor(v / 10000)}조 ${(v % 10000).toLocaleString("ko-KR")}억` : `${v.toLocaleString("ko-KR")}억`;
const share = (v: number) => Math.round((v / MONEY_TOTAL) * 100);

export function MoneyBreakdown() {
  const [cur, setCur] = useState(0);
  const now = MONEY[cur];
  return (
    <div className={styles.mgrid}>
      <div>
        <div className={styles.stack} role="group" aria-label="부정 수급액 항목">
          {MONEY.map((x, i) => (
            <button
              key={x.k}
              type="button"
              className={x.s ? styles.slim : undefined}
              aria-pressed={i === cur}
              aria-label={x.s ? `${x.k} ${eok(x.v)} 원, ${share(x.v)}%` : undefined}
              style={{ flex: `${x.v} 1 0`, background: x.c }}
              onClick={() => setCur(i)}
            >
              {x.s ?? x.k}
              <span>
                {x.s ? null : `${eok(x.v)} 원 · `}
                {share(x.v)}%
              </span>
            </button>
          ))}
        </div>
        <div className={styles.scale} aria-hidden="true">
          <span>0</span>
          <span style={{ left: `${(5000 / MONEY_TOTAL) * 100}%` }}>5,000억</span>
          <span>{eok(MONEY_TOTAL)} 원</span>
        </div>
        <div className={styles.mdet} aria-live="polite">
          <h3>
            {now.k} · 약 {eok(now.v)} 원 ({share(now.v)}%)
          </h3>
          <p>{now.d}</p>
        </div>
      </div>
      <div className={styles.kp}>
        <div>
          <strong>66%</strong>
          <span>65세 이상 명의로 받아 간 기초연금 비중</span>
        </div>
        <div>
          <strong>약 2,040만 원</strong>
          <span>유령 가구 1곳당 평균 수급액 (1조 400억 원 ÷ 5만 1천여 가구)</span>
        </div>
        <div>
          <strong>약 10만 명</strong>
          <span>기초연금을 받아 간 65세 이상 명의</span>
        </div>
      </div>
    </div>
  );
}

/* ───────── 인포그래픽 3: 공개된 근거, 공개되지 않은 근거 ───────── */

/** kind: end = 국정원 판단이 걸린 마지막 칸, secret = 기밀(빗금) */
interface EvidenceNode {
  label: string;
  text: string;
  kind?: "end" | "secret";
}

const EVIDENCE: { id: string; title: string; arrows: boolean; nodes: EvidenceNode[] }[] = [
  {
    id: "c1",
    title: "근거 1 · 돈의 흐름",
    arrows: true,
    nodes: [
      { label: "도용된 명의의 계좌", text: "기초연금이 들어온 계좌. 되살린 명의로 비대면 개설됐다." },
      { label: "차명 계좌", text: "급여는 곧바로 여러 차명 계좌로 나뉘어 옮겨졌다." },
      {
        label: "해외 장외거래 업자",
        text: "차명 계좌의 돈 일부가 해외 장외거래 업자를 거쳐, 발행사가 동결할 수 없는 역외 디지털자산으로 바뀌었다.",
      },
      {
        label: "북한 연계 조직 세탁 경로",
        text: "국정원은 이 자금이 북한 연계 조직이 써 온 세탁 경로와 겹친다고 보고했다.",
        kind: "end",
      },
    ],
  },
  {
    id: "c2",
    title: "근거 2 · 민간인통제선 출입",
    arrows: true,
    nodes: [
      { label: "접경지역 주소 2천여 명", text: "경기 북부와 강원 접경지역 주소로 되살아난 명의." },
      { label: "민통선 출입 허가 신청", text: "이들 명의로 민간인통제선 출입 허가가 신청됐다." },
      {
        label: "출입증 실제 사용",
        text: "국정원은 이 가운데 일부 명의의 출입증이 실제로 사용된 기록이 확인됐다고 보고했다. 누가 사용했는지는 공개되지 않았다.",
        kind: "end",
      },
    ],
  },
  {
    id: "c3",
    title: "공개되지 않은 근거",
    arrows: false,
    nodes: [
      { label: "기밀", text: "국정원은 증거 상당 부분을 기밀을 이유로 공개하지 않았다.", kind: "secret" },
      { label: "기밀", text: "자금 세탁 경로를 북한 연계 조직의 것으로 판단한 구체적 근거는 공개되지 않았다.", kind: "secret" },
      {
        label: "기밀",
        text: "출입증을 실제 사용한 인물의 신원은 공개되지 않았다. 정치권과 학계 일부는 판단 근거가 충분하지 않다고 지적한다.",
        kind: "secret",
      },
    ],
  },
];

export function EvidenceBoard() {
  const [sel, setSel] = useState<{ key: string; text: string } | null>(null);
  return (
    <div className={styles.ev}>
      {EVIDENCE.map((chain) => (
        <Fragment key={chain.id}>
          <h3>{chain.title}</h3>
          <div className={`${styles.chain} ${chain.arrows ? "" : styles.loose}`}>
            {chain.nodes.map((n, i) => {
              const key = `${chain.id}-${i}`;
              return (
                <Fragment key={key}>
                  {i > 0 && chain.arrows ? (
                    <span className={styles.arr} aria-hidden="true">
                      →
                    </span>
                  ) : null}
                  <button
                    type="button"
                    className={[styles.node, n.kind === "end" ? styles.end : "", n.kind === "secret" ? styles.secret : ""].join(" ")}
                    data-node={key}
                    aria-pressed={sel?.key === key}
                    aria-label={n.kind === "secret" ? `기밀 ${i + 1}` : undefined}
                    onClick={() => setSel({ key, text: n.text })}
                  >
                    {n.label}
                  </button>
                </Fragment>
              );
            })}
          </div>
        </Fragment>
      ))}
      <div className={styles.evd} aria-live="polite">
        {sel ? sel.text : "칸을 눌러 보세요."}
      </div>
    </div>
  );
}

/* ───────── 인포그래픽 4: 같은 그래프, 다른 책임 ───────── */

/** 2037년 1월~2040년 1월, 37개월. 월 전입 수가 첫 달의 3배까지 고르게 늘었다고 가정한 추정(시안의 계산식). */
const MONTH_WEIGHTS = Array.from({ length: 37 }, (_, i) => 1 + (2 * i) / 36);
const WEIGHT_SUM = MONTH_WEIGHTS.reduce((s, x) => s + x, 0);
const REG = MONTH_WEIGHTS.map((w) => (w / WEIGHT_SUM) * 142000);
/** 현 정부 출범 뒤 첫 달(2039년 7월)의 순번 */
const CHANGE = 30;
/** 행정망 보안 예산 삭감(2039년 12월)의 순번 */
const BUDGET = 35;
const AFTER = REG.slice(CHANGE).reduce((s, x) => s + x, 0);
const AFTER_PCT = Math.round((AFTER / 142000) * 100);
const man = (v: number) => `약 ${Math.round(v / 1000) / 10}만 명`;

type LensKey = "all" | "gov" | "opp";

const LENSES: { key: LensKey; name: string; big: string; who: string; quote: string; text: string }[] = [
  {
    key: "all",
    name: "전체",
    big: "14만 2천여 명",
    who: "2037년 1월~2040년 1월",
    quote: "3년 동안 도용 전입은 해마다 늘었다",
    text: "월 전입 수는 첫 달 2천 명 안팎에서 마지막 달 5천 명대로 늘었다. 정부는 이를 장기 거주불명자의 재등록이 늘어난 것으로 판단했다.",
  },
  {
    key: "gov",
    name: "여당의 시각",
    big: `${100 - AFTER_PCT}%`,
    who: "여당",
    quote: '"전 정부의 관리 부실이 낳은 사태"',
    text: `도용된 명의 ${man(142000 - AFTER)}이 현 정부 출범 전에 되살아났다. 비대면 본인확인 기준도 당시 완화됐다.`,
  },
  {
    key: "opp",
    name: "야당의 시각",
    big: `${AFTER_PCT}%`,
    who: "야당",
    quote: '"이상 징후를 방치한 책임은 현 정부에 있다"',
    text: `현 정부 출범 이후에도 ${man(AFTER)}이 더 되살아났다. 그사이 첫 예산에서 행정망 보안 예산이 삭감됐다.`,
  },
];

/** 막대 위에 얹히는 글자가 묻히지 않도록 바탕색 테두리를 두른다 */
const HALO = { paintOrder: "stroke", stroke: "var(--card)", strokeWidth: 4, strokeLinejoin: "round" } as const;

function LensChart({ size, lens }: { size: Size; lens: LensKey }) {
  const { width: W, height: H } = size;
  const narrow = W < 520;
  const l = narrow ? 34 : 44;
  const r = 10;
  const t = 56;
  const b = H - 30;
  const bw = (W - l - r) / REG.length;
  const y = (v: number) => b - (v / 6000) * (b - t);
  const vx = l + CHANGE * bw;
  const bx = l + BUDGET * bw + bw / 2;
  return (
    <>
      {[0, 2000, 4000, 6000].map((v) => (
        <g key={v}>
          <line x1={l} x2={W - r} y1={y(v)} y2={y(v)} stroke="var(--line)" />
          <text x={l - 6} y={y(v) + 4} textAnchor="end" fontSize={12} fill="var(--soft)">
            {v ? `${v / 1000}천` : "0"}
          </text>
        </g>
      ))}
      {REG.map((v, i) => {
        const on = lens === "all" || (lens === "gov" && i < CHANGE) || (lens === "opp" && i >= CHANGE);
        return (
          <rect
            key={i}
            x={l + i * bw + bw * 0.12}
            y={y(v)}
            width={bw * 0.76}
            height={b - y(v)}
            fill={on ? "var(--teal)" : "var(--mute)"}
            opacity={on ? 1 : 0.55}
          />
        );
      })}
      {["2037", "2038", "2039", "2040"].map((yr, k) => (
        <text key={yr} x={l + k * 12 * bw + 2} y={b + 18} fontSize={12} fill="var(--soft)">
          {narrow ? `'${yr.slice(2)}` : yr}
        </text>
      ))}
      <line x1={vx} x2={vx} y1={8} y2={b} stroke="var(--ink)" strokeDasharray="4 4" />
      <text x={vx - 6} y={20} textAnchor="end" fontSize={13} fontWeight={700} fill="var(--ink)" style={HALO}>
        {narrow ? "현 정부" : "현 정부 출범"}
      </text>
      {lens === "opp" ? (
        <>
          <circle cx={bx} cy={y(REG[BUDGET]) - 14} r={6} fill="var(--warn)" />
          <text x={bx} y={y(REG[BUDGET]) - 28} textAnchor="end" fontSize={12} fontWeight={700} fill="var(--warn)" style={HALO}>
            {narrow ? "보안 예산↓" : "보안 예산 삭감"}
          </text>
        </>
      ) : null}
    </>
  );
}

export function BlameLens() {
  const [lens, setLens] = useState<LensKey>("all");
  const now = LENSES.find((x) => x.key === lens) ?? LENSES[0];
  return (
    <div>
      <div className={styles.sw} role="group" aria-label="보기 선택">
        {LENSES.map((x) => (
          <button key={x.key} type="button" data-lens={x.key} aria-pressed={x.key === lens} onClick={() => setLens(x.key)}>
            {x.name}
          </button>
        ))}
      </div>
      <div className={styles.lgrid}>
        <FigureFrame
          height={320}
          tips={false}
          ariaLabel="2037년 1월부터 2040년 1월까지 도용된 명의의 월별 전입 수 막대 그래프"
          render={(size) => <LensChart size={size} lens={lens} />}
        />
        <div className={styles.read} aria-live="polite">
          <strong>{now.big}</strong>
          <div className={styles.who}>{now.who}</div>
          <q>{now.quote}</q>
          <p>{now.text}</p>
        </div>
      </div>
    </div>
  );
}
