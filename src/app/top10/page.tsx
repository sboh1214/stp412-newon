import type { Metadata } from "next";
import Link from "next/link";
import { TOP10, getArticle } from "@/content/articles";
import { TOP10_POLL, YEAR_EVENTS } from "@/content/home";
import { AdSlot } from "@/components/ads/AdSlot";
import { Poll } from "@/components/poll/Poll";
import { Top10Explorer } from "@/components/top10/Top10Explorer";
import styles from "./top10.module.css";

export const metadata: Metadata = {
  title: "2040 10대 뉴스",
  description: "NEW:ON 편집국이 고른 2040년 10대 뉴스. 순위와 요약, 연간 타임라인, 분야별 필터, 독자 투표.",
};

export default function Top10Page() {
  const events = [...YEAR_EVENTS].sort((a, b) => a.order - b.order);
  return (
    <div className={`wrap ${styles.page}`}>
      <header className={styles.head}>
        <div className={styles.kicker}>연말 특집</div>
        <h1>
          2040 <span>10대 뉴스</span>
        </h1>
        <p>
          유령 국민과 연금런이 흔든 정치, 백두산 분화, 그리고 핵융합과 달기지까지. NEW:ON 편집국이 사건의 중요도와 주제의
          흐름을 따져 고른 2040년의 열 가지 뉴스입니다.
        </p>
      </header>

      <div className={styles.grid}>
        <section aria-labelledby="t10-list">
          <h2 id="t10-list" className={styles.h2}>
            순위와 요약
          </h2>
          <Top10Explorer articles={TOP10} />
        </section>

        <aside className={styles.aside}>
          <section aria-labelledby="t10-year">
            <h2 id="t10-year" className={styles.h2}>
              2040년 타임라인
            </h2>
            <ol className={styles.timeline}>
              {events.map((e, i) => {
                const a = getArticle(e.slug);
                return (
                  <li key={i}>
                    <time>{e.date}</time>
                    <Link href={`/article/${e.slug}/`}>
                      {e.text}
                      {a ? <b>10대 뉴스 {a.rank}</b> : null}
                    </Link>
                  </li>
                );
              })}
            </ol>
            <p className={styles.note}>각 기사 본문에 나온 날짜만 옮겼습니다. 모두 2040년 지면을 위한 가상 설정입니다.</p>
          </section>
          <AdSlot slot="top10" />
        </aside>
      </div>

      <section className={styles.poll} aria-label="관련 독자 투표">
        <Poll poll={TOP10_POLL} />
      </section>
    </div>
  );
}
