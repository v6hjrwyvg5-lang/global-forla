"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { api, useApp } from "./Providers";

const NAV: [string, string][] = [
  ["/", "หน้าแรก"],
  ["/explore", "สำรวจ"],
  ["/collections", "คอลเลกชัน"],
  ["/learn", "เรียนรู้"],
];

export default function Header() {
  const path = usePathname();
  const router = useRouter();
  const { user, saved } = useApp();
  const isOn = (href: string) => (href === "/" ? path === "/" : path.startsWith(href) || (href === "/explore" && path.startsWith("/plants")));
  const items: [string, string][] = user && (user.role === "editor" || user.role === "admin") ? [...NAV, ["/admin", "หลังบ้าน"]] : NAV;

  async function logout() {
    await api("/api/auth/logout", "POST").catch(() => {});
    router.push("/");
    router.refresh();
  }

  return (
    <header className="site-header">
      <div className="wrap bar">
        <Link href="/" className="brand">
          <span className="brand-mark"><span /></span>
          <span className="brand-text">
            <span className="brand-name">GLOBAL FLORA</span>
            <span className="brand-sub">BOTANICAL KNOWLEDGE</span>
          </span>
        </Link>
        <nav className="nav" aria-label="เมนูหลัก">
          {items.map(([href, label]) => (
            <Link key={href} href={href} aria-current={isOn(href) ? "page" : undefined}>
              <span>{label}</span>
              {href === "/collections" && saved.size > 0 && <span className="count">{saved.size}</span>}
            </Link>
          ))}
          <span className="nav-sep" aria-hidden />
          {user ? (
            <>
              <span className="user" title={user.email}>{user.name}</span>
              <button className="nav-btn" onClick={logout}>ออกจากระบบ</button>
            </>
          ) : (
            <Link href={"/login?next=" + encodeURIComponent(path)} aria-current={path === "/login" ? "page" : undefined}>เข้าสู่ระบบ</Link>
          )}
        </nav>
      </div>
    </header>
  );
}
