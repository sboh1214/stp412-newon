import Link from "next/link";
import { MAIN, OPINIONS, TOP10 } from "@/content/articles";
import { HOME_POLL, POPULAR } from "@/content/home";
import { SECTIONS, itemsOf } from "@/content/sections";
import { articleHref, itemHref, resolveRefs } from "@/lib/refs";
import { AdSlot } from "@/components/ads/AdSlot";
import { Thumb } from "@/components/cards/Thumb";
import { Poll } from "@/components/poll/Poll";
import { InteractiveVideo } from "@/components/video/InteractiveVideo";
import styles from "./home.module.css";

/**
 * 1면. 기사 배치는 시의성과 사건의 중대성으로 정했다(편집회의록 I-3).
 * 톱기사는 태양폭풍으로 인한 궤도 데이터센터 마비, 보조 메인 기사 4건이 뒤따른다.
 * 독자별 개인화 배치는 하지 않는다. 모든 독자가 같은 1면을 본다(편집회의록 I-4).
 */
export default function HomePage() {
  const [lead, ...subs] = MAIN;
  const popular = resolveRefs(POPULAR);
  const newsSections = SECTIONS.filter((s) => s.id !== "opinion");

  return (
    <div className={`wrap ${styles.page}`}>
      <h1 className="sr-only">NEW:ON 1면 · 2040년 12월 20일 목요일</h1>

      <div className={styles.front}>
        <section className={styles.lead} aria-label="톱기사">
          <Link href={articleHref(lead.slug)} className={styles.leadThumb} tabIndex={-1} aria-hidden="true">
            <Thumb article={lead} />
          </Link>
          <div className={styles.leadText}>
            <div className={styles.flag}>오늘의 톱기사</div>
            <h2>
              <Link href={articleHref(lead.slug)}>{lead.title}</Link>
            </h2>
            <p>{lead.summary}</p>
          </div>
        </section>

        <section className={styles.subs} aria-label="주요 기사">
          {subs.map((a) => (
            <article key={a.slug} className={styles.sub}>
              <Link href={articleHref(a.slug)} className={styles.subThumb} tabIndex={-1} aria-hidden="true">
                <Thumb article={a} />
              </Link>
              <div>
                <div className={styles.cat}>{SECTIONS.find((s) => s.id === a.section)?.name}</div>
                <h2>
                  <Link href={articleHref(a.slug)}>{a.title}</Link>
                </h2>
                <p>{a.summary}</p>
              </div>
            </article>
          ))}
        </section>

        <aside className={styles.rail} aria-labelledby="popular">
          <h2 id="popular" className={styles.railHead}>
            많이 본 기사
          </h2>
          <ol className={styles.popular}>
            {popular.map((r, i) => (
              <li key={r.id}>
                <Link href={r.href}>
                  <b>{i + 1}</b>
                  <span>{r.title}</span>
                </Link>
              </li>
            ))}
          </ol>
          <AdSlot slot="home-rail" />
        </aside>
      </div>

      <AdSlot slot="home-top" />

      <section className={styles.block} aria-labelledby="h-top10">
        <div className={styles.blockHead}>
          <h2 id="h-top10">
            연말 특집 <span>2040 10대 뉴스</span>
          </h2>
          <Link href="/top10/">타임라인·분야별로 보기 →</Link>
        </div>
        <ol className={styles.top10}>
          {TOP10.map((a) => (
            <li key={a.slug} className={a.status === "pending" ? styles.pending : undefined}>
              <Link href={articleHref(a.slug)}>
                <b>{a.rank}</b>
                <span className={styles.t10cat}>{a.category}</span>
                <span className={styles.t10title}>{a.title}</span>
                {a.status === "pending" ? <em>원고 준비 중</em> : null}
              </Link>
            </li>
          ))}
        </ol>
      </section>

      <InteractiveVideo variant="home" />

      <section className={styles.block} aria-labelledby="h-opinion">
        <div className={styles.blockHead}>
          <h2 id="h-opinion">오피니언</h2>
          <Link href="/section/opinion/">오피니언 전체 →</Link>
        </div>
        <div className={styles.opinions}>
          {OPINIONS.map((a) => (
            <article key={a.slug}>
              <Link href={articleHref(a.slug)}>
                <div className={styles.oby}>{a.byline}</div>
                <h3>{a.title}</h3>
                <p>{a.status === "pending" ? "원고 준비 중입니다." : a.summary}</p>
              </Link>
            </article>
          ))}
        </div>
      </section>

      <section className={styles.block} aria-labelledby="h-poll">
        <h2 id="h-poll" className="sr-only">
          독자 투표
        </h2>
        <Poll poll={HOME_POLL} />
      </section>

      <section className={styles.block} aria-labelledby="h-sections">
        <div className={styles.blockHead}>
          <h2 id="h-sections">섹션별 기사</h2>
        </div>
        <div className={styles.sections}>
          {newsSections.map((s) => (
            <section key={s.id} aria-labelledby={`h-${s.id}`}>
              <h3 id={`h-${s.id}`}>
                <Link href={`/section/${s.id}/`}>{s.name}</Link>
              </h3>
              <ul>
                {itemsOf(s.id).map((item) => (
                  <li key={item.id}>
                    <Link href={itemHref(item)}>{item.title}</Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </section>

      <AdSlot slot="home-mid" />
    </div>
  );
}
