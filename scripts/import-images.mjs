// Bulk-import plant images by filename.
//   npm run import-images -- ./my-photos
// File names map to image slots:
//   mango.jpg          -> main image of plant "mango"
//   mango-whole.jpg    -> "ทั้งต้น" gallery slot   (also: -leaf, -flower)
//   hero-illustration.png, learn-1.jpg … learn-3.jpg -> site images
import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import path from "node:path";

const dir = process.argv[2];
if (!dir) { console.error("usage: npm run import-images -- <folder>"); process.exit(1); }
const DATA_DIR = path.resolve(process.env.DATA_DIR || "var");
const UP = path.join(DATA_DIR, "uploads");
const dbFile = path.join(DATA_DIR, "flora.db");
if (!fs.existsSync(dbFile)) { console.error("Database not found — start the site once first (npm start) so it is created."); process.exit(1); }
fs.mkdirSync(UP, { recursive: true });
const db = new DatabaseSync(dbFile);
const ids = new Set(db.prepare("SELECT id FROM plants").all().map((r) => r.id));
const MIME = { ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp", ".gif": "image/gif", ".avif": "image/avif" };
const up = db.prepare("INSERT INTO images (slot, file, mime, updated_at) VALUES (?, ?, ?, ?) ON CONFLICT(slot) DO UPDATE SET file = excluded.file, mime = excluded.mime, updated_at = excluded.updated_at");
const prev = db.prepare("SELECT file FROM images WHERE slot = ?");
let ok = 0, skipped = [];
for (const f of fs.readdirSync(dir)) {
  const ext = path.extname(f).toLowerCase();
  const base = path.basename(f, path.extname(f)).toLowerCase();
  if (!MIME[ext]) continue;
  let slot = null;
  const m = base.match(/^(.*)-(whole|leaf|flower)$/);
  if (/^(hero-illustration|learn-[123])$/.test(base)) slot = base;
  else if (m && ids.has(m[1])) slot = `img-${m[1]}-${m[2]}`;
  else if (ids.has(base)) slot = `img-${base}`;
  if (!slot) { skipped.push(f); continue; }
  const now = Date.now();
  const name = `${slot}-${now}${ext === ".jpeg" ? ".jpg" : ext}`;
  fs.copyFileSync(path.join(dir, f), path.join(UP, name));
  const old = prev.get(slot);
  up.run(slot, name, MIME[ext], now);
  if (old) fs.rmSync(path.join(UP, old.file), { force: true });
  ok++;
}
console.log(`imported ${ok} image(s)`);
if (skipped.length) console.log(`skipped (no matching plant id): ${skipped.join(", ")}`);
