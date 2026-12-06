"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import type { Block } from "@/lib/types";
import { Prose } from "@/components/article/Prose";
import { useElementSize, type Size } from "@/lib/useElementSize";
import styles from "./Scrolly.module.css";

export interface ScrollyFigure {
  /** 아래 칩(단계 이동 버튼)에 쓰는 짧은 이름. 예: "신청자" */
  label: string;
  /** 그림 제목 (결론을 한 문장으로) */
  caption: string;
  /** 단위·범례 등 보조 설명 */
  sub?: string;
  /** 자료 출처와 실제/가상 구분 */
  source?: string;
  /**
   * 그림을 그린다. 반환값은 <svg viewBox="0 0 width height"> 안에 들어갈 SVG 요소다.
   * data-tip="설명" 속성을 단 요소는 누르거나 올리면 설명이 아래 안내 칸에 나온다.
   */
  render: (size: Size) => ReactNode;
}

interface ScrollyProps {
  /** steps[i] 의 글이 화면 가운데에 오면 figures[i] 가 보인다. 길이가 같아야 한다. */
  steps: Block[][];
  figures: ScrollyFigure[];
  footnotes?: boolean;
}

const TIP_IDLE = "그래프 요소를 누르면 자세한 내용이 여기에 나와요.";

/**
 * 스크롤 스토리 엔진: 왼쪽 글, 오른쪽 고정 그래프.
 * 글을 읽어 내려가면 그래프가 단계별로 바뀐다. 760px 아래에서는 그래프가 위에 붙는다.
 */
export function Scrolly({ steps, figures, footnotes = false }: ScrollyProps) {
  const [cur, setCur] = useState(0);
  const [tip, setTip] = useState("");
  const [figRef, size] = useElementSize<HTMLDivElement>();
  const stepRefs = useRef<(HTMLElement | null)[]>([]);
  const chipRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const figwrapRef = useRef<HTMLDivElement>(null);
  const lockUntil = useRef(0);
  const selected = useRef<Element | null>(null);
  const curRef = useRef(0);

  const go = useCallback(
    (index: number, scroll: boolean) => {
      const i = Math.max(0, Math.min(figures.length - 1, index));
      if (i !== curRef.current) {
        setTip("");
        selected.current = null;
      }
      curRef.current = i;
      setCur(i);
      chipRefs.current[i]?.scrollIntoView({ block: "nearest", inline: "nearest" });
      if (scroll) {
        lockUntil.current = performance.now() + 900;
        const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
        const step = stepRefs.current[i];
        const wrap = figwrapRef.current;
        if (step && wrap && window.matchMedia("(max-width: 760px)").matches) {
          // 좁은 화면에서는 그래프가 화면 위쪽에 붙어 있으므로, 글이 그래프 바로 아래에서 시작하도록 맞춘다.
          // (가운데 정렬로 옮기면 글이 고정된 그래프 뒤로 숨는다.)
          const top = step.getBoundingClientRect().top + window.scrollY - wrap.offsetHeight + 10;
          window.scrollTo({ top, behavior });
        } else {
          step?.scrollIntoView({ behavior, block: "center" });
        }
      }
    },
    [figures.length],
  );

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        if (performance.now() < lockUntil.current) return;
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const i = Number((e.target as HTMLElement).dataset.step);
          if (i !== curRef.current) go(i, false);
        }
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    stepRefs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, [go, steps.length]);

  const pickTip = (target: EventTarget | null): string | null => {
    const el = (target as Element | null)?.closest?.("[data-tip]");
    const text = el?.getAttribute("data-tip");
    return text ? text : null;
  };

  const fig = figures[cur];

  return (
    <div className={styles.scrolly}>
      <div className={styles.steps}>
        {steps.map((blocks, i) => (
          <section
            key={i}
            ref={(el) => {
              stepRefs.current[i] = el;
            }}
            data-step={i}
            className={`${styles.step} ${i === cur ? styles.on : ""}`}
            onClick={() => i !== cur && go(i, false)}
          >
            <Prose blocks={blocks} footnotes={footnotes} flush />
          </section>
        ))}
      </div>

      <div
        ref={figwrapRef}
        className={styles.figwrap}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") {
            go(cur - 1, true);
            e.preventDefault();
          } else if (e.key === "ArrowRight") {
            go(cur + 1, true);
            e.preventDefault();
          }
        }}
      >
        <div aria-live="polite">
          <div className={styles.cap}>{fig.caption}</div>
          {fig.sub ? <div className={styles.sub}>{fig.sub}</div> : null}
        </div>
        <div
          ref={figRef}
          className={styles.fig}
          onClick={(e) => {
            const el = (e.target as Element).closest("[data-tip]");
            selected.current?.classList.remove("sel");
            const text = pickTip(e.target);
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
            if (e.pointerType !== "mouse") return;
            const text = pickTip(e.target);
            if (text) setTip(text);
          }}
          onPointerLeave={() => setTip(selected.current?.getAttribute("data-tip") ?? "")}
        >
          {size.width > 0 && size.height > 0 ? (
            <svg
              key={cur}
              viewBox={`0 0 ${size.width} ${size.height}`}
              role="img"
              aria-label={fig.caption}
              className={styles.svg}
            >
              {fig.render(size)}
            </svg>
          ) : null}
        </div>
        <div className={`${styles.tip} ${tip ? "" : styles.idle}`} role="status">
          {tip || TIP_IDLE}
        </div>
        {fig.source ? <div className={styles.src}>{fig.source}</div> : null}
        <div className={styles.nav}>
          <button
            type="button"
            className={styles.pn}
            aria-label="이전 그래프"
            disabled={cur === 0}
            onClick={() => go(cur - 1, true)}
          >
            ‹
          </button>
          <div className={styles.chips}>
            {figures.map((f, i) => (
              <button
                key={i}
                type="button"
                ref={(el) => {
                  chipRefs.current[i] = el;
                }}
                aria-current={i === cur}
                onClick={() => go(i, true)}
              >
                {i + 1} {f.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            className={styles.pn}
            aria-label="다음 그래프"
            disabled={cur === figures.length - 1}
            onClick={() => go(cur + 1, true)}
          >
            ›
          </button>
        </div>
      </div>
    </div>
  );
}
