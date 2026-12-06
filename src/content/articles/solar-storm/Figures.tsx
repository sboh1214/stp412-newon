"use client";

import { useId, useState } from "react";
import styles from "./figures.module.css";

/*
 * 톱기사의 인터랙티브 세 가지.
 *   1. StormTimeline   : 9시간 경과. 시각을 움직이면 멈춘 서비스가 바뀐다.
 *   2. DataCenterSites : 지상·해저/해상·궤도 데이터센터 비교 + IEA 전력 소비량 막대.
 *   3. DependencyMap   : 무엇이 무엇에 기대고 있었나. 태양폭풍과 정부 검토안을 켜고 끈다.
 * 수치와 문구는 body.ts 본문과 같은 값만 쓴다. 색은 지면 토큰을 쓰고,
 * 태양(폭풍)을 뜻하는 노랑 한 가지만 figures.module.css 의 .vars 에 정의했다.
 */

/* ───────── 1. 9시간 경과 ───────── */

const DAY_START = 5 * 60; // 05:00
const DAY_END = 17 * 60; // 17:00
const ONSET = 6 * 60 + 42; // 06:42 장애 시작
const GROUND = 10 * 60; // 10:00 관제 연산 일부를 지상 설비로
const RESTORE = 15 * 60 + 40; // 15:40 복구

type Phase = "before" | "down" | "ground" | "restored";
type State = "ok" | "down" | "partial";

function phaseAt(t: number): Phase {
  if (t < ONSET) return "before";
  if (t < GROUND) return "down";
  if (t < RESTORE) return "ground";
  return "restored";
}

function clockLabel(t: number) {
  const h = Math.floor(t / 60);
  const m = t % 60;
  const head = h < 12 ? `오전 ${h}시` : h === 12 ? "낮 12시" : `오후 ${h - 12}시`;
  return m === 0 ? head : `${head} ${m}분`;
}

function durationLabel(min: number) {
  const h = Math.floor(min / 60);
  const m = min % 60;
  if (h === 0) return `${m}분`;
  return m === 0 ? `${h}시간` : `${h}시간 ${m}분`;
}

const pct = (t: number) => ((t - DAY_START) / (DAY_END - DAY_START)) * 100;

const PRESETS = [
  { t: 6 * 60, time: "06:00", label: "장애 전" },
  { t: ONSET, time: "06:42", label: "장애 시작" },
  { t: 8 * 60, time: "08:00", label: "출근 시간대" },
  { t: GROUND, time: "10:00", label: "지상 전환" },
  { t: RESTORE, time: "15:40", label: "복구" },
];

const PHASE_TEXT: Record<Phase, string> = {
  before:
    "이날 새벽 태양폭풍이 지구에 닿았다. 궤도 데이터센터와 위성 통신망, 지상의 서비스는 아직 정상이다.",
  down: "저궤도의 주요 궤도 데이터센터가 연산을 멈추고 위성 통신망 일부가 끊겼다. 개인 AI 비서와 기업용 AI 서비스가 중단됐고, 출근 시간대에 일부 자율주행 차량이 운행을 중단하거나 안전모드로 전환됐다.",
  ground:
    "교통 당국이 관제 연산 일부를 지상 설비로 돌리면서 멈춘 차량의 운행이 차례로 재개됐다. 개인 AI 비서와 기업용 AI 서비스는 여전히 멈춰 있다.",
  restored:
    "오후 3시 40분경 궤도 데이터센터와 위성 통신망이 복구됐다. 장애가 시작된 지 약 9시간 만이다. 교통 관제망도 완전히 정상으로 돌아왔다.",
};

interface RowDef {
  id: string;
  name: string;
  /** 막대에 칠하는 구간 */
  segs: { from: number; to: number; state: State }[];
  state: Record<Phase, State>;
  text: Record<Phase, string>;
}

const ROWS: RowDef[] = [
  {
    id: "orbit",
    name: "궤도 데이터센터·위성 통신망 일부",
    segs: [{ from: ONSET, to: RESTORE, state: "down" }],
    state: { before: "ok", down: "down", ground: "down", restored: "ok" },
    text: {
      before: "정상 작동",
      down: "연산 정지, 통신망 일부 끊김",
      ground: "연산 정지, 통신망 일부 끊김",
      restored: "복구",
    },
  },
  {
    id: "assistant",
    name: "개인 AI 비서",
    segs: [{ from: ONSET, to: RESTORE, state: "down" }],
    state: { before: "ok", down: "down", ground: "down", restored: "ok" },
    text: {
      before: "일정 관리와 길 안내를 맡고 있다",
      down: "응답 없음. 일정 관리와 길 안내가 멈췄다",
      ground: "응답 없음. 일정 관리와 길 안내가 멈췄다",
      restored: "다시 응답",
    },
  },
  {
    id: "enterprise",
    name: "기업용 AI 서비스",
    segs: [{ from: ONSET, to: RESTORE, state: "down" }],
    state: { before: "ok", down: "down", ground: "down", restored: "ok" },
    text: {
      before: "고객 응대와 주문 처리, 문서 작업을 맡고 있다",
      down: "중단. 기업들은 업무를 미루거나 사람 손으로 처리했다",
      ground: "중단. 기업들은 업무를 미루거나 사람 손으로 처리했다",
      restored: "서비스 재개",
    },
  },
  {
    id: "traffic",
    name: "교통 관제망과 연결된 자율주행 차량",
    segs: [
      { from: ONSET, to: GROUND, state: "down" },
      { from: GROUND, to: RESTORE, state: "partial" },
    ],
    state: { before: "ok", down: "down", ground: "partial", restored: "ok" },
    text: {
      before: "실시간 교통 상황과 경로를 받아 운행",
      down: "일부 차량이 운행을 중단하거나 안전모드로 전환",
      ground: "관제 연산 일부를 지상 설비로 돌려 운행이 차례로 재개",
      restored: "관제망 완전 정상화",
    },
  },
];

const STATE_LABEL: Record<State, string> = { ok: "정상", down: "중단", partial: "일부 재개" };

export function StormTimeline() {
  const [t, setT] = useState(8 * 60);
  const sliderId = useId();
  const phase = phaseAt(t);
  const clock = clockLabel(t);

  const badge =
    phase === "before"
      ? { state: "ok" as State, text: `장애 ${durationLabel(ONSET - t)} 전` }
      : phase === "restored"
        ? { state: "ok" as State, text: `복구 · 멈춘 시간 약 9시간(${durationLabel(RESTORE - ONSET)})` }
        : t === ONSET
          ? { state: "down" as State, text: "장애 시작" }
          : { state: "down" as State, text: `장애 ${durationLabel(t - ONSET)}째` };

  return (
    <div className={styles.vars}>
      <div className={styles.tlHead}>
        <div>
          <span className={styles.clockDay}>2040년 12월 17일 월요일</span>
          <strong className={styles.clock}>{clock}</strong>
        </div>
        <span className={styles.badge} data-state={badge.state}>
          {badge.text}
        </span>
      </div>

      <div className={styles.presets} role="group" aria-label="주요 시각으로 이동">
        {PRESETS.map((p) => (
          <button key={p.time} type="button" aria-pressed={t === p.t} onClick={() => setT(p.t)}>
            <b>{p.time}</b>
            <span>{p.label}</span>
          </button>
        ))}
      </div>

      <div className={styles.sliderRow}>
        <label htmlFor={sliderId} className={styles.sliderLabel}>
          시각 움직이기
        </label>
        <div>
          <input
            id={sliderId}
            className={styles.range}
            type="range"
            min={DAY_START}
            max={DAY_END}
            step={1}
            value={t}
            onChange={(e) => setT(Number(e.target.value))}
            aria-valuetext={`${clock}, ${badge.text}`}
          />
          <div className={styles.ticks} aria-hidden="true">
            {[6, 9, 12, 15].map((h) => (
              <span key={h} style={{ left: `${pct(h * 60)}%` }}>
                {h}시
              </span>
            ))}
          </div>
        </div>
      </div>

      <ul className={styles.rows}>
        {ROWS.map((row) => {
          const st = row.state[phase];
          return (
            <li key={row.id} className={styles.row}>
              <div className={styles.rowName}>
                <span>{row.name}</span>
                <span className={styles.chip} data-state={st}>
                  {phase === "restored" ? "복구" : STATE_LABEL[st]}
                </span>
              </div>
              <div className={styles.bar} aria-hidden="true">
                <div className={styles.barInner}>
                  {row.segs.map((s) => (
                    <span
                      key={s.from}
                      className={styles.seg}
                      data-state={s.state}
                      style={{ left: `${pct(s.from)}%`, width: `${pct(s.to) - pct(s.from)}%` }}
                    />
                  ))}
                  <span className={styles.cursor} style={{ left: `${pct(t)}%` }} />
                </div>
              </div>
              <div className={styles.rowText}>{row.text[phase]}</div>
            </li>
          );
        })}
      </ul>

      <div className={styles.legend} aria-hidden="true">
        <span>
          <i data-state="ok" />
          정상
        </span>
        <span>
          <i data-state="down" />
          중단
        </span>
        <span>
          <i data-state="partial" />
          일부 재개
        </span>
      </div>

      <p className={styles.narr} aria-live="polite">
        {PHASE_TEXT[phase]}
      </p>
      <p className={styles.src}>
        가상 설정: 장애 시작(오전 6시 42분경)·지상 전환(오전 10시경)·복구(오후 3시 40분경) 시각과 서비스별 경과는
        NEW:ON이 2040년 지면을 위해 정한 것입니다. ‘출근 시간대’ 단추의 오전 8시는 예시로 고른 시각입니다.
      </p>
    </div>
  );
}

/* ───────── 2. 데이터센터는 어디에 있나 ───────── */

type SiteId = "ground" | "sea" | "orbit";

const SITES: { id: SiteId; tab: string; title: string; rows: { k: string; v: string }[] }[] = [
  {
    id: "ground",
    tab: "지상",
    title: "지상 데이터센터",
    rows: [
      { k: "배경", v: "2030년대 들어 AI가 일상적인 사회 인프라가 되면서 빠르게 늘었다." },
      { k: "드러난 한계", v: "전력·용수·부지 문제. 육상 부지와 냉각 자원이 부족해졌다." },
      { k: "우주 기상", v: "두꺼운 대기와 지구 자기장의 보호를 받는다." },
    ],
  },
  {
    id: "sea",
    tab: "해저·해상",
    title: "해저·해상 데이터센터",
    rows: [
      { k: "배경", v: "육상 부지와 냉각 자원이 부족해지자 바다로 나갔다." },
      {
        k: "드러난 한계",
        v: "폐열로 일부 연안의 수온이 올랐다. 정부는 ‘해양 열총량제’ 논의를 시작하겠다고 밝혔다.",
      },
      { k: "우주 기상", v: "지상 시설과 마찬가지로 대기와 지구 자기장 아래에 있다." },
    ],
  },
  {
    id: "orbit",
    tab: "궤도",
    title: "궤도 데이터센터",
    rows: [
      { k: "배경", v: "햇빛으로 전력을 얻고 냉각수가 필요 없어 더 빠르게 늘었다." },
      {
        k: "드러난 한계",
        v: "방열과 위성 충돌 등 새로운 기술적 위험이 있다. 17일에는 태양폭풍으로 약 9시간 멈췄다.",
      },
      {
        k: "우주 기상",
        v: "대기 밖에 있어 태양에서 날아온 고에너지 입자와 지자기 폭풍의 영향을 훨씬 직접 받는다.",
      },
    ],
  },
];

const IEA = [
  { label: "2024년", value: 415, text: "415TWh" },
  { label: "2030년 전망", value: 945, text: "945TWh" },
  { label: "2035년 전망", value: 1200, text: "1,200TWh" },
];

export function DataCenterSites() {
  const [sel, setSel] = useState<SiteId>("orbit");
  const cur = SITES.find((s) => s.id === sel) ?? SITES[2];

  return (
    <div className={styles.vars}>
      <div className={styles.toggle} role="group" aria-label="데이터센터의 위치 고르기">
        {SITES.map((s) => (
          <button key={s.id} type="button" aria-pressed={s.id === sel} onClick={() => setSel(s.id)}>
            {s.tab}
          </button>
        ))}
      </div>

      <div className={styles.sites}>
        <svg className={styles.scene} viewBox="0 0 520 320" aria-hidden="true">
          {/* 우주 */}
          <rect width="520" height="122" className={styles.space} />
          <g className={styles.star}>
            <circle cx="150" cy="30" r="1.5" />
            <circle cx="215" cy="84" r="1.2" />
            <circle cx="352" cy="24" r="1.5" />
            <circle cx="420" cy="70" r="1.2" />
            <circle cx="486" cy="36" r="1.5" />
            <circle cx="96" cy="96" r="1.2" />
          </g>
          <circle cx="0" cy="0" r="58" className={styles.sun} />
          <g className={styles.wave} data-on={sel === "orbit"}>
            <path d="M92 6A92 92 0 0 1 20 90" />
            <path d="M138 6A138 138 0 0 1 30 134" />
            <path d="M190 6A190 190 0 0 1 100 168" />
          </g>
          <path d="M0 104Q260 44 520 104" className={styles.orbitLine} />
          {/* 대기 */}
          <rect y="122" width="520" height="100" className={styles.sky} />
          {/* 바다와 땅 */}
          <rect y="222" width="520" height="98" className={styles.sea} />
          <path d="M0 210H262Q296 212 312 242L336 320H0Z" className={styles.land} />

          {/* 궤도 데이터센터 */}
          <g className={styles.site} data-on={sel === "orbit"} onClick={() => setSel("orbit")}>
            <circle cx="282" cy="62" r="46" className={styles.halo} />
            <rect x="222" y="53" width="44" height="18" className={styles.panel} />
            <rect x="298" y="53" width="44" height="18" className={styles.panel} />
            <rect x="262" y="59" width="40" height="5" className={styles.strut} />
            <rect x="266" y="44" width="32" height="36" rx="4" className={styles.box} />
            <path d="M272 54H292M272 62H292M272 70H292" className={styles.rack} />
          </g>

          {/* 지상 데이터센터 */}
          <g className={styles.site} data-on={sel === "ground"} onClick={() => setSel("ground")}>
            <circle cx="132" cy="182" r="62" className={styles.halo} />
            <rect x="72" y="158" width="120" height="52" rx="3" className={styles.box} />
            <path d="M86 170H178M86 182H178M86 194H178" className={styles.rack} />
            <rect x="196" y="176" width="22" height="34" rx="2" className={styles.box} />
            <path d="M201 170q4 -6 0 -12M211 170q4 -6 0 -12" className={styles.steam} />
          </g>

          {/* 해저·해상 데이터센터 */}
          <g className={styles.site} data-on={sel === "sea"} onClick={() => setSel("sea")}>
            <circle cx="424" cy="246" r="60" className={styles.halo} />
            <rect x="388" y="196" width="52" height="20" rx="2" className={styles.box} />
            <path d="M396 206H432" className={styles.rack} />
            <rect x="374" y="216" width="80" height="8" rx="2" className={styles.strut} />
            <path d="M424 224V262" className={styles.tether} />
            <rect x="376" y="262" width="96" height="30" rx="15" className={styles.box} />
            <path d="M392 272H456M392 282H456" className={styles.rack} />
            <path d="M482 268q6 -5 0 -10M492 276q6 -5 0 -10M364 268q-6 -5 0 -10" className={styles.heat} />
          </g>
        </svg>

        <div className={styles.siteCard} aria-live="polite">
          <h3>{cur.title}</h3>
          <dl>
            {cur.rows.map((r) => (
              <div key={r.k}>
                <dt>{r.k}</dt>
                <dd>{r.v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
      <p className={styles.src}>
        개념도(위치와 크기는 실제 비율과 다름). 지상 데이터센터의 전력·용수·부지 문제와 우주 데이터센터의 방열·위성 충돌
        위험은 실제 자료(미국 회계감사원 GAO, 2026). 해저·해상 진출과 연안 수온 상승, ‘해양 열총량제’, 17일 장애는 2040년
        가상 설정.
      </p>

      <figure className={styles.iea}>
        <figcaption>세계 데이터센터 전력 소비량은 2035년까지 약 세 배로 늘 것으로 전망됐다</figcaption>
        <ul>
          {IEA.map((d) => (
            <li key={d.label}>
              <span className={styles.ieaLabel}>{d.label}</span>
              <span className={styles.ieaTrack}>
                <span className={styles.ieaBar} style={{ width: `${(d.value / 1200) * 100}%` }} />
              </span>
              <span className={styles.ieaValue}>{d.text}</span>
            </li>
          ))}
        </ul>
        <p className={styles.src}>
          실제 자료: IEA(2025), Energy and AI. 2030년과 2035년 값은 2025년 보고서의 전망치.
        </p>
      </figure>
    </div>
  );
}

/* ───────── 3. 무엇이 무엇에 기대고 있었나 ───────── */

type Mode = "normal" | "down" | "backup" | "standby";

const CHAINS: {
  id: string;
  service: string;
  serviceState: Record<Mode, string>;
  end: string;
  endState: Record<Mode, string>;
}[] = [
  {
    id: "assistant",
    service: "개인 AI 비서",
    serviceState: { normal: "궤도 연산 사용", standby: "궤도 연산 사용", down: "중단", backup: "지상으로 전환" },
    end: "이용자",
    endState: {
      normal: "일정 관리·길 안내",
      standby: "일정 관리·길 안내",
      down: "비서 없이 시작한 아침",
      backup: "일정 관리·길 안내 유지",
    },
  },
  {
    id: "enterprise",
    service: "기업용 AI 서비스",
    serviceState: { normal: "궤도 연산 사용", standby: "궤도 연산 사용", down: "중단", backup: "지상으로 전환" },
    end: "기업",
    endState: {
      normal: "고객 응대·주문 처리·문서 작업",
      standby: "고객 응대·주문 처리·문서 작업",
      down: "업무를 미루거나 사람 손으로",
      backup: "업무 유지",
    },
  },
  {
    id: "traffic",
    service: "실시간 교통 관제망",
    serviceState: {
      normal: "연산 일부를 궤도에",
      standby: "연산 일부를 궤도에",
      down: "궤도에 맡긴 연산 끊김",
      backup: "지상으로 전환",
    },
    end: "자율주행 차량",
    endState: {
      normal: "교통 상황·경로 수신",
      standby: "교통 상황·경로 수신",
      down: "일부 운행 중단·안전모드",
      backup: "운행 유지",
    },
  },
];

const DEP_TEXT: Record<Mode, string> = {
  normal:
    "평소에는 개인 AI 비서와 기업용 AI 서비스, 교통 관제망 연산의 일부가 궤도 데이터센터의 연산 자원에 기대어 돌아간다.",
  down: "17일 오전 6시 42분경 궤도 시설이 멈추자 그 연산 자원에 기대던 세 갈래가 한꺼번에 멈췄다. 교통 당국은 오전 10시경부터 관제 연산 일부를 지상 설비로 돌렸다.",
  standby:
    "정부가 검토하는 방안은 궤도 시설이 멈췄을 때 주요 AI 서비스를 넘겨받을 지상 예비시설을 갖추게 하고, 핵심 연산 기능을 한곳에 몰아 두지 않고 나눠 두게 하는 것이다. 평소에는 지상 예비시설이 대기한다.",
  backup:
    "검토안의 취지대로라면 궤도 시설이 멈춰도 지상 예비시설이 서비스를 넘겨받는다. 다만 이 그림은 취지를 단순화한 것으로, 실제 효과를 예측한 것은 아니다.",
};

export function DependencyMap() {
  const [storm, setStorm] = useState(true);
  const [plan, setPlan] = useState(false);
  const weatherId = useId();
  const planId = useId();
  const mode: Mode = storm ? (plan ? "backup" : "down") : plan ? "standby" : "normal";
  const flowing = mode !== "down";
  const linkState = flowing ? "ok" : "down";

  return (
    <div className={styles.vars}>
      <div className={styles.ctl}>
        <div className={styles.ctlGroup}>
          <span className={styles.ctlLabel} id={weatherId}>
            우주 날씨
          </span>
          <div className={styles.toggle} role="group" aria-labelledby={weatherId}>
            <button type="button" aria-pressed={!storm} onClick={() => setStorm(false)}>
              평소
            </button>
            <button type="button" aria-pressed={storm} onClick={() => setStorm(true)}>
              17일 태양폭풍
            </button>
          </div>
        </div>
        <div className={styles.ctlGroup}>
          <span className={styles.ctlLabel} id={planId}>
            서비스 구조
          </span>
          <div className={styles.toggle} role="group" aria-labelledby={planId}>
            <button type="button" aria-pressed={!plan} onClick={() => setPlan(false)}>
              17일 당시
            </button>
            <button type="button" aria-pressed={plan} onClick={() => setPlan(true)}>
              정부 검토안이 적용됐다면
            </button>
          </div>
        </div>
      </div>

      <div className={styles.dep}>
        <div className={styles.depSources} data-plan={plan}>
          <div className={styles.depSource}>
            <div className={styles.node} data-state={storm ? "down" : "ok"}>
              <span className={styles.nodeTier}>저궤도</span>
              <span className={styles.nodeName}>궤도 데이터센터·위성 통신망</span>
              <span className={styles.nodeState}>{storm ? "태양폭풍으로 정지" : "정상 작동"}</span>
            </div>
            <span className={styles.link} data-state={storm ? "down" : "ok"} />
          </div>
          {plan ? (
            <div className={styles.depSource}>
              <div className={styles.node} data-state={storm ? "ok" : "standby"}>
                <span className={styles.nodeTier}>지상</span>
                <span className={styles.nodeName}>지상 예비시설·분산된 핵심 연산</span>
                <span className={styles.nodeState}>{storm ? "서비스를 넘겨받음" : "대기"}</span>
              </div>
              <span className={styles.link} data-state={storm ? "ok" : "standby"} />
            </div>
          ) : null}
        </div>

        <div className={styles.bus} data-state={linkState}>
          <span>{flowing ? "연산 자원 공급" : "연산 자원 끊김"}</span>
        </div>

        <div className={styles.chains}>
          {CHAINS.map((c) => (
            <div key={c.id} className={styles.chain}>
              <span className={styles.link} data-state={linkState} />
              <div className={styles.node} data-state={linkState}>
                <span className={styles.nodeName}>{c.service}</span>
                <span className={styles.nodeState}>{c.serviceState[mode]}</span>
              </div>
              <span className={styles.link} data-state={linkState} />
              <div className={styles.node} data-state={linkState} data-end="true">
                <span className={styles.nodeName}>{c.end}</span>
                <span className={styles.nodeState}>{c.endState[mode]}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <p className={styles.narr} aria-live="polite">
        {DEP_TEXT[mode]}
      </p>
      <p className={styles.src}>
        개념도 · 가상 설정: 17일의 의존 구조와 정부 검토안은 2040년 지면을 위한 설정입니다. ‘정부 검토안이 적용됐다면’은
        검토안의 취지를 단순화한 그림입니다.
      </p>
    </div>
  );
}
