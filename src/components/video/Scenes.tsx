import type { CSSProperties } from "react";
import type { MomentId } from "./data";
import { EARTH, HOME_PAN0, HOME_W, HOUSE_WIN, PIN, ROAD_PAN0, ROAD_W, VH, VW, onEarth } from "./geometry";
import s from "./scenes.module.css";

/**
 * 그래픽으로 재현한 세 장면(궤도·도심 도로·집 안). 실사 영상이 없어 직접 그린 그림이다.
 * 같은 사건을 서로 다른 자리에서 본다. 장면의 상태는 data-moment 로 정하고 움직임은 CSS 로만 준다
 * (prefers-reduced-motion 에서는 전역 규칙이 애니메이션을 멈추고, 그때도 뜻이 통하는 자리에 그림이 놓인다).
 * 별·입자·창문·땅의 모양은 색인으로 계산한 고정값이다(렌더 중 난수 없음).
 *
 * 시청자가 장면을 직접 만진다(camera.ts).
 *  - 궤도 장면은 끌면 지구 둘레를 따라 시점이 돈다. 카메라가 주는 --yaw(도)에 맞춰 묶음마다 다른 빠르기로 돈다.
 *  - 도심 도로·집 안은 화면보다 넓게 그려 두고 가로로 옮겨 본다(--pan 은 처음 자리에서 옮긴 거리).
 *  - data-go 가 달린 표식은 누르면 그 장면으로 들어가고, data-spot 이 달린 대상은 누르면 설명이 뜬다.
 */

type SceneProps = { moment: MomentId };

function vars(v: Record<string, string>): CSSProperties {
  return v as CSSProperties;
}

const f1 = (n: number) => n.toFixed(1);
const E = EARTH;

/* ------------------------------------------------------------------ 궤도 */

/** 별. 시점을 돌려도 빈 곳이 없게 화면보다 넓게 뿌린다. */
const STARS = Array.from({ length: 104 }, (_, i) => ({
  x: ((i * 173 + 47) % 1300) - 170,
  y: ((i * 97 + 19) % 600) - 90,
  r: 0.9 + (i % 3) * 0.5,
  twinkle: i % 5 === 0,
}));

/** 태양폭풍 입자 줄기. 태양 쪽에서 날아온다. 방향이 돌아도 빈 곳이 없게 화면보다 넓게 뿌린다. */
const STREAKS = Array.from({ length: 56 }, (_, i) => ({
  x: ((i * 149 + 60) % 1180) - 110,
  y: ((i * 83 + 11) % 800) - 130,
  len: 26 + (i % 4) * 9,
  dur: 2.1 + (i % 5) * 0.32,
  delay: -((i * 0.47) % 3.4),
}));

/** 낮과 밤의 경계가 놓이는 각도(도). 표식(0도)은 06:42 에 해 뜨기 전, 출근 시간대부터는 낮 쪽에 든다. */
const TERMINATOR: Record<MomentId, number> = { before: -6, onset: -6, rush: 12, restore: 34 };

/** 땅덩이: [가운데 각도, 각도 반폭, 바깥 거리, 안쪽 거리] */
const LANDS: [number, number, number, number][] = [
  [-58, 9, 612, 556],
  [-41, 5.5, 620, 590],
  [-27, 10, 606, 544],
  [-10, 4, 622, 598],
  [1, 7.5, 613, 566],
  [17, 5, 602, 564],
  [31, 9, 616, 562],
  [49, 7, 608, 570],
  [63, 6, 618, 580],
];

/** 색인으로 정한 고르지 않은 둘레의 닫힌 곡선(꼭짓점을 조절점으로, 변의 가운데를 지난다). */
function landPath([a0, half, rOut, rIn]: [number, number, number, number], seed: number): string {
  const n = 14;
  const pts: [number, number][] = [];
  for (let k = 0; k < n; k++) {
    const u = (k / n) * Math.PI * 2;
    const wob = 1 + 0.16 * Math.sin(u * 3 + seed * 1.7) + 0.1 * Math.sin(u * 5 + seed * 2.3);
    pts.push(onEarth(a0 + half * Math.cos(u) * wob, (rOut + rIn) / 2 + ((rOut - rIn) / 2) * Math.sin(u) * wob));
  }
  const mid = (p: [number, number], q: [number, number]) => `${f1((p[0] + q[0]) / 2)},${f1((p[1] + q[1]) / 2)}`;
  let d = `M${mid(pts[0], pts[1])}`;
  for (let k = 1; k <= n; k++) {
    const p = pts[k % n];
    d += ` Q${f1(p[0])},${f1(p[1])} ${mid(p, pts[(k + 1) % n])}`;
  }
  return `${d} Z`;
}

const LAND_PATHS = LANDS.map((land, i) => landPath(land, i + 1));

/** 밤 쪽에서만 보이는 도시 불빛 */
const CITY_LIGHTS = LANDS.flatMap(([a0, half, rOut, rIn], i) =>
  Array.from({ length: 4 + (i % 3) }, (_, j) => {
    const [x, y] = onEarth(
      a0 + half * ((((j * 37 + i * 13) % 100) / 100) * 1.3 - 0.65),
      rIn + (rOut - rIn) * (0.25 + (((j * 53 + i * 29) % 100) / 100) * 0.5),
    );
    return { x: f1(x), y: f1(y), r: 1.5 + ((i + j) % 3) * 0.5 };
  }),
);

const DATA_R = 815;
const COMM_R = 930;

/** 궤도 데이터센터가 놓인 각도. 시점을 돌려도 화면에 늘 여럿이 보이게 넓게 둔다. */
const DATA_ANGLES = [-36, -24, -12, 0, 12, 24, 36];

/** 통신 위성 [각도, 장애 때 멈추는가]. 통신망은 '일부'만 멈췄으므로 몇은 계속 켜 둔다. */
const COMM_SATS: [number, boolean][] = [
  [-38, false],
  [-17.5, true],
  [3.6, true],
  [20.7, false],
  [39, true],
];

/** 지상 수신 시설이 놓인 각도 */
const GROUND_ANGLES = [-33, -12, 14, 35];

const at = (deg: number, r: number) => {
  const [x, y] = onEarth(deg, r);
  return `${f1(x)},${f1(y)}`;
};

const LINK_CHAIN = `M${DATA_ANGLES.map((a) => at(a, DATA_R)).join(" L")}`;

const LINK_THIN = COMM_SATS.flatMap(([c]) =>
  DATA_ANGLES.filter((a) => Math.abs(a - c) < 13).map((a) => `M${at(c, COMM_R)} L${at(a, DATA_R)}`),
).join(" ");

const BEAMS = (
  [
    [-36, -33],
    [-24, -33],
    [-12, -12],
    [0, -12],
    [0, 14],
    [12, 14],
    [24, 35],
    [36, 35],
  ] as const
)
  .map(([a, g]) => `M${at(a, DATA_R)} L${at(g, E.r)}`)
  .join(" ");

/** 멈추지 않은 통신 위성의 지상 연결. 장애 중에도 남는다. */
const LINKS_KEPT = `M${at(20.7, COMM_R)} L${at(14, E.r)} M${at(-38, COMM_R)} L${at(-33, E.r)}`;

const [PIN_X, PIN_Y] = onEarth(PIN.angle, PIN.r);

/** '지상 AI 서비스' 글자가 놓이는 자리. 지구와 함께 돈다. */
const [GROUND_LABEL_X, GROUND_LABEL_Y] = onEarth(-17, 585);

function place(deg: number, r: number) {
  const [x, y] = onEarth(deg, r);
  return `translate(${f1(x)} ${f1(y)}) rotate(${deg})`;
}

function DataSat({ deg, i }: { deg: number; i: number }) {
  return (
    <g transform={place(deg, DATA_R)} data-spot="dc">
      <rect x="-60" y="-22" width="120" height="50" className={s.hit} />
      <line x1="-26" x2="26" y1="0" y2="0" className={s.truss} />
      {[-1, 1].map((side) => (
        <g key={side} transform={`translate(${side * 40} 0)`}>
          <rect x="-16" y="-10" width="32" height="20" rx="2" className={s.panel} />
          <path d="M-5.3,-10 V10 M5.3,-10 V10 M-16,0 H16" className={s.panelGrid} />
        </g>
      ))}
      <rect x="-19" y="-15" width="38" height="30" rx="5" className={s.satBody} />
      {[0, 1, 2].map((k) => (
        <rect key={k} x="-13" y={-9.5 + k * 7.5} width="17" height="3.4" rx="1.7" className={s.slot} />
      ))}
      {[0, 1, 2].map((k) => (
        <circle
          key={k}
          cx="10.5"
          cy={-7.8 + k * 7.5}
          r="2.3"
          className={s.led}
          style={{ animationDelay: `${-(i * 0.37 + k * 0.23).toFixed(2)}s` }}
        />
      ))}
      <path d="M-5,15 L0,23 L5,15" className={s.antenna} />
    </g>
  );
}

function CommSat({ deg, stops }: { deg: number; stops: boolean }) {
  return (
    <g transform={place(deg, COMM_R)} className={stops ? s.commStops : s.commKeeps} data-spot="comm">
      <rect x="-34" y="-20" width="68" height="40" className={s.hit} />
      <rect x="-27" y="-4" width="18" height="8" rx="1.5" className={s.panel} />
      <rect x="9" y="-4" width="18" height="8" rx="1.5" className={s.panel} />
      <rect x="-9" y="-7" width="18" height="14" rx="3" className={s.satBody} />
      <circle cx="0" cy="0" r="2.6" className={s.led} />
    </g>
  );
}

export function OrbitScene({ moment }: SceneProps) {
  const down = moment === "onset" || moment === "rush";
  const term = TERMINATOR[moment];
  return (
    <svg
      viewBox={`0 0 ${VW} ${VH}`}
      preserveAspectRatio="xMidYMid slice"
      className={`${s.scene} ${s.orbit}`}
      data-moment={moment}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <clipPath id="nv-earth">
          <circle cx={E.cx} cy={E.cy} r={E.r} />
        </clipPath>
        {/* 밤 쪽 반평면: 도시 불빛은 여기에서만 보인다 */}
        <clipPath id="nv-night">
          <rect x={E.cx - 20} y={E.cy - 1500} width="1700" height="1700" transform={`rotate(${term} ${E.cx} ${E.cy})`} />
        </clipPath>
        {/* 지구 바깥(하늘): 폭풍 입자는 여기에서만 보인다 */}
        <clipPath id="nv-sky">
          <path
            clipRule="evenodd"
            d={`M-600,-600 H1560 V1140 H-600 Z M${E.cx - E.r - 12},${E.cy} a${E.r + 12},${E.r + 12} 0 1,0 ${2 * (E.r + 12)},0 a${E.r + 12},${E.r + 12} 0 1,0 ${-2 * (E.r + 12)},0 Z`}
          />
        </clipPath>
        <linearGradient id="nv-shade" gradientUnits="userSpaceOnUse" x1={E.cx - 80} x2={E.cx + 80} y1="0" y2="0">
          <stop offset="0" className={s.shadeFrom} />
          <stop offset="1" className={s.shadeTo} />
        </linearGradient>
      </defs>

      <rect width={VW} height={VH} className={s.space} />
      <g className={s.starTurn}>
        {STARS.map((st, i) => (
          <circle
            key={i}
            cx={st.x}
            cy={st.y}
            r={st.r}
            className={st.twinkle ? s.starTwinkle : s.star}
            style={st.twinkle ? { animationDelay: `${-(i * 0.31).toFixed(2)}s` } : undefined}
          />
        ))}
      </g>

      {/* 태양: 처음에는 화면 왼쪽 가장자리. 낮 쪽으로 돌면 화면 안으로 들어온다. */}
      <g className={s.sunTurn}>
        <g className={s.sun} data-spot="sun">
          <circle cx="-24" cy="150" r="250" className={s.sunHalo3} />
          <circle cx="-24" cy="150" r="176" className={s.sunHalo2} />
          <circle cx="-24" cy="150" r="118" className={s.sunHalo1} />
          <circle cx="-24" cy="150" r="78" className={s.sunCore} />
        </g>
      </g>

      {/* 지구 */}
      <circle cx={E.cx} cy={E.cy} r={E.r + 30} className={s.air3} />
      <circle cx={E.cx} cy={E.cy} r={E.r + 14} className={s.air2} />
      <circle cx={E.cx} cy={E.cy} r={E.r} className={s.earth} />
      <g className={s.earthTurn}>
        {LAND_PATHS.map((d, i) => (
          <path key={i} d={d} className={s.land} />
        ))}
        {/* 밤 쪽 그늘. 경계는 사건 시각에 따라 옮겨 간다. */}
        <g clipPath="url(#nv-earth)">
          <g className={s.termTurn} style={vars({ "--term": `${term}deg` })}>
            <rect x={E.cx - 80} y={E.cy - 1500} width="1700" height="1700" fill="url(#nv-shade)" />
          </g>
        </g>
        <g clipPath="url(#nv-night)">
          {CITY_LIGHTS.map((c, i) => (
            <circle key={i} cx={c.x} cy={c.y} r={c.r} className={s.cityLight} />
          ))}
        </g>
      </g>
      <circle cx={E.cx} cy={E.cy} r={E.r} className={s.air1} />
      <circle cx={E.cx} cy={E.cy} r={E.r - 32} className={s.lat} />
      <circle cx={E.cx} cy={E.cy} r={E.r - 66} className={s.lat} />

      <g className={s.earthTurn}>
        {GROUND_ANGLES.map((a, i) => (
          <g key={a} transform={place(a, E.r)} className={s.ground} data-spot="ground">
            <rect x="-22" y="-30" width="44" height="40" className={s.hit} />
            <circle cx="0" cy="-9" r="9" className={s.groundPulse} style={{ animationDelay: `${-i * 0.9}s` }} />
            <path d="M-10,0 H10 L6,-5 H-6 Z" className={s.groundBase} />
            <path d="M-9,-15 Q0,-3 9,-15" className={s.groundDish} />
            <line x1="0" y1="-9" x2="0" y2="-5" className={s.groundDish} />
          </g>
        ))}

        {/* 연결선: 데이터센터끼리, 통신 위성과, 지상으로 */}
        <g className={s.links}>
          <path d={LINK_CHAIN} className={s.link} />
          <path d={LINK_THIN} className={s.linkThin} />
          <path d={BEAMS} className={s.beamDown} />
        </g>
        <path d={LINKS_KEPT} className={s.linkKept} />

        {DATA_ANGLES.map((a, i) => (
          <DataSat key={a} deg={a} i={i} />
        ))}
        {COMM_SATS.map(([a, stops]) => (
          <CommSat key={a} deg={a} stops={stops} />
        ))}

        <g transform={`translate(${f1(GROUND_LABEL_X)} ${f1(GROUND_LABEL_Y)})`}>
          <g className={s.upright}>
            <text textAnchor="middle" className={down ? s.labelAlert : s.label}>
              {down ? "지상 AI 서비스 · 중단" : "지상 AI 서비스"}
            </text>
          </g>
        </g>

        {/* 확대해 들어갈 자리: 도심 도로 */}
        <g transform={`translate(${f1(PIN_X)} ${f1(PIN_Y)})`} data-go="road" className={s.pin}>
          <g className={s.upright}>
            {/* 누르는 자리는 표식과 이름표를 함께 덮는다(좁은 화면에서도 손가락으로 누를 수 있게) */}
            <rect x="-40" y="-62" width="188" height="106" rx="20" className={s.hit} />
            <circle r="13" className={s.pinPulse} />
            <circle r="13" className={s.pinRing} />
            <circle r="5" className={s.pinDot} />
            <g className={s.goLabel}>
              <g className={s.labelGrow}>
                <rect x="12" y="-50" width="134" height="34" rx="17" />
                <path d="M30,-33 m-7.5,0 a7.5,7.5 0 1,0 15,0 a7.5,7.5 0 1,0 -15,0 M26.5,-33 H33.5 M30,-36.5 V-29.5" />
                <text x="46" y="-26.5">도심 도로</text>
              </g>
            </g>
          </g>
        </g>
      </g>

      {/* 태양폭풍 */}
      <rect width={VW} height={VH} className={s.tint} />
      <g className={s.sunTurn}>
        <circle cx="-24" cy="150" r="300" className={s.front} />
      </g>
      <g clipPath="url(#nv-sky)">
        <g className={s.stormTurn}>
          <g className={s.storm}>
            {STREAKS.map((p, i) => (
              <g key={i} transform={`translate(${p.x} ${p.y})`}>
                <line
                  x1="0"
                  y1="0"
                  x2={(p.len * 0.97).toFixed(1)}
                  y2={(p.len * 0.24).toFixed(1)}
                  className={s.streak}
                  style={{ animationDuration: `${p.dur.toFixed(2)}s`, animationDelay: `${p.delay.toFixed(2)}s` }}
                />
              </g>
            ))}
          </g>
        </g>
      </g>

      <text x="480" y="222" textAnchor="middle" className={down ? s.labelAlert : s.label}>
        {down ? "궤도 데이터센터 · 작동 중단" : "궤도 데이터센터"}
      </text>
      <text x="538" y="112" textAnchor="middle" className={down ? s.labelAlert : s.label}>
        {down ? "위성 통신망 · 일부 중단" : "위성 통신망"}
      </text>
    </svg>
  );
}

/* --------------------------------------------------------------- 도심 도로 */

const GROUND_Y = 352;

/** 집 안으로 들어가는 창이 달린 건물이 서는 자리 */
const HOUSE = { x: 700, w: 244, top: 116 };

const FAR_BUILDINGS = Array.from({ length: 27 }, (_, i) => ({
  x: i * 72 - 150,
  w: 50 + ((i * 17) % 26),
  h: 62 + ((i * 53) % 92),
}));

const NEAR_BUILDINGS = Array.from({ length: 12 }, (_, i) => {
  const x = i * 142 + (i % 2) * 18 - 6;
  const w = 88 + ((i * 29) % 40);
  const h = 112 + ((i * 71) % 112);
  const cols = Math.floor((w - 14) / 20);
  const rows = Math.floor((h - 18) / 24);
  const pad = (w - (cols * 20 - 10)) / 2;
  const windows: { x: number; y: number; lit: boolean }[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      windows.push({
        x: x + pad + c * 20,
        y: GROUND_Y - h + 14 + r * 24,
        lit: (c * 5 + r * 3 + i * 7) % 5 < 2,
      });
    }
  }
  return { x, w, h, windows };
}).filter((b) => b.x + b.w < HOUSE.x - 8 || b.x > HOUSE.x + HOUSE.w + 8);

/** 창이 달린 건물의 작은 창 [x, y, 폭, 높이, 불이 켜졌는가] */
const HOUSE_WINDOWS: [number, number, number, number, boolean][] = [
  [724, 138, 32, 30, false],
  [778, 138, 32, 30, true],
  [832, 138, 32, 30, false],
  [886, 138, 32, 30, true],
  [714, 226, 26, 40, true],
  [902, 226, 26, 40, false],
  [722, 304, 34, 30, false],
  [886, 304, 34, 30, true],
];

const LAMPS = [250, 620, 1290];

/**
 * 관제망과 연결된 차량: 장애 때 갓길(px, 530)에 멈춘다. 평소에는 가까운 차로(y 470)를 달린다.
 * lx 움직임을 멈췄을 때 놓이는 자리, d1 달리기의 어긋남, in 갓길로 들어가는 차례.
 */
const LINKED_CARS = [
  { px: 380, lx: 400, paint: "var(--bg)", tag: "안전모드", d1: "-1.2s", in: "0s" },
  { px: 690, lx: 740, paint: "var(--wash)", tag: "운행 중단", d1: "-3.9s", in: "0.3s" },
  { px: 1000, lx: 1080, paint: "color-mix(in srgb, var(--teal) 62%, white)", tag: "안전모드", d1: "-6.6s", in: "0.6s" },
  { px: 1300, lx: 1410, paint: "color-mix(in srgb, var(--mute) 45%, white)", tag: "운행 중단", d1: "-9.3s", in: "0.9s" },
];

/** 그대로 달리는 차량(먼 차로, y 416). 멈춘 것은 '일부' 차량이다. */
const FREE_CARS = [
  { lx: 250, paint: "color-mix(in srgb, var(--mute) 70%, white)", d: "-2.2s" },
  { lx: 810, paint: "color-mix(in srgb, var(--deep) 45%, white)", d: "-6.9s" },
  { lx: 1330, paint: "color-mix(in srgb, var(--amber) 40%, white)", d: "-11.4s" },
];

function Car({ paint, tag }: { paint: string; tag?: string }) {
  return (
    <>
      <rect x="-4" y="-62" width="152" height="66" className={s.hit} />
      <polygon points="139,-28 226,-42 226,-4 139,-18" className={s.headBeam} />
      <path
        d="M10,-9 L130,-9 Q141,-9 141,-19 L141,-23 Q139,-35 123,-39 L106,-49 Q97,-54 84,-54 L52,-54 Q39,-54 31,-48 L19,-39 Q6,-35 4,-23 L4,-17 Q4,-9 10,-9 Z"
        fill={paint}
        className={s.carBody}
      />
      <path d="M33,-39 L44,-47 Q48,-49.5 54,-49.5 L70,-49.5 L70,-38 L33,-38 Z" className={s.glass} />
      <path d="M75,-49.5 L85,-49.5 Q94,-49.5 101,-45.5 L113,-38 L75,-38 Z" className={s.glass} />
      <rect x="62" y="-59" width="20" height="6" rx="3" className={s.sensorBase} />
      <circle cx="72" cy="-60.5" r="3.6" className={s.sensor} />
      <rect x="134.5" y="-28" width="6.5" height="7" rx="2" className={s.headLamp} />
      <rect x="4" y="-28" width="5" height="7" rx="2" className={s.tailLamp} />
      <circle cx="36" cy="-10" r="10.5" className={s.wheel} />
      <circle cx="36" cy="-10" r="4" className={s.hub} />
      <circle cx="110" cy="-10" r="10.5" className={s.wheel} />
      <circle cx="110" cy="-10" r="4" className={s.hub} />
      {tag ? (
        <>
          <circle cx="138" cy="-24.5" r="7.5" className={s.hazard} />
          <circle cx="6.5" cy="-24.5" r="7.5" className={s.hazard} />
          <g className={s.carTag}>
            <rect x="-6" y="-112" width="156" height="42" rx="21" />
            <text x="72" y="-82" textAnchor="middle">
              {tag}
            </text>
          </g>
        </>
      ) : null}
    </>
  );
}

/** 바깥에서 창 너머로 보이는 집 안. 집 안 장면의 처음 화면을 1/8 로 줄여 큰 덩어리만 그린다. */
function RoomThroughWindow() {
  const k = HOUSE_WIN.w / VW;
  return (
    <g transform={`translate(${HOUSE_WIN.x} ${HOUSE_WIN.y}) scale(${k}) translate(${-HOME_PAN0} 0)`}>
      <rect x={HOME_PAN0} width={VW} height={VH} className={s.wall} />
      <rect x={HOME_PAN0} y="432" width={VW} height={VH - 432} className={s.floor} />
      <ellipse cx="740" cy="492" rx="330" ry="34" className={s.rug} />
      <rect x="296" y="70" width="240" height="240" className={s.miniPane} />
      <rect x="590" y="84" width="340" height="212" rx="14" className={s.miniScreen} />
      <rect x="570" y="372" width="380" height="54" rx="4" className={s.cabinet} />
      <path d="M976,540 C978,410 1008,342 1070,338 C1132,342 1162,410 1164,540 Z" className={s.personBody} />
      <circle cx="1070" cy="268" r="40" className={s.personHead} />
    </g>
  );
}

export function RoadScene({ moment }: SceneProps) {
  const down = moment === "onset" || moment === "rush";
  const win = HOUSE_WIN;
  return (
    <svg
      viewBox={`0 0 ${ROAD_W} ${VH}`}
      preserveAspectRatio="xMidYMid slice"
      className={`${s.scene} ${s.road}`}
      data-moment={moment}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id="nv-glow-road" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" className={s.glowTop} />
          <stop offset="1" className={s.glowBottom} />
        </linearGradient>
        <radialGradient id="nv-lamp">
          <stop offset="0" className={s.lampGlowIn} />
          <stop offset="1" className={s.lampGlowOut} />
        </radialGradient>
      </defs>
      <rect width={ROAD_W} height={GROUND_Y + 4} className={s.sky} />
      <rect y="170" width={ROAD_W} height={GROUND_Y - 166} fill="url(#nv-glow-road)" />
      <g className={s.parallaxSky}>
        {STARS.slice(0, 60).map((st, i) => (
          <circle key={i} cx={((i * 173 + 47) % 2100) - 250} cy={(((i * 97 + 19) % 410) * 0.46).toFixed(1)} r={st.r} className={s.dawnStar} />
        ))}
      </g>

      {/* 먼 건물은 가까운 건물보다 천천히 움직인다 */}
      <g className={s.parallaxFar}>
        {FAR_BUILDINGS.map((b, i) => (
          <rect key={i} x={b.x} y={GROUND_Y - b.h} width={b.w} height={b.h} className={s.farBuilding} />
        ))}
      </g>
      {NEAR_BUILDINGS.map((b, i) => (
        <g key={i}>
          <rect x={b.x} y={GROUND_Y - b.h} width={b.w} height={b.h} className={s.nearBuilding} />
          {b.windows.map((w, k) => (
            <rect key={k} x={w.x} y={w.y} width="10" height="13" className={w.lit ? s.windowLit : s.window} />
          ))}
        </g>
      ))}

      {/* 집 안으로 들어가는 창이 달린 건물 */}
      <g>
        <rect x={HOUSE.x} y={HOUSE.top} width={HOUSE.w} height={GROUND_Y - HOUSE.top} className={s.houseBody} />
        <rect x={HOUSE.x - 6} y={HOUSE.top - 8} width={HOUSE.w + 12} height="10" className={s.houseRoof} />
        {HOUSE_WINDOWS.map(([x, y, w, h, lit], i) => (
          <rect key={i} x={x} y={y} width={w} height={h} className={lit ? s.windowLit : s.window} />
        ))}
        <rect x="800" y="302" width="40" height="50" className={s.houseDoor} />
        <g data-go="home" className={s.houseWin}>
          <rect x={win.x - 14} y={win.y - 56} width={win.w + 28} height={win.h + 70} className={s.hit} />
          <rect x={win.x - 6} y={win.y - 6} width={win.w + 12} height={win.h + 12} className={s.winFrame} />
          <RoomThroughWindow />
          <rect x={win.x} y={win.y} width={win.w} height={win.h} className={s.winGlass} />
          <rect x={win.x - 12} y={win.y - 12} width={win.w + 24} height={win.h + 24} rx="5" className={s.winRing} />
          <g className={s.goLabel} transform={`translate(${win.x + win.w / 2 - 79} ${win.y - 2})`}>
            <g className={s.labelGrow}>
              <rect x="12" y="-50" width="134" height="34" rx="17" />
              <path d="M30,-33 m-7.5,0 a7.5,7.5 0 1,0 15,0 a7.5,7.5 0 1,0 -15,0 M26.5,-33 H33.5 M30,-36.5 V-29.5" />
              <text x="46" y="-26.5">집 안으로</text>
            </g>
          </g>
        </g>
      </g>

      {/* 가로등 */}
      {LAMPS.map((x) => (
        <g key={x} transform={`translate(${x} 0)`}>
          <circle cx="24" cy="264" r="58" fill="url(#nv-lamp)" className={s.lampGlow} />
          <path d="M0,366 V268 Q0,258 10,258 H26" className={s.lampPole} />
          <rect x="16" y="255" width="18" height="6" rx="3" className={s.lampHead} />
        </g>
      ))}

      {/* 교통 관제 표지 */}
      <g className={s.sign} transform={`translate(${ROAD_PAN0} 0)`} data-spot="sign">
        <rect x="766" y="226" width="8" height="142" className={s.signPole} />
        <line x1="770" y1="150" x2="770" y2="126" className={s.signMast} />
        <circle cx="770" cy="124" r="4" className={s.signDot} />
        <path d="M756,116 Q770,102 784,116" className={s.wave} />
        <path d="M746,108 Q770,84 794,108" className={s.wave} style={{ animationDelay: "0.35s" }} />
        <rect x="634" y="150" width="272" height="80" rx="8" className={s.signBoard} />
        <text x="658" y="181" className={s.signSmall}>
          교통 관제망
        </text>
        <circle cx="668" cy="206" r="7" className={s.signDot} />
        <text x="686" y="216" className={down ? s.signStateAlert : s.signState}>
          {down ? "연결 끊김" : moment === "restore" ? "연결 복구" : "연결됨"}
        </text>
      </g>

      {/* 도로 */}
      <rect y={GROUND_Y} width={ROAD_W} height="16" className={s.sidewalk} />
      <rect y="366" width={ROAD_W} height="8" className={s.curb} />
      <rect y="372" width={ROAD_W} height={VH - 372} className={s.asphalt} />
      <line x1="0" x2={ROAD_W} y1="424" y2="424" className={s.laneDash} />
      <line x1="0" x2={ROAD_W} y1="480" y2="480" className={s.laneSolid} />
      {[620, 1238].map((x) => (
        <text key={x} x={x} y="528" className={s.shoulderLabel}>
          갓길
        </text>
      ))}

      {FREE_CARS.map((c, i) => (
        <g key={i} className={s.freeCar} style={vars({ "--lx": `${c.lx}px`, "--d": c.d })} data-spot="free">
          <Car paint={c.paint} />
        </g>
      ))}
      {LINKED_CARS.map((c, i) => (
        <g
          key={i}
          className={s.linkedCar}
          style={vars({ "--px": `${c.px}px`, "--lx": `${c.lx}px`, "--d1": c.d1, "--in": c.in })}
        >
          <g className={s.carX} data-spot="linked">
            <Car paint={c.paint} tag={c.tag} />
          </g>
        </g>
      ))}
    </svg>
  );
}

/* ------------------------------------------------------------------ 집 안 */

const WINDOW_SKYLINE = [
  { x: 62, w: 44, h: 96 },
  { x: 110, w: 36, h: 62 },
  { x: 150, w: 52, h: 124 },
  { x: 206, w: 38, h: 78 },
  { x: 248, w: 42, h: 104 },
];

const WAVE_BARS = [18, 34, 52, 30, 60, 38, 54, 26, 16];

/** 책장의 책 [칸, x, 폭, 높이, 색] */
const BOOKS = Array.from({ length: 28 }, (_, i) => {
  const shelf = Math.floor(i / 7);
  const k = i % 7;
  return {
    x: 66 + k * 21 + ((i * 3) % 4),
    y: 140 + shelf * 72,
    w: 11 + ((i * 5) % 7),
    h: 38 + ((i * 11) % 18),
    tone: i % 4,
  };
});

export function HomeScene({ moment }: SceneProps) {
  const down = moment === "onset" || moment === "rush";
  const asking = moment === "before" || moment === "onset";
  return (
    <svg
      viewBox={`0 0 ${HOME_W} ${VH}`}
      preserveAspectRatio="xMidYMid slice"
      className={`${s.scene} ${s.home}`}
      data-moment={moment}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id="nv-glow-home" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" className={s.glowTop} />
          <stop offset="1" className={s.glowBottom} />
        </linearGradient>
      </defs>
      <rect width={HOME_W} height={VH} className={s.wall} />
      <rect y="432" width={HOME_W} height={VH - 432} className={s.floor} />
      <line x1="0" x2={HOME_W} y1="432" y2="432" className={s.baseboard} />
      <ellipse cx="740" cy="492" rx="330" ry="34" className={s.rug} />

      {/* 왼쪽으로 둘러보면 보이는 책장 */}
      <g>
        <rect x="52" y="128" width="172" height="306" rx="3" className={s.shelfBack} />
        {BOOKS.map((b, i) => (
          <rect
            key={i}
            x={b.x}
            y={b.y + 60 - b.h}
            width={b.w}
            height={b.h}
            className={[s.bookA, s.bookB, s.leafB, s.pot][b.tone]}
          />
        ))}
        <path d="M52,128 H224 V434 H52 Z M52,200 H224 M52,272 H224 M52,344 H224" className={s.shelfFrame} />
      </g>

      {/* 처음 화면: 창문, 벽면 화면, 수납장, 사람 */}
      <g transform={`translate(${HOME_PAN0} 0)`}>
        {/* 창문: 바깥 하늘은 시각에 따라 달라진다. 누르면 도심 도로로 나간다. */}
        <g data-go="road" className={s.roomWin}>
          <rect x="56" y="70" width="240" height="240" className={s.sky} />
          <rect x="56" y="170" width="240" height="140" fill="url(#nv-glow-home)" />
          {WINDOW_SKYLINE.map((b, i) => (
            <g key={i}>
              <rect x={b.x} y={310 - b.h} width={b.w} height={b.h} className={s.nearBuilding} />
              {Array.from({ length: Math.floor((b.h - 12) / 20) }, (_, r) => (
                <rect
                  key={r}
                  x={b.x + 8 + ((r + i) % 2) * 14}
                  y={310 - b.h + 10 + r * 20}
                  width="8"
                  height="10"
                  className={(r + i) % 3 === 0 ? s.window : s.windowLit}
                />
              ))}
            </g>
          ))}
          <path d="M176,70 V310 M56,190 H296" className={s.mullion} />
          <rect x="56" y="70" width="240" height="240" className={s.windowFrame} />
          <rect x="42" y="310" width="268" height="14" rx="2" className={s.sill} />
          <g className={s.outLabel}>
            <g className={s.labelGrow}>
              <rect x="98" y="84" width="156" height="34" rx="17" />
              <path d="M116,101 m-7.5,0 a7.5,7.5 0 1,0 15,0 a7.5,7.5 0 1,0 -15,0 M112.5,101 H119.5" />
              <text x="132" y="107.5">도심 도로로</text>
            </g>
          </g>
        </g>

        {/* 벽면 화면: AI 비서 */}
        <g data-spot="assistant">
          <rect x="350" y="84" width="340" height="212" rx="14" className={s.screen} />
          <circle cx="380" cy="116" r="9" className={s.assistantDot} />
          <text x="398" y="124" className={s.screenTitle}>
            AI 비서
          </text>
          {down ? (
            <>
              <text x="520" y="204" textAnchor="middle" className={s.screenAlert}>
                응답 없음
              </text>
              <text x="520" y="246" textAnchor="middle" className={s.screenSub}>
                서비스에 연결할 수 없습니다
              </text>
            </>
          ) : (
            <>
              <g transform="translate(448 186)">
                {WAVE_BARS.map((h, i) => (
                  <rect
                    key={i}
                    x={i * 16}
                    y={-h / 2}
                    width="8"
                    height={h}
                    rx="4"
                    className={s.waveBar}
                    style={{ animationDelay: `${-(i * 0.13).toFixed(2)}s` }}
                  />
                ))}
              </g>
              <text x="520" y="258" textAnchor="middle" className={s.screenReply}>
                {moment === "restore" ? "다시 연결됐습니다" : "네, 알려드릴게요"}
              </text>
            </>
          )}
        </g>

        {/* 수납장과 AI 비서 단말 */}
        <g>
          <rect x="344" y="424" width="10" height="20" className={s.cabinetLeg} />
          <rect x="686" y="424" width="10" height="20" className={s.cabinetLeg} />
          <rect x="330" y="372" width="380" height="54" rx="4" className={s.cabinet} />
          <path d="M456,372 V426 M584,372 V426" className={s.cabinetLine} />
          <path d="M384,399 H402 M510,399 H530 M638,399 H656" className={s.cabinetKnob} />

          <g data-spot="assistant">
            <rect x="376" y="304" width="68" height="70" className={s.hit} />
            <ellipse cx="410" cy="371" rx="30" ry="5" className={s.shadow} />
            <rect x="386" y="312" width="48" height="60" rx="16" className={s.hub2} />
            <circle cx="410" cy="334" r="12" className={s.hubRing} />
            <circle cx="410" cy="334" r="4.5" className={s.assistantDot} />
          </g>

          <rect x="496" y="360" width="74" height="12" rx="2" className={s.bookA} />
          <rect x="504" y="349" width="60" height="11" rx="2" className={s.bookB} />

          <g transform="translate(646 372)">
            <ellipse cx="-12" cy="-52" rx="9" ry="24" transform="rotate(-28 -12 -52)" className={s.leafA} />
            <ellipse cx="12" cy="-54" rx="9" ry="26" transform="rotate(24 12 -54)" className={s.leafB} />
            <ellipse cx="0" cy="-62" rx="9" ry="28" className={s.leafA} />
            <path d="M-18,-30 H18 L13,0 H-13 Z" className={s.pot} />
          </g>
        </g>
      </g>

      {/* 오른쪽으로 둘러보면 보이는 책상과 업무용 화면 */}
      <g>
        <rect x="1198" y="392" width="12" height="62" className={s.cabinetLeg} />
        <rect x="1172" y="380" width={HOME_W - 1172} height="13" rx="2" className={s.cabinet} />
        <g data-spot="work">
          <rect x="1281" y="352" width="14" height="26" className={s.monitorStand} />
          <rect x="1254" y="375" width="68" height="6" rx="3" className={s.monitorStand} />
          <rect x="1204" y="242" width="168" height="114" rx="9" className={s.screen} />
          <circle cx="1226" cy="266" r="6" className={s.assistantDot} />
          <text x="1240" y="272" className={s.workTitle}>
            기업용 AI 서비스
          </text>
          <text x="1288" y="322" textAnchor="middle" className={down ? s.workAlert : s.workState}>
            {down ? "중단" : moment === "restore" ? "다시 연결" : "연결됨"}
          </text>
        </g>
        <path d="M1384,356 h20 v20 q0,4 -4,4 h-12 q-4,0 -4,-4 Z M1404,361 h5 q3,0 3,3 v5 q0,3 -3,3 h-5" className={s.mug} />
      </g>

      {/* 사람(뒷모습)과 말풍선 */}
      <g transform={`translate(${HOME_PAN0} 0)`}>
        <path d="M736,540 C738,410 768,342 830,338 C892,342 922,410 924,540 Z" className={s.personBody} />
        <rect x="814" y="296" width="32" height="50" rx="12" className={s.personNeck} />
        <circle cx="830" cy="268" r="40" className={s.personHead} />
        {asking ? (
          <g className={s.bubble}>
            <path d="M724,132 H924 Q936,132 936,144 V184 Q936,196 924,196 H852 L836,216 L832,196 H724 Q712,196 712,184 V144 Q712,132 724,132 Z" />
            <text x="824" y="173" textAnchor="middle">
              오늘 일정 알려 줘
            </text>
          </g>
        ) : null}
      </g>
    </svg>
  );
}
