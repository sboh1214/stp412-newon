"use client";

import { useId, useRef } from "react";
import type { ArticleBody } from "@/lib/types";
import { Prose } from "./Prose";
import styles from "./SourcesPopup.module.css";

/**
 * 출처·참고자료 버튼과 팝업.
 * 신문 기사 본문에는 각주나 출처 표를 늘어놓지 않으므로, 기사 끝에 작은 버튼만 두고
 * 누르면 팝업으로 출처 표·참고자료를 보여 준다. 출처가 없는 기사에는 버튼을 그리지 않는다.
 */
export function SourcesPopup({ body }: { body: ArticleBody }) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const { sources, sourceNotes, references, sourceBlocks } = body;
  if (!sources?.length && !references?.length && !sourceBlocks?.length) return null;

  const count = (sources?.length ?? 0) + (references?.length ?? 0);

  return (
    <div className={styles.wrap}>
      <button type="button" className={styles.open} aria-haspopup="dialog" onClick={() => ref.current?.showModal()}>
        <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
          <path d="M3 2.5h7l3 3v8H3z M10 2.5v3h3 M5.5 8h5 M5.5 10.5h5" />
        </svg>
        출처·참고자료
        {count ? <span className={styles.count}>{count}</span> : null}
      </button>

      <dialog
        ref={ref}
        className={styles.dialog}
        aria-labelledby={titleId}
        onClick={(e) => {
          // 바깥(배경)을 누르면 닫는다
          if (e.target === ref.current) ref.current?.close();
        }}
      >
        <div className={styles.panel}>
          <header className={styles.head}>
            <h2 id={titleId}>출처·참고자료</h2>
            <button type="button" className={styles.close} aria-label="닫기" onClick={() => ref.current?.close()}>
              <svg viewBox="0 0 12 12" aria-hidden="true" focusable="false">
                <path d="M2 2l8 8M10 2l-8 8" />
              </svg>
            </button>
          </header>

          <div className={styles.content}>
            <p className={styles.lead}>
              ‘실제’는 2026년 12월까지 확인된 자료이고, ‘가상’은 2040년 지면을 위해 설정한 출처입니다.
            </p>

            {sources?.length ? (
              <section>
                <div className={styles.scroll}>
                  <table className={styles.table}>
                    <thead>
                      <tr>
                        <th scope="col">번호</th>
                        <th scope="col">내용</th>
                        <th scope="col">출처</th>
                        <th scope="col">구분</th>
                      </tr>
                    </thead>
                    <tbody>
                      {sources.map((s) => (
                        <tr key={s.n}>
                          <th scope="row">{s.n}</th>
                          <td>{s.claim}</td>
                          <td>
                            {s.source}
                            {s.links?.map((l, i) => (
                              <span key={i}>
                                {i > 0 || s.source ? " · " : ""}
                                <a href={l.href} target="_blank" rel="noreferrer noopener">
                                  {l.label}
                                </a>
                              </span>
                            ))}
                          </td>
                          <td>
                            <span className={s.kind.startsWith("실제") ? styles.real : styles.fict}>{s.kind}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {sourceNotes?.length ? <Prose blocks={sourceNotes} flush /> : null}
              </section>
            ) : null}

            {sourceBlocks?.length ? (
              <section>
                <Prose blocks={sourceBlocks.filter((b) => b.type !== "h2")} flush />
              </section>
            ) : null}

            {references?.length ? (
              <section>
                <h3>참고자료</h3>
                <p className={styles.lead}>2040년을 상상하는 근거로 삼은 실제 자료입니다.</p>
                <ul className={styles.refs}>
                  {references.map((r, i) => (
                    <li key={i}>
                      <a href={r.href} target="_blank" rel="noreferrer noopener">
                        {r.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
          </div>
        </div>
      </dialog>
    </div>
  );
}
