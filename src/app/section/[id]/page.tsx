import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ARTICLES, OPINIONS, TOP10 } from "@/content/articles";
import { SECTIONS, getSection, itemsOf } from "@/content/sections";
import { articleHref, resolveRefs } from "@/lib/refs";
import { asset } from "@/lib/site";
import { AdSlot } from "@/components/ads/AdSlot";
import { Thumb } from "@/components/cards/Thumb";
import { EconomyIndicators } from "@/components/site/EconomyIndicators";
import styles from "./section.module.css";

export function generateStaticParams() {
  return SECTIONS.map((s) => ({ id: s.id }));
}

export async function generateMetadata({ params }: PageProps<"/section/[id]">): Promise<Metadata> {
  const { id } = await params;
  const section = getSection(id);
  return section ? { title: section.name, description: section.blurb } : {};
}

export default async function SectionPage({ params }: PageProps<"/section/[id]">) {
  const { id } = await params;
  const section = getSection(id);
  if (!section) notFound();

  const idx = SECTIONS.findIndex((s) => s.id === section.id);
  const prev = SECTIONS[idx - 1];
  const next = SECTIONS[idx + 1];
  const related10 = TOP10.filter((a) => a.section === section.id);

  return (
    <div className={`wrap ${styles.page}`}>
      <header className={styles.head}>
        <h1>{section.name}</h1>
        <p>{section.blurb}</p>
      </header>

      <div className={styles.grid}>
        <div className={styles.main}>
          {section.id === "opinion" ? <OpinionList /> : <ItemList sectionId={section.id} />}
        </div>

        <aside className={styles.aside}>
          {section.id === "economy" ? <EconomyIndicators /> : null}
          {related10.length ? (
            <section className={styles.box}>
              <h2>
                이 분야의 <Link href="/top10/">2040 10대 뉴스</Link>
              </h2>
              <ol className={styles.ranks}>
                {related10.map((a) => (
                  <li key={a.slug}>
                    <Link href={articleHref(a.slug)}>
                      <b>{a.rank}</b>
                      <span>
                        {a.title}
                        {a.status === "pending" ? <em>원고 준비 중</em> : null}
                      </span>
                    </Link>
                  </li>
                ))}
              </ol>
            </section>
          ) : null}
          <AdSlot slot="section" pageKey={section.id} />
        </aside>
      </div>

      <nav className={styles.pager} aria-label="다른 섹션">
        {prev ? <Link href={`/section/${prev.id}/`}>← {prev.name}</Link> : <span />}
        {next ? <Link href={`/section/${next.id}/`}>{next.name} →</Link> : <span />}
      </nav>
    </div>
  );
}

function OpinionList() {
  return (
    <div className={styles.opinions}>
      {OPINIONS.map((a) => (
        <article key={a.slug} className={styles.opinion}>
          <Link href={articleHref(a.slug)}>
            <div className={styles.oby}>{a.byline}</div>
            <h2>{a.title}</h2>
            <p>{a.status === "pending" ? "원고 준비 중입니다." : a.summary}</p>
            <span className={styles.more}>{a.status === "pending" ? "자리 보기" : "칼럼 읽기"} →</span>
          </Link>
        </article>
      ))}
    </div>
  );
}

function ItemList({ sectionId }: { sectionId: string }) {
  const items = itemsOf(sectionId as Parameters<typeof itemsOf>[0]);
  // 개별 기사 페이지가 있는 1면 메인 기사를 섹션 맨 위에 둔다.
  const ordered = [...items.filter((i) => i.articleSlug), ...items.filter((i) => !i.articleSlug)];
  return (
    <div className={styles.items}>
      {ordered.map((item) => {
        const article = item.articleSlug ? ARTICLES.find((a) => a.slug === item.articleSlug) : undefined;
        const refs = resolveRefs(article ? article.related : (item.related ?? [])).filter((r) => !r.pending);
        return (
          <article
            key={item.id}
            id={item.id}
            className={`${styles.item} ${article ? styles.lead : ""} ${item.image ? styles.pictured : ""}`}
          >
            {item.image ? (
              <figure className={styles.figure}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={asset(item.image.src)}
                  alt={item.image.alt}
                  width={item.image.width}
                  height={item.image.height}
                  loading="lazy"
                />
                <figcaption>{item.image.caption}</figcaption>
              </figure>
            ) : null}
            {article ? (
              <Link href={articleHref(article.slug)} className={styles.thumb} tabIndex={-1} aria-hidden="true">
                <Thumb article={article} />
              </Link>
            ) : null}
            <div>
              {article ? <div className={styles.flag}>1면 기사 · 인터랙티브</div> : null}
              <h2>{article ? <Link href={articleHref(article.slug)}>{item.title}</Link> : item.title}</h2>
              <p>{item.summary}</p>
              {article ? (
                <Link href={articleHref(article.slug)} className={styles.more}>
                  기사 전문 보기 →
                </Link>
              ) : null}
              {refs.length ? (
                <ul className={styles.rel}>
                  <li className={styles.relhead}>관련기사</li>
                  {refs.map((r) => (
                    <li key={r.id}>
                      <Link href={r.href}>
                        <b>{r.label}</b> {r.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          </article>
        );
      })}
    </div>
  );
}
