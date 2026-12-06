import { ARTICLES } from "@/content/articles";
import { SECTION_ITEMS, getSection } from "@/content/sections";
import type { ArticleMeta, SectionItem } from "@/lib/types";

export interface ResolvedRef {
  id: string;
  title: string;
  summary: string;
  href: string;
  /** 목록에 붙이는 라벨. 예: "10대 뉴스 3", "사회", "오피니언" */
  label: string;
  pending: boolean;
}

export function articleHref(slug: string): string {
  return `/article/${slug}/`;
}

/** 섹션 기사(헤드라인+요약)는 섹션 인덱스 안의 해당 위치로 연결한다. */
export function itemHref(item: SectionItem): string {
  return item.articleSlug ? articleHref(item.articleSlug) : `/section/${item.section}/#${item.id}`;
}

export function articleLabel(a: ArticleMeta): string {
  if (a.kind === "top10") return `10대 뉴스 ${a.rank}`;
  if (a.kind === "opinion") return "오피니언";
  return getSection(a.section)?.name ?? "";
}

/** 관련기사 참조(기사 slug 또는 섹션 기사 id)를 링크 정보로 바꾼다. */
export function resolveRef(id: string): ResolvedRef | undefined {
  const a = ARTICLES.find((x) => x.slug === id);
  if (a) {
    return {
      id,
      title: a.title,
      summary: a.summary,
      href: articleHref(a.slug),
      label: articleLabel(a),
      pending: a.status === "pending",
    };
  }
  const item = SECTION_ITEMS.find((x) => x.id === id);
  if (item) {
    return {
      id,
      title: item.title,
      summary: item.summary,
      href: itemHref(item),
      label: getSection(item.section)?.name ?? "",
      pending: false,
    };
  }
  return undefined;
}

export function resolveRefs(ids: string[]): ResolvedRef[] {
  return ids.map(resolveRef).filter((r): r is ResolvedRef => Boolean(r));
}
