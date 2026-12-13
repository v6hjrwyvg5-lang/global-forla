import fs from "node:fs";
import path from "node:path";
import { db, UPLOAD_DIR } from "@/lib/db";
import { fail, json, requireEditor, sameOrigin } from "@/lib/http";
import { SLOT_RE } from "@/lib/constants";

type Ctx = { params: Promise<{ slot: string }> };
const TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif", "image/avif": "avif" };
const MAX = 8 * 1024 * 1024;

export async function GET(_req: Request, { params }: Ctx) {
  const { slot } = await params;
  if (!SLOT_RE.test(slot)) return fail("not found", 404);
  const row = db().prepare("SELECT file, mime FROM images WHERE slot = ?").get(slot) as { file: string; mime: string } | undefined;
  if (!row) return fail("not found", 404);
  try {
    const buf = fs.readFileSync(path.join(UPLOAD_DIR, row.file));
    return new Response(new Uint8Array(buf), {
      headers: { "Content-Type": row.mime, "Cache-Control": "public, max-age=31536000, immutable", "X-Content-Type-Options": "nosniff" },
    });
  } catch {
    return fail("not found", 404);
  }
}

export async function POST(req: Request, { params }: Ctx) {
  const u = await requireEditor();
  if (u instanceof Response) return u;
  if (!sameOrigin(req)) return fail("forbidden", 403);
  const { slot } = await params;
  if (!SLOT_RE.test(slot)) return fail("ชื่อช่องรูปไม่ถูกต้อง");
  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) return fail("ไม่พบไฟล์");
  const ext = TYPES[file.type];
  if (!ext) return fail("รองรับเฉพาะ JPG, PNG, WebP, GIF, AVIF");
  if (file.size > MAX) return fail("ไฟล์ใหญ่เกิน 8 MB");
  const name = `${slot}-${Date.now()}.${ext}`;
  fs.writeFileSync(path.join(UPLOAD_DIR, name), Buffer.from(await file.arrayBuffer()));
  const prev = db().prepare("SELECT file FROM images WHERE slot = ?").get(slot) as { file: string } | undefined;
  const now = Date.now();
  db()
    .prepare("INSERT INTO images (slot, file, mime, updated_at) VALUES (?, ?, ?, ?) ON CONFLICT(slot) DO UPDATE SET file = excluded.file, mime = excluded.mime, updated_at = excluded.updated_at")
    .run(slot, name, file.type, now);
  if (prev) fs.rmSync(path.join(UPLOAD_DIR, prev.file), { force: true });
  return json({ url: `/api/images/${slot}?v=${now}` });
}

export async function DELETE(req: Request, { params }: Ctx) {
  const u = await requireEditor();
  if (u instanceof Response) return u;
  if (!sameOrigin(req)) return fail("forbidden", 403);
  const { slot } = await params;
  const prev = db().prepare("SELECT file FROM images WHERE slot = ?").get(slot) as { file: string } | undefined;
  if (prev) {
    db().prepare("DELETE FROM images WHERE slot = ?").run(slot);
    fs.rmSync(path.join(UPLOAD_DIR, prev.file), { force: true });
  }
  return json({ ok: true });
}
