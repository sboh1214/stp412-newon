"use client";

import { useState } from "react";
import type { Block } from "@/lib/types";
import type { Size } from "@/lib/useElementSize";
import { ArrowDef, Chain, HBars, VTimeline, WrapText, type ChainNode } from "@/components/charts/primitives";
import { Scrolly, type ScrollyFigure } from "@/components/scrolly/Scrolly";
import styles from "./figures.module.css";

/* ───────── 데이터 (팀 시안 그대로) ───────── */

interface Uni {
  /** 짧은 이름 */
  name: string;
  full: string;
  /** 평가 방식 */
  method: string;
  /** 평가 방식 설명 */
  detail: string;
  /** 역량 5개(COMP 순서)의 중요도. 5점 만점, 가상 값 */
  weights: number[];
}

const UNIS: Uni[] = [
  { name: "서울대", full: "서울대학교", method: "심층 구술면접", detail: "제시문을 읽고 교수 3명과 약 40분간 질의응답", weights: [5, 2, 3, 3, 2] },
  { name: "KAIST", full: "KAIST", method: "합숙형 문제해결 평가", detail: "2박 3일 동안 6명 안팎이 한 팀으로 공동 연구 과제 수행", weights: [3, 5, 3, 2, 4] },
  { name: "연세대", full: "연세대학교", method: "포트폴리오 기반 심층면접", detail: "3년간 활동의 문제의식과 배운 점을 묻는 면접", weights: [3, 2, 5, 3, 2] },
  { name: "고려대", full: "고려대학교", method: "집단토론 및 상황면접", detail: "토론과 가상 상황 대처로 소통·비판적 사고 평가", weights: [2, 2, 3, 5, 3] },
  { name: "성균관대", full: "성균관대학교", method: "프로젝트 기반 실무평가", detail: "기업·지역사회가 낸 과제를 정해진 시간 안에 해결", weights: [2, 3, 2, 3, 5] },
];

const COMP = ["학문적 깊이", "연구·협업", "자기주도·성장", "소통·리더십", "실무·융합"];

const COMP_HINT = [
  "한 분야를 깊이 파고들어 논리적으로 설명하는 힘",
  "팀으로 실험·연구하며 새 문제를 푸는 경험",
  "스스로 활동을 시작하고 성장 과정을 기록한 경험",
  "토론하고 설득하며 팀을 이끄는 능력",
  "결과물을 직접 만들고 여러 분야를 엮는 능력",
];

/** 전형별 선발 비중(%). MIX_LABEL 순서 */
const MIX: [number, number[]][] = [
  [2027, [2, 34, 11, 10, 43]],
  [2030, [8, 36, 12, 8, 36]],
  [2033, [27, 34, 10, 5, 24]],
  [2036, [47, 28, 8, 3, 14]],
  [2040, [63, 22, 6, 2, 7]],
];

const MIX_LABEL = ["자율심층평가", "학생부종합", "학생부교과", "논술", "수능 위주"];

/* ───────── 스크롤리 그림 10장 ───────── */

function Swap(size: Size) {
  return (
    <HBars
      size={size}
      max={70}
      unit="%"
      rows={[
        { label: "수능 위주 · 2027", value: 43, tip: "2027학년도 주요 16개 대학 정시(수능 위주) 비율 43.4%(실제, 대교협 시행계획 기준 분석)." },
        { label: "수능 위주 · 2040", value: 7, hot: true, tip: "2040학년도 수능 위주 전형 7%(가상). 대부분 대학에서 수능은 최저 학력 기준으로 바뀌었다." },
        { label: "자율심층 · 2027", value: 2, tip: "2027학년도에는 자율심층평가가 없었다. 면접 중심 일부 전형을 2% 안팎으로 추정." },
        { label: "자율심층 · 2040", value: 63, hot: true, tip: "2040학년도 주요 대학 신입생의 63%가 자율심층평가로 입학(가상)." },
      ]}
    />
  );
}

function Grade({ width: W, height: H }: Size) {
  const lw = W < 420 ? 60 : 90;
  const bw = W - lw - 10;
  const bh = Math.min(56, H * 0.16);
  const rows: { name: string; shares: number[]; note: string }[] = [
    { name: "9등급제", shares: [4, 7, 12, 17, 20, 17, 12, 7, 4], note: "2027학년도 대입까지 쓰인 고교 내신 9등급 상대평가. 1등급은 상위 4%." },
    {
      name: "5등급제",
      shares: [10, 24, 32, 24, 10],
      note: "2025년 고1부터 적용된 내신 5등급제. 1등급이 상위 10%로 넓어져 최상위권 변별이 어려워졌다.",
    },
  ];
  return (
    <>
      {rows.map((r, ri) => {
        const y = H * 0.22 + ri * (bh + H * 0.24);
        return (
          <g key={r.name}>
            <text x={0} y={y + bh / 2 + 5} fontSize={15} fontWeight={700} fill="var(--ink)">
              {r.name}
            </text>
            {r.shares.map((p, i) => {
              const before = r.shares.slice(0, i).reduce((a, b) => a + b, 0);
              const x = lw + (bw * before) / 100;
              const w = (bw * p) / 100;
              const hot = i === 0;
              return (
                <g key={i}>
                  <rect
                    data-tip={`${r.name} ${i + 1}등급: ${p}%${hot ? ` · ${r.note}` : ""}`}
                    x={x}
                    y={y}
                    width={w - 1.5}
                    height={bh}
                    fill={hot ? "var(--teal)" : i % 2 ? "var(--mute)" : "var(--line)"}
                  />
                  {w > 22 ? (
                    <text
                      x={x + w / 2}
                      y={y + bh / 2 + 5}
                      textAnchor="middle"
                      fontSize={13}
                      fontWeight={hot ? 700 : 400}
                      fill={hot ? "var(--on-teal)" : "var(--ink)"}
                    >
                      {i + 1}
                    </text>
                  ) : null}
                </g>
              );
            })}
            <text x={lw} y={y - 10} fontSize={14} fontWeight={700} fill="var(--deep)">
              1등급 {r.shares[0]}%
            </text>
          </g>
        );
      })}
      <text x={lw} y={H - 8} fontSize={12} fill="var(--soft)">
        막대 길이 = 등급별 학생 비율
      </text>
    </>
  );
}

function Flow(size: Size) {
  return (
    <VTimeline
      size={size}
      events={[
        { date: "2023.12", label: "2028 대입 개편 확정", tip: "내신 5등급제·통합형 수능 확정(실제, 교육부)." },
        { date: "2025.3", label: "고1부터 내신 5등급", tip: "2025년 고교 입학생부터 5등급 절대·상대평가 병기(실제)." },
        { date: "2027.11", label: "첫 통합형 수능", tip: "2028학년도 수능부터 국어·수학·탐구 선택과목 폐지(실제 계획)." },
        { date: "2028", label: "서울대 면접 강화", tip: "수시 개방형 면접, 정시 교과역량평가 40%(실제 발표)." },
        { date: "2030년대", label: "AI 학습·노동시장 변화", tip: "맞춤 학습이 퍼지고 정형화된 지식 노동이 자동화되자 대학들이 표준화된 시험을 재검토(가상)." },
        { date: "2035", label: "자율심층평가 도입", hot: true, tip: "대학이 인재상에 맞춰 평가를 설계, 정부는 공통 기준만 마련(가상)." },
        { date: "2040", label: "수능 위주 7%", tip: "주요 16개 대학 수능 위주 선발 7%, 자율심층평가 63%(가상)." },
      ]}
    />
  );
}

/** 전형별 선발 비중 누적 막대. 자율심층평가는 청록, 수능 위주는 주황, 나머지는 회색 농담. */
function Mix({ width: W, height: H }: Size) {
  const narrow = W < 460;
  const lgw = narrow ? 0 : 150;
  const base = H - (narrow ? 56 : 34);
  const top = 10;
  const cw = Math.min(64, ((W - lgw) / MIX.length) * 0.62);
  const gx = (W - lgw) / MIX.length;
  const col = (i: number) => (i === 0 ? "var(--teal)" : i === 4 ? "var(--csat)" : "var(--mute)");
  const op = (i: number) => (i === 0 || i === 4 ? 1 : [1, 0.75, 0.5, 0.3, 1][i]);
  const strong = (i: number) => i === 0 || i === 4;
  return (
    <>
      {MIX.map(([year, shares], k) => {
        const x = k * gx + (gx - cw) / 2;
        return (
          <g key={year}>
            {shares.map((p, i) => {
              const acc = shares.slice(0, i + 1).reduce((a, b) => a + b, 0);
              const h = ((base - top) * p) / 100;
              const yy = base - ((base - top) * acc) / 100;
              const kind = year === 2027 ? (i === 4 ? " (실제 43.4%)" : " (추정)") : " (가상)";
              return (
                <g key={i}>
                  <rect
                    data-tip={`${year}학년도 ${MIX_LABEL[i]}: ${p}%${kind}`}
                    x={x}
                    y={yy}
                    width={cw}
                    height={Math.max(0, h - 1)}
                    fill={col(i)}
                    fillOpacity={op(i)}
                  />
                  {h > 15 ? (
                    <text x={x + cw / 2} y={yy + h / 2 + 5} textAnchor="middle" fontSize={12} fontWeight={strong(i) ? 700 : 400} fill="var(--ink)">
                      {p}
                    </text>
                  ) : null}
                </g>
              );
            })}
            <text x={x + cw / 2} y={base + 18} textAnchor="middle" fontSize={12} fill="var(--soft)">
              {narrow ? `'${String(year).slice(2)}` : year}
            </text>
          </g>
        );
      })}
      {narrow
        ? MIX_LABEL.map((l, i) => {
            const x = (i % 3) * (W / 3);
            const y = base + 34 + Math.floor(i / 3) * 16;
            return (
              <g key={l}>
                <rect x={x} y={y - 9} width={10} height={10} fill={col(i)} fillOpacity={op(i)} />
                <text x={x + 14} y={y} fontSize={11} fill="var(--ink)">
                  {l}
                </text>
              </g>
            );
          })
        : [...MIX_LABEL].reverse().map((l, j) => {
            const i = 4 - j;
            const y = 24 + j * 30;
            return (
              <g key={l}>
                <rect x={W - lgw + 8} y={y - 10} width={12} height={12} rx={2} fill={col(i)} fillOpacity={op(i)} />
                <text x={W - lgw + 26} y={y} fontSize={13} fontWeight={strong(i) ? 700 : 400} fill="var(--ink)">
                  {l}
                </text>
              </g>
            );
          })}
    </>
  );
}

/** 대학 × 역량 중요도 행렬. hot 에 든 대학만 진하게 칠하고 숫자를 적는다. */
function Matrix({ size, hot }: { size: Size; hot: number[] }) {
  const { width: W, height: H } = size;
  const small = W < 420;
  const lw = small ? 58 : 80;
  const th = small ? 44 : 34;
  const cw = (W - lw) / COMP.length;
  const ch = Math.min(54, (H - th - 10) / UNIS.length);
  return (
    <>
      {COMP.map((c, j) =>
        c.split("·").map((part, k) => (
          <text key={`${j}-${k}`} x={lw + cw * j + cw / 2} y={14 + k * 15} textAnchor="middle" fontSize={small ? 11 : 12} fill="var(--soft)">
            {k ? "·" : ""}
            {part}
          </text>
        )),
      )}
      {UNIS.map((u, i) => {
        const y = th + i * ch;
        const on = hot.includes(i);
        return (
          <g key={u.name}>
            <text x={0} y={y + ch / 2 + 5} fontSize={small ? 12 : 14} fontWeight={on ? 700 : 400} fill={on ? "var(--ink)" : "var(--soft)"}>
              {u.name}
            </text>
            {u.weights.map((v, j) => (
              <g key={j}>
                <rect
                  data-tip={`${u.full} · ${COMP[j]} 중요도 ${v}/5 — ${u.method}`}
                  x={lw + cw * j + 2}
                  y={y + 2}
                  width={cw - 4}
                  height={ch - 4}
                  rx={3}
                  fill="var(--teal)"
                  fillOpacity={(on ? 0.12 : 0.05) + (v / 5) * (on ? 0.85 : 0.3)}
                />
                {on ? (
                  <text
                    x={lw + cw * j + cw / 2}
                    y={y + ch / 2 + 5}
                    textAnchor="middle"
                    fontSize={13}
                    fontWeight={v === 5 ? 700 : 400}
                    fill={v >= 4 ? "var(--on-teal)" : "var(--ink)"}
                  >
                    {v}
                  </text>
                ) : null}
              </g>
            ))}
          </g>
        );
      })}
    </>
  );
}

/**
 * 흐름도. 공용 Chain 을 그림 칸 폭에 맞춰 쓴다.
 * - 720px 이상: Chain 그대로(가로).
 * - 520~720px(데스크톱 스크롤리 그림 칸): Chain 은 520px 부터 상자를 가로로 놓는데 이 폭에서는 상자가 너무 좁아
 *   긴 라벨이 테두리에 닿는다. 가운데 480px 폭만 써서 세로로 놓는다.
 * - 520px 미만(모바일): 그림 칸 높이가 230~260px 로 낮아 Chain 의 세로 배치로는 마지막 상자와 아래 설명 글이 겹친다.
 *   설명 글 자리를 먼저 떼어 두고 남은 높이에 상자를 세로로 놓는다.
 */
function FlowChain({ size, nodes, footer }: { size: Size; nodes: ChainNode[]; footer: string }) {
  const { width: W, height: H } = size;
  if (W >= 720) return <Chain size={size} nodes={nodes} footer={footer} />;
  if (W >= 520) {
    const width = 480;
    return (
      <g transform={`translate(${(W - width) / 2} 0)`}>
        <Chain size={{ width, height: H }} nodes={nodes} footer={footer} />
      </g>
    );
  }
  const n = nodes.length;
  const avail = H - 26; // 아래 설명 글 한 줄 자리
  const bw = Math.min(260, W * 0.8);
  const bh = Math.min(46, (avail - 2 - 14 * (n - 1)) / n);
  const gap = (avail - 2 - bh * n) / (n - 1);
  const x = W / 2 - bw / 2;
  return (
    <>
      <ArrowDef />
      {nodes.map((b, i) => {
        const y = 1 + i * (bh + gap);
        return (
          <g key={b.label}>
            <rect
              data-tip={b.tip}
              x={x}
              y={y}
              width={bw}
              height={bh}
              rx={6}
              fill={b.hot ? "var(--teal)" : "var(--bg)"}
              stroke={b.hot ? "var(--teal)" : "var(--soft)"}
              strokeWidth={1.5}
            />
            <WrapText cx={W / 2} cy={y + bh / 2} text={b.label} width={bw - 16} fill={b.hot ? "var(--on-teal)" : "var(--ink)"} />
            {i < n - 1 ? (
              <line x1={W / 2} y1={y + bh + 2} x2={W / 2} y2={y + bh + gap - 3} stroke="var(--soft)" strokeWidth={1.5} markerEnd="url(#nw-arrow)" />
            ) : null}
          </g>
        );
      })}
      <text x={W / 2} y={H - 6} textAnchor="middle" fontSize={13} fill="var(--soft)">
        {footer}
      </text>
    </>
  );
}

function Consult(size: Size) {
  return (
    <FlowChain
      size={size}
      footer="AI 입시 컨설팅이 일하는 방식"
      nodes={[
        { label: "활동 기록·모의면접 영상", tip: "학생이 3년간의 활동 기록과 모의 면접 영상을 올린다." },
        { label: "AI 분석", tip: "말하기·논리 전개·협업 장면을 대학별 평가 기준에 비춰 분석한다." },
        { label: "대학별 부합도 진단", tip: "지원 대학마다 기준에 얼마나 맞는지 점수로 보여준다.", hot: true },
        { label: "맞춤 준비 계획", tip: "부족한 역량에 맞춰 활동·면접 연습 계획을 제안한다." },
      ]}
    />
  );
}

/** 고교 졸업 뒤의 세 갈래 길. 왼쪽 = 선택하는 교육 경로, 오른쪽 = 이어지는 진로. 내용은 모두 본문에서 옮겼다. */
const PATHS: { from: string; fromTip: string; to: string; toTip: string; hot?: boolean }[] = [
  {
    from: "직업교육기관, 기업 연계 과정",
    fromTip: "일부 학생들은 4년제 대학 대신 직업교육기관이나 기업 연계 교육과정을 선택한다.",
    to: "설비 운영, 의료·돌봄, 현장 기술직",
    toTip: "정형화된 사무 업무는 자동화되지만 첨단 설비 운영·유지보수, 의료·돌봄, 현장 기술직은 인력 수요가 이어진다.",
  },
  {
    from: "온라인 공개강좌 (MOOC)",
    fromTip: "교양 강좌 서비스에서 전문 역량을 인증하는 교육 플랫폼으로 발전했다.",
    to: "학점 인정, 역량 인증서로 취업",
    toTip: "여러 기관의 강좌를 조합해 학점을 인정받거나, 역량 인증서를 취득한 뒤 취업하는 사례가 늘고 있다.",
  },
  {
    from: "주요 대학",
    fromTip: "첨단 연구시설, 전문 교육과정, 산학협력 기회와 인적 네트워크 때문에 선호가 여전히 높다.",
    to: "연구개발, 고도의 전문직",
    toTip: "이런 직종을 목표로 하는 학생들에게 주요 대학의 학위는 여전히 중요하다. 입시 경쟁도 이들에게 집중된다.",
    hot: true,
  },
];

function Paths({ width: W, height: H }: Size) {
  const head = 26; // 위쪽 제목 줄
  const rh = (H - head) / PATHS.length;
  const bh = Math.min(72, rh - 12);
  const bw = Math.min(230, (W - 44) / 2);
  const fs = W < 420 ? 13 : 15;
  const x2 = W - bw;
  return (
    <>
      <ArrowDef />
      {(
        [
          ["교육 경로", bw / 2],
          ["이어지는 진로", x2 + bw / 2],
        ] as const
      ).map(([label, x]) => (
        <text key={label} x={x} y={14} textAnchor="middle" fontSize={13} fill="var(--soft)">
          {label}
        </text>
      ))}
      {PATHS.map((p, i) => {
        const cy = head + rh * i + rh / 2;
        const line = p.hot ? "var(--teal)" : "var(--soft)";
        return (
          <g key={p.from}>
            <rect data-tip={p.fromTip} x={1} y={cy - bh / 2} width={bw - 2} height={bh} rx={6} fill={p.hot ? "var(--teal)" : "var(--bg)"} stroke={line} strokeWidth={1.5} />
            <WrapText cx={bw / 2} cy={cy} text={p.from} width={bw - 16} fontSize={fs} fill={p.hot ? "var(--on-teal)" : "var(--ink)"} />
            <line x1={bw + 4} y1={cy} x2={x2 - 4} y2={cy} stroke="var(--soft)" strokeWidth={1.5} markerEnd="url(#nw-arrow)" />
            <rect data-tip={p.toTip} x={x2 + 1} y={cy - bh / 2} width={bw - 2} height={bh} rx={6} fill={p.hot ? "var(--wash)" : "var(--bg)"} stroke={line} strokeWidth={1.5} />
            <WrapText cx={x2 + bw / 2} cy={cy} text={p.to} width={bw - 16} fontSize={fs} />
          </g>
        );
      })}
    </>
  );
}

function Gap(size: Size) {
  return (
    <HBars
      size={size}
      max={70}
      unit="만"
      rows={[
        { label: "월소득 300만 원 미만", value: 19.2, tip: "2025년 월소득 300만 원 미만 가구 학생 1인당 월평균 사교육비 19.2만 원(실제, 교육부·국가데이터처)." },
        { label: "전체 학생 평균", value: 45.8, tip: "2025년 전체 학생 1인당 월평균 사교육비 45.8만 원(실제)." },
        { label: "참여 학생 평균", value: 60.4, tip: "사교육을 받는 학생만 보면 월 60.4만 원으로 역대 최고(실제, 2025년)." },
        { label: "월소득 800만 원 이상", value: 66.2, hot: true, tip: "월소득 800만 원 이상 가구는 월 66.2만 원으로 저소득 가구의 약 3.4배(실제, 2025년)." },
      ]}
    />
  );
}

function Tasks(size: Size) {
  return (
    <FlowChain
      size={size}
      footer="남은 과제"
      nodes={[
        { label: "공교육 속 토론·연구·프로젝트", tip: "학교 안에서 면접·토론·프로젝트 경험을 쌓을 기회를 넓힌다." },
        { label: "평가 기준·절차 공개", tip: "대학별 자율심층평가의 기준과 채점 절차를 미리 공개한다." },
        { label: "결과 검증", tip: "외부 위원 참여와 이의 제기 절차로 정성 평가를 검증한다." },
        { label: "공정한 기회", tip: "배경과 지역에 관계없이 같은 출발선에 설 수 있게 한다.", hot: true },
      ]}
    />
  );
}

const FIGURES: ScrollyFigure[] = [
  { label: "역전", caption: "수능 위주 43% → 7%, 자율심층평가 2% → 63%", sub: "주요 16개 대학 신입생 선발 비중(%)", source: "2027 실제(정시 비율)·추정 + 2040 가상", render: Swap },
  { label: "내신 5등급", caption: "내신 1등급, 상위 4%에서 10%로", sub: "고교 내신 등급별 학생 비율", source: "실제 · 2028 대입 개편(교육부, 2023.12)", render: Grade },
  { label: "흐름", caption: "개편에서 자율심층평가까지", sub: "주요 일정", source: "실제(2023~2028) + 가상(2030년대 이후)", render: Flow },
  { label: "전형 구성", caption: "수능 위주 줄고, 자율심층평가가 채웠다", sub: "주요 16개 대학 전형별 선발 비중(%)", source: "2027 추정(대교협 계획 기반) · 2030~2040 가상", render: Mix },
  {
    label: "서울대·KAIST",
    caption: "대학마다 보는 역량이 다르다",
    sub: "대학별 역량 중요도(5점 만점) · 서울대·KAIST",
    source: "가상 · 기사 속 평가 방식 기반",
    render: (size) => <Matrix size={size} hot={[0, 1]} />,
  },
  {
    label: "연세·고려·성균관",
    caption: "같은 성적, 다른 유불리",
    sub: "대학별 역량 중요도(5점 만점) · 연세대·고려대·성균관대",
    source: "가상 · 기사 속 평가 방식 기반",
    render: (size) => <Matrix size={size} hot={[2, 3, 4]} />,
  },
  { label: "AI 컨설팅", caption: "AI가 대학별 부합도를 진단한다", sub: "2040년 AI 입시 컨설팅", source: "가상", render: Consult },
  { label: "진로 분화", caption: "대학 밖 길은 늘고, 경쟁은 주요 대학에 몰린다", sub: "고교 졸업 뒤 갈라지는 교육 경로", source: "가상 · 기사 내용 정리", render: Paths },
  { label: "사교육 격차", caption: "고소득 가구 사교육비, 저소득의 3.4배", sub: "2025년 학생 1인당 월평균 사교육비(만 원)", source: "실제 · 2025년 초중고 사교육비조사", render: Gap },
  { label: "과제", caption: "자율성과 기회, 함께 지키려면", sub: "전문가들이 꼽는 과제", source: "기사 내용 정리", render: Tasks },
];

export function AdmissionsScrolly({ steps }: { steps: Block[][] }) {
  return (
    <div className={styles.palette}>
      <Scrolly steps={steps} figures={FIGURES} />
    </div>
  );
}

/* ───────── 도입부 일러스트: 수능 OMR 카드가 걸린 면접실 ───────── */

function Professor({ x, y, fill, opacity }: { x: number; y: number; fill: string; opacity?: number }) {
  return (
    <g>
      <rect x={x - 22} y={y - 64} width={44} height={64} rx={16} fill={fill} opacity={opacity} />
      <circle cx={x} cy={y - 80} r={15} fill="var(--skin)" />
      <path d={`M${x - 15} ${y - 82}a15 15 0 0 1 30 0z`} fill="var(--mute)" />
    </g>
  );
}

/** OMR 카드에서 줄마다 칠해진 칸 */
const OMR_MARKED = [2, 0, 3, 1, 4];

export function InterviewRoom() {
  return (
    <figure className={`${styles.hero} ${styles.palette}`}>
      <svg
        viewBox="0 0 680 400"
        role="img"
        aria-label="벽에 빛바랜 수능 OMR 카드가 걸린 면접실에서 교수 세 명이 수험생 한 명을 면접하는 일러스트"
      >
        <rect x={0} y={300} width={680} height={100} fill="var(--mute)" opacity={0.45} />
        {/* 벽에 걸린 빛바랜 OMR 카드 */}
        <g transform="rotate(-6 110 120)" opacity={0.55}>
          <rect x={48} y={52} width={120} height={150} rx={3} fill="var(--bg)" stroke="var(--soft)" />
          <rect x={48} y={52} width={120} height={22} fill="var(--csat)" />
          <text x={108} y={68} textAnchor="middle" fontSize={12} fontWeight={700} fill="var(--ink)">
            수능 OMR
          </text>
          <g stroke="var(--soft)">
            {OMR_MARKED.map((marked, r) =>
              [0, 1, 2, 3, 4].map((c) => (
                <circle key={`${r}-${c}`} cx={70 + c * 16} cy={92 + r * 20} r={5} fill={c === marked ? "var(--soft)" : "none"} />
              )),
            )}
          </g>
        </g>
        {/* 제시문 화면 */}
        <rect x={250} y={56} width={250} height={120} rx={4} fill="var(--bg)" stroke="var(--soft)" />
        <text x={270} y={86} fontSize={15} fontWeight={700} fill="var(--ink)">
          제시문 3
        </text>
        <rect x={270} y={100} width={200} height={6} rx={3} fill="var(--mute)" />
        <rect x={270} y={116} width={180} height={6} rx={3} fill="var(--mute)" />
        <rect x={270} y={132} width={196} height={6} rx={3} fill="var(--mute)" />
        <rect x={270} y={148} width={120} height={6} rx={3} fill="var(--teal)" />
        {/* 교수 세 명과 책상 */}
        <Professor x={300} y={262} fill="var(--deep)" />
        <Professor x={380} y={262} fill="var(--soft)" />
        <Professor x={460} y={262} fill="var(--ink)" opacity={0.7} />
        <rect x={250} y={250} width={260} height={16} rx={3} fill="var(--ink)" />
        <rect x={262} y={266} width={10} height={56} fill="var(--soft)" />
        <rect x={488} y={266} width={10} height={56} fill="var(--soft)" />
        {[282, 362, 442].map((x) => (
          <rect key={x} x={x} y={236} width={36} height={14} rx={2} fill="var(--bg)" stroke="var(--soft)" />
        ))}
        {/* 수험생 */}
        <rect x={565} y={270} width={64} height={10} rx={3} fill="var(--soft)" />
        <rect x={572} y={280} width={8} height={44} fill="var(--soft)" />
        <rect x={614} y={280} width={8} height={44} fill="var(--soft)" />
        <rect x={618} y={200} width={10} height={74} rx={3} fill="var(--soft)" />
        <rect x={570} y={200} width={50} height={74} rx={18} fill="var(--teal)" />
        <circle cx={595} cy={184} r={19} fill="var(--skin)" />
        <path d="M576 182a19 19 0 0 1 38 -2l-2 6h-34z" fill="var(--ink)" />
        <text x={595} y={350} textAnchor="middle" fontSize={13} fill="var(--ink)">
          수험생
        </text>
      </svg>
      <figcaption>빛바랜 수능 OMR 카드가 걸린 면접실에서 교수 세 명이 수험생을 면접하고 있다. · NEW:ON 일러스트(가상)</figcaption>
    </figure>
  );
}

/* ───────── 나에게 맞는 자율심층평가는? ───────── */

/** 처음 슬라이더 값 (COMP 순서, 1~5점) */
const INITIAL = [4, 3, 3, 2, 3];

/**
 * 부합도(%). 내 점수와 대학별 중요도의 차이를 제곱평균제곱근으로 구해, 가장 먼 경우(4점 차)를 0%로 본다.
 * 시안의 계산식 그대로: 100 − 100 × √(Σ(w−s)² / 5) / 4
 */
function fit(weights: number[], scores: number[]) {
  return Math.round(100 - (100 * Math.sqrt(weights.reduce((a, w, i) => a + (w - scores[i]) ** 2, 0) / 5)) / 4);
}

export function FitTool() {
  const [scores, setScores] = useState(INITIAL);
  const ranked = UNIS.map((u) => ({ u, p: fit(u.weights, scores) })).sort((a, b) => b.p - a.p);
  const best = ranked[0].u;

  return (
    <div className={styles.tool}>
      <div className={styles.ctl}>
        {COMP.map((c, i) => (
          <label key={c}>
            <span>
              {c} <span className={styles.hint}>{COMP_HINT[i]}</span>
            </span>
            <output>{scores[i]}점</output>
            <input
              type="range"
              min={1}
              max={5}
              step={1}
              value={scores[i]}
              aria-label={c}
              onChange={(e) => {
                const v = Number(e.target.value);
                setScores((prev) => prev.map((s, k) => (k === i ? v : s)));
              }}
            />
          </label>
        ))}
      </div>
      <div aria-live="polite">
        <div className={styles.pick}>
          <span>가장 잘 맞는 평가</span>
          <strong>
            {best.full} · {best.method}
          </strong>
          <div>
            {best.detail}. 가장 중시하는 역량: {COMP[best.weights.indexOf(5)]}.
          </div>
        </div>
        <ol className={styles.match} aria-label="대학별 부합도">
          {ranked.map(({ u, p }, i) => (
            <li key={u.name} className={`${styles.mrow} ${i === 0 ? styles.top : ""}`}>
              <span>{u.name}</span>
              <div className={styles.bar}>
                <i style={{ width: `${p}%` }} />
              </div>
              <em>{p}%</em>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
