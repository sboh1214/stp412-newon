"use client";

import { useState } from "react";
import type { Block } from "@/lib/types";
import type { Size } from "@/lib/useElementSize";
import { FigureFrame } from "@/components/charts/FigureFrame";
import { ArrowDef, HBars, VTimeline } from "@/components/charts/primitives";
import { Scrolly, type ScrollyFigure } from "@/components/scrolly/Scrolly";
import styles from "./figures.module.css";

/* ───────── 스크롤리 그림 8장 ───────── */

function Claims(size: Size) {
  return (
    <HBars
      size={size}
      max={22.2}
      unit="만"
      rows={[
        { label: "2039년 1~11월", value: 10.1, tip: "2039년 1~11월 신규 신청 10만 1,000명. 연금런 이전의 평년 수준(추정)." },
        {
          label: "2040년 1~11월",
          value: 22.2,
          hot: true,
          tip: "2040년 1~11월 신규 신청 22만 2,000명. 전년 같은 기간의 2.2배로, 2023년 수급 연령 상향 때와 비슷한 증가 폭(추정).",
        },
      ]}
    />
  );
}

function Rate({ width: W, height: H }: Size) {
  const data: [number, number][] = [
    [2025, 9],
    [2026, 9.5],
    [2027, 10],
    [2028, 10.5],
    [2029, 11],
    [2030, 11.5],
    [2031, 12],
    [2032, 12.5],
    [2033, 13],
  ];
  const base = H - 26;
  const bw = W / data.length;
  const narrow = W < 420;
  return (
    <>
      <line x1={0} x2={W} y1={base} y2={base} stroke="var(--soft)" />
      {data.map(([year, v], i) => {
        const h = ((base - 30) * v) / 13;
        const x = i * bw + bw * 0.18;
        const w = bw * 0.64;
        const hot = i === data.length - 1;
        const showLabel = !narrow || i % 2 === 0 || hot;
        return (
          <g key={year}>
            <rect
              data-tip={`${year}년 보험료율 ${v}%${i === 0 ? " (개혁 전 수준)" : ""}${hot ? " · 인상 완료, 이후 13% 유지" : ""}`}
              x={x}
              y={base - h}
              width={w}
              height={h}
              fill={hot ? "var(--teal)" : "var(--mute)"}
            >
              <animate attributeName="height" from="0" to={h} dur=".5s" />
              <animate attributeName="y" from={base} to={base - h} dur=".5s" />
            </rect>
            {showLabel ? (
              <>
                <text x={x + w / 2} y={base - h - 6} textAnchor="middle" fontSize={13} fontWeight={hot ? 700 : 400} fill="var(--ink)">
                  {v}
                </text>
                <text x={x + w / 2} y={base + 18} textAnchor="middle" fontSize={12} fill="var(--soft)">
                  {narrow ? `'${String(year).slice(2)}` : year}
                </text>
              </>
            ) : null}
          </g>
        );
      })}
    </>
  );
}

function Outlook({ width: W, height: H }: Size) {
  const rows: { name: string; deficit: number; empty: number; hot?: boolean }[] = [
    { name: "개혁 전", deficit: 2041, empty: 2055 },
    { name: "2025 개혁 직후", deficit: 2048, empty: 2064 },
    { name: "2038 재정계산", deficit: 2045, empty: 2059, hot: true },
  ];
  const lw = Math.min(120, W * 0.28);
  const X = (v: number) => lw + ((v - 2040) / 30) * (W - lw - 20);
  return (
    <>
      {[2040, 2050, 2060, 2070].map((t) => (
        <g key={t}>
          <line x1={X(t)} x2={X(t)} y1={20} y2={H - 24} stroke="var(--line)" />
          <text x={X(t)} y={H - 6} textAnchor="middle" fontSize={12} fill="var(--soft)">
            {t}
          </text>
        </g>
      ))}
      {rows.map((r, i) => {
        const y = 40 + (i * (H - 80)) / 2.2;
        const c = r.hot ? "var(--teal)" : "var(--mute)";
        return (
          <g key={r.name}>
            <text x={0} y={y + 5} fontSize={14} fontWeight={r.hot ? 700 : 400} fill="var(--ink)">
              {r.name}
            </text>
            <line x1={X(r.deficit)} x2={X(r.empty)} y1={y} y2={y} stroke={c} strokeWidth={4} />
            <circle
              data-tip={`${r.name} 전망 · 적자 전환 ${r.deficit}년${r.hot ? " (가상, 2025 전망보다 3년 빠름)" : ""}. 이때부터 걷는 보험료보다 나가는 연금이 많아진다.`}
              cx={X(r.deficit)}
              cy={y}
              r={9}
              fill={c}
            />
            <rect
              data-tip={`${r.name} 전망 · 기금 소진 ${r.empty}년${r.hot ? " (가상, 2025 전망보다 5년 빠름)" : ""}. 쌓아 둔 기금이 바닥나는 시점.`}
              x={X(r.empty) - 9}
              y={y - 9}
              width={18}
              height={18}
              fill={c}
            />
            <text x={X(r.deficit)} y={y - 14} textAnchor="middle" fontSize={12} fill="var(--ink)">
              {r.deficit}
            </text>
            <text x={X(r.empty)} y={y - 14} textAnchor="middle" fontSize={12} fill="var(--ink)">
              {r.empty}
            </text>
          </g>
        );
      })}
    </>
  );
}

function Trigger({ width: W, height: H }: Size) {
  const cx = W / 2;
  const bw = Math.min(240, W * 0.74);
  const bh = 48;
  const y1 = H * 0.28;
  const y2 = H * 0.62;
  return (
    <>
      <ArrowDef />
      <rect
        data-tip="2040년 3월 정부 자문위원회가 공개한 방안. 2042년 이후 수급을 시작하는 사람부터 연금액 인상률을 낮추는 자동조정장치를 적용하자는 내용(가상)."
        x={cx - bw / 2}
        y={y1 - bh / 2}
        width={bw}
        height={bh}
        rx={6}
        fill="var(--teal)"
      />
      <text x={cx} y={y1 + 5} textAnchor="middle" fontSize={15} fontWeight={700} fill="var(--on-teal)">
        신규 수급자 급여 조정안
      </text>
      <line x1={cx} y1={y1 + bh / 2} x2={cx} y2={y2 - bh / 2 - 4} stroke="var(--soft)" strokeWidth={1.5} markerEnd="url(#nw-arrow)" />
      <rect
        data-tip="조정안이 시행되기 전에 수급자가 되면 기존 급여 체계를 적용받을 수 있다는 판단이 60~64세 가입자 사이에 퍼졌다."
        x={cx - bw / 2}
        y={y2 - bh / 2}
        width={bw}
        height={bh}
        rx={6}
        fill="var(--bg)"
        stroke="var(--soft)"
        strokeWidth={1.5}
      />
      <text x={cx} y={y2 + 5} textAnchor="middle" fontSize={14} fontWeight={600} fill="var(--ink)">
        “수급자가 되면 피할 수 있다”
      </text>
      <text x={cx} y={y2 + bh / 2 + 32} textAnchor="middle" fontSize={13} fill="var(--soft)">
        이미 받는 사람은 조정 대상에서 제외
      </text>
    </>
  );
}

function Loop({ width: W, height: H }: Size) {
  const cx = W / 2;
  const cy = H / 2 + 10;
  const bw = Math.min(150, W * 0.36);
  const rx = Math.min(W / 2 - bw / 2 - 4, 190);
  const ry = Math.min(H * 0.32, 130);
  const bh = 44;
  const nodes: { name: string; x: number; y: number; tip: string }[] = [
    { name: "불안 확산", x: cx - rx, y: cy, tip: "조정안 발표 뒤 “수급자가 되면 피할 수 있다”는 판단이 퍼졌다. 4월 상담 문의는 18만 건(가상)." },
    { name: "조기 신청 급증", x: cx, y: cy - ry, tip: "60~64세 가입자가 감액을 감수하고 창구로 몰렸다. 1~11월 22만 2,000명(추정)." },
    { name: "단기 지출 증가", x: cx + rx, y: cy, tip: "한꺼번에 수급이 시작되면서 당장 나가는 연금이 늘어난다." },
    { name: "적자 앞당김 우려", x: cx, y: cy + ry, tip: "지출이 늘면 2045년 적자 전환이 더 당겨질 수 있다는 걱정이 다시 불안을 키운다." },
  ];
  const arcs = [
    `M${cx - rx} ${cy - bh / 2} Q${cx - rx} ${cy - ry} ${cx - bw / 2} ${cy - ry}`,
    `M${cx + bw / 2} ${cy - ry} Q${cx + rx} ${cy - ry} ${cx + rx} ${cy - bh / 2}`,
    `M${cx + rx} ${cy + bh / 2} Q${cx + rx} ${cy + ry} ${cx + bw / 2} ${cy + ry}`,
    `M${cx - bw / 2} ${cy + ry} Q${cx - rx} ${cy + ry} ${cx - rx} ${cy + bh / 2}`,
  ];
  return (
    <>
      <ArrowDef />
      {arcs.map((d, i) => (
        <path key={i} d={d} fill="none" stroke="var(--soft)" strokeWidth={1.5} markerEnd="url(#nw-arrow)" />
      ))}
      {nodes.map((n, i) => (
        <g key={n.name}>
          <rect
            data-tip={`${n.name}: ${n.tip}`}
            className={styles.pulse}
            style={{ animationDelay: `${i}s` }}
            x={n.x - bw / 2}
            y={n.y - bh / 2}
            width={bw}
            height={bh}
            rx={6}
            fill="var(--bg)"
            stroke="var(--teal)"
            strokeWidth={1.5}
          />
          <text x={n.x} y={n.y + 5} textAnchor="middle" fontSize={14} fontWeight={600} fill="var(--ink)">
            {n.name}
          </text>
        </g>
      ))}
      {W >= 480 ? (
        <text x={cx} y={cy + 5} textAnchor="middle" fontSize={13} fill="var(--soft)">
          먼저 받는 게 이득?
        </text>
      ) : null}
    </>
  );
}

/** 손익분기 나이. k년 앞당기면 연금액은 (1 − 0.06k)배가 된다. */
function breakEven(k: number) {
  const share = 1 - 0.06 * k;
  const start = 65 - k;
  return { share, start, age: (65 - start * share) / (1 - share) };
}

/** 조기 수령과 정상 수령의 누적 수령액 비교 (65세 정상 수령 연금 1년치 = 1) */
function BreakEvenChart({ size, years, life }: { size: Size; years: number; life?: number }) {
  const { width: W, height: H } = size;
  const { share, start, age } = breakEven(years);
  const a0 = 60;
  // 계산기에서는 예상 수명을 100세까지 고를 수 있으므로 가로축을 100세까지 넓힌다(본문 그래프는 95세까지).
  const a1 = life ? 100 : 95;
  const X = (a: number) => 40 + ((a - a0) / (a1 - a0)) * (W - 60);
  const ym = a1 - 65;
  const Y = (v: number) => H - 28 - (v / ym) * (H - 60);
  const cum = (s0: number, f: number, a: number) => Math.max(0, a - s0) * f;
  return (
    <>
      {[0, 10, 20, 30].map((v) => (
        <g key={v}>
          <line x1={40} x2={W - 20} y1={Y(v)} y2={Y(v)} stroke="var(--line)" />
          <text x={32} y={Y(v) + 4} textAnchor="end" fontSize={12} fill="var(--soft)">
            {v}
          </text>
        </g>
      ))}
      {(life ? [60, 70, 80, 90, 100] : [60, 70, 80, 90]).map((a) => (
        <text key={a} x={X(a)} y={H - 8} textAnchor="middle" fontSize={12} fill="var(--soft)">
          {a}세
        </text>
      ))}
      <path
        d={`M${X(a0)} ${Y(0)}L${X(65)} ${Y(0)}L${X(a1)} ${Y(cum(65, 1, a1))}`}
        fill="none"
        stroke="var(--mute)"
        strokeWidth={5}
        data-tip={`65세 정상 수령: 감액 없이 받는다. 늦게 시작하지만 ${age.toFixed(1)}세부터 누적액이 조기 수령을 앞선다.`}
      />
      <path
        d={`M${X(a0)} ${Y(0)}L${X(start)} ${Y(0)}L${X(a1)} ${Y(cum(start, share, a1))}`}
        fill="none"
        stroke="var(--teal)"
        strokeWidth={5}
        data-tip={`${start}세 조기 수령: 연금액 ${Math.round(years * 6)}% 감액(평생 ${Math.round(share * 100)}%만 받음). ${age.toFixed(1)}세까지는 누적액이 더 많다.`}
      />
      {/* 예상 수명 세로선은 라벨들보다 먼저 그려, 손익분기 라벨 글자 위로 선이 지나가지 않게 한다. */}
      {life ? <line x1={X(life)} x2={X(life)} y1={Y(0)} y2={Y(ym)} stroke="var(--deep)" strokeWidth={1} /> : null}
      {age <= a1 ? (
        <>
          <line x1={X(age)} x2={X(age)} y1={Y(0)} y2={24} stroke="var(--soft)" strokeDasharray="4 4" />
          <text
            x={Math.min(X(age) + 6, W - 110)}
            y={36}
            fontSize={13}
            fontWeight={700}
            fill="var(--ink)"
            stroke={life ? "var(--card)" : "none"}
            strokeWidth={4}
            paintOrder="stroke"
          >
            손익분기 {age.toFixed(1)}세
          </text>
        </>
      ) : null}
      {life ? (
        <>
          {/* 위쪽은 손익분기·65세 정상 라벨과 겹치므로, 두 선 아래 빈 곳(가로축 바로 위)에 둔다. */}
          <text
            x={X(life) + 68 <= W - 20 ? X(life) + 6 : X(life) - 6}
            y={Y(0) - 7}
            textAnchor={X(life) + 68 <= W - 20 ? "start" : "end"}
            fontSize={12}
            fill="var(--deep)"
            stroke="var(--card)"
            strokeWidth={4}
            paintOrder="stroke"
          >
            예상 수명
          </text>
        </>
      ) : null}
      <text x={W - 20} y={Y(cum(65, 1, a1)) - 8} textAnchor="end" fontSize={12} fill="var(--soft)">
        65세 정상
      </text>
      {/* 선이 오른쪽 위로 올라가므로, 라벨 폭(약 54px)만큼 왼쪽에서의 선 높이보다 아래에 둬야 선과 겹치지 않는다. */}
      <text
        x={W - 26}
        y={Y(cum(start, share, a1)) + ((((H - 60) / ym) * share) / ((W - 60) / (a1 - a0))) * 60 + 16}
        textAnchor="end"
        fontSize={12}
        fontWeight={700}
        fill="var(--deep)"
        stroke={life ? "var(--card)" : "none"}
        strokeWidth={4}
        paintOrder="stroke"
      >
        {start}세 조기
      </text>
    </>
  );
}

function Youth(size: Size) {
  return (
    <HBars
      size={size}
      max={100}
      unit="%"
      rows={[
        { label: "불신 · 2023 조사", value: 75.6, tip: "2023년 20~39세 1,152명 조사에서 75.6%가 국민연금을 불신(한국여성정책연구원, 실제)." },
        { label: "불신 · 2040 추정", value: 84, hot: true, tip: "2040년 NEW:ON 설문 84%가 불신. 2023년 실제 조사에서 연금런 이후 상승을 가정한 추정." },
        { label: "폐지·선택 · 2024", value: 29.4, tip: "2024년 18~29세 29.4%가 국민연금 폐지를 개혁 방안으로 꼽음(연금개혁청년행동, 실제)." },
        { label: "폐지·선택 · 2040", value: 41, hot: true, tip: "2040년 41%가 폐지 또는 선택가입 전환 요구. 2024년 조사에서 상승을 가정한 추정." },
      ]}
    />
  );
}

function Timeline(size: Size) {
  return (
    <VTimeline
      size={size}
      events={[
        { date: "2025.3", label: "개혁법 통과", tip: "보험료율 13%·소득대체율 43% 국민연금법 개정안 국회 통과(실제)." },
        { date: "2026.1", label: "개정법 시행", tip: "보험료율 9.5%로 첫 인상, 소득대체율 43% 적용(실제)." },
        { date: "2033", label: "보험료율 13%", tip: "매년 0.5%p 인상이 끝나 13%에 도달." },
        { date: "2038", label: "제8차 재정계산", tip: "적자 전환 2045년, 기금 소진 2059년으로 앞당겨짐(가상)." },
        { date: "2040.3", label: "조정안 공개", tip: "특별재정점검 뒤 신규 수급자 급여 조정안 공개, 연금런 시작(가상)." },
        { date: "2040.4", label: "총선", tip: "연금·노후 불안이 투표 요인 상위 3위 안에(가상)." },
        { date: "2040.12.20", label: "통계 발표·집회", hot: true, tip: "1~11월 신청 22만 2,000명 발표, 광화문 집회와 맞불 집회(가상)." },
        { date: "2040.12 말", label: "정부안 발표 예정", tip: "정부의 추가 연금개혁안 발표 예정(가상)." },
      ]}
    />
  );
}

const FIGURES: ScrollyFigure[] = [
  { label: "신청자", caption: "조기노령연금 신규 신청, 1년 새 2.2배", sub: "1~11월 신규 신청자 수(만 명)", source: "추정치 · 2022~2023년 국민연금 공표통계 기반", render: Claims },
  { label: "보험료율", caption: "보험료율, 매년 0.5%p씩 올라 2033년 13%로", sub: "국민연금 보험료율(%)", source: "실제 · 2025년 개정 국민연금법", render: Rate },
  { label: "재정 전망", caption: "적자 전환, 2048년에서 2045년으로 당겨져", sub: "● 적자 전환  ■ 기금 소진", source: "실제(개혁 전·직후 전망) + 가상(제8차 재정계산)", render: Outlook },
  { label: "조정안", caption: "방아쇠: 신규 수급자만 급여 조정", sub: "조정안이 불안에 불을 붙였다", source: "가상 · 2040년 3월 자문위원회 조정안", render: Trigger },
  { label: "악순환", caption: "연금런은 스스로 커지는 고리다", sub: "먼저 움직일수록 유리하다는 믿음", source: "연금런의 구조", render: Loop },
  {
    label: "손익분기",
    caption: "5년 앞당기면 77세 무렵부터 손해",
    sub: "누적 수령액(65세 정상 수령 연금 1년치 = 1)",
    source: "계산 · 1년당 6% 감액, 물가 연동 제외",
    render: (size) => <BreakEvenChart size={size} years={5} />,
  },
  { label: "세대", caption: "20~30대 불신, 75.6%에서 84%로", sub: "20~30대 응답 비율(%)", source: "실제 조사(2023·2024년) + 2040년 추정", render: Youth },
  { label: "일정", caption: "15년 전 개혁에서 오늘의 연금런까지", sub: "간격은 실제 기간에 비례하지 않음", source: "주요 일정", render: Timeline },
];

export function PensionScrolly({ steps }: { steps: Block[][] }) {
  return <Scrolly steps={steps} figures={FIGURES} footnotes />;
}

/* ───────── 조기 수령 계산기 ───────── */

export function PensionCalculator() {
  const [amount, setAmount] = useState(120);
  const [years, setYears] = useState(5);
  const [life, setLife] = useState(88);

  const { share, start, age } = breakEven(years);
  const early = amount * share;
  const total = (s0: number, f: number) => Math.max(0, life - s0) * 12 * amount * f;
  const gap = total(start, share) - total(65, 1);

  return (
    <div className={styles.calc}>
      <div className={styles.ctl}>
        <label>
          65세에 받을 월 연금액 <output>{amount}만 원</output>
          <input type="range" aria-label="65세에 받을 월 연금액(만 원)" min={40} max={250} step={5} value={amount} onChange={(e) => setAmount(Number(e.target.value))} />
        </label>
        <label>
          앞당겨 받을 기간{" "}
          <output>
            {years}년 ({start}세부터)
          </output>
          <input type="range" aria-label="앞당겨 받을 기간(년)" min={1} max={5} step={1} value={years} onChange={(e) => setYears(Number(e.target.value))} />
        </label>
        <label>
          예상 수명 <output>{life}세</output>
          <input type="range" aria-label="예상 수명(세)" min={70} max={100} step={1} value={life} onChange={(e) => setLife(Number(e.target.value))} />
        </label>
      </div>
      <div>
        <div className={styles.kpis}>
          <div>
            <span>조기 수령 월 연금</span>
            <strong>{Math.round(early)}만 원</strong>
          </div>
          <div>
            <span>손익분기 나이</span>
            <strong>{age.toFixed(1)}세</strong>
          </div>
          <div>
            <span>예상 수명까지 차이</span>
            <strong style={{ color: gap >= 0 ? "var(--deep)" : "var(--warn)" }}>
              {gap >= 0 ? "+" : "−"}
              {Math.abs(Math.round(gap)).toLocaleString("ko-KR")}만 원
            </strong>
          </div>
        </div>
        <FigureFrame
          height={300}
          ariaLabel="조기 수령과 정상 수령의 누적 수령액 비교"
          render={(size) => <BreakEvenChart size={size} years={years} life={life} />}
        />
      </div>
    </div>
  );
}
