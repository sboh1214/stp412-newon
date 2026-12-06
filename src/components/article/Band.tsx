import type { ReactNode } from "react";
import styles from "./Band.module.css";

/**
 * 기사 안의 넓은 구획(계산기·시뮬레이터·투표 등)을 감싸는 띠.
 * tone="card" 는 옅은 회색 바탕 상자.
 */
export function Band({
  id,
  kicker,
  title,
  description,
  tone = "plain",
  children,
}: {
  id?: string;
  kicker?: string;
  title?: string;
  description?: string;
  tone?: "plain" | "card";
  children: ReactNode;
}) {
  return (
    <section id={id} className={styles.band}>
      {kicker ? <div className={styles.kicker}>{kicker}</div> : null}
      {title ? <h2 className={styles.title}>{title}</h2> : null}
      {description ? <p className={styles.desc}>{description}</p> : null}
      <div className={tone === "card" ? styles.card : undefined}>{children}</div>
    </section>
  );
}
