import "server-only";
import { db, today, tx } from "./db";
import type { CardData, Plant, Source, Status } from "./constants";
import { imageMap } from "./images";

type Row = { id: string; data: string; status: Status; checks: string; updated_at: string };
export type Checks = { name?: boolean; tax?: boolean; care?: boolean };

// Small in-process cache: the whole catalogue is ~250 rows, so we keep it in memory
// and invalidate on every write.
const g = globalThis as unknown as { __floraPlants?: Plant[] };

export function allPlants(): Plant[] {
  if (!g.__floraPlants) {
    const rows = db().prepare("SELECT id, data, status FROM plants ORDER BY rowid").all() as Row[];
    g.__floraPlants = rows.map((r) => ({ ...(JSON.parse(r.data) as Plant), verification_status: r.status }));
  }
  return g.__floraPlants;
}

function invalidate() {
  g.__floraPlants = undefined;
}

export function getPlant(id: string): Plant | undefined {
  return allPlants().find((p) => p.id === id);
}

export function toCard(p: Plant, images = imageMap()): CardData {
  return {
    id: p.id,
    name_th: p.name_th,
    name_en: p.name_en,
    sci: p.scientific_name,
    family: p.family,
    category: p.category,
    light: p.light,
    difficulty: p.difficulty,
    status: p.verification_status,
    img: images["img-" + p.id],
  };
}

export type Version = { id: number; ver: number; status: Status; note: string; by_name: string; created_at: string };

export function versions(id: string): Version[] {
  return db()
    .prepare("SELECT id, ver, status, note, by_name, created_at FROM plant_versions WHERE plant_id = ? ORDER BY ver DESC")
    .all(id) as Version[];
}

export function latestVersion(id: string): Version | undefined {
  return db()
    .prepare("SELECT id, ver, status, note, by_name, created_at FROM plant_versions WHERE plant_id = ? ORDER BY ver DESC LIMIT 1")
    .get(id) as Version | undefined;
}

export function latestVersionMap(): Record<string, { ver: number; created_at: string }> {
  const rows = db()
    .prepare("SELECT plant_id, MAX(ver) AS ver, created_at FROM plant_versions GROUP BY plant_id")
    .all() as { plant_id: string; ver: number; created_at: string }[];
  return Object.fromEntries(rows.map((r) => [r.plant_id, { ver: r.ver, created_at: r.created_at }]));
}

export function getChecks(id: string): Checks {
  const r = db().prepare("SELECT checks FROM plants WHERE id = ?").get(id) as { checks: string } | undefined;
  return r ? (JSON.parse(r.checks) as Checks) : {};
}

export function verLabel(ver: number) {
  return "v0." + ver;
}

/** Writes a new version of a plant. All editorial changes go through here (Version step). */
export function commitPlant(
  id: string,
  change: { data?: Partial<Plant>; status?: Status; checks?: Checks; sources?: Source[] },
  note: string,
  byName: string
) {
  tx(() => {
    const d = db();
    const row = d.prepare("SELECT data, status, checks FROM plants WHERE id = ?").get(id) as Row | undefined;
    if (!row) throw new Error("not found");
    const cur = JSON.parse(row.data) as Plant;
    const status = change.status ?? row.status;
    const next: Plant = { ...cur, ...(change.data || {}), id, verification_status: status };
    if (change.sources) next.sources = change.sources;
    const checks = change.checks ?? (JSON.parse(row.checks) as Checks);
    const now = today();
    d.prepare("UPDATE plants SET data = ?, status = ?, checks = ?, updated_at = ? WHERE id = ?").run(
      JSON.stringify(next), status, JSON.stringify(checks), now, id
    );
    const last = d.prepare("SELECT MAX(ver) AS v FROM plant_versions WHERE plant_id = ?").get(id) as { v: number | null };
    d.prepare(
      "INSERT INTO plant_versions (plant_id, ver, status, note, by_name, created_at, snapshot) VALUES (?, ?, ?, ?, ?, ?, ?)"
    ).run(id, (last.v || 0) + 1, status, note, byName, now, JSON.stringify(next));
  });
  invalidate();
}

/** Roll back to an earlier version by writing its snapshot as a new version. */
export function revertPlant(id: string, versionId: number, byName: string) {
  const v = db()
    .prepare("SELECT ver, snapshot, status FROM plant_versions WHERE id = ? AND plant_id = ?")
    .get(versionId, id) as { ver: number; snapshot: string; status: Status } | undefined;
  if (!v) throw new Error("version not found");
  const snap = JSON.parse(v.snapshot) as Plant;
  commitPlant(id, { data: snap, status: v.status, sources: snap.sources || [] }, "ย้อนกลับไปเป็น " + verLabel(v.ver), byName);
}

export function statusCounts(plants = allPlants()) {
  const c: Record<string, number> = {};
  for (const p of plants) c[p.verification_status] = (c[p.verification_status] || 0) + 1;
  return c;
}
