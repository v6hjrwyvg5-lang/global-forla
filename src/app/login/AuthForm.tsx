"use client";
import Link from "next/link";
import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { api } from "@/components/Providers";

export default function AuthForm({ mode }: { mode: "login" | "register" }) {
  const sp = useSearchParams();
  const raw = sp.get("next") || "/";
  const next = raw.startsWith("/") && !raw.startsWith("//") ? raw : "/";
  const [f, setF] = useState({ name: "", email: "", password: "" });
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const reg = mode === "register";

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    setBusy(true);
    try {
      await api(reg ? "/api/auth/register" : "/api/auth/login", "POST", f);
      // full navigation so the layout re-reads the session
      window.location.assign(next);
    } catch (e) {
      setErr((e as Error).message);
      setBusy(false);
    }
  }

  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: e.target.value });
  return (
    <section className="auth">
      <div className="stack" style={{ gap: 10 }}>
        <div className="eyebrow">{reg ? "JOIN" : "SIGN IN"}</div>
        <h1 className="h1-page">{reg ? "สมัครสมาชิก" : "เข้าสู่ระบบ"}</h1>
        <p className="body-2">{reg ? "บันทึกพืชที่สนใจและโน้ตส่วนตัว ซิงก์ได้ทุกอุปกรณ์" : "เข้าสู่ระบบเพื่อใช้คอลเลกชันและระบบผู้ดูแลข้อมูล"}</p>
      </div>
      <form onSubmit={submit}>
        {reg && (
          <label className="field">
            <span>ชื่อที่แสดง</span>
            <input required maxLength={80} value={f.name} onChange={set("name")} autoComplete="name" />
          </label>
        )}
        <label className="field">
          <span>อีเมล</span>
          <input required type="email" value={f.email} onChange={set("email")} autoComplete="email" />
        </label>
        <label className="field">
          <span>รหัสผ่าน{reg ? " (อย่างน้อย 8 ตัวอักษร)" : ""}</span>
          <input required type="password" minLength={reg ? 8 : undefined} value={f.password} onChange={set("password")} autoComplete={reg ? "new-password" : "current-password"} />
        </label>
        {err && <span className="err" role="alert">{err}</span>}
        <button className="btn" disabled={busy} type="submit">{busy ? "กำลังดำเนินการ…" : reg ? "สมัครสมาชิก" : "เข้าสู่ระบบ"}</button>
        <span style={{ fontFamily: "var(--ui)", fontSize: 14, color: "var(--sage)" }}>
          {reg ? "มีบัญชีแล้ว? " : "ยังไม่มีบัญชี? "}
          <Link href={(reg ? "/login" : "/register") + "?next=" + encodeURIComponent(next)}>{reg ? "เข้าสู่ระบบ" : "สมัครสมาชิก"}</Link>
        </span>
      </form>
    </section>
  );
}
