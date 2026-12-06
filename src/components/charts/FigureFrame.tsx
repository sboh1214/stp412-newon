"use client";

import { useRef, useState, type ReactNode } from "react";
import { useElementSize, type Size } from "@/lib/useElementSize";
import styles from "./FigureFrame.module.css";

interface FigureFrameProps {
  /** 그림 제목 (결론을 한 문장으로) */
  caption?: string;
  sub?: string;
  source?: string;
  /** 그림 영역 높이(px). 기본 340 */
  height?: number;
  /** data-tip 안내 칸을 보일지 여부. 기본 true */
  tips?: boolean;
  ariaLabel?: string;
  /** <svg viewBox="0 0 width height"> 안에 들어갈 SVG 요소를 돌려준다 */
  render: (size: Size) => ReactNode;
}

const TIP_IDLE = "그래프 요소를 누르면 자세한 내용이 여기에 나와요.";

/**
 * 스크롤리 밖에서 쓰는 단독 그래프 틀. 컨테이너 크기를 재서 render 에 넘기고,
 * data-tip 속성을 단 요소의 설명을 아래 안내 칸에 보여 준다.
 */
export function FigureFrame({ caption, sub, source, height = 340, tips = true, ariaLabel, render }: FigureFrameProps) {
  const [ref, size] = useElementSize<HTMLDivElement>();
  const [tip, setTip] = useState("");
  const selected = useRef<Element | null>(null);

  return (
    <figure className={styles.frame}>
      {caption ? <figcaption className={styles.cap}>{caption}</figcaption> : null}
      {sub ? <div className={styles.sub}>{sub}</div> : null}
      <div
        ref={ref}
        className={styles.fig}
        style={{ height }}
        onClick={(e) => {
          if (!tips) return;
          const el = (e.target as Element).closest("[data-tip]");
          selected.current?.classList.remove("sel");
          const text = el?.getAttribute("data-tip");
          if (el && text) {
            el.classList.add("sel");
            selected.current = el;
            setTip(text);
          } else {
            selected.current = null;
            setTip("");
          }
        }}
        onPointerOver={(e) => {
          if (!tips || e.pointerType !== "mouse") return;
          const text = (e.target as Element).closest("[data-tip]")?.getAttribute("data-tip");
          if (text) setTip(text);
        }}
        onPointerLeave={() => tips && setTip(selected.current?.getAttribute("data-tip") ?? "")}
      >
        {size.width > 0 ? (
          <svg
            viewBox={`0 0 ${size.width} ${size.height}`}
            role="img"
            aria-label={ariaLabel ?? caption}
            className={styles.svg}
          >
            {render(size)}
          </svg>
        ) : null}
      </div>
      {tips ? (
        <div className={`${styles.tip} ${tip ? "" : styles.idle}`} role="status">
          {tip || TIP_IDLE}
        </div>
      ) : null}
      {source ? <div className={styles.src}>{source}</div> : null}
    </figure>
  );
}
