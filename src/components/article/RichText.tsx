import { Fragment } from "react";

/**
 * 본문 인라인 표기 렌더러.
 *   **굵게** → <strong>
 *   [3]      → 출처 각주 (footnotes=true 일 때만 링크로 바꾼다)
 */
export function RichText({ text, footnotes = false }: { text: string; footnotes?: boolean }) {
  const parts = text.split(/(\*\*[^*]+\*\*|\[\d+\])/g);
  return (
    <>
      {parts.map((part, i) => {
        if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
          return <strong key={i}>{part.slice(2, -2)}</strong>;
        }
        const m = /^\[(\d+)\]$/.exec(part);
        if (m && footnotes) {
          return (
            <sup key={i} className="fn">
              <a href={`#src-${m[1]}`} aria-label={`출처 ${m[1]}`}>
                {m[1]}
              </a>
            </sup>
          );
        }
        return <Fragment key={i}>{part}</Fragment>;
      })}
    </>
  );
}
