import "server-only";
import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import path from "node:path";

export const DATA_DIR = path.resolve(/*turbopackIgnore: true*/ process.env.DATA_DIR || path.join(process.cwd(), "var"));
export const UPLOAD_DIR = path.join(DATA_DIR, "uploads");

const g = globalThis as unknown as { __floraDb?: DatabaseSync };

function open(): DatabaseSync {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  const db = new DatabaseSync(path.join(DATA_DIR, "flora.db"));
  db.exec("PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000;");
  db.exec(`
    CREATE TABLE IF NOT EXISTS plants (
      id TEXT PRIMARY KEY,
      data TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'draft',
      checks TEXT NOT NULL DEFAULT '{}',
      updated_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS plant_versions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      plant_id TEXT NOT NULL REFERENCES plants(id) ON DELETE CASCADE,
      ver INTEGER NOT NULL,
      status TEXT NOT NULL,
      note TEXT NOT NULL,
      by_name TEXT NOT NULL,
      created_at TEXT NOT NULL,
      snapshot TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_versions_plant ON plant_versions(plant_id, ver DESC);
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'user',
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS sessions (
      token_hash TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      expires_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS collections (
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      plant_id TEXT NOT NULL REFERENCES plants(id) ON DELETE CASCADE,
      note TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL,
      PRIMARY KEY (user_id, plant_id)
    );
    CREATE TABLE IF NOT EXISTS images (
      slot TEXT PRIMARY KEY,
      file TEXT NOT NULL,
      mime TEXT NOT NULL,
      updated_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS search_misses (
      q TEXT PRIMARY KEY,
      count INTEGER NOT NULL DEFAULT 1,
      last_at TEXT NOT NULL
    );
  `);
  seedIfEmpty(db);
  return db;
}

function seedIfEmpty(db: DatabaseSync) {
  const row = db.prepare("SELECT COUNT(*) AS n FROM plants").get() as { n: number };
  if (row.n > 0) return;
  const file = path.join(/*turbopackIgnore: true*/ process.cwd(), "seed", "plants.json");
  const json = JSON.parse(fs.readFileSync(file, "utf8")) as { plants: Record<string, unknown>[] };
  const insP = db.prepare("INSERT INTO plants (id, data, status, checks, updated_at) VALUES (?, ?, ?, '{}', ?)");
  const insV = db.prepare(
    "INSERT INTO plant_versions (plant_id, ver, status, note, by_name, created_at, snapshot) VALUES (?, 1, ?, ?, ?, ?, ?)"
  );
  db.exec("BEGIN");
  try {
    for (const p of json.plants) {
      // Brief: every seed plant must be draft — never ship as verified.
      const data = { ...p, verification_status: "draft", sources: Array.isArray(p.sources) ? p.sources : [] };
      const date = String(p.recorded_date || today());
      insP.run(String(p.id), JSON.stringify(data), "draft", date);
      insV.run(String(p.id), "draft", "นำเข้าข้อมูลชุดแรก (seed)", "ระบบ", date, JSON.stringify(data));
    }
    db.exec("COMMIT");
  } catch (e) {
    db.exec("ROLLBACK");
    throw e;
  }
}

export function db(): DatabaseSync {
  if (!g.__floraDb) g.__floraDb = open();
  return g.__floraDb;
}

export function today() {
  return new Date().toISOString().slice(0, 10);
}

export function tx<T>(fn: () => T): T {
  const d = db();
  d.exec("BEGIN IMMEDIATE");
  try {
    const r = fn();
    d.exec("COMMIT");
    return r;
  } catch (e) {
    d.exec("ROLLBACK");
    throw e;
  }
}
