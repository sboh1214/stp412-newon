import type { CSSProperties } from "react";
import type { MomentId } from "./data";
import s from "./scenes.module.css";

/**
 * 그래픽으로 재현한 세 장면(궤도·도심 도로·집 안). 실사 영상이 없어 직접 그린 그림이다.
 * 같은 사건을 서로 다른 자리에서 본다. 장면의 상태는 data-moment 로 정하고 움직임은 CSS 로만 준다
 * (prefers-reduced-motion 에서는 전역 규칙이 애니메이션을 멈추고, 그때도 뜻이 통하는 자리에 그림이 놓인다).
 * 별·입자·창문의 위치는 색인으로 계산한 고정값이다(렌더 중 난수 없음).
 */

type SceneProps = { moment: MomentId; active: boolean };

const W = 960;
const H = 540;

function vars(v: Record<string, string>): CSSProperties {
  return v as CSSProperties;
}

/* ------------------------------------------------------------------ 궤도 */

const STARS = Array.from({ length: 56 }, (_, i) => ({
  x: (i * 173 + 47) % W,
  y: (i * 97 + 19) % 410,
  r: 0.9 + (i % 3) * 0.5,
  twinkle: i % 4 === 0,
}));

/** 태양폭풍 입자 줄기. 왼쪽 위에서 오른쪽 아래로 흐른다. */
const STREAKS = Array.from({ length: 30 }, (_, i) => ({
  x: ((i * 149 + 60) % 1000) - 20,
  y: 14 + ((i * 83) % 396),
  len: 26 + (i % 4) * 9,
  dur: 2.1 + (i % 5) * 0.32,
  delay: -((i * 0.47) % 3.4),
}));

/** 궤도 데이터센터 위성 [x, y, 기울기]. 지구 중심 (480, 2030), 궤도 반지름 1775 위의 점. */
const DATA_SATS: [number, number, number][] = [
  [141, 288, -11],
  [310, 263, -5.5],
  [480, 255, 0],
  [650, 263, 5.5],
  [819, 288, 11],
];

/** 통신 위성 [x, y, 기울기, 장애 때 멈추는가]. 통신망은 '일부'만 멈췄으므로 하나는 계속 켜 둔다. */
const COMM_SATS: [number, number, number, boolean][] = [
  [201, 161, -8.5, true],
  [539, 141, 1.8, true],
  [808, 169, 10, false],
];

const GROUND: [number, number][] = [
  [396, 432],
  [580, 433],
];

function DataSat({ x, y, rot, i }: { x: number; y: number; rot: number; i: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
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

function CommSat({ x, y, rot, stops }: { x: number; y: number; rot: number; stops: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`} className={stops ? s.commStops : s.commKeeps}>
      <rect x="-27" y="-4" width="18" height="8" rx="1.5" className={s.panel} />
      <rect x="9" y="-4" width="18" height="8" rx="1.5" className={s.panel} />
      <rect x="-9" y="-7" width="18" height="14" rx="3" className={s.satBody} />
      <circle cx="0" cy="0" r="2.6" className={s.led} />
    </g>
  );
}

export function OrbitScene({ moment, active }: SceneProps) {
  const down = moment === "onset" || moment === "rush";
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="xMidYMid slice"
      className={`${s.scene} ${s.orbit}`}
      data-moment={moment}
      data-active={active}
      aria-hidden="true"
      focusable="false"
    >
      <rect width={W} height={H} className={s.space} />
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

      {/* 태양: 화면 왼쪽 가장자리 */}
      <g className={s.sun}>
        <circle cx="-24" cy="150" r="250" className={s.sunHalo3} />
        <circle cx="-24" cy="150" r="176" className={s.sunHalo2} />
        <circle cx="-24" cy="150" r="118" className={s.sunHalo1} />
        <circle cx="-24" cy="150" r="78" className={s.sunCore} />
      </g>

      {/* 지구 */}
      <circle cx="480" cy="2030" r="1630" className={s.air3} />
      <circle cx="480" cy="2030" r="1614" className={s.air2} />
      <circle cx="480" cy="2030" r="1600" className={s.earth} />
      <circle cx="480" cy="2030" r="1600" className={s.air1} />
      <circle cx="480" cy="2030" r="1568" className={s.lat} />
      <circle cx="480" cy="2030" r="1534" className={s.lat} />
      <path
        d="M118,540 C150,500 214,476 286,472 C330,470 352,486 398,482 C440,478 470,462 520,468 C560,473 566,500 610,506 C650,512 700,500 742,514 C766,522 780,532 790,540 Z"
        className={s.land}
      />
      {GROUND.map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y})`} className={s.ground}>
          <circle cx="0" cy="-9" r="9" className={s.groundPulse} style={{ animationDelay: `${-i * 0.9}s` }} />
          <path d="M-10,0 H10 L6,-5 H-6 Z" className={s.groundBase} />
          <path d="M-9,-15 Q0,-3 9,-15" className={s.groundDish} />
          <line x1="0" y1="-9" x2="0" y2="-5" className={s.groundDish} />
        </g>
      ))}
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
        <circle key={i} cx={300 + i * 52 + (i % 3) * 9} cy={492 + ((i * 7) % 5) * 5} r="1.8" className={s.cityLight} />
      ))}

      {/* 연결선: 데이터센터끼리, 통신 위성과, 지상으로 */}
      <g className={s.links}>
        <path d="M141,288 L310,263 L480,255 L650,263 L819,288" className={s.link} />
        <path d="M201,161 L141,288 M201,161 L310,263 M539,141 L480,255 M539,141 L650,263 M808,169 L819,288" className={s.linkThin} />
        <path d="M310,263 L396,432 M480,255 L396,432 M480,255 L580,433 M650,263 L580,433" className={s.beamDown} />
      </g>
      {/* 멈추지 않은 통신 위성의 지상 연결은 장애 중에도 남는다 */}
      <path d="M808,169 L580,433" className={s.linkKept} />

      {DATA_SATS.map(([x, y, rot], i) => (
        <DataSat key={i} x={x} y={y} rot={rot} i={i} />
      ))}
      {COMM_SATS.map(([x, y, rot, stops], i) => (
        <CommSat key={i} x={x} y={y} rot={rot} stops={stops} />
      ))}

      {/* 태양폭풍 */}
      <rect width={W} height={H} className={s.tint} />
      <circle cx="-24" cy="150" r="300" className={s.front} />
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

      <text x="480" y="222" textAnchor="middle" className={down ? s.labelAlert : s.label}>
        {down ? "궤도 데이터센터 · 작동 중단" : "궤도 데이터센터"}
      </text>
      <text x="539" y="112" textAnchor="middle" className={down ? s.labelAlert : s.label}>
        {down ? "위성 통신망 · 일부 중단" : "위성 통신망"}
      </text>
      <text x="488" y="474" textAnchor="middle" className={down ? s.labelAlert : s.label}>
        {down ? "지상 AI 서비스 · 중단" : "지상 AI 서비스"}
      </text>
    </svg>
  );
}

/* --------------------------------------------------------------- 도심 도로 */

const GROUND_Y = 352;

const FAR_BUILDINGS = Array.from({ length: 14 }, (_, i) => ({
  x: i * 72 - 12,
  w: 50 + ((i * 17) % 26),
  h: 62 + ((i * 53) % 92),
}));

const NEAR_BUILDINGS = Array.from({ length: 7 }, (_, i) => {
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
});

/**
 * 관제망과 연결된 차량: 장애 때 갓길(px, 530)에 멈춘다. 평소에는 가까운 차로(y 470)를 달린다.
 * d1 평소 달리기의 어긋남, in 갓길로 들어가는 차례, out 복구 뒤 떠나는 차례, od 떠나는 데 걸리는 시간,
 * d2 떠난 뒤 다시 화면 왼쪽에서 들어오는 때.
 */
const LINKED_CARS = [
  { px: 60, lx: 80, paint: "var(--bg)", tag: "안전모드", d1: "-1.2s", d2: "7.26s", in: "0s", out: "1s", od: "5.4s" },
  { px: 370, lx: 420, paint: "var(--wash)", tag: "운행 중단", d1: "-3.53s", d2: "4.93s", in: "0.3s", out: "0.5s", od: "3.6s" },
  { px: 680, lx: 760, paint: "color-mix(in srgb, var(--teal) 62%, white)", tag: "안전모드", d1: "-5.86s", d2: "2.6s", in: "0.6s", out: "0s", od: "2.2s" },
];

/** 그대로 달리는 차량(먼 차로, y 416). 멈춘 것은 '일부' 차량이다. */
const FREE_CARS = [
  { lx: 250, paint: "color-mix(in srgb, var(--mute) 70%, white)", d: "-2.2s" },
  { lx: 640, paint: "color-mix(in srgb, var(--deep) 45%, white)", d: "-7.4s" },
];

function Car({ paint, tag }: { paint: string; tag?: string }) {
  return (
    <>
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

export function RoadScene({ moment, active }: SceneProps) {
  const down = moment === "onset" || moment === "rush";
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="xMidYMid slice"
      className={`${s.scene} ${s.road}`}
      data-moment={moment}
      data-active={active}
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
      <rect width={W} height={GROUND_Y + 4} className={s.sky} />
      <rect y="170" width={W} height={GROUND_Y - 166} fill="url(#nv-glow-road)" />
      {STARS.slice(0, 26).map((st, i) => (
        <circle key={i} cx={st.x} cy={(st.y * 0.46).toFixed(1)} r={st.r} className={s.dawnStar} />
      ))}

      {FAR_BUILDINGS.map((b, i) => (
        <rect key={i} x={b.x} y={GROUND_Y - b.h} width={b.w} height={b.h} className={s.farBuilding} />
      ))}
      {NEAR_BUILDINGS.map((b, i) => (
        <g key={i}>
          <rect x={b.x} y={GROUND_Y - b.h} width={b.w} height={b.h} className={s.nearBuilding} />
          {b.windows.map((w, k) => (
            <rect key={k} x={w.x} y={w.y} width="10" height="13" className={w.lit ? s.windowLit : s.window} />
          ))}
        </g>
      ))}

      {/* 가로등 */}
      {[168, 548].map((x) => (
        <g key={x} transform={`translate(${x} 0)`}>
          <circle cx="24" cy="264" r="58" fill="url(#nv-lamp)" className={s.lampGlow} />
          <path d="M0,366 V268 Q0,258 10,258 H26" className={s.lampPole} />
          <rect x="16" y="255" width="18" height="6" rx="3" className={s.lampHead} />
        </g>
      ))}

      {/* 교통 관제 표지 */}
      <g className={s.sign}>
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
      <rect y={GROUND_Y} width={W} height="16" className={s.sidewalk} />
      <rect y="366" width={W} height="8" className={s.curb} />
      <rect y="372" width={W} height={H - 372} className={s.asphalt} />
      <line x1="0" x2={W} y1="424" y2="424" className={s.laneDash} />
      <line x1="0" x2={W} y1="480" y2="480" className={s.laneSolid} />
      <text x="238" y="528" className={s.shoulderLabel}>
        갓길
      </text>

      {FREE_CARS.map((c, i) => (
        <g key={i} className={s.freeCar} style={vars({ "--lx": `${c.lx}px`, "--d": c.d })}>
          <Car paint={c.paint} />
        </g>
      ))}
      {LINKED_CARS.map((c, i) => (
        <g
          key={i}
          className={s.linkedCar}
          style={vars({
            "--px": `${c.px}px`,
            "--lx": `${c.lx}px`,
            "--d1": c.d1,
            "--d2": c.d2,
            "--in": c.in,
            "--out": c.out,
            "--od": c.od,
          })}
        >
          <g className={s.carX}>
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

export function HomeScene({ moment, active }: SceneProps) {
  const down = moment === "onset" || moment === "rush";
  const asking = moment === "before" || moment === "onset";
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="xMidYMid slice"
      className={`${s.scene} ${s.home}`}
      data-moment={moment}
      data-active={active}
      aria-hidden="true"
      focusable="false"
    >
      <rect width={W} height={H} className={s.wall} />
      <rect y="432" width={W} height={H - 432} className={s.floor} />
      <line x1="0" x2={W} y1="432" y2="432" className={s.baseboard} />
      <ellipse cx="500" cy="492" rx="330" ry="34" className={s.rug} />

      {/* 창문: 바깥 하늘은 시각에 따라 달라진다 */}
      <g>
        <defs>
          <linearGradient id="nv-glow-home" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" className={s.glowTop} />
            <stop offset="1" className={s.glowBottom} />
          </linearGradient>
        </defs>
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
      </g>

      {/* 벽면 화면: AI 비서 */}
      <g>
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

        <ellipse cx="410" cy="371" rx="30" ry="5" className={s.shadow} />
        <rect x="386" y="312" width="48" height="60" rx="16" className={s.hub2} />
        <circle cx="410" cy="334" r="12" className={s.hubRing} />
        <circle cx="410" cy="334" r="4.5" className={s.assistantDot} />

        <rect x="496" y="360" width="74" height="12" rx="2" className={s.bookA} />
        <rect x="504" y="349" width="60" height="11" rx="2" className={s.bookB} />

        <g transform="translate(646 372)">
          <ellipse cx="-12" cy="-52" rx="9" ry="24" transform="rotate(-28 -12 -52)" className={s.leafA} />
          <ellipse cx="12" cy="-54" rx="9" ry="26" transform="rotate(24 12 -54)" className={s.leafB} />
          <ellipse cx="0" cy="-62" rx="9" ry="28" className={s.leafA} />
          <path d="M-18,-30 H18 L13,0 H-13 Z" className={s.pot} />
        </g>
      </g>

      {/* 사람(뒷모습)과 말풍선 */}
      <g>
        <path d="M736,540 C738,410 768,342 830,338 C892,342 922,410 924,540 Z" className={s.personBody} />
        <rect x="814" y="296" width="32" height="50" rx="12" className={s.personNeck} />
        <circle cx="830" cy="268" r="40" className={s.personHead} />
      </g>
      {asking ? (
        <g className={s.bubble}>
          <path d="M724,132 H924 Q936,132 936,144 V184 Q936,196 924,196 H852 L836,216 L832,196 H724 Q712,196 712,184 V144 Q712,132 724,132 Z" />
          <text x="824" y="173" textAnchor="middle">
            오늘 일정 알려 줘
          </text>
        </g>
      ) : null}
    </svg>
  );
}
