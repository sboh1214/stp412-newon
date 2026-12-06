import type { ArticleMeta } from "@/lib/types";
import { asset } from "@/lib/site";
import { CoverArt } from "./CoverArt";

/** 기사 대표 그림: 대표 이미지가 있으면 이미지, 없으면 표지 그래픽. */
export function Thumb({ article }: { article: ArticleMeta }) {
  if (article.cover) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={asset(article.cover.src)}
        alt=""
        width={article.cover.width}
        height={article.cover.height}
        loading="lazy"
        style={{ display: "block", width: "100%", height: "100%", objectFit: "cover" }}
      />
    );
  }
  return <CoverArt seed={article.slug} muted={article.status === "pending"} />;
}
