import { createSession, findUserByEmail, normEmail, verifyPassword } from "@/lib/auth";
import { body, fail, json } from "@/lib/http";

export async function POST(req: Request) {
  const b = await body(req);
  const u = findUserByEmail(normEmail(b.email));
  if (!u || !verifyPassword(String(b.password || ""), u.password_hash)) return fail("อีเมลหรือรหัสผ่านไม่ถูกต้อง", 401);
  await createSession(u.id);
  return json({ user: { id: u.id, email: u.email, name: u.name, role: u.role } });
}
