import "server-only";
import { NextResponse } from "next/server";
import { canEdit, currentUser, type User } from "./auth";

export const json = (data: unknown, status = 200) => NextResponse.json(data, { status });
export const fail = (error: string, status = 400) => NextResponse.json({ error }, { status });

export async function requireUser(): Promise<User | Response> {
  const u = await currentUser();
  return u ?? fail("กรุณาเข้าสู่ระบบ", 401);
}

export async function requireEditor(): Promise<User | Response> {
  const u = await currentUser();
  if (!u) return fail("กรุณาเข้าสู่ระบบ", 401);
  if (!canEdit(u)) return fail("ต้องเป็นบรรณาธิการหรือผู้ดูแลระบบ", 403);
  return u;
}

export async function requireAdmin(): Promise<User | Response> {
  const u = await currentUser();
  if (!u) return fail("กรุณาเข้าสู่ระบบ", 401);
  if (u.role !== "admin") return fail("ต้องเป็นผู้ดูแลระบบ", 403);
  return u;
}

/** Blocks cross-site form posts (CSRF): the Origin header, when sent, must match the Host. */
export function sameOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return true;
  try {
    const host = req.headers.get("x-forwarded-host") || req.headers.get("host");
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export async function body(req: Request): Promise<Record<string, unknown>> {
  if (!sameOrigin(req) || !(req.headers.get("content-type") || "").includes("application/json")) return {};
  try {
    const b = await req.json();
    return b && typeof b === "object" ? (b as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}
