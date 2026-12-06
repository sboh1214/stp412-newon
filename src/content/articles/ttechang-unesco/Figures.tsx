"use client";

import { useState, type KeyboardEvent } from "react";
import { useElementSize } from "@/lib/useElementSize";
import styles from "./figures.module.css";

/*
 * 팀 인터랙티브 시안(ttechang-unesco)의 그림과 도구를 지면 부품으로 옮긴 것.
 * 데이터 값·라벨·설명문·계산식은 시안 그대로다.
 */

/* ───────── 머리 그림: 핵심 숫자 3개 + 객석 일러스트 ───────── */

const KEY_FIGURES: [string, string][] = [
  ["31번째", "한국의 인류무형문화유산"],
  ["1,200여 개", "등재에 동의한 공동체"],
  ["2년 9개월", "신청부터 등재까지"],
];

/* 일러스트 전용 색(응원봉 불빛과 객석 그림자) */
const LIGHT_PINK = "#ff6b95";
const LIGHT_TEAL = "#8fdde2";
const CROWD_SHADES = ["#2b3f47", "#1f3037", "#121d22"];
const WAVES: [number, string, number][] = [
  [300, "#58BFC5", 0.35],
  [250, LIGHT_PINK, 0.45],
  [205, "#58BFC5", 0.6],
  [165, "#ffffff", 0.5],
];

const r1 = (v: number) => Math.round(v * 10) / 10;

interface Person {
  x: number;
  h: number;
  sc: number;
  shade: string;
  stick?: { ax: number; ay: number; color: string };
}

/**
 * 객석 실루엣. 씨앗이 고정된 난수라 서버와 브라우저에서 같은 그림이 나온다
 * (Math.random 을 쓰지 않는다).
 */
function buildCrowd(): Person[] {
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const people: Person[] = [];
  for (let row = 0; row < 3; row++) {
    const y = 250 + row * 30;
    const sc = 1 + row * 0.18;
    for (let x = -20 + row * 14; x < 1230; x += 38 * sc) {
      const h = y + rnd() * 6;
      const up = rnd() < 0.42;
      const person: Person = { x: r1(x), h: r1(h), sc, shade: CROWD_SHADES[row] };
      if (up) {
        const ax = x + (rnd() < 0.5 ? -8 : 8) * sc;
        const ay = h - 62 * sc;
        person.stick = { ax: r1(ax), ay: r1(ay), color: rnd() < 0.6 ? LIGHT_PINK : LIGHT_TEAL };
      }
      people.push(person);
    }
  }
  return people;
}

const CROWD = buildCrowd();

const WAVE_PATHS = WAVES.map(([y, color, opacity], k) => {
  let d = `M-20 ${y}`;
  for (let x = 0; x <= 1240; x += 80) d += ` Q${x + 40} ${y - 26 - k * 6} ${x + 80} ${y}`;
  return { d, color, opacity, width: 3 + k, delay: k * 0.5 };
});

export function CrowdHero() {
  return (
    <div className={styles.heroWrap}>
      <div className={styles.keys}>
        {KEY_FIGURES.map(([value, label]) => (
          <div key={label}>
            <strong>{value}</strong>
            <span>{label}</span>
          </div>
        ))}
      </div>
      <div
        className={styles.hero}
        role="img"
        aria-label="응원봉을 든 객석 실루엣 위로 소리의 물결이 겹겹이 솟아오르는 일러스트"
      >
        <svg viewBox="0 0 1200 320" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
          <defs>
            <radialGradient id="ttechang-stage" cx="50%" cy="0%" r="70%">
              <stop offset="0" stopColor="#58BFC5" stopOpacity={0.55} />
              <stop offset="1" stopColor="#58BFC5" stopOpacity={0} />
            </radialGradient>
            <radialGradient id="ttechang-glow">
              <stop offset="0" stopColor={LIGHT_PINK} />
              <stop offset="1" stopColor={LIGHT_PINK} stopOpacity={0} />
            </radialGradient>
          </defs>
          <rect width={1200} height={320} fill="url(#ttechang-stage)" />
          <g fill="none" strokeLinecap="round">
            {WAVE_PATHS.map((w, k) => (
              <path
                key={k}
                className={styles.wave}
                style={{ animationDelay: `${w.delay}s` }}
                d={w.d}
                stroke={w.color}
                strokeOpacity={w.opacity}
                strokeWidth={w.width}
              />
            ))}
          </g>
          <g>
            {CROWD.map((p, i) => (
              <g key={i}>
                {p.stick ? (
                  <>
                    <line
                      x1={p.x}
                      y1={r1(p.h - 8)}
                      x2={p.stick.ax}
                      y2={r1(p.stick.ay + 14)}
                      stroke={p.shade}
                      strokeWidth={r1(7 * p.sc)}
                      strokeLinecap="round"
                    />
                    <circle cx={p.stick.ax} cy={p.stick.ay} r={r1(16 * p.sc)} fill="url(#ttechang-glow)" opacity={0.7} />
                    <rect
                      x={r1(p.stick.ax - 3 * p.sc)}
                      y={r1(p.stick.ay - 12 * p.sc)}
                      width={r1(6 * p.sc)}
                      height={r1(24 * p.sc)}
                      rx={r1(3 * p.sc)}
                      fill={p.stick.color}
                    />
                  </>
                ) : null}
                <ellipse cx={p.x} cy={r1(p.h + 30 * p.sc)} rx={r1(19 * p.sc)} ry={r1(30 * p.sc)} fill={p.shade} />
                <circle cx={p.x} cy={r1(p.h - 12 * p.sc)} r={r1(12 * p.sc)} fill={p.shade} />
              </g>
            ))}
          </g>
        </svg>
      </div>
    </div>
  );
}

/* ───────── 인포그래픽 1. 추임새에서 떼창까지 ───────── */

interface LineageEvent {
  when: string;
  label: string;
  title: string;
  text: string;
  /** 2040년 지면을 위한 가상 일정 (점선 원) */
  virtual: boolean;
}

const LINEAGE: LineageEvent[] = [
  {
    when: "2003",
    label: "판소리 등재",
    title: "추임새로 완성하는 소리",
    text: "고수와 관객이 \"얼씨구\", \"좋다\" 같은 추임새로 소리꾼의 노래에 끼어들며 판을 함께 완성한다. 2003년 인류무형문화유산에 올랐다.",
    virtual: false,
  },
  {
    when: "2009·2014",
    label: "강강술래·농악",
    title: "메기고 받는 노래",
    text: "한 사람이 앞소리를 메기면 여럿이 뒷소리를 받는 강강술래(2009년 등재), 마을이 함께 어울리는 농악(2014년 등재)도 함께 부르고 노는 전통이다.",
    virtual: false,
  },
  {
    when: "2002",
    label: "거리 응원",
    title: "광장의 떼창",
    text: "월드컵 거리 응원에서 수십만 명이 같은 응원가를 부르며 떼창이 광장으로 나왔다.",
    virtual: false,
  },
  {
    when: "2000년대~",
    label: "내한 공연",
    title: "해외 가수를 울린 관객",
    text: "내한한 해외 가수들이 한국 관객의 떼창에 놀라 눈물을 보이는 장면은 2000년대부터 꾸준히 화제가 됐다.",
    virtual: false,
  },
  {
    when: "2020~2022",
    label: "떼창 금지",
    title: "멈췄다 돌아온 노래",
    text: "감염병 확산으로 공연장 떼창이 금지됐다가 2022년 거리두기가 풀리며 다시 돌아왔다.",
    virtual: false,
  },
  {
    when: "2038.3",
    label: "등재 신청",
    title: "등재신청서 제출",
    text: "국가유산청이 1,200여 개 공동체의 동의서를 담아 유네스코에 등재신청서를 냈다.",
    virtual: true,
  },
  {
    when: "2040.11",
    label: "등재 권고",
    title: "평가기구 '등재 권고'",
    text: "유네스코 평가기구가 다섯 가지 기준을 모두 충족했다며 등재를 권고했다.",
    virtual: true,
  },
  {
    when: "2040.12.4",
    label: "등재 확정",
    title: "31번째 인류무형문화유산",
    text: "제35차 정부간위원회가 최종 등재를 결정했다.",
    virtual: true,
  },
];

export function Lineage() {
  const [cur, setCur] = useState(LINEAGE.length - 1);
  const e = LINEAGE[cur];
  return (
    <div className={styles.lineage}>
      <ol className={styles.track}>
        {LINEAGE.map((t, i) => (
          <li key={t.when} className={t.virtual ? styles.virtual : undefined}>
            <button type="button" aria-pressed={i === cur} onClick={() => setCur(i)}>
              <span className={styles.dot} />
              <span className={styles.yr}>{t.when}</span>
              <span className={styles.lb}>
                {t.label}
                {t.virtual ? <span className="sr-only"> (가상 일정)</span> : null}
              </span>
            </button>
          </li>
        ))}
      </ol>
      <div className={styles.detail} role="status">
        <h3>
          {e.title}
          <span className={styles.tag}>{e.virtual ? "가상" : "실제"}</span>
        </h3>
        <p>{e.text}</p>
      </div>
    </div>
  );
}

/* ───────── 인포그래픽 2. 등재 기준 5가지 ───────── */

const CRITERIA: [string, string, string][] = [
  [
    "R.1",
    "무형유산의 정의에 들어맞는가",
    "공동체가 세대를 거쳐 전승하며 환경과 역사에 따라 끊임없이 다시 만들어 가는 살아 있는 관습임을 보였다. 응원가와 공연 곡목은 바뀌어도 함께 불러 완성하는 방식은 이어진다.",
  ],
  [
    "R.2",
    "등재가 무형유산 전반의 가치를 알리는가",
    "대중문화에서 비롯된 관습의 첫 등재로, 무형유산이 옛것만이 아니라 오늘의 일상에도 있다는 인식을 넓힌다고 평가받았다.",
  ],
  [
    "R.3",
    "보호 조치를 마련했는가",
    "전국의 응원가와 공연 현장의 떼창을 소리 기록으로 남기는 떼창 전승 기록 사업, 학교와 지역 축제의 함께 부르기 교육 등 보호 계획을 제출했다.",
  ],
  [
    "R.4",
    "공동체가 자유롭게 동의했는가",
    "프로야구 응원단, 팬 모임, 지역 축제 추진위원회 등 1,200여 개 공동체가 등재 신청에 동의서를 냈다.",
  ],
  ["R.5", "자국 무형유산 목록에 올라 있는가", "2036년 국가무형유산 공동체 종목으로 지정돼 국가 목록에 올라 있다."],
];

export function Criteria() {
  const [open, setOpen] = useState(-1);
  return (
    <div className={styles.rows}>
      {CRITERIA.map(([no, title, detail], i) => (
        <button
          key={no}
          type="button"
          className={styles.cr}
          aria-expanded={i === open}
          onClick={() => setOpen(open === i ? -1 : i)}
        >
          <span className={styles.no}>{no}</span>
          <span className={styles.crTitle}>{title}</span>
          <span className={styles.ok}>충족</span>
          <span className={styles.crDetail}>{detail}</span>
        </button>
      ))}
    </div>
  );
}

/* ───────── 인터랙티브 1. 함께 부르면 소리는 얼마나 커질까 ───────── */

const PRESETS: [string, number][] = [
  ["노래방", 4],
  ["소극장", 300],
  ["실내체육관", 10000],
  ["야구장 만원 관중", 23000],
  ["주경기장", 50000],
];

const REFERENCE: [string, number][] = [
  ["도서관", 40],
  ["일상 대화", 60],
  ["지하철 차내", 80],
  ["록 공연장 앞줄", 110],
  ["귀가 아픈 정도", 120],
];

/** 한 사람의 노랫소리(데시벨) */
const SOLO_DB = 70;

/** 사람 수 표기. 1만 이상은 "2.3만 명", 그 아래는 "300명" */
const fmtPeople = (n: number) =>
  n >= 10000 ? `${Math.round(n / 1000) / 10}만 명` : `${Math.round(n).toLocaleString("ko-KR")}명`;

export function SoundCalculator() {
  /*
   * 슬라이더 위치(log10 N)를 상태로 둔다. 사람 수를 상태로 두면 적은 인원에서는 한 칸(0.01)을
   * 움직여도 반올림한 사람 수가 그대로라 슬라이더가 제자리로 돌아가, 화살표 키로 움직일 수 없다.
   * 시안의 첫 화면(슬라이더 4.36 ≈ 2.3만 명)과 같은 야구장 만원 관중에서 시작한다.
   */
  const [pos, setPos] = useState(Math.log10(23000));
  const n = Math.max(1, Math.round(10 ** pos));

  /* 같은 크기의 목소리 N개를 더하면 10×log10(N) 데시벨 커진다 */
  const db = SOLO_DB + 10 * Math.log10(n);
  const near = PRESETS.reduce((a, p) =>
    Math.abs(Math.log10(p[1]) - Math.log10(n)) < Math.abs(Math.log10(a[1]) - Math.log10(n)) ? p : a,
  );
  const rows = [...REFERENCE.map(([k, v]) => ({ k, v, me: false })), { k: "우리의 떼창", v: db, me: true }].sort(
    (a, b) => a.v - b.v,
  );

  return (
    <div className={styles.sound}>
      <div className={styles.sgrid}>
        <div>
          <div className={styles.presets}>
            {PRESETS.map(([name, count]) => (
              <button key={name} type="button" aria-pressed={count === n} onClick={() => setPos(Math.log10(count))}>
                {name} {fmtPeople(count)}
              </button>
            ))}
          </div>
          <label htmlFor="ttechang-n">
            함께 부르는 사람 <output htmlFor="ttechang-n">{fmtPeople(n)}</output>
          </label>
          <input
            id="ttechang-n"
            type="range"
            min={0}
            max={5}
            step={0.01}
            value={pos}
            aria-valuetext={fmtPeople(n)}
            onChange={(e) => setPos(Number(e.target.value))}
          />
          <div className={styles.big}>
            {db.toFixed(0)}
            <small>dB</small>
          </div>
          <p className={styles.who}>
            혼자 부를 때보다 {(db - SOLO_DB).toFixed(0)}dB 큰 소리 · {near[0]} 규모
          </p>
        </div>
        <div className={styles.meter}>
          {rows.map((r) => (
            <div key={r.k} className={`${styles.mr} ${r.me ? styles.me : ""}`}>
              <span>{r.k}</span>
              <div className={styles.mbar}>
                <i style={{ width: `${Math.min(100, (r.v / 130) * 100)}%` }} />
              </div>
              <span>{r.v.toFixed(0)}dB</span>
            </div>
          ))}
        </div>
      </div>
      <p className={styles.snote}>비교 기준은 대략적인 값입니다.</p>
    </div>
  );
}

/* ───────── 인포그래픽 3. 한국 등재 추이 + 세계 사례 ───────── */

const INSCRIBED: [number, string[]][] = [
  [2001, ["종묘제례 및 종묘제례악"]],
  [2003, ["판소리"]],
  [2005, ["강릉단오제"]],
  [2009, ["강강술래", "남사당놀이", "영산재", "제주칠머리당영등굿", "처용무"]],
  [2010, ["가곡", "대목장", "매사냥"]],
  [2011, ["택견", "줄타기", "한산모시짜기"]],
  [2012, ["아리랑"]],
  [2013, ["김장 문화"]],
  [2014, ["농악"]],
  [2015, ["줄다리기"]],
  [2016, ["제주해녀문화"]],
  [2018, ["씨름(남북 공동)"]],
  [2020, ["연등회"]],
  [2022, ["한국의 탈춤"]],
  [2024, ["한국의 장 담그기 문화"]],
  [2026, ["한지 제작의 전통 지식과 기술 및 문화적 실천"]],
  [2028, ["가상 종목"]],
  [2030, ["가상 종목"]],
  [2032, ["가상 종목"]],
  [2034, ["가상 종목"]],
  [2036, ["가상 종목"]],
  [2038, ["가상 종목"]],
  [2040, ["한국의 떼창"]],
];

interface StepRow {
  y: number;
  a: string[];
  /** 누적 건수 */
  c: number;
  /** 2026년 이후 = 2년마다 1건씩 등재된다고 가정한 값 */
  v: boolean;
}

const STEPS: StepRow[] = INSCRIBED.reduce<StepRow[]>((acc, [y, a]) => {
  const prev = acc.length ? acc[acc.length - 1].c : 0;
  acc.push({ y, a, c: prev + a.length, v: y > 2026 });
  return acc;
}, []);

const stepTip = (k: StepRow) =>
  `${k.y}년 · 누적 ${k.c}건 · ${k.v && k.y < 2040 ? "2040년 지면을 위해 가정한 등재" : k.a.join(", ")}${k.y === 2040 ? " (가상)" : ""}`;

function StepChart({ W, H, sel, onSelect }: { W: number; H: number; sel: number; onSelect: (i: number) => void }) {
  const narrow = W < 520;
  const l = 30;
  const r = 16;
  const t = 30;
  const b = H - 26;
  const X = (y: number) => l + ((y - 2000) / 41) * (W - l - r);
  const Y = (v: number) => b - (v / 32) * (b - t);
  const nextYear = (i: number) => (i < STEPS.length - 1 ? STEPS[i + 1].y : 2041);
  const last = STEPS.length - 1;

  /*
   * 2026년까지(실제)는 한 덩어리 계단, 이후(가정)는 해마다 옅은 막대.
   * 시안은 실제 계단을 2027년에서 끊어 2027~2028년이 빈칸으로 보였다. 누적 건수는 그사이에도
   * 24건이므로 다음 등재 해(2028년)까지 이어 그린다.
   */
  const realEnd = STEPS.find((k) => k.v)?.y ?? 2041;
  let real = `M${X(2000)} ${b}`;
  STEPS.forEach((k, i) => {
    if (k.v) return;
    real += `L${X(k.y)} ${Y(i ? STEPS[i - 1].c : 0)}L${X(k.y)} ${Y(k.c)}L${X(Math.min(nextYear(i), realEnd))} ${Y(k.c)}`;
  });
  real += `L${X(realEnd)} ${b}Z`;

  const sk = STEPS[sel];
  const sx = X(sk.y);

  return (
    <>
      {[0, 10, 20, 30].map((v) => (
        <g key={v}>
          <line x1={l} x2={W - r} y1={Y(v)} y2={Y(v)} stroke="var(--line)" />
          <text x={l - 6} y={Y(v) + 4} textAnchor="end" fontSize={12} fill="var(--soft)">
            {v}
          </text>
        </g>
      ))}
      {[2000, 2010, 2020, 2030, 2040].map((y) => (
        <text key={y} x={X(y)} y={b + 18} textAnchor="middle" fontSize={12} fill="var(--soft)">
          {narrow ? `'${String(y).slice(2)}` : y}
        </text>
      ))}
      <path d={real} fill="var(--teal)" opacity={0.85} />
      {STEPS.map((k, i) =>
        k.v ? (
          <rect
            key={k.y}
            x={X(k.y)}
            y={Y(k.c)}
            width={X(nextYear(i)) - X(k.y)}
            height={b - Y(k.c)}
            fill={i === last ? "var(--pink)" : "var(--teal)"}
            opacity={i === last ? 0.9 : 0.3}
          />
        ) : null,
      )}
      {STEPS.map((k, i) => (
        <rect
          key={k.y}
          data-year={k.y}
          className={styles.hit}
          x={X(k.y)}
          y={t}
          width={Math.max(6, X(nextYear(i)) - X(k.y))}
          height={b - t}
          fill="transparent"
          onClick={() => onSelect(i)}
        />
      ))}
      <line x1={sx} x2={sx} y1={Y(sk.c) - 4} y2={t - 4} stroke="var(--ink)" strokeDasharray="3 3" />
      <text
        x={Math.min(Math.max(sx, l + 30), W - r - 30)}
        y={t - 10}
        textAnchor="middle"
        fontSize={13}
        fontWeight={700}
        fill="var(--ink)"
      >
        {sk.y}년 {sk.c}건
      </text>
    </>
  );
}

const WORLD: [string, string, string][] = [
  ["레게 음악", "자메이카 · 2018", "사회 문제를 노래하며 공동체를 묶어 온 대중음악도 등재될 수 있다는 선례가 됐다."],
  ["사우나 문화", "핀란드 · 2020", "가족과 이웃이 함께 땀 흘리며 쉬는 일상 관습이 인류의 유산이 됐다."],
  ["바게트 빵", "프랑스 · 2022", "동네 빵집의 장인 기술과 매일 빵을 사는 생활 문화가 함께 등재됐다."],
  ["오페라 가창", "이탈리아 · 2023", "극장 안에서 목소리를 멀리 보내는 노래 방식 자체가 등재됐다."],
  ["김장 문화", "한국 · 2013", "가족과 이웃이 모여 함께 담그는 김장도 공동체 관습으로 인정받았다."],
  ["한국의 떼창", "한국 · 2040 (가상)", "공연자와 관객이 함께 완성하는 노래. 대중문화에서 비롯된 한국 관습의 첫 등재다."],
];

export function HeritageList() {
  const [ref, size] = useElementSize<HTMLDivElement>();
  const [sel, setSel] = useState(STEPS.length - 1);
  const [open, setOpen] = useState(-1);
  const tip = stepTip(STEPS[sel]);

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    let next = sel;
    if (e.key === "ArrowLeft" || e.key === "ArrowDown") next = sel - 1;
    else if (e.key === "ArrowRight" || e.key === "ArrowUp") next = sel + 1;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = STEPS.length - 1;
    else return;
    e.preventDefault();
    setSel(Math.max(0, Math.min(STEPS.length - 1, next)));
  };

  return (
    <div className={styles.wgrid}>
      <div>
        <p className={styles.sm}>
          한국의 인류무형문화유산 누적 건수. 2026년까지는 실제, 이후는 2년마다 1건씩 등재된다고 가정한 값입니다. 계단을
          누르면 그해 등재 종목이 나옵니다.
        </p>
        <div
          ref={ref}
          className={styles.fig}
          role="slider"
          tabIndex={0}
          aria-label="한국 인류무형문화유산 누적 건수 계단 그래프, 2001년 1건에서 2040년 31건. 좌우 화살표 키로 연도를 고릅니다."
          aria-valuemin={STEPS[0].y}
          aria-valuemax={STEPS[STEPS.length - 1].y}
          aria-valuenow={STEPS[sel].y}
          aria-valuetext={tip}
          onKeyDown={onKey}
        >
          {size.width > 0 ? (
            <svg viewBox={`0 0 ${size.width} ${size.height}`} aria-hidden="true">
              <StepChart W={size.width} H={size.height} sel={sel} onSelect={setSel} />
            </svg>
          ) : null}
        </div>
        <div className={styles.wtip} role="status">
          {tip}
        </div>
      </div>
      <div>
        <p className={`${styles.sm} ${styles.cardsHead}`}>&apos;이런 것도?&apos; 싶은 세계의 등재 사례 (카드를 누르면 설명)</p>
        <div className={styles.wcards}>
          {WORLD.map(([name, where, detail], i) => (
            <button
              key={name}
              type="button"
              className={`${styles.wc} ${i === WORLD.length - 1 ? styles.us : ""}`}
              aria-expanded={i === open}
              onClick={() => setOpen(open === i ? -1 : i)}
            >
              <b>{name}</b>
              <span>{where}</span>
              <em>{detail}</em>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
