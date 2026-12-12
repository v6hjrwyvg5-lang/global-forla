import type { Metadata } from "next";
import Link from "next/link";
import { canEdit, currentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { allPlants, latestVersionMap, statusCounts, verLabel } from "@/lib/plants";
import AdminClient, { type Row } from "./AdminClient";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "ระบบผู้ดูแลข้อมูล", robots: { index: false } };

export default async function AdminPage() {
  const user = await currentUser();
  if (!user)
    return (
      <div className="notice">
        <span className="t">หลังบ้านสำหรับผู้ดูแลข้อมูล</span>
        <p className="body-2">กรุณาเข้าสู่ระบบด้วยบัญชีบรรณาธิการหรือผู้ดูแลระบบ</p>
        <Link href="/login?next=/admin" className="btn">เข้าสู่ระบบ</Link>
      </div>
    );
  if (!canEdit(user))
    return (
      <div className="notice">
        <span className="t">ไม่มีสิทธิ์เข้าถึง</span>
        <p className="body-2">บัญชี {user.email} เป็นผู้ใช้ทั่วไป ขอให้ผู้ดูแลระบบเพิ่มสิทธิ์บรรณาธิการให้ก่อน</p>
        <Link href="/" style={{ fontFamily: "var(--ui)" }}>กลับหน้าแรก →</Link>
      </div>
    );

  const all = allPlants();
  const vm = latestVersionMap();
  const rows: Row[] = all.map((p) => ({
    id: p.id, name_th: p.name_th, name_en: p.name_en, sci: p.scientific_name, category: p.category,
    status: p.verification_status, srcCount: (p.sources || []).length,
    ver: vm[p.id] ? `${verLabel(vm[p.id].ver)} · ${vm[p.id].created_at}` : "v0.1",
  }));
  const misses = (
    db().prepare("SELECT q, count, last_at FROM search_misses ORDER BY count DESC, last_at DESC LIMIT 100").all() as {
      q: string; count: number; last_at: string;
    }[]
  ).map((m) => ({ q: m.q, count: m.count, last_at: m.last_at }));
  return <AdminClient rows={rows} counts={statusCounts(all)} misses={misses} me={user} />;
}
