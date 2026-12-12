import { db } from "@/lib/db";
import { body, fail, json, requireAdmin } from "@/lib/http";

export async function GET() {
  const u = await requireAdmin();
  if (u instanceof Response) return u;
  const users = db().prepare("SELECT id, email, name, role, created_at FROM users ORDER BY id").all();
  return json({ users });
}

export async function PATCH(req: Request) {
  const u = await requireAdmin();
  if (u instanceof Response) return u;
  const b = await body(req);
  const id = Number(b.id), role = String(b.role || "");
  if (!["user", "editor", "admin"].includes(role)) return fail("บทบาทไม่ถูกต้อง");
  if (id === u.id) return fail("เปลี่ยนบทบาทของตัวเองไม่ได้");
  const r = db().prepare("UPDATE users SET role = ? WHERE id = ?").run(role, id);
  if (!r.changes) return fail("ไม่พบผู้ใช้", 404);
  return json({ ok: true });
}
