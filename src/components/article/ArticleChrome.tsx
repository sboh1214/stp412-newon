import Link from "next/link";
import type { ReactNode } from "react";
import type { ArticleBody, ArticleMeta } from "@/lib/types";
import { getSection } from "@/content/sections";
import { SITE, asset } from "@/lib/site";
import { AdSlot } from "@/components/ads/AdSlot";
import { SourcesPopup } from "./SourcesPopup";
import { RelatedList } from "./RelatedList";
import styles from "./ArticleChrome.module.css";

/**
 * 개별 기사 페이지의 공통 틀: 머리(분류·제목·부제·바이라인·대표 이미지) → 본문(children)
 * → 출처·참고자료 버튼(팝업) → 관련기사. 본문은 각 기사 폴더의 Article 컴포넌트가 그린다.
 */
export function ArticleChrome({ meta, body, children }: { meta: ArticleMeta; body: ArticleBody; children: ReactNode }) {
  const section = getSection(meta.section);
  const opinion = meta.kind === "opinion";
  return (
    <article className={`${styles.article} ${opinion ? styles.opinion : ""}`}>
      <header className={`wrap ${styles.head}`}>
        <div className={styles.kicker}>
          {meta.kind === "top10" ? (
            <>
              <Link href="/top10/" className={styles.rank}>
                2040 10대 뉴스 <b>{meta.rank}</b>
              </Link>
              <span>{meta.category}</span>
            </>
          ) : (
            <Link href={`/section/${meta.section}/`} className={styles.sec}>
              {section?.name}
            </Link>
          )}
        </div>
        <h1 className={styles.title}>{meta.title}</h1>
        {meta.subtitle ? <p className={styles.deck}>{meta.subtitle}</p> : null}
        <div className={styles.by}>
          <span>{meta.byline}</span>
          <time dateTime={SITE.issueDate}>{SITE.issueDateLabel}</time>
        </div>
        {meta.cover && meta.status === "published" ? (
          <figure className={styles.cover}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={asset(meta.cover.src)} alt={meta.cover.alt} width={meta.cover.width} height={meta.cover.height} />
            {meta.cover.caption ? <figcaption>{meta.cover.caption}</figcaption> : null}
          </figure>
        ) : null}
      </header>

      <div className={`wrap ${styles.body}`}>
        {children}
        <SourcesPopup body={body} />
        {meta.status === "published" ? (
          <div className={styles.ad}>
            <AdSlot slot="article" pageKey={meta.slug} />
          </div>
        ) : null}
        <RelatedList ids={meta.related} />
      </div>
    </article>
  );
}
