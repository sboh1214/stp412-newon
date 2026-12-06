import type { ArticleBody } from "@/lib/types";
import { Prose } from "./Prose";
import styles from "./Apparatus.module.css";

/** 기사 끝의 출처 표·참고문헌·데이터 주석. 무엇이 실제 자료이고 무엇이 가상 설정인지 밝힌다. */
export function Apparatus({ body }: { body: ArticleBody }) {
  const { sources, sourceNotes, references, dataNotes } = body;
  if (!sources?.length && !references?.length && !dataNotes?.length) return null;
  return (
    <aside className={styles.apparatus} aria-label="출처와 데이터 주석">
      {sources?.length ? (
        <section>
          <h2>출처</h2>
          <p className={styles.lead}>
            본문의 번호는 아래 표와 짝을 이룹니다. ‘실제’는 2026년 12월까지 확인된 자료이고, ‘가상’은 2040년 지면을 위해
            설정한 출처입니다.
          </p>
          <div className={styles.scroll}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th scope="col">번호</th>
                  <th scope="col">주장</th>
                  <th scope="col">출처</th>
                  <th scope="col">구분</th>
                </tr>
              </thead>
              <tbody>
                {sources.map((s) => (
                  <tr key={s.n} id={`src-${s.n}`}>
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

      {references?.length ? (
        <section>
          <h2>참고자료</h2>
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

      {dataNotes?.length ? (
        <section>
          <h2>데이터 주석</h2>
          {dataNotes.map((n, i) => (
            <p key={i} className={styles.lead}>
              {n}
            </p>
          ))}
        </section>
      ) : null}
    </aside>
  );
}
