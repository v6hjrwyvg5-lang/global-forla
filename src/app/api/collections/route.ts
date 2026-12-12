import { db, today } from "@/lib/db";
import { body, fail, json, requireUser } from "@/lib/http";
import { getPlant } from "@/lib/plants";

/** Toggle a plant in the signed-in user's collection. */
export async function POST(req: Request) {
  const u = await requireUser();
  if (u instanceof Response) return u;
  const b = await body(req);
  const id = String(b.plantId || "");
  if (!getPlant(id)) return fail("ไม่พบพืช", 404);
  const d = db();
  const exists = d.prepare("SELECT 1 FROM collections WHERE user_id = ? AND plant_id = ?").get(u.id, id);
  if (exists) d.prepare("DELETE FROM collections WHERE user_id = ? AND plant_id = ?").run(u.id, id);
  else d.prepare("INSERT INTO collections (user_id, plant_id, note, created_at) VALUES (?, ?, '', ?)").run(u.id, id, today());
  return json({ saved: !exists });
}

/** Update the personal note on a saved plant. */
export async function PATCH(req: Request) {
  const u = await requireUser();
  if (u instanceof Response) return u;
  const b = await body(req);
  const note = String(b.note ?? "").slice(0, 5000);
  const r = db().prepare("UPDATE collections SET note = ? WHERE user_id = ? AND plant_id = ?").run(note, u.id, String(b.plantId || ""));
  if (!r.changes) return fail("ไม่พบในคอลเลกชัน", 404);
  return json({ ok: true });
}
