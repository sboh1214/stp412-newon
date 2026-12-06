"use client";

import { useState, type ReactNode } from "react";
import { useElementSize, type Size } from "@/lib/useElementSize";
import styles from "./figures.module.css";

/*
 * 팀 인터랙티브 시안(reelection.html)의 그림 네 가지를 옮겼다. 수치·라벨·설명문은 시안 그대로다.
 *   1) 의석 반원(시안 첫 화면)  2) 두 정부의 선거 시계  3) 지지율 비교  4) 역대 총선 연차와 여당 의석
 * 색: 현 여당·현 정부 = 청록(var(--teal)), 현 야당·전임 정부 = 보라(--vio), 기타 = 회색(--oth).
 * 실제 정당 색은 쓰지 않는다. --vio 와 --oth 는 figures.module.css 의 .root 에서 정의한다.
 */

/** 컨테이너 크기를 재서 SVG 를 그리는 틀. 높이는 CSS(반응형)로 정한다. */
function Fig({
  className,
  ariaLabel,
  render,
}: {
  className: string;
  ariaLabel: string;
  render: (size: Size) => ReactNode;
}) {
  const [ref, size] = useElementSize<HTMLDivElement>();
  return (
    <div ref={ref} className={`${styles.fig} ${className}`}>
      {size.width > 0 ? (
        <svg viewBox={`0 0 ${size.width} ${size.height}`} role="img" aria-label={ariaLabel}>
          {render(size)}
        </svg>
      ) : null}
    </div>
  );
}

/** 둘 중 하나를 고르는 알약 모양 전환 단추 */
function Switch<T extends string | number>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <div className={styles.sw} role="group" aria-label={label}>
      {options.map((o) => (
        <button key={o.value} type="button" aria-pressed={o.value === value} onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

/* ───────── 의석 반원 ───────── */

type SeatYear = 2040 | 2036;

/** a = 현 여당, o = 기타·무소속, b = 현 야당 (합계 300석) */
const SEAT: Record<SeatYear, { a: number; o: number; b: number; la: string; lb: string; note: string }> = {
  2040: { a: 118, o: 24, b: 158, la: "현 여당", lb: "현 야당", note: "현 정부 집권 2년 차" },
  2036: { a: 162, o: 24, b: 114, la: "현 여당 (당시 야당)", lb: "현 야당 (당시 여당)", note: "전임 정부 집권 2년 차" },
};

/** 300석을 아홉 줄 반원에 놓은 자리. 왼쪽 끝에서 오른쪽 끝으로 가는 순서로 정렬한다. */
const SEAT_POINTS: { r: number; a: number }[] = (() => {
  const ROWS = 9;
  const rs: number[] = [];
  for (let i = 0; i < ROWS; i++) rs.push(0.42 + (0.58 * i) / (ROWS - 1));
  const sum = rs.reduce((s, x) => s + x, 0);
  const pts: { r: number; a: number }[] = [];
  let left = 300;
  rs.forEach((r, i) => {
    const n = i < ROWS - 1 ? Math.round((300 * r) / sum) : left;
    left -= n;
    for (let k = 0; k < n; k++) pts.push({ r, a: Math.PI * (1 - (k + 0.5) / n) });
  });
  return pts.sort((p, q) => q.a - p.a);
})();

function Hemicycle({ size, year }: { size: Size; year: SeatYear }) {
  const { width: W, height: H } = size;
  const cx = W / 2;
  const cy = H - 34;
  const R = Math.min(W / 2 - 8, H - 46);
  const dot = Math.max(2.5, R * 0.024);
  const d = SEAT[year];
  return (
    <>
      {SEAT_POINTS.map((p, i) => (
        <circle
          key={i}
          cx={cx + Math.cos(p.a) * p.r * R}
          cy={cy - Math.sin(p.a) * p.r * R}
          r={dot}
          fill={i < d.a ? "var(--teal)" : i < d.a + d.o ? "var(--oth)" : "var(--vio)"}
        />
      ))}
      <line x1={cx} x2={cx} y1={cy - R - 6} y2={cy - R * 0.36} stroke="var(--ink)" strokeDasharray="3 3" />
      <text x={cx} y={cy - R - 12} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--ink)">
        과반 151석
      </text>
      <text x={cx} y={cy + 4} textAnchor="middle" fontSize={Math.min(40, R * 0.2)} fontWeight={800} fill="var(--ink)">
        {year}
      </text>
      <text x={cx} y={cy + 24} textAnchor="middle" fontSize={13} fill="var(--soft)">
        {d.note}
      </text>
    </>
  );
}

export function SeatHemicycle() {
  const [year, setYear] = useState<SeatYear>(2040);
  const d = SEAT[year];
  return (
    <div className={styles.root}>
      <div className={styles.hero}>
        <div>
          <Switch
            label="총선 선택"
            value={year}
            onChange={setYear}
            options={[
              { value: 2040, label: "2040년 총선" },
              { value: 2036, label: "2036년 총선" },
            ]}
          />
          <Fig
            className={styles.hemi}
            ariaLabel={`국회 300석 의석 반원 그래프. ${year}년 총선, ${d.la} ${d.a}석, ${d.lb} ${d.b}석, 기타·무소속 ${d.o}석.`}
            render={(size) => <Hemicycle size={size} year={year} />}
          />
        </div>
        <div className={styles.leg} aria-live="polite">
          <div>
            <strong>{d.a}석</strong>
            <span>
              <i style={{ background: "var(--teal)" }} />
              {d.la}
            </span>
          </div>
          <div>
            <strong>{d.b}석</strong>
            <span>
              <i style={{ background: "var(--vio)" }} />
              {d.lb}
            </span>
          </div>
          <div>
            <strong>{d.o}석</strong>
            <span>
              <i style={{ background: "var(--oth)" }} />
              기타·무소속
            </span>
          </div>
        </div>
      </div>
      <p className={styles.note}>
        2040년 가상 시나리오 기사입니다. 2035년 이후의 선거 결과, 지지율, 인용은 모두 가상입니다.
      </p>
    </div>
  );
}

/* ───────── 인포그래픽 1: 두 정부, 같은 선거 시계 ───────── */

/** gov: 1 = 전임 정부, 2 = 현 정부, 0 = 예정 */
const CLOCK: { date: string; label: string; title: string; text: string; gov: 0 | 1 | 2 }[] = [
  { date: "2035.3", label: "전임 정부 출범", title: "중임제 첫 대통령 취임", text: "4년 중임제 도입 이후 첫 대통령이 취임했다.", gov: 1 },
  {
    date: "2036.4",
    label: "2년 차 총선",
    title: "여당 114석, 여소야대",
    text: "집권 2년 차 총선에서 여당이 과반에 크게 못 미쳤다. 이후 주요 법안이 국회를 넘지 못하고 재의요구권 행사가 이어졌다.",
    gov: 1,
  },
  {
    date: "2039.1",
    label: "대선",
    title: "전임 대통령 재선 실패",
    text: "재출마한 전임 대통령이 11%포인트 차로 패했다. 중임제 첫 재선 도전은 실패로 끝났다.",
    gov: 1,
  },
  { date: "2039.3", label: "현 정부 출범", title: "두 번째 중임제 정부", text: "현 대통령이 취임했다. 취임 직후 지지율은 57%였다.", gov: 2 },
  {
    date: "2040.3",
    label: "연금 조정안",
    title: "급여 조정안·유령 국민 사태",
    text: "정부 자문위원회가 신규 수급자 급여 조정 방안을 공개했고, 같은 달 유령 국민 사태가 드러났다.",
    gov: 2,
  },
  {
    date: "2040.4",
    label: "2년 차 총선",
    title: "여당 118석, 야당 단독 과반",
    text: "연금·노후 불안이 투표 요인 상위 3위 안에 들었다. 야당이 158석으로 단독 과반을 차지했다.",
    gov: 2,
  },
  {
    date: "2040.12",
    label: "지지율 31%",
    title: "연금 집회와 추가 개혁안",
    text: "20일 광화문광장에서 연금 집회가 열렸다. 정부는 이달 말 추가 연금개혁 방안을 발표한다.",
    gov: 2,
  },
  {
    date: "2043",
    label: "다음 대선",
    title: "첫 재선 대통령 나올까",
    text: "현 대통령의 재선 도전 여부와 결과가 중임제 첫 재선의 갈림길이 된다.",
    gov: 0,
  },
];

export function ElectionClock() {
  const [sel, setSel] = useState(6);
  const cur = CLOCK[sel];
  return (
    <div className={styles.root}>
      <ol className={styles.track}>
        {CLOCK.map((e, i) => (
          <li key={e.date} className={e.gov === 2 ? styles.g2 : e.gov === 0 ? styles.nx : undefined}>
            <button type="button" aria-pressed={i === sel} onClick={() => setSel(i)}>
              <span className={styles.dot} />
              <span className={styles.yr}>{e.date}</span>
              <span className={styles.lb}>{e.label}</span>
            </button>
          </li>
        ))}
      </ol>
      <div className={styles.detail} aria-live="polite">
        <h3>{cur.title}</h3>
        <p>{cur.text}</p>
      </div>
      <div className={styles.key}>
        <span>
          <i style={{ borderColor: "var(--vio)" }} />
          전임 정부
        </span>
        <span>
          <i style={{ borderColor: "var(--teal)" }} />현 정부
        </span>
        <span>
          <i style={{ borderColor: "var(--soft)", borderStyle: "dashed" }} />
          예정
        </span>
      </div>
    </div>
  );
}

/* ───────── 인포그래픽 2: 취임 후 같은 달, 두 대통령의 지지율 ───────── */

/** 취임 후 0개월째부터의 월별 국정 지지율(%). 가상 값. */
const CUR = [57, 56, 54, 52, 51, 49, 48, 47, 46, 47, 45, 44, 39, 33, 32, 31, 30, 32, 31, 30, 29, 31];
const PRE = [
  55, 54, 53, 51, 50, 49, 48, 47, 46, 45, 45, 44, 41, 35, 34, 34, 33, 34, 33, 32, 33, 33, 32, 32, 31, 31, 30, 31, 30, 29, 30, 29,
  29, 28, 29, 28, 27, 28, 27, 27, 26, 27, 26, 25, 26, 26, 26,
];

type Range = "now" | "full";

const READOUT: Record<Range, { value: string; when: string; text: string }> = {
  now: {
    value: "31%",
    when: "현 정부 · 취임 21개월째",
    text: "같은 시기 전임 대통령(33%)보다 2%포인트 낮다. 두 정부 모두 취임 13개월째 총선을 전후해 지지율이 크게 떨어졌다.",
  },
  full: {
    value: "26%",
    when: "전임 정부 · 대선 직전",
    text: "전임 대통령의 지지율은 총선 이후 한 번도 40%를 회복하지 못한 채 대선을 맞았고, 재선에 실패했다.",
  },
};

function ApprovalLines({ size, range }: { size: Size; range: Range }) {
  const { width: W, height: H } = size;
  const narrow = W < 520;
  const mx = range === "now" ? 23 : 47;
  const l = 36;
  const r = narrow ? 40 : 56;
  const t = 22;
  const b = H - 28;
  const X = (m: number) => l + (m / mx) * (W - l - r);
  const Y = (v: number) => b - ((v - 10) / (60 - 10)) * (b - t);
  const points = (a: number[]) => a.map((v, i) => `${X(i)},${Y(v)}`).join(" ");
  const pre = PRE.slice(0, mx + 1);
  return (
    <>
      {[20, 30, 40, 50, 60].map((v) => (
        <g key={v}>
          <line x1={l} x2={W - r} y1={Y(v)} y2={Y(v)} stroke="var(--line)" />
          <text x={l - 6} y={Y(v) + 4} textAnchor="end" fontSize={12} fill="var(--soft)">
            {v}%
          </text>
        </g>
      ))}
      {(range === "now" ? [0, 6, 12, 18] : [0, 12, 24, 36]).map((m) => (
        <text key={m} x={X(m)} y={b + 18} textAnchor="middle" fontSize={12} fill="var(--soft)">
          {m}개월
        </text>
      ))}
      <line x1={X(13)} x2={X(13)} y1={t} y2={b} stroke="var(--ink)" strokeDasharray="4 4" />
      <text x={X(13) + 6} y={t + 12} fontSize={13} fontWeight={700} fill="var(--ink)">
        2년 차 총선
      </text>
      <polyline points={points(pre)} fill="none" stroke="var(--vio)" strokeWidth={3} strokeDasharray="6 5" strokeLinejoin="round" />
      <polyline points={points(CUR)} fill="none" stroke="var(--teal)" strokeWidth={4} strokeLinejoin="round" />
      <circle cx={X(21)} cy={Y(31)} r={5} fill="var(--teal)" />
      {/* 시안은 Y(31)+20 이지만 20개월째(29%) 선과 글자가 닿아, 선 아래로 조금 내렸다 */}
      <text x={X(21) - 8} y={Y(29) + 18} textAnchor="end" fontSize={13} fontWeight={700} fill="var(--deep)">
        현 정부 31%
      </text>
      {range === "now" ? (
        <text x={X(21) - 8} y={Y(33) - 10} textAnchor="end" fontSize={13} fill="var(--vio)">
          전임 33%
        </text>
      ) : (
        <>
          <circle cx={X(46)} cy={Y(26)} r={5} fill="var(--vio)" />
          <text x={X(46) - 6} y={Y(26) - 12} textAnchor="end" fontSize={13} fontWeight={700} fill="var(--vio)">
            대선 패배
          </text>
        </>
      )}
    </>
  );
}

export function ApprovalCompare() {
  const [range, setRange] = useState<Range>("now");
  const rd = READOUT[range];
  return (
    <div className={styles.root}>
      <Switch
        label="기간 선택"
        value={range}
        onChange={setRange}
        options={[
          { value: "now", label: "지금까지" },
          { value: "full", label: "전임 정부 임기 끝까지" },
        ]}
      />
      <div className={styles.agrid}>
        <Fig
          className={styles.afig}
          ariaLabel="취임 후 개월별 두 대통령의 국정 지지율 선 그래프"
          render={(size) => <ApprovalLines size={size} range={range} />}
        />
        <div className={styles.rd} aria-live="polite">
          <strong style={{ color: range === "now" ? "var(--deep)" : "var(--vio)" }}>{rd.value}</strong>
          <div className={styles.when}>{rd.when}</div>
          <p>{rd.text}</p>
        </div>
      </div>
      <div className={styles.key}>
        <span>
          <i className={styles.dash} style={{ borderColor: "var(--vio)" }} />
          전임 정부
        </span>
        <span>
          <i className={styles.solid} style={{ borderColor: "var(--teal)" }} />현 정부
        </span>
      </div>
    </div>
  );
}

/* ───────── 인포그래픽 3: 역대 총선의 집권 연차와 여당 의석 ───────── */

/** 2004~2024년은 실제 총선 결과, fict 는 2040년 지면을 위한 가상 결과 */
const HISTORY: { year: number; president: string; party: string; nth: number; seats: number; fict?: boolean }[] = [
  { year: 2004, president: "노무현", party: "열린우리당", nth: 2, seats: 152 },
  { year: 2008, president: "이명박", party: "한나라당", nth: 1, seats: 153 },
  { year: 2012, president: "이명박", party: "새누리당", nth: 5, seats: 152 },
  { year: 2016, president: "박근혜", party: "새누리당", nth: 4, seats: 122 },
  { year: 2020, president: "문재인", party: "더불어민주당 등", nth: 3, seats: 180 },
  { year: 2024, president: "윤석열", party: "국민의힘 등", nth: 2, seats: 108 },
  { year: 2036, president: "전임 대통령", party: "가상", nth: 2, seats: 114, fict: true },
  { year: 2040, president: "현 대통령", party: "가상", nth: 2, seats: 118, fict: true },
];

export function ElectionHistory() {
  return (
    <div className={styles.root} role="table" aria-label="역대 총선의 대통령 집권 연차와 여당 의석">
      <div role="rowgroup">
        <div className={styles.hhead} role="row">
          <span role="columnheader">총선</span>
          <span role="columnheader">대통령</span>
          <span role="columnheader">집권 연차</span>
          <span className={styles.bh} aria-hidden="true">
            여당 의석
          </span>
          <span role="columnheader" className={styles.right}>
            의석
          </span>
        </div>
      </div>
      <div className={styles.hrows} role="rowgroup">
        {HISTORY.map((h) => (
          <div key={h.year} className={`${styles.hr} ${h.fict ? styles.f : ""}`} role="row">
            <span className={styles.y} role="cell">
              {h.year}
            </span>
            <span className={styles.p} role="cell">
              {h.president}
              <small>{h.party}</small>
            </span>
            <span className={`${styles.n} ${h.nth === 2 ? styles.two : ""}`} role="cell">
              {h.nth}년 차
            </span>
            <span className={styles.b} aria-hidden="true">
              <i className={h.seats >= 151 ? styles.win : undefined} style={{ width: `${(h.seats / 300) * 100}%` }} />
            </span>
            <span className={styles.s} role="cell">
              {h.seats}석
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
