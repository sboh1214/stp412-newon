"use client";

import { useState } from "react";
import type { PollDef } from "@/lib/types";
import { useLocalValue } from "@/lib/useLocalValue";
import styles from "./Poll.module.css";

/**
 * 독자 투표. 독자 참여형 여론 플랫폼(편집회의록 I-4)의 지면 구현.
 *
 * - 내 선택은 이 브라우저에만 저장한다(localStorage).
 * - 함께 보여 주는 결과는 "2040년 독자 투표 결과"라는 가상 설정값(option.base)에
 *   내 한 표를 더한 것이다. 실제 집계가 아님을 화면에 밝힌다.
 */
export function Poll({ poll, compact = false }: { poll: PollDef; compact?: boolean }) {
  const [choice, setChoice] = useLocalValue(`newon-poll-${poll.id}`);
  const [peek, setPeek] = useState(false);
  const voted = poll.options.some((o) => o.key === choice);
  const showResults = voted || peek;

  const counts = poll.options.map((o) => o.base + (o.key === choice ? 1 : 0));
  const total = counts.reduce((a, b) => a + b, 0);
  const top = Math.max(...counts);

  return (
    <section className={`${styles.poll} ${compact ? styles.compact : ""}`} aria-labelledby={`poll-${poll.id}`}>
      <div>
        <div className={styles.kicker}>독자 투표</div>
        <h3 id={`poll-${poll.id}`} className={styles.q}>
          {poll.question}
        </h3>
        {poll.description ? <p className={styles.desc}>{poll.description}</p> : null}
        <div className={styles.opts}>
          {poll.options.map((o) => (
            <button
              key={o.key}
              type="button"
              className={styles.opt}
              aria-pressed={choice === o.key}
              onClick={() => setChoice(choice === o.key ? null : o.key)}
            >
              <span className={styles.label}>{o.label}</span>
              {o.hint ? <span className={styles.hint}>{o.hint}</span> : null}
            </button>
          ))}
        </div>
        <p className={styles.note} role="status">
          {voted
            ? "투표했습니다. 같은 선택지를 다시 누르면 취소되고, 다른 선택지를 누르면 바뀝니다."
            : "한 사람당 한 표이며, 언제든 바꿀 수 있습니다."}
        </p>
      </div>

      <div className={styles.results}>
        <div className={styles.rhead}>
          <strong>2040년 독자 투표 결과</strong>
          <span className={styles.badge}>가상 설정값</span>
        </div>
        {showResults ? (
          <>
            <div className={styles.rows}>
              {poll.options.map((o, i) => {
                const pct = total ? Math.round((counts[i] / total) * 100) : 0;
                return (
                  <div key={o.key} className={`${styles.row} ${counts[i] === top ? styles.top : ""}`}>
                    <div className={styles.rlabel}>
                      <span>
                        {o.label}
                        {choice === o.key ? <em className={styles.mine}>내 선택</em> : null}
                      </span>
                      <span>
                        {pct}% <small>({counts[i].toLocaleString("ko-KR")}명)</small>
                      </span>
                    </div>
                    <div className={styles.bar}>
                      <i style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
            <p className={styles.note}>
              {total.toLocaleString("ko-KR")}명 참여 기준. 2040년 지면을 위해 설정한 가상 수치이며 실제 집계가 아닙니다. 내 선택은
              이 브라우저에만 저장됩니다.
            </p>
          </>
        ) : (
          <div className={styles.locked}>
            <p>투표하면 다른 독자들의 선택을 볼 수 있습니다.</p>
            <button type="button" className={styles.peek} onClick={() => setPeek(true)}>
              투표하지 않고 결과 보기
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
