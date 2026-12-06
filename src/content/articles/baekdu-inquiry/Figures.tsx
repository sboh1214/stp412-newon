"use client";

import { useId, useRef, useState } from "react";
import type { Size } from "@/lib/useElementSize";
import { FigureFrame } from "@/components/charts/FigureFrame";
import type { EvacEvent, Issue } from "./body";
import styles from "./figures.module.css";

/* ───────── 공통: 시각 계산 ───────── */

/** 시간표의 끝: 분화 뒤 68시간 = 10월 17일 0시 */
const T_MAX = 68;
/** 분화 시각(10월 14일 오전 4시)의 '시' */
const START_HOUR = 4;

/** 분화 뒤 t시간이 지난 시각을 "10월 16일 오전 5시" 꼴로 적는다. */
function clockLabel(t: number) {
  const abs = START_HOUR + t;
  const day = 14 + Math.floor(abs / 24);
  const hour = abs % 24;
  const text = hour === 0 ? "0시" : hour < 12 ? `오전 ${hour}시` : hour === 12 ? "낮 12시" : `오후 ${hour - 12}시`;
  return `10월 ${day}일 ${text}`;
}

/* ───────── 개념도: 화산재가 어디까지 왔나 ───────── */

type LngLat = [number, number];

/* 한반도 북부의 윤곽. 백두산 기사(baekdu-eruption) 팀 시안의 단순화한 좌표를 그대로 쓴다. */
const PEN: LngLat[] = [
  [130.7, 42.3], [130, 41.9], [129.7, 41.4], [129.4, 40.9], [129, 40.6], [128.4, 40.1], [127.6, 39.75], [127.4, 39.2],
  [127.9, 38.8], [128.4, 38.4], [128.6, 38.15], [128.9, 37.75], [129.2, 37.3], [129.4, 36.8], [129.45, 36], [129.4, 35.5],
  [129.1, 35.1], [128.6, 34.9], [128, 34.75], [127.5, 34.65], [127, 34.5], [126.5, 34.35], [126.3, 34.7], [126.45, 35.3],
  [126.55, 35.9], [126.3, 36.5], [126.15, 36.85], [126.55, 37], [126.6, 37.45], [126.3, 37.75], [125.8, 37.85], [125.2, 37.75],
  [125, 38.1], [125.25, 38.65], [125.15, 39.1], [124.7, 39.6], [124.35, 39.95], [125, 40.3], [125.6, 40.75], [126.3, 41.3],
  [126.9, 41.75], [127.6, 41.55], [128.1, 41.75], [128.2, 42], [128.9, 42.1], [129.5, 42.45], [130.3, 42.65],
];
const BORDER: LngLat[] = [...PEN.slice(36), [130.7, 42.3]];
const MAINLAND: LngLat[] = [[123, 44], [132, 44], [132, 42.8], [130.7, 42.3], ...[...BORDER].reverse(), [124.35, 39.95], [123, 39.6]];
const DMZ: LngLat[] = [[126.65, 37.8], [127.1, 38.25], [127.8, 38.3], [128.35, 38.6]];
/** 경기 북부와 강원 일부(휴전선 바로 남쪽). 행정구역 경계가 아니라 대략의 범위다. */
const AFFECTED: LngLat[] = [...DMZ, [128.45, 38.42], [128.6, 38.15], [128.6, 37.85], [127.6, 37.7], [126.9, 37.62], [126.6, 37.72]];
const BAEKDU: LngLat = [128.08, 41.99];
const PUNGGYE: LngLat = [129.08, 41.28];
const SEOUL: LngLat = [126.98, 37.57];
/** 지도 범위: 경도 124.8~130.9, 위도 37.0~42.7 */
const DOMAIN = { l0: 124.8, l1: 130.9, a0: 37.0, a1: 42.7 };

function projection({ width, height }: Size) {
  const { l0, l1, a0, a1 } = DOMAIN;
  const c = Math.cos((38 * Math.PI) / 180);
  const k = Math.min(width / ((l1 - l0) * c), height / (a1 - a0));
  const ox = (width - (l1 - l0) * c * k) / 2;
  const oy = (height - (a1 - a0) * k) / 2;
  const P = (p: LngLat): [number, number] => [ox + (p[0] - l0) * c * k, oy + (a1 - p[1]) * k];
  return { P };
}

function pathOf(P: (p: LngLat) => [number, number], pts: LngLat[], close = true) {
  return `M${pts.map((p) => P(p).map((v) => v.toFixed(1)).join(" ")).join("L")}${close ? "Z" : ""}`;
}

/**
 * 화산재 선단의 방향(방위각)과 거리(㎞). 팀 시안의 설정(14일 남동쪽 200㎞, 15일 남쪽으로 330㎞,
 * 16일 휴전선 이남 470㎞)을 시간에 따라 이어 붙였다. 49시간째(16일 오전 5시)에 휴전선에 닿는다.
 */
const FRONT: [number, number, number][] = [
  [0, 150, 0],
  [20, 152, 200],
  [32, 165, 270],
  [44, 176, 345],
  [49, 186, 415],
  [63, 189, 455],
  [68, 190, 470],
];

function frontAt(t: number) {
  for (let i = 1; i < FRONT.length; i++) {
    const [t0, b0, d0] = FRONT[i - 1];
    const [t1, b1, d1] = FRONT[i];
    if (t <= t1) {
      const f = (t - t0) / (t1 - t0);
      return { bearing: b0 + (b1 - b0) * f, km: d0 + (d1 - d0) * f };
    }
  }
  const last = FRONT[FRONT.length - 1];
  return { bearing: last[1], km: last[2] };
}

/** 백두산에서 방위각 b 로 len㎞ 뻗는 부채꼴(반각 half 도). */
function cone(b: number, len: number, half: number): LngLat[] {
  const r = Math.PI / 180;
  const off = (d: number, ang: number): LngLat => [
    BAEKDU[0] + (d * Math.sin(ang * r)) / (111 * Math.cos(41 * r)),
    BAEKDU[1] + (d * Math.cos(ang * r)) / 111,
  ];
  const pts: LngLat[] = [];
  for (let i = 0; i <= 10; i++) pts.push(off((len * i) / 10, b - half * (0.3 + (0.7 * i) / 10)));
  for (let j = 0; j <= 10; j++) pts.push(off(len, b - half + (j * half) / 5));
  for (let i = 10; i >= 0; i--) pts.push(off((len * i) / 10, b + half * (0.3 + (0.7 * i) / 10)));
  return pts;
}

function AshMap({ size, t, arrived, ordered }: { size: Size; t: number; arrived: boolean; ordered: boolean }) {
  const { P } = projection(size);
  /* 지도 범위는 틀 안에 다 들어오게 맞추고, 남는 가장자리는 범위 밖의 땅과 바다로 채운다. */
  const box = { x: 0, y: 0, w: size.width, h: size.height };
  const clip = useId();
  const { bearing, km } = frontAt(t);
  const bd = P(BAEKDU);
  const pg = P(PUNGGYE);
  const seoul = P(SEOUL);
  const dmzLabel = P([126.2, 38.42]);
  const area = P([127.75, 37.98]);
  const labels: [string, LngLat][] = [
    ["중국", [125.6, 41.55]],
    ["북한", [126.6, 40.0]],
    ["동해", [130.1, 39.4]],
  ];
  return (
    <>
      <defs>
        <clipPath id={clip}>
          <rect x={box.x} y={box.y} width={box.w} height={box.h} rx={4} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clip})`}>
        <rect x={box.x} y={box.y} width={box.w} height={box.h} fill="var(--wash)" />
        <path d={pathOf(P, MAINLAND)} fill="var(--card)" stroke="var(--line)" />
        <path d={pathOf(P, PEN)} fill="var(--bg)" stroke="var(--mute)" />
        <path
          data-tip="경기 북부와 강원 일부: 보고서가 ‘대피 명령이 늦어 주민들이 화산재에 그대로 노출됐다’고 지적한 지역. 호흡기 질환과 갑상선 이상을 호소하는 주민들이 진상규명을 요구하고 있다. (범위는 대략의 개념도)"
          d={pathOf(P, AFFECTED)}
          fill="var(--teal)"
          fillOpacity={0.35}
          stroke="var(--deep)"
          strokeWidth={1}
        />
        {km > 0 ? (
          <path
            data-tip={`${clockLabel(t)} 화산재의 범위(개념도). ${
              arrived ? "휴전선 이남 경기·강원 북부까지 내려왔다." : "아직 휴전선 북쪽에 있다."
            } 14일에는 남동쪽 동해 상공으로 퍼졌다가 15일 북풍 계열의 바람을 타고 남하했다는 설정이다.`}
            d={pathOf(P, cone(bearing, km, 12))}
            fill="var(--ash)"
            fillOpacity={0.5}
          />
        ) : null}
        <path d={pathOf(P, DMZ, false)} fill="none" stroke="var(--ink)" strokeWidth={1.5} strokeDasharray="5 4" />
        {labels.map(([name, p]) => {
          const q = P(p);
          return (
            <text key={name} x={q[0]} y={q[1]} textAnchor="middle" fontSize={12} fill="var(--soft)">
              {name}
            </text>
          );
        })}
        <text x={dmzLabel[0]} y={dmzLabel[1]} textAnchor="middle" fontSize={12} fill="var(--ink)">
          휴전선
        </text>

        {/* 풍계리 핵실험장 */}
        <rect
          data-tip="풍계리 핵실험장: 백두산에서 남동쪽으로 110여㎞. 보고서는 분화 이후 이 일대에서 방사성 물질이 새어 나와 국내로 유입됐을 가능성을 제기했다. 현장 조사는 불가능했고, 정부는 출처가 풍계리라는 근거가 없다고 반박한다. 방사성 물질의 이동 경로는 확인된 바 없어 그리지 않았다."
          x={pg[0] - 7}
          y={pg[1] - 7}
          width={14}
          height={14}
          fill="var(--bg)"
          stroke="var(--ink)"
          strokeWidth={2}
        />
        <text x={pg[0] + 12} y={pg[1] + 4} fontSize={12} fontWeight={700} fill="var(--ink)">
          풍계리
        </text>

        {/* 백두산 */}
        <path
          data-tip="백두산: 10월 14일 새벽 천지 남동쪽에서 폭발성 분화가 시작됐다."
          d={`M${bd[0] - 9} ${bd[1] + 6}L${bd[0]} ${bd[1] - 8}L${bd[0] + 9} ${bd[1] + 6}Z`}
          fill="var(--warn)"
        />
        <text x={bd[0] - 12} y={bd[1] + 3} textAnchor="end" fontSize={12} fontWeight={700} fill="var(--ink)">
          백두산
        </text>

        {/* 서울 */}
        <circle cx={seoul[0]} cy={seoul[1]} r={3.5} fill="var(--ink)" />
        <text x={seoul[0] - 7} y={seoul[1] + 4} textAnchor="end" fontSize={12} fill="var(--ink)">
          서울
        </text>

        <text x={area[0]} y={area[1] + 4} textAnchor="middle" fontSize={12} fontWeight={700} fill="var(--on-teal)">
          경기 북부·강원 일부
        </text>

        {/* 지금 시각과 주민 보호 조치 */}
        <text x={box.x + 10} y={box.y + 22} fontSize={13} fontWeight={700} fill="var(--ink)">
          {clockLabel(t)}
        </text>
        <text x={box.x + 10} y={box.y + 40} fontSize={12} fill={arrived && !ordered ? "var(--warn)" : "var(--soft)"}>
          {ordered ? "실내 대피 명령 발령" : arrived ? "화산재 유입 · 대피 명령 없음" : "화산재 유입 전"}
        </text>
      </g>
    </>
  );
}

/* ───────── 인터랙티브 1: 분화에서 대피 명령까지 63시간 ───────── */

export function EvacTimeline({ events }: { events: EvacEvent[] }) {
  const [t, setT] = useState(0);

  const at = (key: EvacEvent["key"]) => events.find((e) => e.key === key)?.h ?? 0;
  const tForecast = at("forecast");
  const tArrival = at("arrival");
  const tAdvisory = at("advisory");
  const tOrder = at("order");

  const current = [...events].reverse().find((e) => e.h <= t) ?? events[0];
  const arrived = t >= tArrival;
  const ordered = t >= tOrder;
  const exposed = Math.max(0, Math.min(t, tOrder) - tArrival);
  const protect = ordered ? "실내 대피 명령" : t >= tAdvisory ? "야외활동 자제 권고" : "없음";

  const strip = ({ width: W, height: H }: Size) => {
    const padL = 52;
    const padR = 12;
    /* 크기를 재는 첫 순간에는 폭이 아주 작을 수 있어 0 아래로 내려가지 않게 한다. */
    const X = (h: number) => padL + (h / T_MAX) * Math.max(0, W - padL - padR);
    const yAsh = 46;
    const yGov = 86;
    const days: [string, number, number][] = [
      ["14일", 0, 20],
      ["15일", 20, 44],
      ["16일", 44, 68],
    ];
    return (
      <>
        {/* 명령 없이 화산재에 노출된 구간 */}
        <rect x={X(tArrival)} y={26} width={X(tOrder) - X(tArrival)} height={H - 50} fill="var(--ash)" fillOpacity={0.2} />
        <text x={X((tArrival + tOrder) / 2)} y={18} textAnchor="middle" fontSize={12} fontWeight={700} fill="var(--ash)">
          명령 없이 {tOrder - tArrival}시간
        </text>
        {days.map(([name, h0, h1]) => (
          <g key={name}>
            <line x1={X(h0)} x2={X(h0)} y1={26} y2={H - 20} stroke="var(--line)" />
            <text x={X((h0 + h1) / 2)} y={H - 4} textAnchor="middle" fontSize={12} fill="var(--soft)">
              {name}
            </text>
          </g>
        ))}
        <line x1={X(T_MAX)} x2={X(T_MAX)} y1={26} y2={H - 20} stroke="var(--line)" />
        {[
          { y: yAsh, name: "화산재", color: "var(--ash)" },
          { y: yGov, name: "정부", color: "var(--deep)" },
        ].map((lane) => (
          <g key={lane.name}>
            <text x={0} y={lane.y + 4} fontSize={12} fontWeight={700} fill="var(--ink)">
              {lane.name}
            </text>
            <line x1={X(0)} x2={X(T_MAX)} y1={lane.y} y2={lane.y} stroke="var(--line)" strokeWidth={2} />
            <line x1={X(0)} x2={X(t)} y1={lane.y} y2={lane.y} stroke={lane.color} strokeWidth={2} />
          </g>
        ))}
        <line x1={X(t)} x2={X(t)} y1={24} y2={H - 20} stroke="var(--ink)" strokeWidth={1.5} />
        {events.map((e) => {
          const y = e.lane === "ash" ? yAsh : yGov;
          const color = e.lane === "ash" ? "var(--ash)" : "var(--deep)";
          const passed = e.h <= t;
          return (
            <g key={e.key} className={styles.dot} onClick={() => setT(e.h)}>
              <circle cx={X(e.h)} cy={y} r={14} fill="transparent" />
              <circle
                cx={X(e.h)}
                cy={y}
                r={e.key === current.key ? 8 : 6}
                fill={passed ? color : "var(--bg)"}
                stroke={color}
                strokeWidth={2}
              />
            </g>
          );
        })}
      </>
    );
  };

  return (
    <div className={styles.root}>
      {/* 좁은 화면에서는 손잡이 → 지도 → 설명 순서로 놓아, 손잡이를 끄는 동안 지도가 보이게 한다. */}
      <div className={styles.evac}>
        <div className={styles.map}>
          <FigureFrame
            height={420}
            ariaLabel={`${clockLabel(t)} 화산재 범위 개념도. ${arrived ? "화산재가 휴전선 이남에 유입됐다." : "화산재가 아직 휴전선 북쪽에 있다."}`}
            source="개념도 · 가상 설정(백두산·풍계리의 위치는 실제). 화산재 범위와 지역 경계는 단순화했으며 실제 확산 예측이 아닙니다."
            render={(size) => <AshMap size={size} t={t} arrived={arrived} ordered={ordered} />}
          />
        </div>

        <div className={styles.ctl}>
          <div className={styles.kpis}>
            <div>
              <span>분화 뒤</span>
              <strong>{t}시간</strong>
            </div>
            <div>
              <span>확산 예측 보고 뒤</span>
              <strong>{t >= tForecast ? `${t - tForecast}시간` : "보고 전"}</strong>
            </div>
            <div>
              <span>명령 없이 노출</span>
              <strong className={exposed > 0 ? styles.warn : undefined}>{arrived ? `${exposed}시간` : "유입 전"}</strong>
            </div>
          </div>

          <FigureFrame
            height={132}
            tips={false}
            ariaLabel="분화 뒤 68시간 동안 화산재의 움직임과 정부 조치를 나란히 놓은 시간표"
            render={strip}
          />
          <label className={styles.range}>
            <span className="sr-only">시각 옮기기</span>
            <input
              type="range"
              min={0}
              max={T_MAX}
              step={1}
              value={t}
              aria-valuetext={`${clockLabel(t)}, 분화 뒤 ${t}시간`}
              onChange={(e) => setT(Number(e.target.value))}
            />
          </label>
        </div>

        <div className={styles.info}>
          <div className={styles.now} role="status">
            <div className={styles.nowHead}>
              <b>{clockLabel(t)}</b>
              <span>
                주민 보호 조치: <em className={arrived && !ordered ? styles.warn : undefined}>{protect}</em>
              </span>
            </div>
            <p>
              <strong>
                {current.when} · {current.label}
              </strong>
              {current.text}
            </p>
          </div>

          <div className={styles.chips} role="group" aria-label="단계로 이동">
            {events.map((e) => (
              <button
                key={e.key}
                type="button"
                className={e.lane === "ash" ? styles.ashChip : styles.govChip}
                aria-pressed={e.key === current.key}
                onClick={() => setT(e.h)}
              >
                {e.label}
              </button>
            ))}
          </div>
          <div className={styles.src}>
            날짜(14일 분화, 16일 유입)는 팀 원고 · 시각과 정부 조치 경과는 가상 설정. 회색 점은 화산재, 청록 점은 정부.
          </div>
        </div>
      </div>
    </div>
  );
}

/* ───────── 인터랙티브 2: 쟁점별 보고서의 지적과 정부의 답 ───────── */

export function IssueCompare({ issues }: { issues: Issue[] }) {
  const [cur, setCur] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const id = useId();
  const issue = issues[cur];

  const move = (to: number) => {
    const i = (to + issues.length) % issues.length;
    setCur(i);
    tabs.current[i]?.focus();
  };

  return (
    <div className={styles.root}>
      <div
        className={styles.tabs}
        role="tablist"
        aria-label="쟁점 고르기"
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") {
            move(cur + 1);
            e.preventDefault();
          } else if (e.key === "ArrowLeft") {
            move(cur - 1);
            e.preventDefault();
          }
        }}
      >
        {issues.map((it, i) => (
          <button
            key={it.key}
            type="button"
            role="tab"
            id={`${id}-tab-${i}`}
            ref={(el) => {
              tabs.current[i] = el;
            }}
            aria-selected={i === cur}
            aria-controls={`${id}-panel`}
            tabIndex={i === cur ? 0 : -1}
            onClick={() => setCur(i)}
          >
            <small>쟁점 {i + 1}</small>
            {it.label}
          </button>
        ))}
      </div>

      <div className={styles.issue} role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-tab-${cur}`}>
        <h3>{issue.title}</h3>
        <div className={styles.sides}>
          <div className={styles.claim}>
            <div className={styles.who}>{issue.claimBy}</div>
            <p>{issue.claim}</p>
          </div>
          <div className={styles.answer}>
            <div className={styles.who}>{issue.answerBy}</div>
            <p>{issue.answer}</p>
          </div>
        </div>
        <div className={styles.open}>
          <div className={styles.who}>아직 확인되지 않은 것</div>
          <p>{issue.open}</p>
        </div>
      </div>
      <div className={styles.src}>
        원고 요약에 실린 양쪽 입장에, 지면을 위해 덧붙인 가상 설정(보고서의 근거, 정부의 해명, 여야 주장)을 더해 정리했습니다.
      </div>
    </div>
  );
}
