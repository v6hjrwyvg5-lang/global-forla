import "server-only";
import crypto from "node:crypto";
import { cookies } from "next/headers";
import { db } from "./db";
import type { Role } from "./constants";

export const SESSION_COOKIE = "gf_session";
const SESSION_DAYS = 30;

export type User = { id: number; email: string; name: string; role: Role };

export function hashPassword(pw: string): string {
  const salt = crypto.randomBytes(16);
  const hash = crypto.scryptSync(pw, salt, 64);
  return `scrypt$${salt.toString("hex")}$${hash.toString("hex")}`;
}

export function verifyPassword(pw: string, stored: string): boolean {
  const [alg, saltHex, hashHex] = stored.split("$");
  if (alg !== "scrypt" || !saltHex || !hashHex) return false;
  const hash = crypto.scryptSync(pw, Buffer.from(saltHex, "hex"), 64);
  const expected = Buffer.from(hashHex, "hex");
  return expected.length === hash.length && crypto.timingSafeEqual(hash, expected);
}

const sha = (s: string) => crypto.createHash("sha256").update(s).digest("hex");

export async function createSession(userId: number) {
  const token = crypto.randomBytes(32).toString("base64url");
  const expires = Date.now() + SESSION_DAYS * 864e5;
  db().prepare("DELETE FROM sessions WHERE expires_at < ?").run(Date.now());
  db().prepare("INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)").run(sha(token), userId, expires);
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production" && process.env.INSECURE_COOKIES !== "true",
    path: "/",
    expires: new Date(expires),
  });
}

export async function destroySession() {
  const jar = await cookies();
  const t = jar.get(SESSION_COOKIE)?.value;
  if (t) db().prepare("DELETE FROM sessions WHERE token_hash = ?").run(sha(t));
  jar.delete(SESSION_COOKIE);
}

export async function currentUser(): Promise<User | null> {
  const t = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!t) return null;
  const row = db()
    .prepare(
      "SELECT u.id, u.email, u.name, u.role FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token_hash = ? AND s.expires_at > ?"
    )
    .get(sha(t), Date.now()) as User | undefined;
  return row ? { id: row.id, email: row.email, name: row.name, role: row.role } : null;
}

export const canEdit = (u: User | null) => !!u && (u.role === "editor" || u.role === "admin");

export function findUserByEmail(email: string) {
  return db().prepare("SELECT id, email, name, role, password_hash FROM users WHERE email = ?").get(email) as
    | (User & { password_hash: string })
    | undefined;
}

export function createUser(email: string, name: string, password: string): User {
  const count = (db().prepare("SELECT COUNT(*) AS n FROM users").get() as { n: number }).n;
  const adminEmail = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
  const role: Role = adminEmail ? (email === adminEmail ? "admin" : "user") : count === 0 ? "admin" : "user";
  const r = db()
    .prepare("INSERT INTO users (email, name, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?)")
    .run(email, name, hashPassword(password), role, new Date().toISOString());
  return { id: Number(r.lastInsertRowid), email, name, role };
}

export const normEmail = (e: unknown) => String(e || "").trim().toLowerCase();
export const validEmail = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e) && e.length <= 200;
