import "server-only";
import { db } from "./db";

/** slot id -> public URL (cache-busted). */
export function imageMap(): Record<string, string> {
  const rows = db().prepare("SELECT slot, updated_at FROM images").all() as { slot: string; updated_at: number }[];
  return Object.fromEntries(rows.map((r) => [r.slot, `/api/images/${r.slot}?v=${r.updated_at}`]));
}

export function imagesFor(slots: string[]): Record<string, string> {
  const all = imageMap();
  return Object.fromEntries(slots.filter((s) => all[s]).map((s) => [s, all[s]]));
}
