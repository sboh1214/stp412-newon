"use client";

import { useId, useState, type ReactNode } from "react";
import type { Size } from "@/lib/useElementSize";
import { FigureFrame } from "@/components/charts/FigureFrame";
import { HBars } from "@/components/charts/primitives";
import { CAPS, DRUG_STEPS, FACTORS, REVENUE_2035, REVENUE_2040, SECTOR, type FactorKey } from "./data";
import styles from "./figures.module.css";

/** 418.6 → "418조 6,000억 원", 824 → "824조 원" */
function won(v: number) {
  const tenths = Math.round(v * 10);
  const jo = Math.floor(tenths / 10);
  const eok = (tenths % 10) * 1000;
  if (jo === 0) return `${eok.toLocaleString("ko-KR")}억 원`;
  return eok ? `${jo}조 ${eok.toLocaleString("ko-KR")}억 원` : `${jo}조 원`;
}

const FICTION = "가상 설정 · 2040년 지면을 위해 NEW:ON이 설정한 수치입니다. 실제 주가·실적이 아니며 전망치도 아닙니다.";

function FigureBlock({
  kicker = "인터랙티브",
  title,
  sub,
  children,
  source,
}: {
  kicker?: string;
  title: string;
  sub: string;
  children: ReactNode;
  source?: string;
}) {
  const id = useId();
  return (
    <section className={styles.figure} aria-labelledby={id}>
      <div className={styles.kicker}>{kicker}</div>
      <h3 id={id} className={styles.cap}>
        {title}
      </h3>
      <p className={styles.sub}>{sub}</p>
      {children}
      {source ? <p className={styles.src}>{source}</p> : null}
    </section>
  );
}

const LAST = CAPS.length - 1;

/** 5년간 늘어난 매출과 그 가운데 AI가 설계한 의약품의 몫(조 원) */
const GROWTH = FACTORS.reduce((a, f) => a + f.value, 0);
const AI_GROWTH = FACTORS.reduce((a, f) => a + f.ai, 0);
const pct = (part: number, whole: number) => `${Math.round((part / whole) * 100)}%`;

/* ───────── 머리: 핵심 숫자 셋 ───────── */

export function KeyFigures() {
  const { elec, bio } = CAPS[LAST];
  return (
    <div className={styles.keys}>
      <div>
        <strong>{bio}조 원</strong>
        <span>삼성바이오로직스 시가총액</span>
      </div>
      <div>
        <strong>{(bio - elec).toFixed(1)}조 원</strong>
        <span>삼성전자와의 격차</span>
      </div>
      <div className={styles.aiKey}>
        <strong>{pct(AI_GROWTH, GROWTH)}</strong>
        <span>5년간 늘어난 매출 중 AI 설계 의약품 몫</span>
      </div>
    </div>
  );
}

/* ───────── 1. 시가총액 추이와 교차 시점 ───────── */

function CapChart({ size, idx, onPick }: { size: Size; idx: number; onPick: (i: number) => void }) {
  const { width: W, height: H } = size;
  const ml = 38;
  const mr = 16;
  const mt = 22;
  const mb = 26;
  const step = (W - ml - mr) / LAST;
  const X = (i: number) => ml + i * step;
  const Y = (v: number) => mt + (1 - v / 900) * (H - mt - mb);
  const path = (key: "elec" | "bio") => CAPS.map((d, i) => `${i ? "L" : "M"}${X(i)} ${Y(d[key])}`).join("");
  const cur = CAPS[idx];
  const bioTop = cur.bio > cur.elec;
  const anchor = idx === 0 ? "start" : idx === LAST ? "end" : "middle";
  const everyYear = W >= 560;
  return (
    <>
      {[0, 300, 600, 900].map((v) => (
        <g key={v}>
          <line x1={ml} x2={W - mr} y1={Y(v)} y2={Y(v)} stroke={v === 0 ? "var(--soft)" : "var(--line)"} />
          <text x={ml - 8} y={Y(v) + 4} textAnchor="end" fontSize={12} fill="var(--soft)">
            {v}
          </text>
        </g>
      ))}
      {CAPS.map((d, i) =>
        everyYear || i % 5 === 0 ? (
          <text
            key={d.year}
            x={X(i)}
            y={H - 8}
            textAnchor={i === 0 ? "start" : i === LAST ? "end" : "middle"}
            fontSize={12}
            fontWeight={i === idx ? 700 : 400}
            fill={i === idx ? "var(--ink)" : "var(--soft)"}
          >
            {d.year}
          </text>
        ) : null,
      )}
      <line x1={X(idx)} x2={X(idx)} y1={mt - 8} y2={Y(0)} stroke="var(--soft)" strokeDasharray="4 4" />
      <path d={path("elec")} fill="none" stroke="var(--soft)" strokeWidth={3} strokeLinejoin="round" />
      <path d={path("bio")} fill="none" stroke="var(--teal)" strokeWidth={4} strokeLinejoin="round" />
      {CAPS.map((d, i) => (
        <g key={d.year}>
          <circle cx={X(i)} cy={Y(d.elec)} r={i === idx ? 7 : 3} fill="var(--soft)" stroke="var(--bg)" strokeWidth={i === idx ? 2 : 0} />
          <circle cx={X(i)} cy={Y(d.bio)} r={i === idx ? 7 : 3} fill="var(--teal)" stroke="var(--bg)" strokeWidth={i === idx ? 2 : 0} />
        </g>
      ))}
      <text
        x={X(idx)}
        y={bioTop ? Y(cur.elec) + 24 : Y(cur.elec) - 13}
        textAnchor={anchor}
        fontSize={13}
        fontWeight={700}
        fill="var(--ink)"
        stroke="var(--bg)"
        strokeWidth={4}
        paintOrder="stroke"
      >
        {cur.elec}조
      </text>
      <text
        x={X(idx)}
        y={bioTop ? Y(cur.bio) - 13 : Y(cur.bio) + 24}
        textAnchor={anchor}
        fontSize={13}
        fontWeight={700}
        fill="var(--deep)"
        stroke="var(--bg)"
        strokeWidth={4}
        paintOrder="stroke"
      >
        {cur.bio}조
      </text>
      {/* 연도별 선택 영역: 누르면 그 해로 옮겨 간다(키보드는 아래 슬라이더) */}
      {CAPS.map((d, i) => (
        <rect
          key={d.year}
          x={X(i) - step / 2}
          y={0}
          width={step}
          height={H}
          fill="var(--bg)"
          fillOpacity={0}
          style={{ cursor: "pointer" }}
          onClick={() => onPick(i)}
        />
      ))}
    </>
  );
}

export function CapRace() {
  const [idx, setIdx] = useState(LAST);
  const cur = CAPS[idx];
  const when = idx === LAST ? "2040년 12월 20일 종가" : `${cur.year}년 말`;
  const gap = Math.abs(cur.bio - cur.elec);
  const bioTop = cur.bio > cur.elec;
  const summary = bioTop
    ? `삼성바이오로직스가 ${won(gap)} 앞서며 처음으로 1위에 올랐다.`
    : `삼성전자가 ${won(gap)} 앞섰다. 삼성바이오로직스의 ${(cur.elec / cur.bio).toFixed(1)}배.`;

  return (
    <FigureBlock
      title="8배 차이가 10년 만에 뒤집혔다"
      sub="삼성전자와 삼성바이오로직스의 시가총액(조 원). 각 연도 말 기준, 2040년은 12월 20일 종가. 그래프를 누르거나 슬라이더를 움직여 시점을 고르세요."
      source={FICTION}
    >
      <label className={styles.slider}>
        <span>
          시점 고르기 <output>{when}</output>
        </span>
        <input
          type="range"
          min={0}
          max={LAST}
          step={1}
          value={idx}
          onChange={(e) => setIdx(Number(e.target.value))}
          aria-label="시점 고르기"
          aria-valuetext={when}
        />
      </label>
      <div className={styles.kpis}>
        <div>
          <span>
            <i className={styles.swatch} style={{ background: "var(--soft)" }} />
            삼성전자
          </span>
          <strong>{won(cur.elec)}</strong>
        </div>
        <div>
          <span>
            <i className={styles.swatch} style={{ background: "var(--teal)" }} />
            삼성바이오로직스
          </span>
          <strong className={bioTop ? styles.hot : undefined}>{won(cur.bio)}</strong>
        </div>
      </div>
      <p className={styles.status} role="status">
        <b>{when}</b> · {summary}
      </p>
      <FigureFrame
        height={300}
        tips={false}
        ariaLabel={`삼성전자와 삼성바이오로직스의 시가총액 추이. ${when} 기준 삼성전자 ${won(cur.elec)}, 삼성바이오로직스 ${won(cur.bio)}.`}
        render={(size) => <CapChart size={size} idx={idx} onPick={setIdx} />}
      />
    </FigureBlock>
  );
}

/* ───────── 2. 매출을 끌어올린 요인 분해 ───────── */

const FILL: Record<FactorKey, { fill: string; text: string; stroke?: string }> = {
  antibody: { fill: "var(--wash)", text: "var(--deep)", stroke: "var(--teal)" },
  biosecure: { fill: "var(--teal)", text: "var(--on-teal)" },
  cgt: { fill: "var(--deep)", text: "var(--bg)" },
};

function FactorChart({ size, on, ai }: { size: Size; on: Record<FactorKey, boolean>; ai: boolean }) {
  const { width: W } = size;
  const hatch = useId();
  const right = 62;
  const S = (v: number) => (v / REVENUE_2040) * (W - right);
  const bh = 38;
  const y1 = 26;
  const y2 = 112;
  // 좁은 화면에서는 막대 위 'AI 2.2' 글자가 '2040년 1~3분기'와 겹치므로 그 글자를 한 줄 올린다.
  const rowY = y2 - (ai && W < 460 ? 26 : 8);
  const active = FACTORS.filter((f) => on[f.key]);
  const total = REVENUE_2035 + active.reduce((a, f) => a + f.value, 0);
  const full = total > REVENUE_2040 - 0.05;
  const segs = active.reduce<{ key: FactorKey; value: number; ai: number; tip: string; x: number }[]>((acc, f) => {
    const prev = acc[acc.length - 1];
    return [...acc, { key: f.key, value: f.value, ai: f.ai, tip: f.tip, x: prev ? prev.x + S(prev.value) : S(REVENUE_2035) }];
  }, []);
  return (
    <>
      <defs>
        <pattern id={hatch} width={7} height={7} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width={7} height={7} fill="var(--ai)" />
          <rect width={3} height={7} fill="var(--bg)" opacity={0.45} />
        </pattern>
      </defs>
      <text x={0} y={y1 - 8} fontSize={13} fill="var(--soft)">
        2035년 1~3분기
      </text>
      <rect
        data-tip="2035년 1~3분기 누적 매출 9조 4,000억 원(가상 설정). 5년 전의 출발점."
        x={0}
        y={y1}
        width={S(REVENUE_2035)}
        height={bh}
        rx={2}
        fill="var(--mute)"
      />
      <text x={S(REVENUE_2035) + 8} y={y1 + bh / 2 + 5} fontSize={14} fill="var(--ink)">
        {REVENUE_2035}조
      </text>

      <text x={0} y={rowY} fontSize={13} fill="var(--soft)">
        2040년 1~3분기
      </text>
      <rect
        data-tip="5년 전에도 있던 매출 9조 4,000억 원. 여기에 세 요인이 더해졌다."
        x={0}
        y={y2}
        width={S(REVENUE_2035)}
        height={bh}
        rx={2}
        fill="var(--mute)"
      />
      {segs.map((s) => {
        const w = S(s.value);
        const c = FILL[s.key];
        // AI 몫은 칸의 왼쪽부터 사선 무늬로 덮고, 금액은 남은 칸에 들어갈 때만 적는다.
        const aw = ai ? S(s.ai) : 0;
        return (
          <g key={s.key}>
            <rect data-tip={s.tip} x={s.x + 1} y={y2} width={w - 1} height={bh} fill={c.fill} stroke={c.stroke} strokeWidth={c.stroke ? 1 : 0} />
            {aw > 0 ? (
              <>
                <rect data-tip={s.tip} x={s.x + 1} y={y2} width={aw - 1} height={bh} fill={`url(#${hatch})`} />
                <text x={s.x + aw / 2} y={y2 - 8} textAnchor="middle" fontSize={12} fontWeight={700} fill="var(--ai)">
                  AI {s.ai}
                </text>
              </>
            ) : null}
            {w - aw >= 30 ? (
              <text x={s.x + aw + (w - aw) / 2} y={y2 + bh / 2 + 5} textAnchor="middle" fontSize={13} fontWeight={700} fill={c.text}>
                +{s.value}
              </text>
            ) : null}
          </g>
        );
      })}
      {full ? null : (
        <>
          <rect
            x={S(total) + 1}
            y={y2 + 1}
            width={S(REVENUE_2040) - S(total) - 2}
            height={bh - 2}
            fill="none"
            stroke="var(--soft)"
            strokeDasharray="4 4"
          />
          {/* 점선 칸은 올해 실제 매출까지의 빈자리. 금액은 오른쪽 여백에 옅게 적는다(아래 합계 글자와 겹치지 않게). */}
          <text x={S(REVENUE_2040) + 8} y={y2 + bh / 2 + 5} fontSize={14} fill="var(--soft)">
            {REVENUE_2040}조
          </text>
        </>
      )}
      <text
        x={full ? S(REVENUE_2040) + 8 : S(total)}
        y={full ? y2 + bh / 2 + 5 : y2 + bh + 18}
        textAnchor={full ? "start" : "end"}
        fontSize={14}
        fontWeight={700}
        fill="var(--ink)"
      >
        {total.toFixed(1)}조
      </text>
      {ai ? (
        <>
          <rect x={0} y={y2 + bh + 30} width={12} height={12} fill={`url(#${hatch})`} />
          <text x={18} y={y2 + bh + 41} fontSize={13} fill="var(--soft)">
            AI가 설계한 의약품 몫
          </text>
        </>
      ) : null}
    </>
  );
}

export function GrowthFactors() {
  const [on, setOn] = useState<Record<FactorKey, boolean>>({ cgt: true, biosecure: true, antibody: true });
  const [ai, setAi] = useState(false);
  const active = FACTORS.filter((f) => on[f.key]);
  const total = REVENUE_2035 + active.reduce((a, f) => a + f.value, 0);
  const missing = REVENUE_2040 - total;
  const times = (total / REVENUE_2035).toFixed(1);
  const summary =
    active.length === FACTORS.length
      ? `세 요인을 모두 더한 올해 1~3분기 매출은 ${won(REVENUE_2040)}. 5년 전의 ${times}배다.`
      : active.length === 0
        ? `세 요인이 모두 없었다면 매출은 5년 전과 같은 ${won(REVENUE_2035)}에 머문다.`
        : `꺼 둔 요인이 없었다면 매출은 ${won(total)}. 올해보다 ${won(missing)} 적고, 5년 전의 ${times}배에 그친다.`;
  const aiSum = active.reduce((a, f) => a + f.ai, 0);

  return (
    <FigureBlock
      title="늘어난 매출 14조 9,000억 원, 어디서 왔나"
      sub="삼성바이오로직스 1~3분기 누적 매출(조 원). 요인을 눌러 끄면 그 요인이 없었을 때의 매출이 나옵니다. 맨 아래 버튼을 누르면 요인마다 AI가 설계한 의약품에서 나온 몫이 사선 무늬로 표시됩니다."
      source={`${FICTION} 요인별 금액과 AI 몫은 ‘증권업계 추정’이라는 설정입니다.`}
    >
      <div className={styles.factors}>
        <div className={styles.toggles} role="group" aria-label="매출 증가 요인 켜고 끄기">
          {[...FACTORS].reverse().map((f) => (
            <button
              key={f.key}
              type="button"
              className={styles.toggle}
              aria-pressed={on[f.key]}
              onClick={() => setOn((prev) => ({ ...prev, [f.key]: !prev[f.key] }))}
            >
              <i
                className={styles.swatch}
                style={{ background: FILL[f.key].fill, borderColor: FILL[f.key].stroke ?? FILL[f.key].fill }}
              />
              <span>{f.label}</span>
              <b>+{won(f.value)}</b>
            </button>
          ))}
          <button type="button" className={styles.aiToggle} aria-pressed={ai} onClick={() => setAi((v) => !v)}>
            <i className={styles.hatch} aria-hidden="true" />
            <span>AI가 설계한 의약품 몫 보기</span>
            <b>{ai ? "켜짐" : "꺼짐"}</b>
          </button>
        </div>
        <div>
          <p className={styles.status} role="status">
            {summary}
            {!ai ? null : aiSum > 0 ? (
              <>
                {" "}
                켜 둔 요인 가운데 AI가 설계한 의약품 몫은 <b className={styles.aiText}>{won(aiSum)}</b>
                {active.length === FACTORS.length ? `, 늘어난 매출의 ${pct(aiSum, GROWTH)}다.` : "이다."}
              </>
            ) : (
              " 켜 둔 요인에는 AI가 설계한 의약품 몫이 없다."
            )}
          </p>
          <FigureFrame
            height={200}
            ariaLabel={`삼성바이오로직스 1~3분기 누적 매출 비교. 2035년 ${won(REVENUE_2035)}, 선택한 요인을 반영한 2040년 ${won(total)}.${ai ? ` 이 가운데 AI가 설계한 의약품 몫 ${aiSum > 0 ? won(aiSum) : "없음"}.` : ""}`}
            render={(size) => <FactorChart size={size} on={on} ai={ai} />}
          />
        </div>
      </div>
    </FigureBlock>
  );
}

/* ───────── 3. AI 설계 신약이 약이 되기까지 ───────── */

export function DrugPath() {
  const [cur, setCur] = useState(1);
  const now = DRUG_STEPS[cur];
  return (
    <FigureBlock
      kicker="인포그래픽"
      title="AI 설계 신약이 환자에게 닿기까지"
      sub="AI가 후보를 설계한 뒤 약이 만들어지기까지의 단계입니다. 단계를 누르면 누가 무엇을 하는지 볼 수 있습니다."
    >
      <ol className={styles.path}>
        {DRUG_STEPS.map((s, i) => (
          <li key={s.step}>
            <button
              type="button"
              className={s.kind === "ai" ? styles.byAi : styles.byCdmo}
              aria-pressed={i === cur}
              onClick={() => setCur(i)}
            >
              <span className={styles.stepNo}>{s.step}</span>
              <span className={styles.stepTitle}>{s.title}</span>
              <span className={styles.stepWho}>{s.who}</span>
            </button>
          </li>
        ))}
      </ol>
      <div className={styles.stepDetail} aria-live="polite">
        <strong>
          {now.step} · {now.title}
        </strong>
        <p>{now.text}</p>
      </div>
    </FigureBlock>
  );
}

/* ───────── 4. 코스피 업종 비중 ───────── */

export function SectorShare() {
  return (
    <section className={styles.figure}>
      <FigureFrame
        caption="반도체 비중은 절반 가까이 줄고, 바이오는 두 배로"
        sub="코스피 시가총액에서 반도체와 바이오·헬스케어 업종이 차지하는 비중(%). 2030년 말과 2040년 12월 20일"
        source={FICTION}
        height={230}
        render={(size) => (
          <HBars
            size={size}
            max={36}
            unit="%"
            rows={[
              { label: "반도체 · 2030", value: SECTOR.chip.y2030, tip: "2030년 말 반도체 업종은 코스피 시가총액의 31%를 차지했다(가상 설정)." },
              { label: "반도체 · 2040", value: SECTOR.chip.y2040, tip: "2040년 12월 20일 반도체 업종 비중은 17%. 10년 새 절반 가까이 줄었지만 아직 바이오·헬스케어보다 1%포인트 높다(가상 설정)." },
              { label: "바이오 · 2030", value: SECTOR.bio.y2030, tip: "2030년 말 바이오·헬스케어 업종 비중은 8%(가상 설정)." },
              { label: "바이오 · 2040", value: SECTOR.bio.y2040, hot: true, tip: "2040년 12월 20일 바이오·헬스케어 업종 비중은 16%. 10년 새 두 배가 됐다(가상 설정)." },
            ]}
          />
        )}
      />
    </section>
  );
}
