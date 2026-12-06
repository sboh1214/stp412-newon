import styles from "./Logo.module.css";

/**
 * 제호 NEW:ON. New + On, "새로운 시대의 변화를 켜는 언론사".
 * 가운데 콜론은 전원 스위치처럼 켜진 두 점으로 그린다.
 */
export function Logo({ size = 34 }: { size?: number }) {
  return (
    <span className={styles.logo} style={{ fontSize: size }}>
      NEW
      <span className={styles.colon} aria-hidden="true">
        <i />
        <i />
      </span>
      <span className={styles.on}>ON</span>
    </span>
  );
}
