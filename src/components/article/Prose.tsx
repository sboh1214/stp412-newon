import type { Block } from "@/lib/types";
import { asset } from "@/lib/site";
import { RichText } from "./RichText";
import styles from "./Prose.module.css";

interface ProseProps {
  blocks: Block[];
  /** 본문의 [n] 을 출처 각주 링크로 바꾼다 */
  footnotes?: boolean;
  /** 오피니언은 명조(serif)로 구별한다 */
  serif?: boolean;
  /** 좁은 단(스크롤리 단계 등) 안에 넣을 때 폭 제한을 푼다 */
  flush?: boolean;
}

/** Block[] 본문을 그리는 공용 컴포넌트. 기사 글은 모두 이 컴포넌트로 그린다. */
export function Prose({ blocks, footnotes = false, serif = false, flush = false }: ProseProps) {
  return (
    <div className={[styles.prose, serif ? styles.serif : "", flush ? styles.flush : ""].join(" ")}>
      {blocks.map((b, i) => (
        <BlockView key={i} block={b} footnotes={footnotes} />
      ))}
    </div>
  );
}

function BlockView({ block, footnotes }: { block: Block; footnotes: boolean }) {
  switch (block.type) {
    case "p":
      return (
        <p>
          <RichText text={block.text} footnotes={footnotes} />
        </p>
      );
    case "h2":
      return <h2>{block.text}</h2>;
    case "h3":
      return <h3>{block.text}</h3>;
    case "quote":
      return (
        <blockquote>
          <p>
            <RichText text={block.text} footnotes={footnotes} />
          </p>
          {block.cite ? <cite>{block.cite}</cite> : null}
        </blockquote>
      );
    case "list":
      return (
        <ul>
          {block.items.map((it, i) => (
            <li key={i}>
              <RichText text={it} footnotes={footnotes} />
            </li>
          ))}
        </ul>
      );
    case "table":
      return (
        <figure className={styles.tableWrap}>
          <div className={styles.tableScroll}>
            <table>
              <thead>
                <tr>
                  {block.head.map((h, i) => (
                    <th key={i} scope="col">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {block.rows.map((row, r) => (
                  <tr key={r}>
                    {row.map((cell, c) =>
                      c === 0 ? (
                        <th key={c} scope="row">
                          {cell}
                        </th>
                      ) : (
                        <td key={c} data-label={block.head[c]}>
                          {cell}
                        </td>
                      ),
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {block.caption ? <figcaption>{block.caption}</figcaption> : null}
        </figure>
      );
    case "image":
      return (
        <figure className={styles.image}>
          {/* 정적 내보내기라 next/image 최적화를 쓰지 않는다 */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={asset(block.src)} alt={block.alt} width={block.width} height={block.height} loading="lazy" />
          <figcaption>{block.caption}</figcaption>
        </figure>
      );
    case "note":
      return <p className={styles.note}>{block.text}</p>;
  }
}
