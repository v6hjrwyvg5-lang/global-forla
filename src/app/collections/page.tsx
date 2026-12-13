import type { Metadata } from "next";
import Link from "next/link";
import { currentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { getPlant, toCard } from "@/lib/plants";
import { imageMap } from "@/lib/images";
import CollectionsClient, { type SavedItem } from "./CollectionsClient";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "คอลเลกชันของฉัน" };

export default async function CollectionsPage() {
  const user = await currentUser();
  const head = (text: string) => (
    <div className="stack" style={{ gap: 10 }}>
      <div className="eyebrow">COLLECT</div>
      <h1 className="h1-page">คอลเลกชันของฉัน</h1>
      <p className="body-2">{text}</p>
    </div>
  );
  if (!user) {
    return (
      <section className="coll">
        {head("เข้าสู่ระบบเพื่อบันทึกพืชที่สนใจ พร้อมโน้ตส่วนตัว ใช้ได้ทุกอุปกรณ์")}
        <div className="empty-box" style={{ gap: 14 }}>
          <span className="t">เข้าสู่ระบบเพื่อดูคอลเลกชัน</span>
          <span className="d">คอลเลกชันและโน้ตจะซิงก์กับบัญชีของคุณ</span>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center" }}>
            <Link href="/login?next=/collections" className="btn" style={{ padding: "10px 24px" }}>เข้าสู่ระบบ</Link>
            <Link href="/register?next=/collections" className="btn btn-ghost" style={{ padding: "10px 24px" }}>สมัครสมาชิก</Link>
          </div>
        </div>
      </section>
    );
  }
  const images = imageMap();
  const rows = db()
    .prepare("SELECT plant_id, note, created_at FROM collections WHERE user_id = ? ORDER BY created_at DESC, rowid DESC")
    .all(user.id) as { plant_id: string; note: string; created_at: string }[];
  const items: SavedItem[] = rows.flatMap((r) => {
    const p = getPlant(r.plant_id);
    return p ? [{ card: toCard(p, images), note: r.note, date: r.created_at }] : [];
  });
  return (
    <section className="coll">
      {head(items.length ? `มีพืช ${items.length} ชนิดในคอลเลกชัน · ซิงก์กับบัญชี ${user.email}` : `ซิงก์กับบัญชี ${user.email}`)}
      <CollectionsClient items={items} />
    </section>
  );
}
