import Link from "next/link";

export default function NotFound() {
  return (
    <div className="wrap" style={{ padding: "80px 0", textAlign: "center" }}>
      <h1 style={{ fontSize: 32, fontWeight: 800 }}>찾는 지면이 없습니다</h1>
      <p className="sm" style={{ marginTop: 12 }}>
        주소가 바뀌었거나 없는 페이지입니다.
      </p>
      <p style={{ marginTop: 20 }}>
        <Link href="/" style={{ color: "var(--deep)", fontWeight: 700 }}>
          NEW:ON 1면으로 돌아가기
        </Link>
      </p>
    </div>
  );
}
