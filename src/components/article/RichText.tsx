import { Fragment } from "react";

/**
 * 본문 인라인 표기 렌더러.
 *   **굵게** → <strong>
 *   [3]      → 원고의 출처 각주 번호. 신문 기사 본문에는 각주를 달지 않으므로 화면에는 그리지 않는다
 *              (출처는 기사 끝의 '출처·참고자료' 버튼으로 본다).
 */
export function RichText({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*|\[\d+\])/g);
  return (
    <>
      {parts.map((part, i) => {
        if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
          return <strong key={i}>{part.slice(2, -2)}</strong>;
        }
        if (/^\[\d+\]$/.test(part)) return null;
        return <Fragment key={i}>{part}</Fragment>;
      })}
    </>
  );
}
