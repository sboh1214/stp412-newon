import Link from "next/link";
import styles from "./EconomyIndicators.module.css";

/**
 * 경제 섹션의 지표 판. "연금 관련 지표를 모니터링할 수 있도록" 하자는 회의 합의를 반영했다.
 * 숫자는 모두 이 지면의 기사에 나온 값(가상 설정)만 옮겼다.
 */
const ROWS: { label: string; value: string; note: string; href: string }[] = [
  { label: "코스피 시가총액 1위", value: "삼성바이오로직스", note: "삼성전자를 처음 추월", href: "/article/samsung-bio/" },
  { label: "올해 경제성장률", value: "0.6%", note: "0%대 성장 4년째", href: "/section/economy/#economy-gdp-15th" },
  { label: "명목 GDP 순위", value: "세계 15위", note: "신흥국 잇단 추월", href: "/section/economy/#economy-gdp-15th" },
  { label: "국민연금 보험료율", value: "13%", note: "2033년 인상 완료", href: "/article/pension-run/" },
  { label: "조기노령연금 신규 신청", value: "22만 2,000명", note: "1~11월, 전년의 2.2배", href: "/article/pension-run/" },
  { label: "연금 재정 적자 전환 전망", value: "2045년", note: "제8차 재정계산(2038)", href: "/article/pension-run/" },
  { label: "연금 기금 소진 전망", value: "2059년", note: "제8차 재정계산(2038)", href: "/article/pension-run/" },
];

export function EconomyIndicators() {
  return (
    <section className={styles.box} aria-labelledby="eco-ind">
      <h2 id="eco-ind">숫자로 보는 2040 경제·연금</h2>
      <dl>
        {ROWS.map((r) => (
          <div key={r.label}>
            <dt>{r.label}</dt>
            <dd>
              <Link href={r.href}>
                <strong>{r.value}</strong>
                <span>{r.note}</span>
              </Link>
            </dd>
          </div>
        ))}
      </dl>
      <p>2040년 12월 20일 기준. 이 지면의 기사에 나온 가상 수치입니다.</p>
    </section>
  );
}
