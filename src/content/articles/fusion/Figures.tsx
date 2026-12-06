"use client";

import { useState, type ReactNode } from "react";
import type { Size } from "@/lib/useElementSize";
import { FigureFrame } from "@/components/charts/FigureFrame";
import styles from "./figures.module.css";

/*
 * 팀 인터랙티브 시안의 다섯 요소를 지면 부품으로 옮겼다.
 * 데이터 값·라벨·계산식은 시안 그대로다. 색만 지면 토큰에 맞췄고,
 * '열'(주황)과 '깊은 바다'(남색) 두 가지 의미색은 figures.module.css 의 .vars 에 정의했다.
 */

/* ───────── 1. 2020~2040 타임라인 ───────── */

const TL = [
  {
    y: "2020년대",
    l: "탄소중립 논쟁",
    t: "원전이냐 재생이냐",
    d: "탄소중립을 이룰 주력 에너지원을 두고 핵분열 발전과 재생에너지가 경쟁했다. 재생에너지는 간헐성과 부지 문제, 원전은 방사성폐기물 문제를 안고 있었다.",
  },
  {
    y: "2030년대 초",
    l: "AI 인프라화",
    t: "전력 수요가 폭발하다",
    d: "AI가 일상적인 사회 인프라가 되면서 데이터센터가 빠르게 늘었다. 산업 전기화까지 겹쳐 안정적인 전력 공급이 가장 큰 과제가 됐다.",
  },
  {
    y: "2030년대 중반",
    l: "바다로 간 데이터센터",
    t: "냉각을 찾아 바다로",
    d: "육상 부지와 냉각 자원이 부족해지자 데이터센터가 해저·해상으로 나갔다. 그 폐열로 일부 연안의 수온이 오르기 시작했다.",
  },
  {
    y: "2030년대 후반",
    l: "핵융합 실증 성공",
    t: "실험로에서 전기가 나오다",
    d: "정부와 민간이 개발에 속도를 내면서 핵융합으로 전력을 생산하는 실증에 성공했다. 상용화가 가시권에 들어왔다.",
  },
  {
    y: "2040년",
    l: "첫 상업 발전",
    t: "꿈의 에너지가 전력망으로",
    d: "국내 최초의 상업용 핵융합 발전소가 전력을 생산해 판매하기 시작했다. 에너지 정책의 질문이 '아끼기'에서 '활용하기'로 바뀌었다.",
  },
  {
    y: "2040.12.20",
    l: "에너지 전략 개편",
    t: "추가 건설과 새 과제",
    d: "정부가 핵융합 발전소 추가 건설 계획을 담은 국가 에너지 전략 개편안을 발표했다. 해안 후보지의 폐열을 관리할 해양 열총량제 논의도 시작됐다.",
  },
];

export function FusionTimeline() {
  const [sel, setSel] = useState(4);
  const cur = TL[sel];
  return (
    <div className={styles.vars}>
      <ol className={styles.track}>
        {TL.map((e, i) => (
          <li key={e.y}>
            <button type="button" aria-pressed={i === sel} onClick={() => setSel(i)}>
              <span className={styles.dot} />
              <span className={styles.yr}>{e.y}</span>
              <span className={styles.lb}>{e.l}</span>
            </button>
          </li>
        ))}
      </ol>
      <div className={styles.detail} aria-live="polite">
        <h3>{cur.t}</h3>
        <p>{cur.d}</p>
      </div>
    </div>
  );
}

/* ───────── 2. 에너지 패러다임 전환 ───────── */

const PARA = {
  "30": {
    q: "“부족한 에너지를 어떻게 아끼고 나눌까?”",
    rows: [
      ["정책의 목표", "효율을 높이고 덜 쓰기"],
      ["에너지 논쟁", "원자력이냐 재생에너지냐"],
      ["자본의 흐름", "원전과 대규모 재생에너지 사업"],
      ["가장 큰 제약", "탄소 배출과 공급의 간헐성"],
    ],
  },
  "40": {
    q: "“넉넉해질 에너지로 무엇을 할까?”",
    rows: [
      ["정책의 목표", "풍부한 전력을 활용하고 확장하기"],
      ["에너지 논쟁", "얼마나 빨리 핵융합으로 바꿀까"],
      ["자본의 흐름", "핵융합 산업으로 이동 시작"],
      ["가장 큰 제약", "폐열과 연안이 감당할 열의 양"],
    ],
  },
} as const;

export function ParadigmSwitch() {
  const [year, setYear] = useState<"30" | "40">("30");
  const cur = PARA[year];
  return (
    <div className={`${styles.vars} ${styles.sea} ${styles.gapTop} ${year === "40" ? styles.on40 : ""}`}>
      <div className={styles.switch} role="group" aria-label="연도 선택">
        <button type="button" aria-pressed={year === "30"} onClick={() => setYear("30")}>
          2030년의 질문
        </button>
        <button type="button" className={styles.y40} aria-pressed={year === "40"} onClick={() => setYear("40")}>
          2040년의 질문
        </button>
      </div>
      <div aria-live="polite">
        <p className={styles.qbig}>{cur.q}</p>
        <div className={styles.prows}>
          {cur.rows.map(([k, v]) => (
            <div key={k} className={styles.prow}>
              <div className={styles.pk}>{k}</div>
              <div className={styles.pv}>{v}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ───────── 3. 세 에너지원 비교 (부담 정도 1~3) ───────── */

const SOURCES = ["핵분열", "재생에너지", "핵융합"] as const;

const CMP: { k: string; v: [number, string][] }[] = [
  { k: "탄소 배출", v: [[1, "발전 중 거의 없음"], [1, "발전 중 거의 없음"], [1, "발전 중 거의 없음"]] },
  {
    k: "폐기물",
    v: [[3, "고준위 방사성폐기물, 수만 년 관리"], [2, "수명 다한 패널·배터리"], [2, "방사화된 구조재, 비교적 짧은 관리 기간"]],
  },
  { k: "부지", v: [[1, "좁은 부지에 대용량"], [3, "넓은 부지와 송전망 필요"], [1, "좁은 부지에 대용량"]] },
  { k: "간헐성", v: [[1, "24시간 기저 전력"], [3, "날씨와 시간대에 좌우"], [1, "24시간 기저 전력(기대)"]] },
  {
    k: "냉각수 필요량",
    v: [[3, "대량의 냉각수, 해안 입지"], [1, "태양광·풍력은 거의 없음"], [3, "대량의 냉각수, 해안 입지"]],
  },
  { k: "건설 기간", v: [[3, "10년 안팎"], [1, "수개월에서 수년"], [3, "초기 단계라 긺"]] },
];

export function SourceCompare() {
  const [sel, setSel] = useState(-1);
  return (
    <div className={`${styles.vars} ${styles.cmp}`}>
      <div className={styles.chips} role="group" aria-label="강조할 기준">
        {CMP.map((c, i) => (
          <button key={c.k} type="button" aria-pressed={i === sel} onClick={() => setSel(sel === i ? -1 : i)}>
            {c.k}
          </button>
        ))}
      </div>
      <table>
        <thead>
          <tr>
            <th scope="col">기준</th>
            {SOURCES.map((s, i) => (
              <th key={s} scope="col" className={i === 2 ? styles.fu : undefined}>
                {s}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {CMP.map((c, i) => {
            const mx = Math.max(...c.v.map((x) => x[0]));
            return (
              <tr key={c.k} className={i === sel ? styles.hl : undefined}>
                <th scope="row">{c.k}</th>
                {c.v.map(([n, t], j) => (
                  <td
                    key={j}
                    data-label={SOURCES[j]}
                    className={[j === 2 ? styles.fu : "", n === mx && n > 1 ? styles.bad : ""].join(" ")}
                  >
                    <span className={styles.cell}>
                      <span className={styles.lv} role="img" aria-label={`부담 ${n}단계`}>
                        {[1, 2, 3].map((d) => (
                          <i key={d} className={d <= n ? styles.f : undefined} />
                        ))}
                      </span>
                      {t}
                    </span>
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

/* ───────── 4. 열 흐름도 ───────── */

const HEAT = "var(--fusion-heat)";
const SEA = "var(--fusion-sea)";
const ELEC = "var(--teal)";
const REUSE = "var(--deep)";

/** 두 세로 구간을 잇는 띠 */
function Ribbon({
  x0,
  a0,
  b0,
  x1,
  a1,
  b1,
  fill,
  opacity,
}: {
  x0: number;
  a0: number;
  b0: number;
  x1: number;
  a1: number;
  b1: number;
  fill: string;
  opacity: number;
}) {
  const m = (x0 + x1) / 2;
  return (
    <path
      d={`M${x0} ${a0} C${m} ${a0} ${m} ${a1} ${x1} ${a1} L${x1} ${b1} C${m} ${b1} ${m} ${b0} ${x0} ${b0} Z`}
      fill={fill}
      opacity={opacity}
    />
  );
}

/** 띠 위에 얹는 라벨. 바탕색 테두리를 둘러 띠와 겹쳐도 읽히게 한다. */
function Lab({
  x,
  y,
  a,
  b,
  anchor,
  color = "var(--ink)",
  narrow,
}: {
  x: number;
  y: number;
  a: string;
  b?: string;
  anchor: "start" | "end";
  color?: string;
  narrow: boolean;
}) {
  const halo = { stroke: "var(--card)", strokeWidth: 5, paintOrder: "stroke", strokeLinejoin: "round" } as const;
  return (
    <>
      <text x={x} y={y} textAnchor={anchor} fill={color} fontSize={narrow ? 12 : 14} fontWeight={700} {...halo}>
        {a}
      </text>
      {b ? (
        <text x={x} y={y + (narrow ? 15 : 18)} textAnchor={anchor} fill="var(--soft)" fontSize={narrow ? 11 : 13} {...halo}>
          {b}
        </text>
      ) : null}
    </>
  );
}

function FlowChart({ size: { width: W, height: H }, rec }: { size: Size; rec: number }): ReactNode {
  const narrow = W < 560;
  const nw = 14;
  const top = 24;
  const g = 24;
  const k = (H - top * 2 - g) / 100;
  // 마디 x 위치. 넓은 화면에서는 시안보다 오른쪽 끝까지 써서 좌우 여백을 맞췄다.
  const xs = narrow ? [6, W * 0.42, W - nw - 6] : [W * 0.04, W * 0.47, W * 0.96 - nw];
  const r = rec / 100;
  const el = 40; // 발전 효율 40% 가정: 전기가 되는 몫
  const wh = 60; // 냉각수로 바로 버려지는 폐열
  const y = (v: number) => top + v * k;

  // 도착 쪽: 재활용 [0, 100r], 그 아래 바다
  const rTop = y(0);
  const sTop = y(100 * r) + (r > 0 ? g : 0);
  const eR = el * r;
  const eS = el * (1 - r);
  const wR = wh * r;
  const wS = wh * (1 - r);
  const sx = xs[2] - 8;

  return (
    <>
      {/* 열 → 전기, 폐열 */}
      <Ribbon x0={xs[0] + nw} a0={y(0)} b0={y(el)} x1={xs[1]} a1={y(0)} b1={y(el)} fill={ELEC} opacity={0.45} />
      <Ribbon x0={xs[0] + nw} a0={y(el)} b0={y(100)} x1={xs[1]} a1={y(el) + g} b1={y(100) + g} fill={HEAT} opacity={0.3} />
      {/* 전기·폐열 → 재활용 */}
      {r > 0 ? (
        <>
          <Ribbon x0={xs[1] + nw} a0={y(0)} b0={y(eR)} x1={xs[2]} a1={rTop} b1={rTop + eR * k} fill={REUSE} opacity={0.45} />
          <Ribbon
            x0={xs[1] + nw}
            a0={y(el) + g}
            b0={y(el + wR) + g}
            x1={xs[2]}
            a1={rTop + eR * k}
            b1={rTop + (eR + wR) * k}
            fill={REUSE}
            opacity={0.45}
          />
        </>
      ) : null}
      {/* 전기·폐열 → 바다 */}
      <Ribbon x0={xs[1] + nw} a0={y(eR)} b0={y(el)} x1={xs[2]} a1={sTop} b1={sTop + eS * k} fill={ELEC} opacity={0.4} />
      <Ribbon
        x0={xs[1] + nw}
        a0={y(el + wR) + g}
        b0={y(100) + g}
        x1={xs[2]}
        a1={sTop + eS * k}
        b1={sTop + (eS + wS) * k}
        fill={HEAT}
        opacity={0.3}
      />
      {/* 마디 */}
      <rect x={xs[0]} y={y(0)} width={nw} height={100 * k + g} fill={HEAT} rx={3} />
      <rect x={xs[1]} y={y(0)} width={nw} height={el * k} fill={ELEC} rx={3} />
      <rect x={xs[1]} y={y(el) + g} width={nw} height={wh * k} fill={HEAT} rx={3} />
      {r > 0 ? <rect x={xs[2]} y={rTop} width={nw} height={100 * r * k} fill={REUSE} rx={3} /> : null}
      <rect x={xs[2]} y={sTop} width={nw} height={100 * (1 - r) * k} fill={SEA} rx={3} />
      {/* 라벨 */}
      {narrow ? (
        <Lab x={xs[0] + nw + 6} y={y(50) + g / 2} a="열 100" anchor="start" narrow={narrow} />
      ) : (
        <Lab
          x={xs[0] + nw + 8}
          y={y(50) + g / 2 - 40}
          a="핵융합로의 열 100"
          b="핵반응에서 나온 전체 열"
          anchor="start"
          narrow={narrow}
        />
      )}
      <Lab
        x={xs[1] + nw + 8}
        y={y(el / 2) - 4}
        a="전기 40"
        b={narrow ? "쓰고 나면 열" : "쓰고 나면 다시 열이 된다"}
        anchor="start"
        narrow={narrow}
      />
      <Lab
        x={xs[1] + nw + 8}
        y={y(el + wh / 2) + g - 4}
        a="폐열 60"
        b={narrow ? "냉각수로" : "바로 냉각수로 버려진다"}
        anchor="start"
        narrow={narrow}
      />
      <Lab
        x={sx}
        y={sTop + (100 * (1 - r) * k) / 2 - 4}
        a={`바다로 ${Math.round(100 * (1 - r))}`}
        b={narrow ? undefined : "연안 수온 상승"}
        anchor="end"
        narrow={narrow}
      />
      {r >= 0.1 ? (
        <Lab x={sx} y={rTop + (100 * r * k) / 2} a={`재활용 ${Math.round(100 * r)}`} anchor="end" color={REUSE} narrow={narrow} />
      ) : null}
    </>
  );
}

export function HeatFlow() {
  const [rec, setRec] = useState(0);
  return (
    <div className={styles.vars}>
      <FigureFrame
        height={380}
        tips={false}
        ariaLabel="핵융합 발전소 열 흐름도"
        render={(size) => <FlowChart size={size} rec={rec} />}
      />
      <div className={styles.ctrl}>
        <label htmlFor="fusion-rec">폐열 재활용률 (지역난방·양식·담수화)</label>
        <input
          id="fusion-rec"
          type="range"
          min={0}
          max={40}
          step={5}
          value={rec}
          onChange={(e) => setRec(Number(e.target.value))}
        />
        <output htmlFor="fusion-rec">{rec}%</output>
      </div>
      <p className={styles.note}>
        발전 효율 40%를 가정한 개념도입니다. 재활용률을 올려도 바다로 가는 열이 줄 뿐, 열의 총량은 그대로입니다.
      </p>
    </div>
  );
}

/* ───────── 5. 해양 열총량 배분 모의실험 ───────── */

const DC_NOW = 55; // 현재 이 해역의 데이터센터가 쓰는 열 몫(가정)
const PLANT_NEED = 60; // 계획된 핵융합 발전소가 필요한 열 몫(가정)

export function HeatQuotaSim() {
  const [eco, setEco] = useState(20);
  const [sharePct, setSharePct] = useState(50);
  const [recPct, setRecPct] = useState(0);

  const share = sharePct / 100;
  const r = recPct / 100;
  const avail = 100 - eco;
  const pHeat = avail * share;
  const dHeat = avail - pHeat;
  // 재활용하면 같은 배출 몫으로 더 많이 가동
  const pRun = Math.min(100, (pHeat / (1 - r) / PLANT_NEED) * 100);
  const dRun = Math.min(100, (dHeat / (1 - r) / DC_NOW) * 100);
  const fish =
    eco >= 25
      ? ["양호", "어장과 생태계가 버틸 여유가 있음"]
      : eco >= 15
        ? ["주의", "어종 분포 변화가 이어질 수 있음"]
        : ["위험", "수온 상승으로 수산업 피해 우려"];

  const results = [
    {
      k: "핵융합 발전소 가동 가능 규모",
      v: `${Math.round(pRun)}%`,
      w: pRun,
      t: pRun < 50 ? "계획의 절반도 못 돌려 전력 공급 확대가 막힘" : pRun < 100 ? "계획보다 줄여서 가동" : "계획대로 가동 가능",
      warn: pRun < 50,
    },
    {
      k: "기존 데이터센터 유지율",
      v: `${Math.round(dRun)}%`,
      w: dRun,
      t: dRun < 70 ? "서버 감축이나 해외 이전 압박" : dRun < 100 ? "증설 중단, 일부 감축" : "현재 규모 유지 가능",
      warn: dRun < 70,
    },
    { k: "연안 생태계", v: fish[0], w: Math.min(100, (eco / 40) * 100), t: fish[1], warn: eco < 15 },
  ];

  return (
    <div className={`${styles.vars} ${styles.sea} ${styles.sim}`}>
      <div className={styles.simCtl}>
        <div className={styles.field}>
          <div className={styles.frow}>
            <label htmlFor="fusion-eco">생태 여유분 (바다에 남겨 둘 몫)</label>
            <output htmlFor="fusion-eco">{eco}</output>
          </div>
          <input
            id="fusion-eco"
            type="range"
            min={5}
            max={40}
            step={1}
            value={eco}
            onChange={(e) => setEco(Number(e.target.value))}
          />
        </div>
        <div className={styles.field}>
          <div className={styles.frow}>
            <label htmlFor="fusion-share">남은 몫 중 발전소에 줄 비율</label>
            <output htmlFor="fusion-share">{Math.round(share * 100)}%</output>
          </div>
          <input
            id="fusion-share"
            type="range"
            min={0}
            max={100}
            step={5}
            value={sharePct}
            onChange={(e) => setSharePct(Number(e.target.value))}
          />
        </div>
        <div className={styles.field}>
          <div className={styles.frow}>
            <label htmlFor="fusion-rec2">폐열 재활용률</label>
            <output htmlFor="fusion-rec2">{Math.round(r * 100)}%</output>
          </div>
          <input
            id="fusion-rec2"
            type="range"
            min={0}
            max={30}
            step={5}
            value={recPct}
            onChange={(e) => setRecPct(Number(e.target.value))}
          />
        </div>
      </div>
      <div>
        <div
          className={styles.bar}
          role="img"
          aria-label={`해역의 열 100 배분: 핵융합 발전소 ${Math.round(pHeat)}, 해양 데이터센터 ${Math.round(dHeat)}, 생태 여유분 ${eco}`}
        >
          <div className={styles.bp} style={{ flexBasis: `${pHeat}%` }}>
            {pHeat >= 9 ? Math.round(pHeat) : ""}
          </div>
          <div className={styles.bd} style={{ flexBasis: `${dHeat}%` }}>
            {dHeat >= 9 ? Math.round(dHeat) : ""}
          </div>
          <div className={styles.be} style={{ flexBasis: `${eco}%` }}>
            {eco >= 9 ? eco : ""}
          </div>
        </div>
        <div className={styles.legend}>
          <span>
            <i className={styles.bp} />
            핵융합 발전소
          </span>
          <span>
            <i className={styles.bd} />
            해양 데이터센터
          </span>
          <span>
            <i className={styles.be} />
            생태 여유분
          </span>
        </div>
        <div className={styles.res} role="status">
          {results.map((x) => (
            <div key={x.k} className={`${styles.r} ${x.warn ? styles.warn : ""}`}>
              <span className={styles.rk}>{x.k}</span>
              <span className={styles.rv}>{x.v}</span>
              <div className={styles.rm}>
                <span style={{ width: `${x.w}%` }} />
              </div>
              <span className={styles.rt}>{x.t}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
