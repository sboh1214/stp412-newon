import type { ArticleMeta } from "@/lib/types";
import styles from "./Pending.module.css";

/** 원고가 아직 없는 기사 자리. 내용을 지어내지 않고 준비 중임을 밝힌다. */
export function Pending({ meta }: { meta: ArticleMeta }) {
  return (
    <div className={styles.pending} role="status">
      <strong>원고 준비 중</strong>
      <p>
        이 기사는 {meta.kind === "top10" ? `2040 10대 뉴스 ${meta.rank}위` : "오피니언"} 자리로 배치가 확정되었으며, 원고가
        들어오는 대로 게재합니다.
      </p>
      <p className={styles.by}>담당: {meta.byline}</p>
    </div>
  );
}
