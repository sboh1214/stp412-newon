"use client";

import { useState, type ReactNode } from "react";
import type { Size } from "@/lib/useElementSize";
import { FigureFrame } from "@/components/charts/FigureFrame";
import { HBars } from "@/components/charts/primitives";
import styles from "./figures.module.css";

/*
 * 이 파일의 그림 문구는 모두 body.ts 본문 문장과 출처 표를 줄인 것이다. 원고에 없는 날짜·수치·평가는 넣지 않았다.
 * 인물의 얼굴이나 모습은 그리지 않는다.
 *
 * 구분 표시(세 그림 공통)
 *   실제: 2026년 12월까지 확인된 자료 → 회색
 *   가상: 2040년 지면을 위한 설정 → 청록
 *   예정: 아직 열리지 않은 일정 → 점선
 */

type Kind = "real" | "fict" | "plan";
const KIND_LABEL: Record<Kind, string> = { real: "실제", fict: "2040 가상", plan: "예정" };

function Badge({ kind, children }: { kind: Kind; children?: ReactNode }) {
  return <span className={`${styles.badge} ${styles[kind]}`}>{children ?? KIND_LABEL[kind]}</span>;
}

/* ───────── 인터랙티브 1: 분화에서 국정조사까지 (개념 지도) ───────── */

/* 한반도 윤곽과 투영은 10대 뉴스 5위 기사(baekdu-eruption/Figures.tsx)의 좌표·계산식을 필요한 만큼 옮겨 왔다. */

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

/* 지점의 위치는 지도에 놓기 위한 대략의 좌표다(개념도). 거리 116km 는 좌표로 잰 값이 아니라 원고의 수치다. */
const BD: LngLat = [128.08, 41.99];
const SAMJIYON: LngLat = [128.32, 41.8];
const PUNGGYE: LngLat = [129.08, 41.28];
const GOSEONG: LngLat = [128.47, 38.38];
/** 경기·강원 북부(휴전선 남쪽의 대략적인 범위) */
const NORTH: LngLat[] = [
  ...DMZ, [128.6, 38.15], [128.8, 37.88], [128.2, 37.7], [127.4, 37.55], [126.8, 37.5],
];
/** 백두산에서 휴전선 남쪽까지 */
const DOM: Domain = [125.1, 131.4, 36.7, 43];

const MAP_LABELS: [string, LngLat][] = [
  ["중국", [126.3, 42.5]],
  ["북한", [126.2, 39.4]],
  ["한국", [127.2, 37.02]],
  ["동해", [130.3, 39.4]],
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

/** 선 위에 놓이는 글자가 묻히지 않게 바탕색 테두리를 두른다. */
const HALO = { paintOrder: "stroke", stroke: "var(--bg)", strokeWidth: 3, strokeLinejoin: "round" } as const;

const ASH = "var(--ash)";
const LAVA = "var(--lava)";

type PlaceKey = "bd" | "samjiyon" | "punggye" | "north" | "goseong";

/** 지점을 눌렀을 때 나오는 설명. 본문 문장을 줄였다. */
const PLACE_TIP: Record<PlaceKey, string> = {
  bd: "백두산 천지 · 10월 14일 새벽 천지 남동쪽에서 분화가 시작됐다. 마지막 분화가 기록된 1903년 이후 137년 만이다(가상). 서기 946년 '밀레니엄 대분화'(VEI 7)와 1903년의 분화 기록은 실제 자료다.",
  samjiyon:
    "삼지연 · 북한이 '혁명의 성지'로 받들어 온 곳. 김 총비서는 2013년 이곳을 백두산 혁명사적지로 꾸리라고 지시했고 2019년 12월 읍지구 준공식에 참석했다(실제). 분화로 삼지연 일대가 화산재와 이류 피해를 입었다(가상).",
  punggye:
    "풍계리 핵실험장 · 백두산에서 116km. 북한이 2006년부터 2017년까지 여섯 차례 핵실험을 모두 벌인 곳(실제). 분화 이틀 뒤 인근에서 규모 5.4 지진이 이어졌고 갱도가 무너진 정황이 포착됐다(가상).",
  north:
    "경기·강원 북부 · 화산재는 분화 이틀 뒤인 16일 북풍을 타고 내려앉았다. 일주일가량 야외활동 자제 권고가 내려졌다(가상).",
  goseong: "강원 고성 · 10월 하순 해안 측정소에서 방사능 감시 요원이 공기 시료를 채취했다(본문 사진 2, 가상).",
};

interface MapStep {
  key: string;
  when: string;
  title: string;
  focus: PlaceKey[];
  /** 2040년 가상 설정 */
  fict: string;
  fictSrc: string;
  /** 함께 볼 실제 기록 */
  real: string;
  realSrc: string;
}

const MAP_STEPS: MapStep[] = [
  {
    key: "sign",
    when: "8~9월",
    title: "전조",
    focus: ["bd"],
    fict: "전조는 8월부터 나타났다. 천지 주변의 화산성 지진이 평소의 수십 배로 늘었고, 9월에는 산 정상부가 부풀어 오르는 모습이 위성에 잡혔다.",
    fictSrc: "출처 표 2 · 기상청·통일부 발표(2040.10)",
    real: "백두산은 2002~2005년에도 화산성 지진이 한 달 평균 7건에서 72건으로 늘며 분화 우려를 키운 적이 있다.",
    realSrc: "출처 표 4 · 뉴시스(2019.4.15)",
  },
  {
    key: "erupt",
    when: "10월 14일",
    title: "분화",
    focus: ["bd", "samjiyon"],
    fict: "새벽 천지 남동쪽에서 분화가 시작됐다. 화산재 기둥은 25km 높이까지 치솟았고 화산이류가 계곡을 따라 흘러내렸다. 분화 규모는 화산폭발지수(VEI) 5로 추정된다. 삼지연 일대가 화산재와 이류 피해를 입었다. 북한은 양강도 주민을 대피시켰다고 밝혔지만 사망·실종자 수는 공개하지 않았다.",
    fictSrc: "출처 표 2 · 기상청·통일부 발표(2040.10)",
    real: "서기 946년 '밀레니엄 대분화'는 VEI 7이었고, 마지막 분화가 기록된 해는 1903년이다. 삼지연은 김 총비서가 2013년 백두산 혁명사적지로 꾸리라고 지시했고 2019년 12월 읍지구 준공식에 직접 참석한 곳이다.",
    realSrc: "출처 표 3·14·15 · 부산대 화산특화연구센터, 서울신문(2021.9.7, 2019.12.3)",
  },
  {
    key: "ash",
    when: "10월 16일",
    title: "화산재 남하, 풍계리 인근 지진",
    focus: ["north", "punggye"],
    fict: "화산재는 분화 이틀 뒤인 16일 북풍을 타고 경기·강원 북부에 내려앉았다. 인천·김포공항을 비롯한 주요 공항의 항공편이 닷새가량 사실상 멈췄고, 경기·강원 북부에는 일주일가량 야외활동 자제 권고가 내려졌다. 분화 이틀 뒤 풍계리 인근에서는 규모 5.4 지진이 이어졌고, 지진 뒤 상업위성 사진에는 만탑산 남쪽 사면이 무너져 내린 흔적이 찍혔다.",
    fictSrc: "출처 표 2·7·11 · 기상청·통일부·정부 발표, 상업위성 사진 분석(2040.10)",
    real: "풍계리 핵실험장은 백두산에서 116km 떨어져 있고, 북한이 2006년부터 2017년까지 여섯 차례 핵실험을 모두 벌인 곳이다.",
    realSrc: "출처 표 5·6 · 세계일보(2016.2.17), 위키트리(2018)",
  },
  {
    key: "deny",
    when: "10월",
    title: "북한의 누출 부인, 조사 요청 거부",
    focus: ["punggye", "goseong"],
    fict: "북한은 방사성 물질 누출이 없었다고 주장했지만, 국제원자력기구(IAEA)의 현장 조사 요청은 받아들이지 않았다. 10월 하순 강원 고성의 해안 측정소에서는 방사능 감시 요원이 공기 시료를 채취했다(본문 사진 2).",
    fictSrc: "출처 표 10 · 북한 관영 매체·IAEA(2040.10), 본문 사진 2 설명(AI 생성 이미지)",
    real: "만탑산은 2017년 6차 핵실험 뒤에도 내부가 무너져, 중국 과학자들이 방사성 물질 누출을 계속 감시해야 한다고 경고한 곳이다.",
    realSrc: "출처 표 8 · CNBC(2018.4.26), CBS News(2018)",
  },
  {
    key: "nis",
    when: "11월",
    title: "국정원 '갱도 대부분 사용 불가'",
    focus: ["punggye"],
    fict: "국가정보원은 11월 국회 정보위원회 보고에서 풍계리 갱도 대부분을 쓸 수 없게 돼 북한이 당분간 지하 핵실험을 하기 어렵다고 밝혔다. 새 핵실험장 후보지를 찾는 움직임도 포착됐다고 했다. 이번 분화와 과거 핵실험 사이의 인과관계는 확인되지 않았다.",
    fictSrc: "출처 표 9·2 · 국정원(2040.11), 기상청·통일부 발표",
    real: "2016년 연세대 홍태경 교수 연구팀은 규모 7.0급 핵실험이 백두산 마그마방에 최대 120kPa의 응력 변화를 일으킬 수 있다고 분석했다.",
    realSrc: "출처 표 5 · 세계일보(2016.2.17)",
  },
  {
    key: "inquiry",
    when: "12월",
    title: "국정조사 결과보고서",
    focus: ["north"],
    fict: "국회 백두산 분화 피해 국정조사특별위원회는 정부의 대피 명령이 늦어 경기 북부와 강원 일부 주민이 화산재에 그대로 노출됐다고 지적했다. 풍계리 일대에서 새어 나온 방사성 물질이 국내로 들어왔을 가능성도 제기했다. 정부와 원자력안전위원회는 분화나 방사성 물질 유입과 질병 사이의 인과관계가 확인되지 않았다며 피해 보상 결정을 미루고 있다.",
    fictSrc: "출처 표 12 · 국회 국정조사 결과보고서(2040.12)",
    real: "북한 핵실험장의 방사성 물질이 남쪽에서 잡힌 전례는 있다. 2017년 6차 핵실험 직후 원안위는 국내 대기에서 방사성 제논-133을 검출했고, 며칠 뒤 북한에서 온 것으로 판단했다.",
    realSrc: "출처 표 13 · 쿠키뉴스(2017.9.9), The Japan Times(2017.9.13)",
  },
];

/** 풍계리 아래에 붙는 단계별 한 줄(없으면 빈칸) */
const PUNGGYE_NOTE = ["", "", "규모 5.4 지진", "조사 요청 거부", "갱도 대부분 사용 불가", "갱도 대부분 사용 불가"];

function MapFigure({ size, cur }: { size: Size; cur: number }) {
  const { width: W, height: H } = size;
  const P = proj(size, DOM);
  const step = MAP_STEPS[cur];
  const focus = new Set<PlaceKey>(step.focus);
  const erupted = cur >= 1;
  const flowing = cur === 2;
  const fallen = cur >= 2;

  const bd = P(BD);
  const sj = P(SAMJIYON);
  const pg = P(PUNGGYE);
  const gs = P(GOSEONG);

  /* 화산재가 남쪽으로 내려온 방향만 보여 주는 띠(실제 경로가 아니다). */
  const end = P([127.6, 38.1]);
  const len = Math.hypot(end[0] - bd[0], end[1] - bd[1]) || 1;
  const nx = -(end[1] - bd[1]) / len;
  const ny = (end[0] - bd[0]) / len;
  const wide = Math.abs(P([128.4, 38])[0] - P([127.6, 38])[0]);
  const cone = [
    [bd[0] + nx * 5, bd[1] + ny * 5],
    [end[0] + nx * wide, end[1] + ny * wide],
    [end[0] - nx * wide, end[1] - ny * wide],
    [bd[0] - nx * 5, bd[1] - ny * 5],
  ]
    .map((p) => p.map((v) => v.toFixed(1)).join(" "))
    .join("L");
  const mid = [(bd[0] + end[0]) / 2, (bd[1] + end[1]) / 2];
  const zoneLabel = P([127.75, 37.36]);
  const km = [bd[0] + (pg[0] - bd[0]) * 0.62, bd[1] + (pg[1] - bd[1]) * 0.62];

  const ring = (q: [number, number], key: PlaceKey) =>
    focus.has(key) ? <circle cx={q[0]} cy={q[1]} r={11} fill="none" stroke="var(--teal)" strokeWidth={2.5} /> : null;

  return (
    <>
      <defs>
        <clipPath id="kj-map-clip">
          <rect x={0} y={0} width={W} height={H} />
        </clipPath>
        <marker id="kj-ash-arrow" viewBox="0 0 10 10" refX={8} refY={5} markerWidth={7} markerHeight={7} orient="auto">
          <path d="M0 0L10 5L0 10z" fill={ASH} />
        </marker>
      </defs>
      <g clipPath="url(#kj-map-clip)">
        <rect x={0} y={0} width={W} height={H} fill="var(--wash)" />
        <path d={poly(P, MAIN)} fill="var(--card)" stroke="var(--line)" />
        <path d={poly(P, PEN)} fill="var(--bg)" stroke="var(--soft)" strokeWidth={1} />

        {/* 경기·강원 북부 */}
        <path
          className={styles.dot}
          data-tip={PLACE_TIP.north}
          d={poly(P, NORTH)}
          fill={fallen ? ASH : "var(--mute)"}
          fillOpacity={fallen ? 0.3 : 0.25}
          stroke={focus.has("north") ? "var(--teal)" : "none"}
          strokeWidth={2.5}
          strokeLinejoin="round"
        />

        {flowing ? (
          <g pointerEvents="none">
            <path d={`M${cone}Z`} fill={ASH} fillOpacity={0.2} />
            <line
              x1={bd[0]}
              y1={bd[1] + 10}
              x2={end[0]}
              y2={end[1] - 14}
              stroke={ASH}
              strokeWidth={2}
              strokeDasharray="6 4"
              markerEnd="url(#kj-ash-arrow)"
            />
          </g>
        ) : null}

        <path d={`M${DMZ.map((p) => P(p).map((v) => v.toFixed(1)).join(" ")).join("L")}`} fill="none" stroke="var(--soft)" strokeDasharray="4 3" />

        {MAP_LABELS.map(([name, p]) => {
          const q = P(p);
          return (
            <text key={name} x={q[0]} y={q[1]} textAnchor="middle" fontSize={12} fill="var(--soft)" pointerEvents="none" {...HALO}>
              {name}
            </text>
          );
        })}

        {flowing ? (
          <text x={mid[0]} y={mid[1]} textAnchor="middle" fontSize={12} fontWeight={700} fill={ASH} pointerEvents="none" {...HALO}>
            화산재 남하(16일, 북풍)
          </text>
        ) : null}

        {/* 백두산~풍계리 116km (실제 자료) */}
        <line x1={bd[0]} y1={bd[1]} x2={pg[0]} y2={pg[1]} stroke="var(--soft)" strokeWidth={1.2} strokeDasharray="2 3" />
        <text x={km[0] - 5} y={km[1] + 14} textAnchor="end" fontSize={11} fill="var(--soft)" pointerEvents="none" {...HALO}>
          116km
        </text>

        {/* 삼지연 일대 피해 */}
        {erupted ? <circle cx={(bd[0] + sj[0]) / 2} cy={(bd[1] + sj[1]) / 2} r={19} fill={LAVA} fillOpacity={0.16} pointerEvents="none" /> : null}

        {/* 풍계리 인근 지진 */}
        {flowing
          ? [10, 17, 24].map((r) => (
              <circle key={r} cx={pg[0]} cy={pg[1]} r={r} fill="none" stroke="var(--ink)" strokeOpacity={0.5} strokeDasharray="3 3" pointerEvents="none" />
            ))
          : null}

        {/* 백두산(천지) */}
        {ring(bd, "bd")}
        <path
          d={`M${bd[0] - 7} ${bd[1] + 5}L${bd[0]} ${bd[1] - 7}L${bd[0] + 7} ${bd[1] + 5}Z`}
          fill={erupted ? LAVA : "var(--bg)"}
          stroke={erupted ? LAVA : "var(--ink)"}
          strokeWidth={1.5}
          strokeLinejoin="round"
        />
        <text x={bd[0] - 10} y={bd[1] - 8} textAnchor="end" fontSize={12} fontWeight={700} fill="var(--ink)" pointerEvents="none" {...HALO}>
          백두산(천지)
        </text>

        {/* 삼지연 */}
        {ring(sj, "samjiyon")}
        <circle cx={sj[0]} cy={sj[1]} r={3.5} fill="var(--ink)" />
        <text x={sj[0] + 8} y={sj[1] - 5} fontSize={12} fill="var(--ink)" pointerEvents="none" {...HALO}>
          삼지연
        </text>

        {/* 풍계리 핵실험장 */}
        {ring(pg, "punggye")}
        <rect x={pg[0] - 4} y={pg[1] - 4} width={8} height={8} fill="var(--ink)" />
        <text x={pg[0] + 9} y={pg[1] + 4} fontSize={12} fontWeight={700} fill="var(--ink)" pointerEvents="none" {...HALO}>
          풍계리 핵실험장
        </text>
        {PUNGGYE_NOTE[cur] ? (
          <text x={pg[0] + 9} y={pg[1] + 19} fontSize={11} fontWeight={700} fill="var(--deep)" pointerEvents="none" {...HALO}>
            {PUNGGYE_NOTE[cur]}
          </text>
        ) : null}

        {/* 경기·강원 북부, 강원 고성 */}
        <text x={zoneLabel[0]} y={zoneLabel[1]} textAnchor="middle" fontSize={12} fontWeight={focus.has("north") ? 700 : 400} fill="var(--ink)" pointerEvents="none" {...HALO}>
          경기·강원 북부
        </text>
        {ring(gs, "goseong")}
        <circle cx={gs[0]} cy={gs[1]} r={3.5} fill="var(--ink)" />
        <text x={gs[0] + 9} y={gs[1] + 4} fontSize={12} fontWeight={focus.has("goseong") ? 700 : 400} fill="var(--ink)" pointerEvents="none" {...HALO}>
          강원 고성 측정소
        </text>

        {/* 누르는 자리(지점 설명) */}
        {(
          [
            ["bd", bd],
            ["samjiyon", sj],
            ["punggye", pg],
            ["goseong", gs],
          ] as [PlaceKey, [number, number]][]
        ).map(([key, q]) => (
          <circle key={key} className={styles.dot} data-tip={PLACE_TIP[key]} cx={q[0]} cy={q[1]} r={key === "samjiyon" ? 9 : 13} fill="var(--bg)" fillOpacity={0} />
        ))}
      </g>
    </>
  );
}

export function DisasterMap() {
  const [cur, setCur] = useState(1);
  const step = MAP_STEPS[cur];
  const last = MAP_STEPS.length - 1;

  return (
    <div className={`${styles.root} ${styles.mapLayout}`}>
      <div className={styles.mapFig}>
        <FigureFrame
          height={430}
          ariaLabel={`백두산, 삼지연, 풍계리 핵실험장, 경기·강원 북부, 강원 고성의 위치를 놓은 개념 지도. 지금 단계: ${step.when} ${step.title}`}
          render={(size) => <MapFigure size={size} cur={cur} />}
        />
      </div>

      <div className={styles.mapCtl}>
        <div className={styles.chips} role="group" aria-label="날짜로 이동">
          {MAP_STEPS.map((s, i) => (
            <button key={s.key} type="button" aria-pressed={i === cur} onClick={() => setCur(i)}>
              {s.when}
            </button>
          ))}
        </div>
        <div className={styles.pager}>
          <button type="button" disabled={cur === 0} onClick={() => setCur(Math.max(0, cur - 1))}>
            이전
          </button>
          <span>
            {cur + 1} / {MAP_STEPS.length}
          </span>
          <button type="button" disabled={cur === last} onClick={() => setCur(Math.min(last, cur + 1))}>
            다음
          </button>
        </div>
      </div>

      <div className={styles.mapInfo} role="status">
        <h3 className={styles.infoHead}>
          <span>{step.when}</span> {step.title}
        </h3>
        <div className={`${styles.box} ${styles.boxFict}`}>
          <Badge kind="fict">2040년 가상 설정</Badge>
          <p>{step.fict}</p>
          <small>{step.fictSrc}</small>
        </div>
        <div className={`${styles.box} ${styles.boxReal}`}>
          <Badge kind="real">함께 볼 실제 기록</Badge>
          <p>{step.real}</p>
          <small>{step.realSrc}</small>
        </div>
      </div>

      <p className={styles.src}>
        지도는 위치 관계만 보여 주는 개념도다. 화산재 띠는 남쪽으로 내려온 방향만 나타내며 실제 경로나 범위가 아니다. 방사성 물질의 이동 경로는
        확인된 바 없어 그리지 않았다. 2040년의 분화·지진·화산재·조사는 가상 설정(출처 표 2·7·9~12), 116km와 과거 기록은 실제 자료(출처 표
        3~6·8·13~15)다.
      </p>
    </div>
  );
}

/* ───────── 인터랙티브 2: 첫 등장에서 12차 당대회까지 ───────── */

interface Stage {
  key: string;
  when: string;
  /** 계단 위 날짜(넓을 때 / 좁을 때) */
  tag: string;
  short: string;
  title: string;
  kind: Kind;
  text: string;
  src: string;
}

const STAGES: Stage[] = [
  {
    key: "first",
    when: "2022년 11월",
    tag: "2022.11",
    short: "'22",
    title: "첫 등장",
    kind: "real",
    text: "대륙간탄도미사일 '화성-17형' 시험발사 현장에서 처음 모습을 드러냈다.",
    src: "출처 표 19 · 서울신문(2026.2.15)",
  },
  {
    key: "china",
    when: "2025년 9월",
    tag: "2025.9",
    short: "'25",
    title: "중국 전승절 행사 방문 동행",
    kind: "real",
    text: "아버지의 중국 전승절 행사 방문에 동행해 외교 무대에 처음 섰다.",
    src: "출처 표 20 · 서울신문(2025.9.3)",
  },
  {
    key: "ninth",
    when: "2026년 2월",
    tag: "2026.2",
    short: "'26",
    title: "'후계 내정 단계' 평가, 9차 당대회",
    kind: "real",
    text: "국가정보원은 그를 '후계 내정 단계'로 평가했다. 같은 달 열린 9차 당대회에서는 공식 직함을 받지 못했다.",
    src: "출처 표 21·22 · 뉴시스(2026.2.12), 아산정책연구원(2026.3.4), 경북매일(2026.2.20)",
  },
  {
    key: "party",
    when: "2031년·2036년",
    tag: "2031·2036",
    short: "'31·'36",
    title: "10차·11차 당대회",
    kind: "fict",
    text: "10차(2031년)와 11차(2036년) 당대회를 거치며 당 중앙위원, 정치국 위원으로 차례로 올라섰다.",
    src: "출처 표 23 · 당대회 보도(2031, 2036)",
  },
  {
    key: "state",
    when: "2040년 4월",
    tag: "2040.4",
    short: "'40.4",
    title: "국무위원회 제1부위원장",
    kind: "fict",
    text: "20대 후반이 된 그는 4월 국무위원회 제1부위원장에 올라 처음으로 국가 공식 직함을 얻었다.",
    src: "출처 표 1 · 최고인민회의 보도(2040.4)",
  },
  {
    key: "recovery",
    when: "2040년 10월, 분화 이튿날",
    tag: "2040.10",
    short: "'40.10",
    title: "재해복구 중앙지휘부 책임자",
    kind: "fict",
    text: "분화 이튿날 재해복구 중앙지휘부 책임자로 임명돼 양강도 이재민 임시 거처와 복구 현장을 돌았다. 관영 매체는 분화 뒤 한 달 동안 그의 현장 지휘 소식을 스무 차례 넘게 1면에 실었고, 겨울을 앞둔 이재민 월동 대책을 그의 첫 과제로 내세웠다. 통일부는 김주애가 성지 복구를 맡아 '백두혈통' 계승자의 이미지를 쌓고 있다고 분석했다.",
    src: "출처 표 16·18 · 북한 관영 매체(2040.10~11), 통일부(2040.12)",
  },
  {
    key: "twelfth",
    when: "내년 초(2041년 초)",
    tag: "2041 초",
    short: "'41 초",
    title: "12차 당대회",
    kind: "plan",
    text: "마지막 관문은 내년 초로 예상되는 12차 당대회다. 북한은 2016년 7차 당대회 이후 5년마다 당대회를 열어 왔다. 관심은 '당 중앙위원회 제1비서' 자리에 쏠린다. 2021년 당규약 개정으로 총비서 바로 아래 신설된 이 자리는 총비서의 대리인으로 해석되지만, 북한은 지금까지 인선을 공식 발표한 적이 없다. 한 정부 당국자는 \"12차 당대회에서 이 자리가 공개적으로 채워진다면 4대 세습의 공식 선언으로 볼 수 있다\"고 말했다.",
    src: "출처 표 24·25·18 · 당대회 5년 주기(2016·2021·2026)와 제1비서 신설(2021)은 실제 자료, 12차 일정(주기로 계산)과 정부 당국자 발언은 가상 설정",
  },
];

/** 계단 그림. 높이는 시간 순서만 뜻하고 직위의 높낮이를 재지 않는다. */
function Stairs({ size, cur, onPick }: { size: Size; cur: number; onPick: (i: number) => void }) {
  const { width: W, height: H } = size;
  const n = STAGES.length;
  const sw = W / n;
  const base = 6;
  const rise = (H - base - 42) / n;
  const narrow = sw < 66;
  const todayX = (n - 1) * sw;

  return (
    <>
      {STAGES.map((s, i) => {
        const x = i * sw;
        const top = H - base - (i + 1) * rise;
        const on = i === cur;
        const fill =
          s.kind === "real" ? (on ? "var(--mute)" : "var(--line)") : s.kind === "fict" ? (on ? "var(--teal)" : "var(--wash)") : on ? "var(--card)" : "var(--bg)";
        const stroke = s.kind === "fict" ? "var(--teal)" : "var(--soft)";
        return (
          <g key={s.key} className={styles.dot} onClick={() => onPick(i)}>
            <rect
              x={x + 2}
              y={top}
              width={sw - 4}
              height={H - base - top}
              rx={2}
              fill={fill}
              stroke={on ? "var(--deep)" : stroke}
              strokeWidth={on ? 2.5 : 1.5}
              strokeDasharray={s.kind === "plan" ? "5 4" : undefined}
            />
            <text x={x + sw / 2} y={top - 8} textAnchor="middle" fontSize={narrow ? 11 : 13} fontWeight={on ? 700 : 400} fill={on ? "var(--deep)" : "var(--ink)"}>
              {narrow ? s.short : s.tag}
            </text>
            <text
              x={x + sw / 2}
              y={top + 20}
              textAnchor="middle"
              fontSize={13}
              fontWeight={700}
              fill={on && s.kind === "fict" ? "var(--on-teal)" : "var(--soft)"}
              pointerEvents="none"
            >
              {i + 1}
            </text>
          </g>
        );
      })}
      <line x1={0} x2={W} y1={H - base} y2={H - base} stroke="var(--soft)" strokeWidth={1.5} />
      {/* 오늘(2040년 12월 20일) 이후는 예정 */}
      <line x1={todayX} x2={todayX} y1={16} y2={H - base} stroke="var(--ink)" strokeDasharray="2 3" pointerEvents="none" />
      <text x={todayX - 5} y={12} textAnchor="end" fontSize={11} fill="var(--ink)" pointerEvents="none">
        {narrow ? "오늘" : "오늘 2040.12.20"}
      </text>
    </>
  );
}

export function SuccessionSteps() {
  const [cur, setCur] = useState(STAGES.length - 1);
  const stage = STAGES[cur];

  return (
    <div className={`${styles.root} ${styles.stepLayout}`}>
      <div className={styles.stepCtl}>
        <div className={styles.legend} aria-hidden="true">
          <span>
            <i className={styles.swReal} /> 실제(2026년까지 확인된 자료)
          </span>
          <span>
            <i className={styles.swFict} /> 2040년 지면의 가상 설정
          </span>
          <span>
            <i className={styles.swPlan} /> 예정
          </span>
        </div>
        <div className={styles.chips} role="group" aria-label="단계 고르기">
          {STAGES.map((s, i) => (
            <button key={s.key} type="button" aria-pressed={i === cur} onClick={() => setCur(i)}>
              <b>{i + 1}</b> {s.tag}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.stepFig}>
        <FigureFrame
          height={280}
          tips={false}
          ariaLabel={`2022년 첫 등장부터 2041년 초 12차 당대회까지 일곱 단계를 계단으로 그린 그림. 지금 고른 단계: ${stage.when} ${stage.title}`}
          render={(size) => <Stairs size={size} cur={cur} onPick={setCur} />}
        />
      </div>

      <div className={`${styles.stage} ${styles[`stage_${stage.kind}`] ?? ""}`} data-kind={stage.kind} role="status">
        <div className={styles.stageHead}>
          <Badge kind={stage.kind} />
          <span>
            {cur + 1}단계 · {stage.when}
          </span>
        </div>
        <h3>{stage.title}</h3>
        <p>{stage.text}</p>
        <small>{stage.src}</small>
      </div>

      <p className={styles.src}>
        계단의 높이는 시간 순서만 나타낸다. 1~3단계는 실제 보도(출처 표 19~22), 4~6단계는 2040년 지면을 위한 가상 설정(출처 표 1·16·18·23),
        7단계는 아직 열리지 않은 일정이다(출처 표 24·25).
      </p>
    </div>
  );
}

/* ───────── 그림 3: 남쪽의 시선 ───────── */

export function SurveyBars() {
  return (
    <div className={styles.root}>
      <FigureFrame
        caption="'평화 공존이면 통일은 필요 없다' 43.1%에서 63.2%, 올해 71.5%로"
        sub="회색 막대는 실제 조사, 청록 막대는 2040년 지면을 위한 가상 설정입니다. 막대를 누르면 설명이 나옵니다."
        source="실제: 통일연구원 2016년·2025년 조사(경향신문 2025.10.20, 출처 표 29). 가상: 통일연구원 통일의식조사(2040), 추세를 연장한 설정값(출처 표 30). 증감 폭은 본문 수치로 계산했다."
        height={316}
        ariaLabel="평화적으로 공존할 수 있다면 통일은 필요 없다는 응답: 2016년 43.1%, 2025년 63.2%(실제), 2040년 71.5%(가상). 북한이 거부하더라도 재난 지원은 계속 제안해야 한다는 응답: 2040년 58.4%(가상)."
        render={({ width: W }) => {
          const fs = W < 420 ? 12 : 14;
          return (
            <>
              <text x={0} y={16} fontSize={fs} fontWeight={700} fill="var(--ink)">
                {"'남북이 평화적으로 공존할 수 있다면 통일은 필요 없다'"}
              </text>
              <g transform="translate(0 24)">
                <HBars
                  size={{ width: W, height: 156 }}
                  max={100}
                  unit="%"
                  rows={[
                    {
                      label: "2016년 · 실제",
                      value: 43.1,
                      tip: "2016년 43.1% · 통일연구원이 이 문항을 처음 물은 해다(실제, 출처 표 29).",
                    },
                    {
                      label: "2025년 · 실제",
                      value: 63.2,
                      tip: "2025년 63.2% · 이 문항을 처음 물은 2016년 이후 가장 높았다. 2016년보다 20.1%포인트 높다(계산). (실제, 출처 표 29)",
                    },
                    {
                      label: "2040년 · 가상",
                      value: 71.5,
                      hot: true,
                      tip: "2040년 71.5% · 올해는 71.5%까지 올랐다. 2025년보다 8.3%포인트 높다(계산). 추세를 연장한 가상 설정값이다(출처 표 30).",
                    },
                  ]}
                />
              </g>
              <line x1={0} x2={W} y1={196} y2={196} stroke="var(--line)" />
              <text x={0} y={224} fontSize={fs} fontWeight={700} fill="var(--ink)">
                {"'북한이 거부하더라도 재난 지원은 계속 제안해야 한다'"}
              </text>
              <g transform="translate(0 232)">
                <HBars
                  size={{ width: W, height: 72 }}
                  max={100}
                  unit="%"
                  rows={[
                    {
                      label: "2040년 · 가상",
                      value: 58.4,
                      hot: true,
                      tip: "2040년 58.4% · 북한이 거부하더라도 재난 지원은 계속 제안해야 한다는 응답(가상 설정값, 출처 표 30).",
                    },
                  ]}
                />
              </g>
            </>
          );
        }}
      />
    </div>
  );
}
