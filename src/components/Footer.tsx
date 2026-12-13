import Link from "next/link";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap in">
        <div className="top">
          <div className="stack" style={{ gap: 10, maxWidth: 460 }}>
            <span className="brand-name" style={{ color: "var(--ivory)" }}>GLOBAL FLORA</span>
            <span className="slogan">Start narrow. Build trust. Grow globally.</span>
          </div>
          <div className="links">
            <Link href="/explore">สำรวจ</Link>
            <Link href="/collections">คอลเลกชัน</Link>
            <Link href="/learn">เรียนรู้</Link>
            <Link href="/admin">หลังบ้าน</Link>
          </div>
        </div>
        <div className="bottom">
          <span>ข้อมูลสมุนไพรเพื่อการศึกษา ควรปรึกษาแพทย์ก่อนใช้ · สารเคมีให้ใช้ตามฉลาก</span>
          <span>GLOBAL FLORA seed v0.1 · 2026</span>
        </div>
      </div>
    </footer>
  );
}
