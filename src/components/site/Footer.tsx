import Link from "next/link";
import { SECTIONS } from "@/content/sections";
import { SITE } from "@/lib/site";
import { Logo } from "./Logo";
import styles from "./Footer.module.css";

/** 모든 페이지 하단에 "수업용 가상 신문이며 실제 사실이 아님"을 밝힌다 (과제 안내 5항). */
export function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={`wrap ${styles.inner}`}>
        <p className={styles.disclaimer} data-disclaimer>
          <strong>가상 신문 안내</strong> {SITE.disclaimer}
        </p>
        <div className={styles.row}>
          <Link href="/" className={styles.logo} aria-label={`${SITE.name} 홈`}>
            <Logo size={24} />
          </Link>
          <ul className={styles.links}>
            <li>
              <Link href="/top10/">2040 10대 뉴스</Link>
            </li>
            {SECTIONS.map((s) => (
              <li key={s.id}>
                <Link href={`/section/${s.id}/`}>{s.name}</Link>
              </li>
            ))}
          </ul>
        </div>
        <p className={styles.small}>
          {SITE.credit} · 제작 {SITE.team.join(", ")}
          <br />
          사진·그림은 직접 만든 그래픽이거나 생성형 AI로 만든 가상 이미지이며, 그 밖의 사진은 각 이미지에 출처를 밝혔습니다.
        </p>
      </div>
    </footer>
  );
}
