import Link from "next/link";
import { SECTIONS } from "@/content/sections";
import { SITE } from "@/lib/site";
import { Logo } from "./Logo";
import styles from "./Header.module.css";

export function Header() {
  return (
    <header className={styles.header}>
      <div className={`wrap ${styles.top}`}>
        <time className={styles.date} dateTime={SITE.issueDate}>
          {SITE.issueDateLabel}
        </time>
        <Link href="/" className={styles.logo} aria-label={`${SITE.name} 홈`}>
          <Logo />
        </Link>
        <span className={styles.tagline}>{SITE.tagline}</span>
      </div>
      <nav className={styles.nav} aria-label="섹션">
        <ul className={`wrap ${styles.list}`}>
          <li>
            <Link href="/top10/" className={styles.special}>
              2040 10대 뉴스
            </Link>
          </li>
          {SECTIONS.map((s) => (
            <li key={s.id}>
              <Link href={`/section/${s.id}/`}>{s.name}</Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
