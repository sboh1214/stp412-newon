"use client";

import { useState, type ReactNode } from "react";
import type { Block } from "@/lib/types";
import type { Size } from "@/lib/useElementSize";
import { FigureFrame } from "@/components/charts/FigureFrame";
import { ArrowDef, HBars, VTimeline, WrapText, type BarRow } from "@/components/charts/primitives";
import { Scrolly, type ScrollyFigure } from "@/components/scrolly/Scrolly";
import styles from "./figures.module.css";

/* 이 기사에서만 쓰는 보조색. 값은 figures.module.css 의 .palette 에 있다. */
const ASH = "var(--ash)"; // 화산재
const LAVA = "var(--lava)"; // 분화구·직접 피해 범위

/* ───────── 한반도 개념 지도 (팀 시안의 좌표와 계산식 그대로) ───────── */

type LngLat = [number, number];
/** [서쪽 경도, 동쪽 경도, 남쪽 위도, 북쪽 위도] */
type Domain = [number, number, number, number];
type Project = (p: LngLat) => [number, number];

/** 한반도 윤곽 (단순화) */
const PEN: LngLat[] = [
  [130.7, 42.3], [130, 41.9], [129.7, 41.4], [129.4, 40.9], [129, 40.6], [128.4, 40.1], [127.6, 39.75], [127.4, 39.2],
  [127.9, 38.8], [128.4, 38.4], [128.6, 38.15], [128.9, 37.75], [129.2, 37.3], [129.4, 36.8], [129.45, 36], [129.4, 35.5],
  [129.1, 35.1], [128.6, 34.9], [128, 34.75], [127.5, 34.65], [127, 34.5], [126.5, 34.35], [126.3, 34.7], [126.45, 35.3],
  [126.55, 35.9], [126.3, 36.5], [126.15, 36.85], [126.55, 37], [126.6, 37.45], [126.3, 37.75], [125.8, 37.85], [125.2, 37.75],
  [125, 38.1], [125.25, 38.65], [125.15, 39.1], [124.7, 39.6], [124.35, 39.95], [125, 40.3], [125.6, 40.75], [126.3, 41.3],
  [126.9, 41.75], [127.6, 41.55], [128.1, 41.75], [128.2, 42], [128.9, 42.1], [129.5, 42.45], [130.3, 42.65],
];
/** 북·중 국경(압록강~두만강) */
const BORDER: LngLat[] = [...PEN.slice(36), [130.7, 42.3]];
/** 대륙(중국 쪽) */
const MAIN: LngLat[] = [[123, 44], [132, 44], [132, 42.8], [130.7, 42.3], ...[...BORDER].reverse(), [124.35, 39.95], [123, 39.6]];
/** 휴전선 */
const DMZ: LngLat[] = [[126.65, 37.8], [127.1, 38.25], [127.8, 38.3], [128.35, 38.6]];
const BD: LngLat = [128.08, 41.99];
const SEOUL: LngLat = [126.98, 37.57];
/** 한반도 전체 / 백두산 주변 확대 */
const DOM: Domain = [124, 131.6, 33, 43.2];
const DOMZ: Domain = [125.6, 130.6, 39.9, 43.1];

const MAP_LABELS: [string, LngLat][] = [
  ["중국", [126, 42.9]],
  ["북한", [126.9, 40.3]],
  ["한국", [128.1, 36.3]],
  ["동해", [130.4, 38.4]],
];

/** 경위도를 그림 좌표로 옮긴다(북위 38도 기준 등장방형). 지도는 그림 칸 가운데에 놓인다. */
function proj({ width, height }: Size, dom: Domain): Project {
  const [l0, l1, a0, a1] = dom;
  const c = Math.cos((38 * Math.PI) / 180);
  const k = Math.min(width / ((l1 - l0) * c), height / (a1 - a0));
  const ox = (width - (l1 - l0) * c * k) / 2;
  const oy = (height - (a1 - a0) * k) / 2;
  return (p) => [ox + (p[0] - l0) * c * k, oy + (a1 - p[1]) * k];
}

const poly = (P: Project, pts: LngLat[]) =>
  `M${pts.map((p) => P(p).map((v) => v.toFixed(1)).join(" ")).join("L")}Z`;

/** 두 지점 사이 거리(km) */
function km(a: LngLat, b: LngLat) {
  const dx = (b[0] - a[0]) * 111 * Math.cos((((a[1] + b[1]) / 2) * Math.PI) / 180);
  const dy = (b[1] - a[1]) * 111;
  return Math.hypot(dx, dy);
}

/** a 에서 본 b 의 방위각(도, 북쪽 0·시계 방향) */
function brg(a: LngLat, b: LngLat) {
  const dx = (b[0] - a[0]) * Math.cos((((a[1] + b[1]) / 2) * Math.PI) / 180);
  const dy = b[1] - a[1];
  return ((Math.atan2(dx, dy) * 180) / Math.PI + 360) % 360;
}

/** 백두산에서 방위각 ang 쪽으로 d(km) 떨어진 지점 */
function offset(d: number, ang: number): LngLat {
  const r = Math.PI / 180;
  return [BD[0] + (d * Math.sin(ang * r)) / (111 * Math.cos(41 * r)), BD[1] + (d * Math.cos(ang * r)) / 111];
}

/** 백두산에서 방위각 b 쪽으로 길이 len(km), 반각 half(도)로 퍼지는 화산재 원뿔 */
function cone(b: number, len: number, half: number): LngLat[] {
  const pts: LngLat[] = [];
  for (let i = 0; i <= 10; i++) pts.push(offset((len * i) / 10, b - half * (0.3 + (0.7 * i) / 10)));
  for (let j = 0; j <= 10; j++) pts.push(offset(len, b - half + (j * half) / 5));
  for (let i = 10; i >= 0; i--) pts.push(offset((len * i) / 10, b + half * (0.3 + (0.7 * i) / 10)));
  return pts;
}

/** 화산재·피해 범위·해안선 위에 놓이는 글자가 선에 묻히지 않게 바탕색 테두리를 두른다. */
const HALO = { paintOrder: "stroke", stroke: "var(--bg)", strokeWidth: 3, strokeLinejoin: "round" } as const;

/** 그림 칸 밖으로 나가는 지도 요소(대륙 윤곽, 긴 화산재 원뿔)를 잘라 낸다. */
function Clip({ id, size, children }: { id: string; size: Size; children: ReactNode }) {
  return (
    <>
      <defs>
        <clipPath id={id}>
          <rect x={0} y={0} width={size.width} height={size.height} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id})`}>{children}</g>
    </>
  );
}

function MapBase({ size, P, labels = MAP_LABELS }: { size: Size; P: Project; labels?: [string, LngLat][] }) {
  const { width: W, height: H } = size;
  const j = P([126.55, 33.38]);
  const jr = Math.abs(P([126.95, 33.38])[0] - j[0]);
  return (
    <>
      <rect x={0} y={0} width={W} height={H} fill="var(--wash)" />
      <path d={poly(P, MAIN)} fill="var(--card)" stroke="var(--line)" />
      <path d={poly(P, PEN)} fill="var(--bg)" stroke="var(--soft)" strokeWidth={1} />
      <ellipse cx={j[0]} cy={j[1]} rx={jr} ry={jr * 0.4} fill="var(--bg)" stroke="var(--soft)" />
      <path d={`M${DMZ.map((p) => P(p).join(" ")).join("L")}`} fill="none" stroke="var(--soft)" strokeDasharray="4 3" />
      <MapLabels size={size} P={P} labels={labels} />
    </>
  );
}

/** 지명. 화산재 위에 따로 얹을 때는 halo 로 바탕색 테두리를 두른다. */
function MapLabels({ size, P, labels = MAP_LABELS, halo = false }: { size: Size; P: Project; labels?: [string, LngLat][]; halo?: boolean }) {
  const { width: W, height: H } = size;
  return (
    <>
      {labels.map(([name, p]) => {
        const q = P(p);
        if (!(q[0] > 10 && q[0] < W - 20 && q[1] > 14 && q[1] < H - 4)) return null;
        return (
          <text key={name} x={q[0]} y={q[1]} textAnchor="middle" fontSize={12} fill="var(--soft)" pointerEvents="none" {...(halo ? HALO : null)}>
            {name}
          </text>
        );
      })}
    </>
  );
}

function City({ P, p, name, hot = false, anchor = "start" }: { P: Project; p: LngLat; name: string; hot?: boolean; anchor?: "start" | "end" }) {
  const q = P(p);
  return (
    <>
      <circle cx={q[0]} cy={q[1]} r={hot ? 5 : 3.5} fill={hot ? LAVA : "var(--ink)"} />
      <text x={q[0] + (anchor === "start" ? 7 : -7)} y={q[1] + 4} textAnchor={anchor} fontSize={12} fontWeight={hot ? 700 : 400} fill="var(--ink)" {...HALO}>
        {name}
      </text>
    </>
  );
}

function Volcano({ P }: { P: Project }) {
  const q = P(BD);
  return (
    <>
      <path d={`M${q[0] - 7} ${q[1] + 5}L${q[0]} ${q[1] - 6}L${q[0] + 7} ${q[1] + 5}Z`} fill={LAVA} />
      <text x={q[0] + 9} y={q[1] - 4} fontSize={12} fontWeight={700} fill="var(--ink)" {...HALO}>
        백두산
      </text>
    </>
  );
}

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

/* ───────── 스크롤리 그림 11장 ───────── */

function Timeline(size: Size) {
  return (
    <VTimeline
      size={size}
      events={[
        { date: "8월", label: "화산성 지진 급증", tip: "천지 주변 화산성 지진이 평소의 수십 배로 늘었다(가상)." },
        { date: "9월", label: "정상부 지표 융기", tip: "위성 관측으로 산 정상부가 부풀어 오르는 현상 확인(가상)." },
        { date: "10.14", label: "대분화 (VEI 5)", hot: true, tip: "새벽 천지 남동쪽에서 폭발성 분화, 화산재 기둥 25km(가상)." },
        { date: "10.16", label: "화산재 남한 유입", tip: "북풍을 타고 경기·강원 북부까지 도달(가상)." },
        { date: "10.16~20", label: "공항 운항 마비", tip: "국내 항공 운항 약 닷새간 사실상 마비(가상)." },
        { date: "10.31", label: "항공편 정상화", tip: "항공편 운항 정상화(가상)." },
        { date: "12.20", label: "복구 진행 중", tip: "공공시설은 정상화, 농가 보상·북한 구호는 내년까지(가상)." },
      ]}
    />
  );
}

function Volume({ width: W, height: H }: Size) {
  const rows: { name: string; value: number; tip: string }[] = [
    { name: "946년 밀레니엄 분화", value: 100, tip: "분출물 83~117㎦로 추정(기상청). VEI 7. 가운데 값 100㎦로 그림." },
    { name: "1980년 세인트헬렌스", value: 1, tip: "미국 세인트헬렌스 화산(VEI 5). 분출물 약 1㎦." },
    { name: "2040년 분화", value: 1.5, tip: "VEI 5, 분출물 약 1.5㎦로 추정(가상)." },
  ];
  const narrow = W < 480;
  const fs = narrow ? 12 : 13;
  /* 오른쪽 라벨("1980년 세인트헬렌스 1㎦")이 들어갈 폭을 남기고 큰 원의 크기를 정한다. */
  const labelW = narrow ? 140 : 156;
  const maxR = Math.min(H * (narrow ? 0.3 : 0.42), W * 0.3, (W - 50 - labelW) / 2.13);
  const r = (v: number) => maxR * Math.sqrt(v / 100);
  const cx0 = maxR + 10;
  const cy = H / 2;
  /* 작은 원과 라벨 사이를 띄운다(시안은 16px 고정이라 큰 화면에서 원과 글자가 닿았다). */
  const lx = Math.max(16, r(1.5) + 8);
  const x2 = Math.min(W - 4 - labelW - lx, cx0 + maxR + 70);
  return (
    <>
      <circle data-tip={`${rows[0].name} · ${rows[0].tip}`} cx={cx0} cy={cy} r={r(100)} fill="var(--mute)" />
      <text x={cx0} y={cy + 5} textAnchor="middle" fontSize={16} fontWeight={700} fill="var(--ink)">
        100㎦
      </text>
      <text x={cx0} y={cy + r(100) + 20} textAnchor="middle" fontSize={13} fill="var(--ink)">
        946년
      </text>
      {(
        [
          [1, cy - 36],
          [2, cy + 30],
        ] as const
      ).map(([i, y]) => (
        <g key={i}>
          <circle data-tip={`${rows[i].name} · ${rows[i].tip}`} cx={x2} cy={y} r={Math.max(4, r(rows[i].value))} fill={i === 2 ? "var(--teal)" : "var(--mute)"} />
          <text x={x2 + lx} y={y + 5} fontSize={fs} fontWeight={i === 2 ? 700 : 400} fill="var(--ink)">
            {rows[i].name} {rows[i].value}㎦
          </text>
        </g>
      ))}
      <text x={0} y={H - 6} fontSize={12} fill="var(--soft)">
        원의 넓이 = 분출물 부피
      </text>
    </>
  );
}

function Quakes({ width: W, height: H }: Size) {
  const V = [3, 2, 4, 3, 12, 25, 40, 62, 85, 110, 140, 175, 215, 265, 320];
  const b = H - 30;
  const bw = W / V.length;
  const mx = 340;
  const xs = 9 * bw;
  return (
    <>
      <line x1={0} x2={W} y1={b} y2={b} stroke="var(--soft)" />
      {V.map((v, i) => {
        const h = ((b - 20) * v) / mx;
        const x = i * bw + bw * 0.15;
        const hot = i === V.length - 1;
        return (
          <rect
            key={i}
            data-tip={`${7 + Math.floor((i * 7 + 6) / 31)}월 · 관측 ${i + 1}주차(7월 첫 주 기준): 화산성 지진 ${v}회${hot ? " · 분화 직전 주" : ""} (가상)`}
            x={x}
            y={b - h}
            width={bw * 0.7}
            height={h}
            fill={hot ? "var(--teal)" : "var(--mute)"}
          >
            <animate attributeName="height" from="0" to={h} dur=".5s" />
            <animate attributeName="y" from={b} to={b - h} dur=".5s" />
          </rect>
        );
      })}
      {["7월", "8월", "9월", "10월"].map((m, i) => (
        <text key={m} x={i * bw * 4.3 + 4} y={b + 18} fontSize={12} fill="var(--soft)">
          {m}
        </text>
      ))}
      <line x1={xs} x2={xs} y1={16} y2={b} stroke="var(--deep)" strokeDasharray="4 4" />
      <text x={xs - 6} y={30} textAnchor="end" fontSize={12} fontWeight={700} fill="var(--deep)">
        9월 지표 융기 확인
      </text>
      <text x={W - 4} y={(b - 20) * (1 - 320 / mx) + 12} textAnchor="end" fontSize={13} fontWeight={700} fill="var(--ink)">
        320회
      </text>
    </>
  );
}

const TRACK: { date: string; bearing: number; len: number; opacity: number; tip: string }[] = [
  { date: "10.14", bearing: 150, len: 200, opacity: 0.18, tip: "분화 당일 화산재는 남동쪽 동해 상공으로 퍼졌다(가상)." },
  { date: "10.15", bearing: 170, len: 330, opacity: 0.26, tip: "15일 바람이 북풍으로 바뀌며 화산재가 남쪽으로 내려왔다(가상)." },
  { date: "10.16", bearing: 190, len: 470, opacity: 0.38, tip: "16일 화산재가 휴전선 이남 경기·강원 북부까지 도달했다(가상)." },
];

/**
 * 확산 지도의 지명 자리. 화산재가 지나는 길과 날짜 라벨을 피해 '북한'은 서쪽으로, '동해'는 남쪽으로 옮겼다
 * (시안 자리 그대로면 좁은 화면에서 글자가 화산재·날짜와 겹친다).
 */
const TRACK_LABELS: [string, LngLat][] = [
  ["중국", [126, 42.9]],
  ["북한", [126, 39.5]],
  ["한국", [128.1, 36.3]],
  ["동해", [130.5, 36.9]],
];

function Track(size: Size) {
  const P = proj(size, DOM);
  /* 위도 1도의 화면 길이. 좁은 화면에서는 경기·강원 북부 표시를 지도 축척에 맞춰 줄인다. */
  const deg = Math.abs(P([BD[0], BD[1] + 1])[1] - P(BD)[1]);
  const q = P([127.6, 38.0]);
  const pw = clamp(deg * 1.5, 44, 76);
  const ph = clamp(deg * 0.55, 18, 28);
  return (
    <Clip id="bd-clip-track" size={size}>
      <MapBase size={size} P={P} labels={TRACK_LABELS} />
      {TRACK.map((t, i) => (
        <path
          key={t.date}
          data-tip={`${t.date} · ${t.tip}`}
          d={poly(P, cone(t.bearing, t.len, 12))}
          fill={ASH}
          fillOpacity={t.opacity}
          stroke={i === 2 ? "var(--teal)" : "none"}
          strokeWidth={2}
        />
      ))}
      <Volcano P={P} />
      <City P={P} p={SEOUL} name="서울" anchor="end" />
      <rect
        data-tip="경기·강원 북부: 일주일가량 야외활동 자제 권고, 일부 학교 원격수업 전환."
        x={q[0] - pw / 2}
        y={q[1] - ph / 2}
        width={pw}
        height={ph}
        rx={ph / 2}
        fill="var(--teal)"
        fillOpacity={0.25}
        stroke="var(--teal)"
      />
      {/*
        날짜 라벨은 모두 동해 쪽에 둔다(시안은 원뿔 끝 아래였는데, 좁은 화면에서 지명·서울 표시와 겹쳤다).
        10.14·10.15 는 원뿔 끝 동쪽 모서리 옆, 휴전선 이남에 닿은 10.16 은 경기·강원 북부 표시 옆 바다 위.
      */}
      {TRACK.map((t, i) => {
        const tip = P(offset(t.len, t.bearing - 12));
        const at = i === 2 ? [Math.max(q[0] + pw / 2 + 5, P([128.95, 38])[0]), q[1] + 4] : [tip[0] + 5, tip[1] + 4];
        return (
          <text key={t.date} x={at[0]} y={at[1]} fontSize={12} fontWeight={i === 2 ? 700 : 400} fill="var(--ink)" pointerEvents="none" {...HALO}>
            {t.date}
          </text>
        );
      })}
    </Clip>
  );
}

/** 분화 전 감시와 대비: 관측 자료(왼쪽) → AI 분석(가운데) → 대비(오른쪽). 내용은 모두 본문에서 옮겼다. */
const WATCH_IN: [string, string][] = [
  ["고해상도 레이더 위성", "2030년대 들어 관측 주기가 크게 단축돼 백두산 정상부의 미세한 지표 변화를 정밀하게 파악한다(가상)."],
  ["지진 관측 자료", "8월 화산성 지진이 급증하자 기상청이 백두산 감시 수준을 높였다(가상)."],
  ["과거 화산활동 기록", "AI 분석 시스템이 위성영상, 지진 관측 자료와 함께 종합한다(가상)."],
];
const WATCH_OUT: [string, string][] = [
  ["부처 간 대응 회의", "정부는 분석 결과를 바탕으로 분화 이전부터 관계 부처 간 대응 회의를 진행했다(가상)."],
  ["대체 운항 경로 검토", "항공업계가 화산재 확산에 대비한 대체 운항 경로를 검토했다(가상)."],
  ["보호용품·제거 장비 확보", "접경지역 지방자치단체들이 보호용품과 화산재 제거 장비 등을 확보하기 시작했다(가상)."],
];

function Watch({ width: W, height: H }: Size) {
  const head = 26; // 위쪽 제목 줄
  const narrow = W < 420;
  const gap = narrow ? 22 : 40;
  const bw = Math.min(170, (W - gap * 2) / 3);
  const rh = (H - head) / 3;
  const bh = Math.min(64, rh - 12);
  const fs = narrow ? 12 : 14;
  const cx = W / 2;
  const x3 = W - bw;
  const mid = head + (H - head) / 2;
  const hh = bh * 1.5;
  const y = (i: number) => head + rh * i + rh / 2;
  /* 화살표가 가운데 상자의 같은 점에 겹치지 않게 닿는 자리를 위아래로 나눈다. */
  const port = (i: number) => mid + (i - 1) * hh * 0.28;
  const box = (x: number, i: number, [label, tip]: [string, string]) => (
    <g key={label}>
      <rect data-tip={tip} x={x + 1} y={y(i) - bh / 2} width={bw - 2} height={bh} rx={6} fill="var(--bg)" stroke="var(--soft)" strokeWidth={1.5} />
      <WrapText cx={x + bw / 2} cy={y(i)} text={label} width={bw - 12} fontSize={fs} />
    </g>
  );
  return (
    <>
      <ArrowDef />
      {(
        [
          ["관측 자료", bw / 2],
          ["분석", cx],
          ["대비", x3 + bw / 2],
        ] as const
      ).map(([label, x]) => (
        <text key={label} x={x} y={14} textAnchor="middle" fontSize={13} fill="var(--soft)">
          {label}
        </text>
      ))}
      {[0, 1, 2].map((i) => (
        <g key={i} stroke="var(--soft)" strokeWidth={1.5}>
          <line x1={bw + 2} y1={y(i)} x2={cx - bw / 2 - 3} y2={port(i)} markerEnd="url(#nw-arrow)" />
          <line x1={cx + bw / 2 + 2} y1={port(i)} x2={x3 - 3} y2={y(i)} markerEnd="url(#nw-arrow)" />
        </g>
      ))}
      {WATCH_IN.map((d, i) => box(0, i, d))}
      <rect
        data-tip="AI 분석 시스템이 여러 자료를 종합해 이상 징후를 탐지하고 분화 가능성의 변화를 분석했다(가상)."
        x={cx - bw / 2}
        y={mid - hh / 2}
        width={bw}
        height={hh}
        rx={8}
        fill="var(--teal)"
      />
      <WrapText cx={cx} cy={mid} text="AI 분석 시스템" width={bw - 12} fontSize={narrow ? 13 : 15} fontWeight={700} fill="var(--on-teal)" />
      {WATCH_OUT.map((d, i) => box(x3, i, d))}
    </>
  );
}

function Response(size: Size) {
  return (
    <VTimeline
      size={size}
      events={[
        { date: "8월", label: "지진 급증, 감시 강화", tip: "화산성 지진이 급증하자 기상청이 감시 수준을 높이고 분화 가능성을 지속적으로 평가했다(가상)." },
        { date: "9월", label: "정상부 지표 융기 확인", tip: "위성 관측으로 산 정상부 지표가 부풀어 오르는 현상을 확인했다(가상)." },
        { date: "10.14 새벽", label: "분화", tip: "정확한 시점과 규모를 사전에 특정하는 데에는 한계가 있었다(가상)." },
        { date: "10.14 당일", label: "화산재 유입 예측 보고", tip: "기상 당국이 경기·강원 북부로 화산재가 유입될 가능성을 예측해 정부에 보고했다(가상)." },
        { date: "10.16", label: "화산재 남한 유입", tip: "분화 이틀 뒤 화산재가 휴전선 이남으로 유입됐다(가상)." },
        { date: "유입 14시간 뒤", label: "실내 대피 명령", hot: true, tip: "국정조사 결과보고서는 유입 가능성이 사전에 보고됐는데도 명령이 늦었다고 지적했다(가상)." },
      ]}
    />
  );
}

function Durations(size: Size) {
  return (
    <Bars
      size={size}
      max={70}
      unit="일"
      rows={[
        { label: "공항 운항 사실상 마비", value: 5, tip: "10월 16~20일, 국내 주요 공항 운항이 약 닷새간 사실상 마비(가상)." },
        { label: "야외활동 자제 권고", value: 7, tip: "경기·강원 북부에 일주일가량 야외활동 자제 권고(가상)." },
        { label: "항공편 정상화까지", value: 17, tip: "분화 17일 뒤인 10월 31일 항공편 운항 정상화(가상)." },
        { label: "관광 수요 회복 중", value: 67, hot: true, tip: "분화 67일째인 12월 20일에도 관광 수요는 예년 수준을 되찾지 못했다(가상)." },
      ]}
    />
  );
}

function Hazards({ width: W, height: H }: Size) {
  const items: [string, string][] = [
    ["과수·시설작물", "수확을 앞둔 과수와 시설작물 위에 화산재가 쌓였다."],
    ["비닐하우스·농업설비", "하중과 마모로 점검·보수가 필요했다."],
    ["하수관로", "빗물에 씻긴 화산재가 관로를 막았다."],
    ["정수장·공조 필터", "취수시설과 건물 공조설비 필터를 교체했다."],
    ["태양광·옥외 전기", "패널과 옥외 설비에서 피해가 확인됐다."],
    ["대기질·건강", "일주일가량 야외활동 자제 권고, 일부 원격수업."],
  ];
  const cx = W / 2;
  const cy = H / 2;
  const rx = Math.min(W / 2 - 70, 240);
  const ry = H / 2 - 34;
  const bw = Math.min(150, W * 0.34);
  const narrow = W < 420;
  const nodes = items.map(([name, tip], i) => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / items.length;
    return { name, tip, x: cx + rx * Math.cos(a), y: cy + ry * Math.sin(a) };
  });
  return (
    <>
      {nodes.map((n) => (
        <line key={n.name} x1={cx} y1={cy} x2={n.x} y2={n.y} stroke="var(--line)" strokeWidth={2} />
      ))}
      {nodes.map((n) => (
        <g key={n.name}>
          <rect data-tip={`${n.name} · ${n.tip}`} x={n.x - bw / 2} y={n.y - 18} width={bw} height={36} rx={18} fill="var(--bg)" stroke="var(--soft)" />
          <text x={n.x} y={n.y + 5} textAnchor="middle" fontSize={narrow ? 11 : 13} fontWeight={600} fill="var(--ink)">
            {n.name}
          </text>
        </g>
      ))}
      {/* 좁은 화면에서는 가운데 원이 옆 상자에 닿지 않게 조금 줄인다. */}
      <circle cx={cx} cy={cy} r={narrow ? 32 : 40} fill={ASH} />
      <text x={cx} y={cy + 5} textAnchor="middle" fontSize={narrow ? 14 : 15} fontWeight={700} fill="var(--bg)">
        화산재
      </text>
    </>
  );
}

const RINGS: { km: number; label: string; tip: string; opacity: number }[] = [
  { km: 180, label: "이류(화산이류) 180km 이상", tip: "눈과 천지 물이 분출물과 섞여 계곡을 따라 흘러내리는 범위(기상청 10세기 규모 시나리오).", opacity: 0.08 },
  { km: 60, label: "화쇄류 60km", tip: "뜨거운 가스와 암석 조각이 산비탈을 타고 쏟아지는 범위(기상청 시나리오).", opacity: 0.16 },
  { km: 15, label: "용암류 15km", tip: "용암이 흘러갈 수 있는 범위(기상청 시나리오).", opacity: 0.4 },
];

function Rings(size: Size) {
  const { width: W, height: H } = size;
  const P = proj(size, DOMZ);
  const q = P(BD);
  /* 1km 의 화면 길이 */
  const k = Math.abs(P([BD[0], BD[1] + 1])[1] - q[1]) / 111;
  const narrow = W < 480;
  const y = P([128.5, 41.2]);
  const c = P([128.3, 42.75]);

  /**
   * 반지름 라벨의 자리. 기본은 시안대로 원 위쪽 가운데.
   * 원 위쪽이 그림 밖으로 나가면(이류 180km) 원 아래쪽 안으로 옮기고,
   * 좁은 화면에서는 지명 표시와 겹치지 않게 안쪽 두 원의 라벨을 왼쪽으로 뺀다.
   */
  const place = (ring: (typeof RINGS)[number]): { x: number; y: number; anchor: "middle" | "end" } => {
    const r = ring.km * k;
    const top = q[1] - r - 6;
    if (top < 14) {
      const inside = q[1] + r - 8;
      return { x: q[0] + (narrow ? 30 : 0), y: inside < H - 4 ? inside : 16, anchor: "middle" };
    }
    if (narrow) {
      return ring.km === 15
        ? { x: q[0] - r - 10, y: q[1] + 4, anchor: "end" }
        : { x: q[0] - r * 0.707 - 4, y: q[1] - r * 0.707, anchor: "end" };
    }
    return { x: q[0], y: top, anchor: "middle" };
  };

  return (
    <Clip id="bd-clip-rings" size={size}>
      <MapBase size={size} P={P} />
      {RINGS.map((ring) => (
        <circle
          key={ring.km}
          data-tip={`${ring.label} · ${ring.tip}`}
          cx={q[0]}
          cy={q[1]}
          r={ring.km * k}
          fill={LAVA}
          fillOpacity={ring.opacity}
          stroke={LAVA}
          strokeWidth={1}
        />
      ))}
      {RINGS.map((ring) => {
        const at = place(ring);
        return (
          <text key={ring.km} x={at.x} y={at.y} textAnchor={at.anchor} fontSize={12} fontWeight={600} fill="var(--ink)" pointerEvents="none" {...HALO}>
            {ring.label}
          </text>
        );
      })}
      <rect
        data-tip="양강도: 주민 대피, 도로·주거시설 파손. 겨울철 임시 거처 확보가 시급(가상)."
        x={y[0] - 34}
        y={y[1] - 12}
        width={68}
        height={24}
        rx={12}
        fill="var(--bg)"
        stroke="var(--soft)"
      />
      <text x={y[0]} y={y[1] + 5} textAnchor="middle" fontSize={12} fill="var(--ink)">
        양강도
      </text>
      <rect
        data-tip="지린성: 농경지·관광시설 피해, 백두산 관광지 출입 제한(가상)."
        x={c[0] - 34}
        y={c[1] - 12}
        width={68}
        height={24}
        rx={12}
        fill="var(--bg)"
        stroke="var(--soft)"
      />
      <text x={c[0]} y={c[1] + 5} textAnchor="middle" fontSize={12} fill="var(--ink)">
        지린성
      </text>
      <Volcano P={P} />
    </Clip>
  );
}

function Recovery(size: Size) {
  return (
    <Bars
      size={size}
      max={100}
      unit="%"
      rows={[
        { label: "항공편 운항", value: 100, tip: "10월 말 정상화(가상)." },
        { label: "도로·공공시설 화산재 제거", value: 97, tip: "주요 도로·공공시설 제거 대부분 완료(가상)." },
        { label: "정수·환기 설비 점검", value: 89, tip: "정수장 취수시설·공조 필터 교체 진행(가상)." },
        { label: "관광 수요(예년 대비)", value: 71, tip: "백두산·중국 동북부 관광객 감소로 회복 더딤(가상)." },
        { label: "피해 농가 지원금 지급", value: 62, hot: true, tip: "피해 산정이 복잡한 농가 보상이 늦어지고 있다(가상)." },
      ]}
    />
  );
}

function Network({ width: W, height: H }: Size) {
  const cx = W / 2;
  const cy = H / 2;
  const dx = Math.min(W * 0.36, 230);
  const narrow = W < 420;
  /* 좁은 화면에서는 상자 폭을 줄여 좌우 상자와 가운데 상자 사이에 점선이 보이게 한다. */
  const bw = narrow ? 84 : Math.min(118, W * 0.28);
  const hub = narrow ? 124 : 160;
  const nodes: { name: string; role: string; x: number; y: number }[] = [
    { name: "북한", role: "백두산 현장 관측 자료", x: cx, y: cy - H * 0.36 },
    { name: "중국", role: "지린성 쪽 관측·지진 자료", x: cx + dx, y: cy },
    { name: "한국", role: "화산재 확산 예측·위성 분석", x: cx, y: cy + H * 0.36 },
    { name: "국제기구", role: "현장 조사·구호 조정", x: cx - dx, y: cy },
  ];
  return (
    <>
      {nodes.map((n) => (
        <line key={n.name} className={styles.flow} x1={cx} y1={cy} x2={n.x} y2={n.y} stroke="var(--teal)" strokeWidth={2} strokeDasharray="6 4" />
      ))}
      <rect x={cx - hub / 2} y={cy - 26} width={hub} height={52} rx={8} fill="var(--teal)" />
      <text x={cx} y={cy - 3} textAnchor="middle" fontSize={14} fontWeight={700} fill="var(--on-teal)">
        공동 관측·
      </text>
      <text x={cx} y={cy + 15} textAnchor="middle" fontSize={14} fontWeight={700} fill="var(--on-teal)">
        정보 공유 체계
      </text>
      {nodes.map((n) => (
        <g key={n.name}>
          <rect data-tip={`${n.name} · ${n.role}`} x={n.x - bw / 2} y={n.y - 20} width={bw} height={40} rx={6} fill="var(--bg)" stroke="var(--soft)" strokeWidth={1.5} />
          <text x={n.x} y={n.y + 5} textAnchor="middle" fontSize={14} fontWeight={600} fill="var(--ink)">
            {n.name}
          </text>
        </g>
      ))}
    </>
  );
}

/* ───────── 가로 막대: 라벨이 길면 두 줄로 ───────── */

/** 한글 위주 라벨의 대략적인 폭(px) */
function textWidth(text: string, fontSize: number) {
  let em = 0;
  for (const ch of text) em += ch === " " ? 0.28 : /[가-힣]/.test(ch) ? 0.92 : 0.6;
  return em * fontSize;
}

/** 가운데에 가장 가까운 띄어쓰기에서 두 줄로 나눈다. */
function splitLabel(text: string): string[] {
  const mid = text.length / 2;
  let best = -1;
  for (let i = 0; i < text.length; i++) {
    if (text[i] === " " && (best < 0 || Math.abs(i - mid) < Math.abs(best - mid))) best = i;
  }
  return best < 0 ? [text] : [text.slice(0, best), text.slice(best + 1)];
}

/**
 * 공용 HBars 와 같은 가로 막대. 좁은 화면에서 라벨이 막대와 겹칠 만큼 길면
 * 같은 배치로 그리되 라벨만 두 줄로 나눈다.
 */
function Bars({ size, rows, max, unit }: { size: Size; rows: BarRow[]; max: number; unit: string }) {
  const { width: W, height: H } = size;
  const lw = Math.min(170, W * 0.36);
  const fs = W < 420 ? 12 : 14;
  if (rows.every((r) => textWidth(r.label, fs) <= lw - 6)) {
    return <HBars size={size} rows={rows} max={max} unit={unit} />;
  }
  const bh = Math.min(34, H / (rows.length * 2.1));
  const gap = (H - rows.length * bh) / (rows.length + 1);
  return (
    <>
      {rows.map((r, i) => {
        const y = gap + i * (bh + gap);
        const w = Math.max(2, ((W - lw - 74) * r.value) / max);
        const lines = textWidth(r.label, fs) <= lw - 6 ? [r.label] : splitLabel(r.label);
        return (
          <g key={i}>
            {lines.map((line, j) => (
              <text key={j} x={0} y={y + bh / 2 + 5 + (j - (lines.length - 1) / 2) * (fs + 2)} fontSize={fs} fill="var(--ink)">
                {line}
              </text>
            ))}
            <rect data-tip={r.tip} x={lw} y={y} width={w} height={bh} rx={2} fill={r.hot ? "var(--teal)" : "var(--mute)"}>
              <animate attributeName="width" from="0" to={w} dur=".6s" />
            </rect>
            <text x={lw + w + 8} y={y + bh / 2 + 5} fontSize={15} fontWeight={r.hot ? 700 : 400} fill="var(--ink)">
              {r.value}
              {unit}
            </text>
          </g>
        );
      })}
    </>
  );
}

const FIGURES: ScrollyFigure[] = [
  { label: "경과", caption: "분화 67일, 복구는 아직 진행 중", sub: "2040년 백두산 분화 경과", source: "가상 · 2040년 설정", render: Timeline },
  { label: "규모", caption: "946년 분화의 70분의 1 규모", sub: "분출물 부피 비교(㎦)", source: "실제(946년 기상청 추정, 1980년 세인트헬렌스) + 가상(2040년)", render: Volume },
  { label: "전조", caption: "화산성 지진, 분화 직전 주 320회", sub: "주간 화산성 지진 횟수(회)", source: "가상 · 2040년 설정", render: Quakes },
  { label: "확산 경로", caption: "북풍 타고 이틀 만에 휴전선 이남으로", sub: "날짜별 화산재 확산 범위(개념도)", source: "가상 · 단순화한 경로", render: Track },
  { label: "감시와 대비", caption: "위성과 AI가 분화 전 이상 징후를 잡아냈다", sub: "분화 전 감시 체계와 대비", source: "가상 · 기사 내용 정리", render: Watch },
  { label: "예측과 대피", caption: "예측은 분화 당일, 대피 명령은 유입 14시간 뒤", sub: "전조 감지에서 실내 대피 명령까지", source: "가상 · 기사 내용 정리", render: Response },
  { label: "피해 기간", caption: "공항은 닷새, 관광은 두 달 넘게", sub: "피해·회복에 걸린 기간(일)", source: "가상 · 2040년 설정", render: Durations },
  { label: "피해 분야", caption: "화산재가 멈춰 세운 것들", sub: "남한의 주요 피해 분야", source: "농업·하수도·항공 취약성은 실제 연구 기반", render: Hazards },
  { label: "북·중 피해", caption: "용암 15km, 화쇄류 60km, 이류 180km", sub: "10세기 규모 분화 시 직접 피해 범위", source: "실제 · 기상청 시나리오(2011) / 지명 표시는 가상 피해", render: Rings },
  { label: "복구율", caption: "시설은 거의 복구, 농가 보상은 62%", sub: "분야별 복구·정상화 진행률(%) · 12월 20일 기준", source: "가상 · 2040년 설정", render: Recovery },
  { label: "과제", caption: "국경을 넘는 재난, 함께 관측해야", sub: "전문가들이 제안한 협력 체계", source: "기사 내용 정리", render: Network },
];

export function BaekduScrolly({ steps }: { steps: Block[][] }) {
  return (
    <div className={styles.palette}>
      <Scrolly steps={steps} figures={FIGURES} />
    </div>
  );
}

/* ───────── 화산재 확산 시뮬레이터 ───────── */

type Vei = 4 | 5 | 6 | 7;

/** 분화 규모별 화산재 영향 거리(km)와 퍼지는 반각(도). 팀 시안의 단순 모형 값. */
const REACH: Record<Vei, number> = { 4: 280, 5: 600, 6: 1000, 7: 1600 };
const HALF: Record<Vei, number> = { 4: 10, 5: 14, 6: 18, 7: 24 };

/** 바람이 불어 가는 쪽의 방위각(도). 북풍이면 화산재는 남쪽(180도)으로 간다. */
const WINDS: { name: string; bearing: number }[] = [
  { name: "북풍", bearing: 180 },
  { name: "북동풍", bearing: 225 },
  { name: "북서풍", bearing: 135 },
  { name: "서풍(편서풍)", bearing: 90 },
];

const VEIS: { value: Vei; name: string }[] = [
  { value: 4, name: "VEI 4" },
  { value: 5, name: "VEI 5 (2040년)" },
  { value: 6, name: "VEI 6" },
  { value: 7, name: "VEI 7 (946년)" },
];

export function AshSimulator() {
  const [wind, setWind] = useState(180);
  const [speed, setSpeed] = useState(12);
  const [vei, setVei] = useState<Vei>(5);

  const len = REACH[vei];
  const half = HALF[vei];
  const d = km(BD, SEOUL);
  const bb = brg(BD, SEOUL);
  const diff = Math.abs(((bb - wind + 540) % 360) - 180);
  const hit = diff <= half && d <= len;
  const h = d / speed;

  return (
    <div className={`${styles.palette} ${styles.tool}`}>
      <div className={styles.ctl}>
        <div role="group" aria-labelledby="bd-wind-label">
          <div id="bd-wind-label" className={styles.glabel}>
            바람 방향
          </div>
          <div className={styles.seg}>
            {WINDS.map((w) => (
              <button key={w.bearing} type="button" data-wind={w.bearing} aria-pressed={wind === w.bearing} onClick={() => setWind(w.bearing)}>
                {w.name}
              </button>
            ))}
          </div>
        </div>
        <label>
          <span>
            풍속 <output>{speed} km/h</output>
          </span>
          <input type="range" aria-label="풍속(km/h)" min={5} max={80} step={1} value={speed} onChange={(e) => setSpeed(Number(e.target.value))} />
        </label>
        <div role="group" aria-labelledby="bd-vei-label">
          <div id="bd-vei-label" className={styles.glabel}>
            분화 규모
          </div>
          <div className={styles.seg}>
            {VEIS.map((v) => (
              <button key={v.value} type="button" data-vei={v.value} aria-pressed={vei === v.value} onClick={() => setVei(v.value)}>
                {v.name}
              </button>
            ))}
          </div>
        </div>
        <p className={styles.note}>
          기상청 분석에 따르면 백두산 화산재가 남한에 영향을 주는 경우는 주로 북풍이나 북동풍이 불 때입니다. 평소 한반도 상공에는
          서풍(편서풍)이 강해 화산재는 대개 동해 쪽으로 흩어집니다.
        </p>
      </div>
      <div>
        <div className={styles.kpis} aria-live="polite">
          <div>
            <span>서울 도달</span>
            <strong className={hit ? styles.hit : styles.miss}>{hit ? "도달" : "영향 적음"}</strong>
          </div>
          <div>
            <span>도달까지</span>
            <strong>{hit ? (h < 48 ? `${Math.round(h)}시간` : `${(h / 24).toFixed(1)}일`) : "—"}</strong>
          </div>
          <div>
            <span>영향 거리</span>
            <strong>{len.toLocaleString("ko-KR")} km</strong>
          </div>
        </div>
        <FigureFrame
          height={380}
          tips={false}
          ariaLabel="화산재 확산 시뮬레이션 지도"
          render={(size) => {
            const P = proj(size, DOM);
            return (
              <Clip id="bd-clip-sim" size={size}>
                {/* 화산재가 어느 쪽으로 가든 지명이 가려지지 않게 지명은 화산재 위에 그린다. */}
                <MapBase size={size} P={P} labels={[]} />
                <path d={poly(P, cone(wind, len, half))} fill={ASH} fillOpacity={0.38} stroke={ASH} />
                <MapLabels size={size} P={P} halo />
                <Volcano P={P} />
                <City P={P} p={SEOUL} name="서울" hot={hit} anchor="end" />
                <City P={P} p={[129.07, 35.18]} name="부산" />
                <City P={P} p={[125.75, 39.03]} name="평양" anchor="end" />
              </Clip>
            );
          }}
        />
      </div>
    </div>
  );
}
