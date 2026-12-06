"use client";

import Link from "next/link";
import { useState } from "react";
import type { ArticleMeta } from "@/lib/types";
import styles from "./Top10Explorer.module.css";

/** 분야 묶음. 10대 뉴스 배치 순서(정치·사회 → 한반도 → 과학기술 → 생활 → 문화)를 그대로 따른다. */
const GROUPS: { key: string; label: string; match: (c: string) => boolean }[] = [
  { key: "all", label: "전체", match: () => true },
  { key: "politics", label: "정치·사회", match: (c) => c === "정치·사회" },
  { key: "korea", label: "한반도", match: (c) => c === "한반도" },
  { key: "science", label: "과학기술", match: (c) => c.startsWith("과학기술") },
  { key: "life", label: "생활·문화", match: (c) => c === "생활" || c === "문화" },
];

export function Top10Explorer({ articles }: { articles: ArticleMeta[] }) {
  const [group, setGroup] = useState("all");
  const active = GROUPS.find((g) => g.key === group) ?? GROUPS[0];
  const shown = articles.filter((a) => active.match(a.category ?? ""));

  return (
    <div>
      <div className={styles.filters} role="group" aria-label="분야별 필터">
        {GROUPS.map((g) => (
          <button key={g.key} type="button" aria-pressed={g.key === group} onClick={() => setGroup(g.key)}>
            {g.label}
          </button>
        ))}
      </div>
      <ol className={styles.list}>
        {shown.map((a) => (
          <li key={a.slug} className={a.status === "pending" ? styles.pending : undefined}>
            <Link href={`/article/${a.slug}/`}>
              <span className={styles.rank}>{a.rank}</span>
              <span className={styles.body}>
                <span className={styles.cat}>{a.category}</span>
                <span className={styles.title}>{a.title}</span>
                <span className={styles.sum}>{a.status === "pending" ? "원고 준비 중입니다." : a.summary}</span>
                <span className={styles.by}>{a.byline}</span>
              </span>
            </Link>
          </li>
        ))}
      </ol>
      <p className={styles.count} role="status">
        {active.label} {shown.length}건
      </p>
    </div>
  );
}
