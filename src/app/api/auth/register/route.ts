import { createSession, createUser, findUserByEmail, normEmail, validEmail } from "@/lib/auth";
import { body, fail, json } from "@/lib/http";

export async function POST(req: Request) {
  if (process.env.ALLOW_SIGNUP === "false") return fail("ปิดรับสมัครสมาชิกชั่วคราว", 403);
  const b = await body(req);
  const email = normEmail(b.email);
  const name = String(b.name || "").trim().slice(0, 80);
  const password = String(b.password || "");
  if (!validEmail(email)) return fail("อีเมลไม่ถูกต้อง");
  if (!name) return fail("กรุณาใส่ชื่อที่แสดง");
  if (password.length < 8) return fail("รหัสผ่านต้องยาวอย่างน้อย 8 ตัวอักษร");
  if (findUserByEmail(email)) return fail("อีเมลนี้มีบัญชีอยู่แล้ว", 409);
  const user = createUser(email, name, password);
  await createSession(user.id);
  return json({ user });
}
