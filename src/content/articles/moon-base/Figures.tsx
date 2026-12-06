"use client";

import { useState, type CSSProperties } from "react";
import type { Block } from "@/lib/types";
import type { Size } from "@/lib/useElementSize";
import { FigureFrame } from "@/components/charts/FigureFrame";
import { ArrowDef, Chain, VTimeline, WrapText, type ChainNode } from "@/components/charts/primitives";
import { Scrolly, type ScrollyFigure } from "@/components/scrolly/Scrolly";
import styles from "./figures.module.css";

/* ───────── 스크롤리 그림 9장 ───────── */

/** 1. 지구-달 신호 지연. 청록 점이 실제 시간(1.28초) 그대로 달에서 지구로 간다. */
function Delay({ width: W, height: H }: Size) {
  const er = Math.min(46, H * 0.14);
  const mr = er * 0.27;
  const ex = er + 16;
  const mx = W - mr - 30;
  const cy = H * 0.46;
  const mid = (ex + mx) / 2;
  const from = mx - mr - 6;
  const to = ex + er + 6;
  return (
    <g className={styles.space}>
      <circle data-tip="지구 · 대전 개장 기념행사장" cx={ex} cy={cy} r={er} fill="var(--earth)" />
      <path
        d={`M${ex - er * 0.5} ${cy - er * 0.3}q${er * 0.3} ${-er * 0.3} ${er * 0.6} ${-er * 0.05}q0 ${er * 0.3} ${-er * 0.3} ${er * 0.4}z`}
        fill="var(--land)"
        pointerEvents="none"
      />
      <text x={ex} y={cy + er + 22} textAnchor="middle" fontSize={14} fontWeight={700} fill="var(--ink)">
        지구
      </text>
      <circle cx={mx} cy={cy} r={mr} fill="var(--mute)" stroke="var(--soft)" pointerEvents="none" />
      {/* 달은 작아서 누르기 어렵다. 투명한 넓은 원이 설명을 맡는다. */}
      <circle data-tip="달 남극 · 이휘소 기지" cx={mx} cy={cy} r={Math.max(mr + 6, 20)} fill="var(--bg)" fillOpacity={0} />
      <text x={mx} y={cy + er + 22} textAnchor="middle" fontSize={14} fontWeight={700} fill="var(--ink)">
        달
      </text>
      <line x1={to} x2={from} y1={cy} y2={cy} stroke="var(--line)" strokeWidth={2} strokeDasharray="3 6" />
      <circle
        className={styles.signal}
        style={{ "--dx": `${to - from}px` } as CSSProperties}
        cx={from}
        cy={cy}
        r={6}
        fill="var(--teal)"
        pointerEvents="none"
      />
      <text x={mid} y={cy - 18} textAnchor="middle" fontSize={14} fill="var(--soft)">
        약 38만 4,400 km
      </text>
      <text x={mid} y={cy + 58} textAnchor="middle" fontSize={W < 420 ? 20 : 26} fontWeight={800} fill="var(--deep)">
        빛의 속도로 1.28초
      </text>
      <text x={mid} y={cy + 82} textAnchor="middle" fontSize={12} fill="var(--soft)">
        청록 점 하나가 실제 시간 그대로 달에서 지구로 갑니다
      </text>
    </g>
  );
}

/** 2. 숫자 카드 6장 */
function Nums({ width: W, height: H }: Size) {
  const cards: [string, string, string][] = [
    ["38만 km", "지구에서 달까지", "지구-달 평균 거리 약 38만 4,400km(실제)."],
    ["1.3초", "음성 신호 지연", "빛의 속도(초속 약 30만 km)로 편도 약 1.28초(실제 물리값)."],
    ["4명", "상주 연구원", "한국인 우주인 2명 포함(가상)."],
    ["6개월", "교대 주기", "약 6개월마다 교대(가상)."],
    ["4년", "착공에서 개장까지", "2036년 착공, 2040년 12월 개장(가상)."],
    ["18년", "누리호에서 달기지까지", "2022년 누리호 성공·다누리 발사 이후 18년(2022년은 실제)."],
  ];
  const cols = W < 460 ? 2 : 3;
  const rowCount = Math.ceil(cards.length / cols);
  const cw = W / cols;
  const ch = H / rowCount;
  return (
    <>
      {cards.map(([value, label, tip], i) => {
        const x = (i % cols) * cw;
        const y = Math.floor(i / cols) * ch;
        const hot = i === 4;
        return (
          <g key={label}>
            <rect
              data-tip={`${label} · ${tip}`}
              x={x + 4}
              y={y + 4}
              width={cw - 8}
              height={ch - 8}
              rx={6}
              fill={hot ? "var(--wash)" : "var(--card)"}
              stroke={hot ? "var(--teal)" : "none"}
            />
            <text x={x + 16} y={y + ch / 2 + 2} fontSize={W < 460 ? 24 : 30} fontWeight={800} fill={hot ? "var(--deep)" : "var(--ink)"}>
              {value}
            </text>
            <text x={x + 16} y={y + ch / 2 + 26} fontSize={13} fill="var(--soft)">
              {label}
            </text>
          </g>
        );
      })}
    </>
  );
}

/** 3. 달 남극 개념도: 햇빛 드는 고지대(기지)와 그 옆 영구음영지역 */
function Pole({ width: W, height: H }: Size) {
  const cx = W / 2;
  const cy = H / 2 + 6;
  const R = Math.min(W, H) * 0.44;
  const k = R * 0.2;
  // 영구음영지역(크레이터)
  const px = cx + k * 0.2;
  const py = cy + k * 0.1;
  // 기지
  const bx = cx - k * 1.05;
  const by = cy - k * 0.55;
  // 기지 이름표는 기지 위쪽, 크레이터 테두리보다 높은 곳에 둔다(햇빛 선과 겹치지 않게)
  const nameY2 = Math.min(by - 16, py - k - 8);
  const nameY1 = nameY2 - 17;
  // 글자가 점선 위에 놓일 때 읽히도록 바탕색 테두리를 두른다
  const halo = { paintOrder: "stroke", stroke: "var(--card)", strokeWidth: 4, strokeLinejoin: "round" } as const;
  return (
    <>
      <circle cx={cx} cy={cy} r={R} fill="var(--card)" stroke="var(--line)" />
      <circle cx={cx} cy={cy} r={R * 0.55} fill="none" stroke="var(--line)" strokeDasharray="3 4" />
      <text x={cx + R * 0.55 + 4} y={cy - 4} fontSize={11} fill="var(--soft)">
        남위 88°
      </text>

      <g stroke="var(--amber)" strokeWidth={2}>
        {[0, 1, 2].map((i) => (
          <line
            key={i}
            className={styles.ray}
            x1={cx - R - 6}
            y1={cy - R * 0.75 + i * 16}
            x2={bx - 13}
            y2={by - 12 + i * 5}
            strokeDasharray="6 6"
          />
        ))}
      </g>
      <text x={cx - R * 0.66 - 8} y={cy - R * 0.75 - 10} textAnchor="end" fontSize={12} fill="var(--amber)">
        낮게 비추는 햇빛
      </text>

      <circle
        data-tip="영구음영지역 · 크레이터 바닥에는 햇빛이 들지 않아 영하 200도 이하로 유지되며 물 얼음이 남아 있을 가능성이 높다."
        cx={px}
        cy={py}
        r={k}
        fill="var(--ink)"
      />
      <circle cx={px} cy={py} r={k} fill="none" stroke="var(--soft)" strokeWidth={3} pointerEvents="none" />
      <text x={px} y={py + k + 18} textAnchor="middle" fontSize={13} fontWeight={600} fill="var(--ink)" {...halo}>
        영구음영지역
      </text>
      <text x={px} y={py + k + 34} textAnchor="middle" fontSize={12} fill="var(--soft)" {...halo}>
        물 얼음 가능성
      </text>

      <rect x={bx - 9} y={by - 9} width={18} height={18} rx={3} fill="var(--teal)" stroke="var(--on-teal)" pointerEvents="none" />
      {/* 기지 표시는 작아서 누르기 어렵다. 투명한 넓은 원이 설명을 맡는다. */}
      <circle
        data-tip="이휘소 기지 · 크레이터 가장자리 고지대. 태양이 지평선 가까이 낮게 돌아 오랜 시간 햇빛을 받는다."
        cx={bx}
        cy={by}
        r={16}
        fill="var(--bg)"
        fillOpacity={0}
      />
      <text x={bx - 9} y={nameY1} fontSize={14} fontWeight={700} fill="var(--deep)" {...halo}>
        이휘소 기지
      </text>
      <text x={bx - 9} y={nameY2} fontSize={12} fill="var(--soft)" {...halo}>
        햇빛 드는 고지대
      </text>

      <text x={cx} y={cy + R - 10} textAnchor="middle" fontSize={12} fill="var(--soft)">
        달 남극 개념도
      </text>
    </>
  );
}

/** 4. 기지 시설 구성: 가운데 기지에서 다섯 시설로 뻗는다 */
function Modules({ width: W, height: H }: Size) {
  const cx = W / 2;
  const cy = H / 2;
  const bw = Math.min(140, W * 0.3);
  const rx = Math.min(W / 2 - bw / 2 - 4, 230);
  const ry = H * 0.34;
  const nodes: [string, string, number][] = [
    ["거주 모듈", "연구원 4명 생활 공간. 한국인 우주인 2명 포함(가상).", -90],
    ["연구 모듈", "저중력 물질 연구·지질조사·우주방사선 관측(가상).", -18],
    ["통신시설", "지구와 실시간 교신. 신호 지연 약 1.3초.", 54],
    ["자원 활용 실험시설", "물 얼음에서 식수·산소·수소 생산 시험(가상).", 126],
    ["에너지 공급시설", "태양광 발전과 축전 설비(가상).", 198],
  ];
  const at = (deg: number) => {
    const a = (deg * Math.PI) / 180;
    return { x: cx + rx * Math.cos(a), y: cy + ry * Math.sin(a) };
  };
  return (
    <>
      {nodes.map(([name, , deg]) => {
        const { x, y } = at(deg);
        return <line key={name} x1={cx} y1={cy} x2={x} y2={y} stroke="var(--line)" strokeWidth={6} strokeLinecap="round" />;
      })}
      <circle cx={cx} cy={cy} r={36} fill="var(--teal)" />
      <text x={cx} y={cy - 2} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--on-teal)">
        이휘소
      </text>
      <text x={cx} y={cy + 14} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--on-teal)">
        기지
      </text>
      {nodes.map(([name, tip, deg]) => {
        const { x, y } = at(deg);
        return (
          <g key={name}>
            <rect
              data-tip={`${name} · ${tip}`}
              x={x - bw / 2}
              y={y - 20}
              width={bw}
              height={40}
              rx={20}
              fill="var(--bg)"
              stroke="var(--soft)"
              strokeWidth={1.5}
            />
            <text x={x} y={y + 5} textAnchor="middle" fontSize={W < 420 ? 11 : 13} fontWeight={600} fill="var(--ink)">
              {name}
            </text>
          </g>
        );
      })}
    </>
  );
}

/** 5. 이휘소 박사 약력 */
function Person(size: Size) {
  return (
    <VTimeline
      size={size}
      events={[
        { date: "1935", label: "서울 출생", tip: "이휘소 박사 서울 출생(실제)." },
        { date: "1970년대 초", label: "게이지 이론 연구", tip: "게이지 이론의 재규격화 연구로 입자물리학 발전에 기여(실제)." },
        { date: "1973", label: "페르미연구소", tip: "미국 페르미 국립가속기연구소에서 이론물리 분야를 이끌었다(실제)." },
        { date: "1977", label: "별세", tip: "1977년 별세(실제)." },
        { date: "2040.12", label: "달 기지에 이름", hot: true, tip: "한국 주도 달 연구거점에 이휘소 박사의 이름을 붙였다(가상)." },
      ]}
    />
  );
}

/** 6. 한국 우주개발 주요 연혁 */
function History(size: Size) {
  return (
    <VTimeline
      size={size}
      events={[
        { date: "1992", label: "우리별 1호", tip: "첫 인공위성. 해외 기술을 배워 개발(실제)." },
        { date: "2013", label: "나로호", tip: "1단에 러시아 기술 활용(실제)." },
        { date: "2022", label: "누리호·다누리", tip: "국내 기술 발사체 성공, 첫 달 궤도선(실제)." },
        { date: "2024", label: "우주항공청 출범", tip: "우주개발 전담 기관(실제)." },
        { date: "2025", label: "누리호 4차", tip: "민간 기업이 제작을 주도한 발사 성공(실제)." },
        { date: "2029~32", label: "달 궤도선·착륙선", tip: "통신 궤도선·민간 소형 착륙선·국가 착륙선(정부 계획, 기사에서는 성공으로 설정)." },
        { date: "2036", label: "기지 착공", tip: "달 남극 연구거점 건설 시작(가상)." },
        { date: "2040.12", label: "이휘소 기지 개장", hot: true, tip: "상주형 달 연구거점 정식 운영(가상)." },
      ]}
    />
  );
}

/** 7. 정부 로드맵(2045 달 경제기지)과 실제 경로 비교 */
function Plan({ width: W, height: H }: Size) {
  const narrow = W < 420;
  const compact = H < 300;
  const lw = narrow ? 70 : 100;
  const X = (year: number) => lw + ((year - 2026) / (2046 - 2026)) * (W - lw - 20);
  const rows: { name: string; points: [number, string][]; hot: boolean; tip: string }[] = [
    {
      name: "정부 계획",
      points: [
        [2032, "달 착륙선"],
        [2040, "차세대 착륙선"],
        [2045, "달 경제기지"],
      ],
      hot: false,
      tip: "2025년 우주항공청 로드맵: 2032 착륙선, 2040 차세대 착륙선, 2045 달 경제기지(실제 계획).",
    },
    {
      name: "실제(2040 기준)",
      points: [
        [2032, "착륙선"],
        [2036, "착공"],
        [2038, "첫 모듈"],
        [2040, "개장"],
      ],
      hot: true,
      tip: "2034 사업 주도 결정, 2036 착공, 2038 첫 거주 모듈, 2040 개장(가상).",
    },
  ];
  const spanY = H * 0.47;
  const spanMid = (X(2040) + X(2045)) / 2;
  return (
    <>
      <defs>
        <marker id="moon-span" viewBox="0 0 10 10" refX={9} refY={5} markerWidth={7} markerHeight={7} orient="auto-start-reverse">
          <path d="M0 0L10 5L0 10z" fill="var(--deep)" />
        </marker>
      </defs>
      {[2026, 2030, 2035, 2040, 2045].map((year) => (
        <g key={year}>
          <line x1={X(year)} x2={X(year)} y1={20} y2={H - 30} stroke="var(--line)" />
          <text x={X(year)} y={H - 10} textAnchor="middle" fontSize={12} fill="var(--soft)">
            {year}
          </text>
        </g>
      ))}
      {rows.map((r, i) => {
        const y = H * 0.3 + i * H * 0.34;
        const c = r.hot ? "var(--teal)" : "var(--mute)";
        const last = r.points.length - 1;
        // 좁은 화면에서는 괄호 앞에서 이름을 두 줄로 나눠 선과 겹치지 않게 한다
        const cut = narrow ? r.name.indexOf("(") : -1;
        return (
          <g key={r.name}>
            {cut > 0 ? (
              <>
                <text x={0} y={y - 2} fontSize={13} fontWeight={r.hot ? 700 : 400} fill="var(--ink)">
                  {r.name.slice(0, cut)}
                </text>
                <text x={0} y={y + 13} fontSize={11} fontWeight={r.hot ? 700 : 400} fill="var(--ink)">
                  {r.name.slice(cut)}
                </text>
              </>
            ) : (
              <text x={0} y={y + 5} fontSize={13} fontWeight={r.hot ? 700 : 400} fill="var(--ink)">
                {r.name}
              </text>
            )}
            <line x1={X(2026)} x2={X(r.points[last][0])} y1={y} y2={y} stroke={c} strokeWidth={4} />
            {r.points.map(([year, label], j) => (
              <g key={year}>
                <circle cx={X(year)} cy={y} r={j === last ? 9 : 6} fill={j === last ? c : "var(--bg)"} stroke={c} strokeWidth={2} />
                <text x={X(year)} y={y + (j % 2 ? 28 : -14)} textAnchor="middle" fontSize={12} fontWeight={j === last ? 700 : 400} fill="var(--ink)">
                  {label}
                </text>
              </g>
            ))}
            {/* 줄 전체가 설명을 맡는다(4px 선만으로는 누르기 어렵다) */}
            <rect data-tip={r.tip} x={0} y={y - 34} width={W} height={68} rx={4} fill="var(--bg)" fillOpacity={0} />
          </g>
        );
      })}
      <line
        x1={X(2040)}
        x2={X(2045)}
        y1={spanY}
        y2={spanY}
        stroke="var(--deep)"
        strokeWidth={1.5}
        markerStart="url(#moon-span)"
        markerEnd="url(#moon-span)"
        pointerEvents="none"
      />
      <text x={spanMid} y={compact ? spanY + 16 : spanY - 6} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--deep)">
        5년 앞당김
      </text>
    </>
  );
}

/** 8. 물 얼음 활용 흐름 */
function Ice(size: Size) {
  const nodes: ChainNode[] = [
    { label: "물 얼음 채굴", tip: "영구음영지역 크레이터에서 얼음이 섞인 토양을 캔다." },
    { label: "가열·정제", tip: "토양을 데워 수증기를 모으고 걸러 물로 만든다." },
    { label: "식수", tip: "정제한 물을 마시고 재활용한다." },
    {
      label: "전기분해 → 산소·수소",
      tip: "물을 산소(호흡)와 수소(로켓 연료)로 나눈다. 물 1kg → 산소 0.889kg, 수소 0.112kg.",
      hot: true,
    },
  ];
  const footer = "현지 자원 활용(ISRU)의 기본 흐름";
  if (size.width >= 520) return <Chain size={size} nodes={nodes} footer={footer} />;

  // 좁은 화면: 세로로 쌓으면 상자와 아래 설명이 겹치므로, 작은 상자를 가로로 잇는다
  const { width: W, height: H } = size;
  const n = nodes.length;
  const gap = 18;
  const bw = (W - gap * (n - 1)) / n;
  const bh = 68;
  const y = H / 2 - bh / 2 - 8;
  return (
    <>
      <ArrowDef />
      {nodes.map((b, i) => {
        const x = i * (bw + gap);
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
            <WrapText cx={x + bw / 2} cy={y + bh / 2} text={b.label} width={bw - 10} fontSize={12} fill={b.hot ? "var(--on-teal)" : "var(--ink)"} />
            {i < n - 1 ? (
              <line x1={x + bw + 3} y1={y + bh / 2} x2={x + bw + gap - 4} y2={y + bh / 2} stroke="var(--soft)" strokeWidth={1.5} markerEnd="url(#nw-arrow)" />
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

/** 9. 목적지별 편도 신호 지연. 막대 길이는 로그 눈금. */
function Far({ width: W, height: H }: Size) {
  const rows: { name: string; sub: string; seconds: number; tip: string }[] = [
    { name: "국제우주정거장", sub: "고도 약 400km · 신호 0.001초 남짓", seconds: 0.0013, tip: "지구 저궤도. 지상과 거의 실시간 교신(실제)." },
    { name: "달 (이휘소 기지)", sub: "38만 km · 신호 1.3초", seconds: 1.28, tip: "답을 듣기까지 왕복 약 2.6초(실제)." },
    { name: "화성 (가장 가까울 때)", sub: "약 5,460만 km · 신호 약 3분", seconds: 182, tip: "가장 가까울 때 편도 약 3분(실제)." },
    {
      name: "화성 (가장 멀 때)",
      sub: "약 4억 km · 신호 약 22분",
      seconds: 1340,
      tip: "가장 멀 때 편도 약 22분. 실시간 교신이 불가능해 스스로 판단하는 기술이 필요(실제).",
    },
  ];
  const lw = Math.min(190, W * 0.42);
  // 이름 칸이 좁으면 보조 설명을 가운뎃점에서 두 줄로 나눈다(막대와 겹치지 않게)
  const split = lw < 185;
  const bh = 26;
  const gap = (H - 14 - rows.length * bh) / (rows.length + 1);
  const L = (v: number) => Math.max(4, ((W - lw - 20) * (Math.log10(v) + 3.2)) / (Math.log10(1340) + 3.2));
  return (
    <>
      {rows.map((r, i) => {
        const y = gap + i * (bh + gap);
        const hot = i === 1;
        const subs = split ? r.sub.split(" · ") : [r.sub];
        return (
          <g key={r.name}>
            <text x={0} y={split ? y + 6 : y + 10} fontSize={W < 420 ? 12 : 14} fontWeight={hot ? 700 : 400} fill="var(--ink)">
              {r.name}
            </text>
            {subs.map((s, j) => (
              <text key={j} x={0} y={(split ? y + 21 : y + 28) + j * 14} fontSize={11} fill="var(--soft)">
                {s}
              </text>
            ))}
            <rect x={lw} y={y} width={L(r.seconds)} height={bh} rx={2} fill={hot ? "var(--teal)" : "var(--mute)"} pointerEvents="none" />
            {/* 짧은 막대도 누를 수 있게 줄 전체가 설명을 맡는다 */}
            <rect data-tip={`${r.name} · ${r.tip}`} x={0} y={y - 8} width={W} height={bh + 22} rx={4} fill="var(--bg)" fillOpacity={0} />
          </g>
        );
      })}
      <text x={lw} y={H - 4} fontSize={11} fill="var(--soft)">
        막대 길이는 로그 눈금(편도 신호 지연)
      </text>
    </>
  );
}

const FIGURES: ScrollyFigure[] = [
  { label: "신호", caption: "달의 목소리, 1.3초 늦게 도착한다", sub: "지구-달 신호 지연", source: "실제 물리값 · 평균 거리 기준", render: Delay },
  { label: "숫자", caption: "착공 4년, 누리호 이후 18년", sub: "숫자로 본 이휘소 기지", source: "2022년·거리·지연은 실제, 나머지는 가상", render: Nums },
  { label: "위치", caption: "햇빛 드는 고지대 옆, 얼음 품은 그늘", sub: "달 남극 개념도", source: "개념도 · 위치는 가상", render: Pole },
  { label: "구성", caption: "다섯 시설이 하나의 기지를 이룬다", sub: "이휘소 기지 시설 구성", source: "가상 · 2040년 설정", render: Modules },
  { label: "이휘소", caption: "이휘소, 입자물리학의 별", sub: "기지 이름의 주인공", source: "실제 약력 + 2040년 명명(가상)", render: Person },
  {
    label: "연혁",
    caption: "우리별 1호에서 달기지까지 48년",
    sub: "한국 우주개발 주요 연혁",
    source: "2025년까지 실제 · 2029~2032 정부 계획 · 2036~ 가상",
    render: History,
  },
  {
    label: "계획 대비",
    caption: "정부 목표보다 5년 빨랐다",
    sub: "정부 로드맵(2045 달 경제기지)과 실제 경로",
    source: "실제 계획(우주항공청) + 가상 경로",
    render: Plan,
  },
  { label: "물 얼음", caption: "얼음이 물이 되고, 산소와 연료가 된다", sub: "물 얼음 활용 과정", source: "실제 화학 반응 · 공정은 단순화", render: Ice },
  { label: "화성", caption: "달은 화성으로 가는 연습장", sub: "목적지별 편도 신호 지연", source: "실제 거리·빛의 속도 기준", render: Far },
];

export function MoonScrolly({ steps }: { steps: Block[][] }) {
  return <Scrolly steps={steps} figures={FIGURES} />;
}

/* ───────── 물 얼음 계산기 ───────── */

/**
 * 캐낸 얼음을 식수와 산소로 나눴을 때 버틸 수 있는 날 수.
 * 정제 효율 90%, 물 1kg → 산소 0.889kg + 수소 0.112kg, 1인 1일 산소 0.84kg·식수 2.5kg. 재활용은 반영하지 않는다.
 */
function iceBudget(ice: number, split: number, crew: number) {
  const water = ice * 0.9;
  const oxygen = water * split * 0.889;
  const hydrogen = water * split * 0.112;
  const drink = water * (1 - split);
  return { hydrogen, oxygenDays: oxygen / (0.84 * crew), waterDays: drink / (2.5 * crew) };
}

const days = (v: number) => `${Math.floor(v).toLocaleString("ko-KR")}일`;

function BudgetChart({ size, oxygenDays, waterDays }: { size: Size; oxygenDays: number; waterDays: number }) {
  const { width: W, height: H } = size;
  const max = Math.max(200, oxygenDays, waterDays) * 1.1;
  const lw = W < 420 ? 70 : 96;
  const X = (v: number) => lw + ((W - lw - 60) * v) / max;
  const bars: [string, number, boolean][] = [
    ["산소", oxygenDays, true],
    ["식수", waterDays, false],
  ];
  return (
    <>
      {bars.map(([label, v, hot], i) => {
        const y = H * 0.22 + i * H * 0.32;
        const bh = Math.min(46, H * 0.18);
        return (
          <g key={label}>
            <text x={0} y={y + bh / 2 + 5} fontSize={15} fontWeight={700} fill="var(--ink)">
              {label}
            </text>
            <rect x={lw} y={y} width={Math.max(2, X(v) - lw)} height={bh} rx={3} fill={hot ? "var(--teal)" : "var(--mute)"} />
          </g>
        );
      })}
      <line x1={X(182)} x2={X(182)} y1={H * 0.12} y2={H * 0.86} stroke="var(--deep)" strokeDasharray="5 4" />
      {/* 값 라벨은 점선 뒤에 그리고 바탕색 테두리를 둘러, 막대가 짧을 때 점선이 글자를 가로지르지 않게 한다. */}
      {bars.map(([label, v], i) => {
        const y = H * 0.22 + i * H * 0.32;
        const bh = Math.min(46, H * 0.18);
        return (
          <text
            key={label}
            x={X(v) + 8}
            y={y + bh / 2 + 5}
            fontSize={15}
            fontWeight={700}
            fill="var(--ink)"
            stroke="var(--card)"
            strokeWidth={5}
            paintOrder="stroke"
          >
            {days(v)}
          </text>
        );
      })}
      <text x={X(182)} y={H * 0.95} textAnchor="middle" fontSize={12} fontWeight={700} fill="var(--deep)">
        교대 주기 6개월(182일)
      </text>
    </>
  );
}

export function IceCalculator() {
  const [ice, setIce] = useState(1000);
  const [split, setSplit] = useState(50);
  const [crew, setCrew] = useState(4);

  const { hydrogen, oxygenDays, waterDays } = iceBudget(ice, split / 100, crew);

  return (
    <div className={styles.calc}>
      <div className={styles.ctl}>
        <label>
          캐낸 물 얼음 <output>{ice.toLocaleString("ko-KR")} kg</output>
          <input type="range" aria-label="캐낸 물 얼음(kg)" min={100} max={5000} step={100} value={ice} onChange={(e) => setIce(Number(e.target.value))} />
        </label>
        <label>
          산소로 바꿀 비율 <output>{split}%</output>
          <input type="range" aria-label="산소로 바꿀 비율(%)" min={0} max={100} step={5} value={split} onChange={(e) => setSplit(Number(e.target.value))} />
        </label>
        <label>
          기지 상주 인원 <output>{crew}명</output>
          <input type="range" aria-label="기지 상주 인원(명)" min={2} max={8} step={1} value={crew} onChange={(e) => setCrew(Number(e.target.value))} />
        </label>
      </div>
      <div>
        <div className={styles.kpis} aria-live="polite">
          <div>
            <span>산소로 버틸 수 있는 날</span>
            <strong>{days(oxygenDays)}</strong>
          </div>
          <div>
            <span>식수로 버틸 수 있는 날</span>
            <strong>{days(waterDays)}</strong>
          </div>
          <div>
            <span>함께 생기는 수소(로켓 연료)</span>
            <strong>{Math.round(hydrogen).toLocaleString("ko-KR")} kg</strong>
          </div>
        </div>
        <FigureFrame
          height={300}
          tips={false}
          ariaLabel="물 얼음으로 버틸 수 있는 날 수"
          render={(size) => <BudgetChart size={size} oxygenDays={oxygenDays} waterDays={waterDays} />}
        />
      </div>
    </div>
  );
}
