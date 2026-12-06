import Link from "next/link";
import { resolveRefs } from "@/lib/refs";
import styles from "./RelatedList.module.css";

/** 관련기사 내부 링크. 개별 기사마다 넣는다 (과제 안내 4-1). */
export function RelatedList({ ids, title = "관련기사" }: { ids: string[]; title?: string }) {
  const refs = resolveRefs(ids);
  if (!refs.length) return null;
  return (
    <nav className={styles.related} aria-label={title}>
      <h2>{title}</h2>
      <ul>
        {refs.map((r) => (
          <li key={r.id}>
            <Link href={r.href}>
              <span className={styles.label}>{r.label}</span>
              <span className={styles.title}>{r.title}</span>
              {r.pending ? <span className={styles.pending}>원고 준비 중</span> : null}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
