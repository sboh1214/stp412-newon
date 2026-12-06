"use client";

import { createContext, useContext, useState, type CSSProperties, type ReactNode } from "react";
import { FigureFrame } from "@/components/charts/FigureFrame";
import { HBars } from "@/components/charts/primitives";
import {
  CAL_WEEKS,
  CSAT,
  DEFAULT_PICK,
  PREPS,
  TODAY,
  UNIS,
  burdenOf,
  dayNo,
  dayOf,
  extraKinds,
  prepName,
  rangeLabel,
  scheduleOf,
  type PrepKey,
  type Uni,
  type UniKey,
} from "./data";
import styles from "./figures.module.css";

/* ───────── 지원 대학 선택(두 도구가 함께 쓴다) ───────── */

interface Apply {
  picked: UniKey[];
  toggle: (key: UniKey) => void;
  setPicked: (keys: UniKey[]) => void;
}

const ApplyContext = createContext<Apply | null>(null);

/** 준비 부담 도구와 평가 달력이 같은 '지원 대학' 선택을 나눠 쓰게 한다. */
export function ApplyProvider({ children }: { children: ReactNode }) {
  const [picked, setPicked] = useState<UniKey[]>(DEFAULT_PICK);
  const toggle = (key: UniKey) =>
    setPicked((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]));
  return <ApplyContext.Provider value={{ picked, toggle, setPicked }}>{children}</ApplyContext.Provider>;
}

function useApply(): Apply {
  const ctx = useContext(ApplyContext);
  if (!ctx) throw new Error("ApplyProvider 안에서만 쓸 수 있습니다.");
  return ctx;
}

const ALL_KEYS = UNIS.map((u) => u.key);
const names = (keys: PrepKey[]) => keys.map(prepName).join("·");

/** 대학 고르기. hints 를 켜면 '이 대학을 더하면 준비가 몇 가지 느는지'를 함께 보여 준다. */
function UniPicker({ hints = false }: { hints?: boolean }) {
  const { picked, toggle, setPicked } = useApply();
  return (
    <div className={styles.picker}>
      <div className={styles.pickHead}>
        <span className={styles.pickLabel}>
          지원 대학 <b>{picked.length}곳</b>
        </span>
        <div className={styles.presets}>
          <button type="button" onClick={() => setPicked(DEFAULT_PICK)}>
            기사 속 정군처럼
          </button>
          <button type="button" onClick={() => setPicked(ALL_KEYS)}>
            여섯 곳 모두
          </button>
          <button type="button" onClick={() => setPicked([])}>
            모두 해제
          </button>
        </div>
      </div>
      <div className={styles.chips} role="group" aria-label="지원 대학 고르기">
        {UNIS.map((u) => {
          const on = picked.includes(u.key);
          const extra = extraKinds(picked, u.key);
          return (
            <button key={u.key} type="button" className={styles.chip} aria-pressed={on} onClick={() => toggle(u.key)}>
              <span>{u.name}</span>
              {hints ? <small>{on ? `평가 ${u.needs.length}가지` : `더하면 +${extra}가지`}</small> : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ───────── 인터랙티브 1: 복수 지원 준비 부담 ───────── */

export function BurdenTool() {
  const { picked } = useApply();
  const b = burdenOf(picked);
  const saved = b.demands - b.kinds.length;

  let verdict = "지원할 대학을 골라 보세요. 대학을 더할 때마다 준비할 평가가 어떻게 늘어나는지 볼 수 있습니다.";
  if (picked.length === 1) {
    verdict = `한 곳만 지원하면 ${names(b.kinds)} ${b.kinds.length}가지를 준비하면 됩니다. 대학을 더해 보세요.`;
  } else if (picked.length > 1) {
    verdict =
      `${picked.length}곳에 지원하면 대학별 요구 ${b.demands}건을 서로 다른 평가 ${b.kinds.length}가지로 준비해야 합니다. ` +
      (b.shared.length
        ? `한 번 준비해 두 곳 이상에 쓸 수 있는 유형은 ${names(b.shared)} ${b.shared.length}가지입니다.`
        : "한 번 준비해 두 곳에 쓸 수 있는 유형이 하나도 없습니다.");
  }

  return (
    <div className={styles.tool}>
      <UniPicker hints />

      <div className={styles.kpis}>
        <div>
          <span>대학별 요구 평가</span>
          <strong>{b.demands}건</strong>
        </div>
        <div>
          <span>준비할 평가 유형</span>
          <strong>{b.kinds.length}가지</strong>
        </div>
        <div>
          <span>두 곳 이상에 통하는 유형</span>
          <strong>{b.shared.length}가지</strong>
        </div>
      </div>

      {b.demands > 0 ? (
        <div className={styles.units} aria-hidden="true">
          <div className={styles.unitRow}>
            {Array.from({ length: b.demands }, (_, i) => (
              <i key={i} className={i < b.kinds.length ? styles.unitOn : styles.unitSaved} />
            ))}
          </div>
          <div className={styles.legend}>
            <span>
              <i className={styles.unitOn} /> 따로 준비하는 평가 {b.kinds.length}
            </span>
            <span>
              <i className={styles.unitSaved} /> 겹쳐서 덜어진 준비 {saved}
            </span>
          </div>
        </div>
      ) : null}

      <p className={styles.verdict} role="status">
        {verdict}
      </p>

      <ul className={styles.rows} aria-label="평가 유형별로 요구하는 대학">
        {PREPS.map((p) => {
          const all = UNIS.filter((u) => u.needs.includes(p.key));
          const mine = all.filter((u) => picked.includes(u.key));
          const state = mine.length >= 2 ? styles.shared : mine.length === 1 ? styles.single : styles.none;
          const label = mine.length >= 2 ? `${mine.length}곳 공통` : mine.length === 1 ? "1곳만 요구" : "준비 안 해도 됨";
          return (
            <li key={p.key} className={`${styles.row} ${state}`}>
              <div className={styles.rowName}>
                <strong>{p.name}</strong>
                <span>{p.desc}</span>
              </div>
              <div className={styles.rowUnis}>
                {all.map((u) => {
                  const on = picked.includes(u.key);
                  return (
                    <span key={u.key} className={on ? styles.tagOn : styles.tagOff}>
                      {u.name}
                      {u.added === p.key ? <em>올해 강화</em> : null}
                      {on ? null : <span className="sr-only"> (고르지 않음)</span>}
                    </span>
                  );
                })}
              </div>
              <div className={styles.rowState}>{label}</div>
            </li>
          );
        })}
      </ul>

      <p className={styles.src}>
        가상 설정 · 대학별 평가 방식은 2040년 지면의 설정이고, 여섯 유형 분류는 NEW:ON이 그 설정을 정리한 것입니다. 실제 대학의
        전형과 무관합니다.
      </p>
    </div>
  );
}

/* ───────── 인터랙티브 2: 2041학년도 평가 달력 ───────── */

const DOW = ["월", "화", "수", "목", "금", "토", "일"];
const CSAT_NO = dayNo(CSAT);
const TODAY_NO = dayNo(TODAY);

/** 한 주 안에서 날짜가 겹치는 일정을 서로 다른 줄에 놓는다. */
function laneOf(week: Uni[]): Map<UniKey, number> {
  const lanes = new Map<UniKey, number>();
  const sorted = [...week].sort((a, b) => dayNo(a.from) - dayNo(b.from));
  sorted.forEach((u) => {
    let lane = 0;
    while (
      sorted.some(
        (o) => lanes.get(o.key) === lane && dayNo(o.from) <= dayNo(u.to) && dayNo(u.from) <= dayNo(o.to),
      )
    ) {
      lane += 1;
    }
    lanes.set(u.key, lane);
  });
  return lanes;
}

export function ExamCalendar() {
  const { picked, toggle } = useApply();
  const [active, setActive] = useState<UniKey | null>(null);
  const s = scheduleOf(picked);
  const clashing = new Set(s.clashes.flatMap(([a, b]) => [a.key, b.key]));
  const shown = UNIS.find((u) => u.key === active);

  return (
    <div className={styles.tool}>
      <UniPicker />

      <div className={styles.calWrap}>
        <div>
          <div className={styles.cal}>
            <div className={styles.dow} aria-hidden="true">
              {DOW.map((d, i) => (
                <span key={d} className={i >= 5 ? styles.weekend : undefined}>
                  {d}
                </span>
              ))}
            </div>
            {Array.from({ length: CAL_WEEKS }, (_, w) => {
              const events = UNIS.filter((u) => Math.floor(dayNo(u.from) / 7) === w);
              const lanes = laneOf(events);
              const laneCount = Math.max(1, ...events.map((u) => (lanes.get(u.key) ?? 0) + 1));
              const rows: CSSProperties = { gridTemplateRows: `26px repeat(${laneCount}, 44px)` };
              return (
                <div key={w} className={styles.week} style={rows}>
                  {DOW.map((_, i) => {
                    const no = w * 7 + i;
                    const day = dayOf(no);
                    const first = no === 0 || day.d === 1;
                    return (
                      <span
                        key={i}
                        aria-hidden="true"
                        className={`${styles.day} ${i >= 5 ? styles.weekend : ""} ${no === TODAY_NO ? styles.today : ""}`}
                        style={{ gridColumn: i + 1 }}
                      >
                        <b>{first ? `${day.m}/${day.d}` : day.d}</b>
                      </span>
                    );
                  })}
                  {Math.floor(CSAT_NO / 7) === w ? (
                    <span className={styles.mark} style={{ gridColumn: (CSAT_NO % 7) + 1, gridRow: 2 }}>
                      수능
                    </span>
                  ) : null}
                  {Math.floor(TODAY_NO / 7) === w ? (
                    <span className={styles.mark} style={{ gridColumn: (TODAY_NO % 7) + 1, gridRow: 2 }}>
                      오늘
                    </span>
                  ) : null}
                  {events.map((u) => {
                    const on = picked.includes(u.key);
                    const clash = clashing.has(u.key);
                    const from = dayNo(u.from) % 7;
                    const to = dayNo(u.to) % 7;
                    const long = to > from;
                    return (
                      <button
                        key={u.key}
                        type="button"
                        className={[
                          styles.evt,
                          on ? styles.evtOn : "",
                          clash ? styles.evtClash : "",
                          long ? styles.evtLong : "",
                          active === u.key ? styles.evtActive : "",
                        ].join(" ")}
                        style={{ gridColumn: `${from + 1} / ${to + 2}`, gridRow: (lanes.get(u.key) ?? 0) + 2 }}
                        aria-pressed={active === u.key}
                        aria-label={`${u.name} ${u.event}, ${rangeLabel(u)}, ${on ? "지원 대학" : "고르지 않은 대학"}${clash ? ", 날짜 겹침" : ""}`}
                        onClick={() => setActive(active === u.key ? null : u.key)}
                      >
                        <b>{u.name}</b>
                        <span>{long ? `${u.event} 2박 3일` : u.event}</span>
                      </button>
                    );
                  })}
                </div>
              );
            })}
          </div>
          <div className={styles.legend}>
            <span>
              <i className={styles.keyOn} /> 지원 대학
            </span>
            <span>
              <i className={styles.keyOff} /> 고르지 않은 대학
            </span>
            <span>
              <i className={styles.keyClash} /> 날짜 겹침
            </span>
          </div>
        </div>

        <div className={styles.side}>
          <div className={`${styles.kpis} ${styles.kpisSide}`}>
            <div>
              <span>평가장에 가는 날</span>
              <strong>{s.days}일</strong>
            </div>
            <div>
              <span>평가가 있는 주말</span>
              <strong>
                {s.weekends}
                <small> / 5번</small>
              </strong>
            </div>
            <div>
              <span>날짜 겹침</span>
              <strong className={s.clashes.length ? styles.warn : undefined}>{s.clashes.length}건</strong>
            </div>
          </div>

          <div role="status">
            {picked.length === 0 ? (
              <p className={styles.verdict}>지원할 대학을 고르면 수능 뒤 한 달의 평가 일정이 표시됩니다.</p>
            ) : s.clashes.length ? (
              s.clashes.map(([a, b]) => (
                <p key={a.key + b.key} className={`${styles.verdict} ${styles.verdictWarn}`}>
                  <b>날짜 겹침</b> {a.name} {a.event} {rangeLabel(a)} / {b.name} {b.event} {rangeLabel(b)}. 두 곳 모두 서류
                  심사를 통과해도 한 곳에만 갈 수 있습니다.
                </p>
              ))
            ) : (
              <p className={styles.verdict}>
                고른 대학의 평가는 날짜가 겹치지 않습니다. 수능 뒤 다섯 번의 주말 가운데 {s.weekends}번을 평가장에서 보냅니다.
              </p>
            )}
          </div>

          <div className={styles.detail} aria-live="polite">
            {shown ? (
              <>
                <h4>
                  {shown.name} · {shown.method}
                </h4>
                <p className={styles.when}>{rangeLabel(shown)}</p>
                <p>{shown.format}</p>
                <p>
                  <b>준비할 유형</b> {shown.needs.map(prepName).join(", ")}
                </p>
                <button type="button" className={styles.detailBtn} onClick={() => toggle(shown.key)}>
                  {picked.includes(shown.key) ? "지원 대학에서 빼기" : "지원 대학에 넣기"}
                </button>
              </>
            ) : (
              <p className={styles.idle}>달력의 일정을 누르면 그 대학의 평가 방식이 여기에 나옵니다.</p>
            )}
          </div>
        </div>
      </div>

      <p className={styles.src}>
        가상 설정 · 수능일과 대학별 평가 일정은 2040년 지면을 위해 NEW:ON이 설정한 날짜입니다. 실제 대학의 전형 일정과
        무관합니다.
      </p>
    </div>
  );
}

/* ───────── 배경 그래프: 학령인구 ───────── */

export function SchoolAgeChart() {
  return (
    <div className={styles.inline}>
      <FigureFrame
        caption="학령인구, 750만 명에서 413만 명으로"
        sub="6~21세 인구(만 명)"
        source="실제 · 통계청(2023) 장래인구추계. 2040년 값은 2023년에 내놓은 전망치"
        height={150}
        render={(size) => (
          <HBars
            size={size}
            max={750}
            unit="만"
            rows={[
              { label: "2022년", value: 750, tip: "2022년 학령인구(6~21세) 750만 명. 통계청 장래인구추계의 기준 연도 값(실제)." },
              {
                label: "2040년(전망)",
                value: 413,
                hot: true,
                tip: "2040년 413만 명. 2022년보다 337만 명(45%) 적다. 통계청이 2023년에 내놓은 전망치(실제)이며, 지면에서는 전망대로 줄었다고 가정했다.",
              },
            ]}
          />
        )}
      />
    </div>
  );
}
