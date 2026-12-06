"use client";

import { useState } from "react";
import {
  choices,
  deleteSteps,
  flowSteps,
  places,
  receiptTargets,
  sampleRecords,
  type Choice,
  type Fact,
  type FactKind,
  type StepKey,
} from "./column";
import styles from "./column.module.css";

/** 참고 자료 표의 구분을 그림에서도 같은 말로 적는다. */
const KIND_LABEL: Record<FactKind, string> = {
  real: "실제 자료",
  fiction: "2040년 가상 설정",
  claim: "칼럼의 주장",
};

function FactLine({ fact }: { fact: Fact }) {
  return (
    <p className={styles.fact}>
      <span className={`${styles.kind} ${styles[fact.kind] ?? ""}`}>
        {KIND_LABEL[fact.kind]}
        {fact.source ? ` · ${fact.source}` : ""}
      </span>
      {fact.text}
    </p>
  );
}

/** 사진 한 장 그림. 남아 있으면 채운 사진, 확인됐으면 점선 빈 틀, 확인 항목이 없으면 회색 사진. */
function PhotoIcon({ state }: { state: "left" | "done" | "none" }) {
  const stroke = state === "left" ? "var(--warn)" : state === "done" ? "var(--mute)" : "var(--soft)";
  return (
    <svg className={styles.icon} viewBox="0 0 44 36" aria-hidden="true">
      <rect
        x={1.5}
        y={1.5}
        width={41}
        height={33}
        rx={3}
        fill={state === "done" ? "none" : "var(--bg)"}
        stroke={stroke}
        strokeWidth={1.5}
        strokeDasharray={state === "done" ? "4 3" : undefined}
      />
      {state === "done" ? null : (
        <>
          <circle cx={13} cy={12} r={4} fill={stroke} />
          <path d="M5 30l11-11 7 7 6-5 10 9z" fill={stroke} />
        </>
      )}
    </svg>
  );
}

const ALL_OFF: Record<StepKey, boolean> = { original: false, replicas: false, index: false, ai: false };
const ORIGINAL_ONLY: Record<StepKey, boolean> = { ...ALL_OFF, original: true };
const ALL_ON: Record<StepKey, boolean> = { original: true, replicas: true, index: true, ai: true };
const COUNT_WORD = ["없다", "한 곳", "두 곳", "세 곳", "네 곳"];

/**
 * 삽화 1. 칼럼이 든 '사진 한 장이 사는 곳' 다섯 갈래와, '지워 주세요'에 들어가야 한다고 적은 네 가지.
 * 처음에는 원본만 내린 상태로 보여 준다(칼럼: 원본 게시물을 내리는 것만으로는 삭제가 끝나지 않는다).
 */
export function WhereItLives() {
  const [on, setOn] = useState<Record<StepKey, boolean>>(ORIGINAL_ONLY);

  // 확인은 원본을 내린 다음의 일이다. 원본을 되돌리면 확인도 함께 풀리고, 확인을 켜면 원본도 내린 것으로 본다.
  const toggle = (key: StepKey) =>
    setOn((prev) => {
      if (key === "original") return prev.original ? ALL_OFF : ORIGINAL_ONLY;
      return { ...prev, original: true, [key]: !prev[key] };
    });

  const tracked = places.filter((p) => p.step);
  const left = tracked.filter((p) => !on[p.step as StepKey]).length;
  const onlyOriginal = on.original && left === tracked.length - 1;

  let summary: string;
  if (!on.original) summary = "아직 아무것도 지우지 않았다. 사진은 칼럼이 짚은 네 곳 모두에 남아 있다.";
  else if (left === 0) summary = "원본을 내리고 칼럼이 든 세 가지를 모두 확인했다. 여기까지가 칼럼이 말하는 ‘지웠다’다.";
  else if (onlyOriginal) summary = "원본만 내렸다. 네 곳 가운데 세 곳에 사진이 아직 남아 있다.";
  else summary = `네 곳 가운데 ${COUNT_WORD[left]}에 사진이 아직 남아 있다.`;

  return (
    <div className={styles.where}>
      <div className={styles.steps}>
        <div className={styles.colhead}>‘지워 주세요’에 들어가야 하는 것</div>
        {deleteSteps.map((s, i) => (
          <button
            key={s.key}
            type="button"
            role="switch"
            aria-checked={on[s.key]}
            className={styles.step}
            data-step={s.key}
            onClick={() => toggle(s.key)}
          >
            <span className={styles.box} aria-hidden="true" />
            <span>
              <small>{i === 0 ? "먼저" : `확인 ${i}`}</small>
              {s.label}
            </span>
          </button>
        ))}
        <div className={styles.quick}>
          <button type="button" onClick={() => setOn(ORIGINAL_ONLY)}>
            원본만 내리기
          </button>
          <button type="button" onClick={() => setOn(ALL_ON)}>
            네 가지 모두
          </button>
        </div>
        <p className={styles.summary} role="status">
          {summary}
        </p>
      </div>

      <div>
        <div className={styles.colhead}>사진 한 장이 사는 곳</div>
        <ul className={styles.places}>
          {places.map((p) => {
            const state = !p.step ? "none" : on[p.step] ? "done" : "left";
            return (
              <li key={p.key} className={styles.place} data-place={p.key} data-state={state}>
                <PhotoIcon state={state} />
                <div>
                  <div className={styles.phead}>
                    <strong>{p.name}</strong>
                    <span className={`${styles.chip} ${styles[state]}`}>
                      {state === "left" ? "남아 있음" : state === "done" ? (p.doneLabel ?? "확인됨") : "확인 항목 없음"}
                    </span>
                  </div>
                  {p.facts.map((f) => (
                    <FactLine key={f.text} fact={f} />
                  ))}
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      <p className={styles.src}>
        칼럼 내용 정리. 칼럼은 사진 한 장이 ‘수십 곳’에 산다고 썼고, 여기서는 칼럼이 든 곳을 다섯 갈래로 묶었다. 툼스톤(묘비)
        삭제(Apache Cassandra 문서)와 재학습·기계 망각(Bourtoule 외, 2019)은 실제 자료이고, ‘2040년에도 이 문제는 완전히 풀리지
        않았다’는 2040년 지면을 위한 가상 설정이다. 네 가지 항목은 필자의 주장이다.
      </p>
    </div>
  );
}

type Picks = Record<string, Choice | undefined>;

/**
 * 삽화 2. 칼럼이 제안한 '유년 기록 반환제'의 절차와, 반환일에 본인이 하는 선택을 직접 해 보는 칸.
 * 기한의 길이나 날짜처럼 칼럼에 없는 값은 넣지 않는다.
 */
export function ReturnFlow() {
  const [picks, setPicks] = useState<Picks>({});
  const deleted = sampleRecords.filter((r) => picks[r.key] === "delete");
  const picked = sampleRecords.filter((r) => picks[r.key]).length;

  return (
    <div className={styles.flowwrap}>
      <p className={styles.proposal}>
        <span className={styles.kind}>칼럼의 제안</span>
        시행 중인 제도가 아니라 필자가 제안한 절차다.
      </p>
      <ol className={styles.flow}>
        {flowSteps.map((s, i) => (
          <li key={s.title}>
            <span className={styles.num} aria-hidden="true">
              {i + 1}
            </span>
            <strong>{s.title}</strong>
            <p>{s.text}</p>
          </li>
        ))}
      </ol>

      <div className={styles.try}>
        <div>
          <div className={styles.colhead}>반환일에 건네받은 기록 목록(예시)</div>
          {sampleRecords.map((r) => (
            <div key={r.key} className={styles.record} data-record={r.key}>
              <span id={`return-${r.key}-name`} className={styles.rname}>
                {r.name}
              </span>
              <div className={styles.seg} role="radiogroup" aria-labelledby={`return-${r.key}-name`}>
                {choices.map((c) => (
                  <label key={c.key}>
                    <input
                      type="radio"
                      name={`return-${r.key}`}
                      value={c.key}
                      checked={picks[r.key] === c.key}
                      onChange={() => setPicks((prev) => ({ ...prev, [r.key]: c.key }))}
                    />
                    <span>{c.label}</span>
                  </label>
                ))}
              </div>
            </div>
          ))}
          <button type="button" className={styles.reset} onClick={() => setPicks({})} disabled={picked === 0}>
            처음으로
          </button>
        </div>

        <div className={styles.receipt} role="status" data-receipt>
          <div className={styles.rtitle}>삭제 영수증(예시)</div>
          {deleted.length === 0 ? (
            <p className={styles.rempty}>
              {picked === 0
                ? "기록마다 ‘남김’, ‘비공개’, ‘삭제’ 가운데 하나를 골라 보세요. ‘삭제’를 고른 기록이 여기에 적힙니다."
                : "‘삭제’를 고른 기록이 없어 영수증에 적을 것이 없습니다."}
            </p>
          ) : (
            <>
              {deleted.map((r) => (
                <div key={r.key} className={styles.ritem}>
                  <strong>{r.name}</strong>
                  <ul>
                    {receiptTargets.map((t) => (
                      <li key={t}>{t}에서 뺌</li>
                    ))}
                  </ul>
                </div>
              ))}
              <p className={styles.rnote}>
                칼럼의 제안대로라면 플랫폼은 정해진 기한 안에 위 세 곳에서 기록을 빼고, 그 과정을 이 영수증에 적어 발급해야 한다.
              </p>
            </>
          )}
        </div>
      </div>

      <p className={styles.src}>
        칼럼 내용 정리. ‘유년 기록 반환제’는 필자의 제안이며 시행 중인 제도가 아니다. 기록 이름은 칼럼에 나온 기록 종류로 든
        예시이고, 영수증의 양식은 칼럼 문장을 옮겨 그린 것이다.
      </p>
    </div>
  );
}
