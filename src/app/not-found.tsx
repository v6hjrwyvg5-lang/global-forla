import Link from "next/link";

export default function NotFound() {
  return (
    <div className="notice">
      <span className="t">ไม่พบหน้านี้</span>
      <Link href="/explore" style={{ fontFamily: "var(--ui)" }}>กลับไปหน้าสำรวจ →</Link>
    </div>
  );
}
