import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ARTICLES, BODIES, getArticle } from "@/content/articles";
import { ARTICLE_COMPONENTS } from "@/content/articles/components";
import { ArticleChrome } from "@/components/article/ArticleChrome";
import { Pending } from "@/components/article/Pending";

export function generateStaticParams() {
  return ARTICLES.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: PageProps<"/article/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const meta = getArticle(slug);
  if (!meta) return {};
  return { title: meta.title, description: meta.summary };
}

export default async function ArticlePage({ params }: PageProps<"/article/[slug]">) {
  const { slug } = await params;
  const meta = getArticle(slug);
  if (!meta) notFound();
  const Article = ARTICLE_COMPONENTS[slug];
  const body = BODIES[slug] ?? { blocks: [] };
  return (
    <ArticleChrome meta={meta} body={body}>
      {meta.status === "pending" || !Article ? <Pending meta={meta} /> : <Article />}
    </ArticleChrome>
  );
}
