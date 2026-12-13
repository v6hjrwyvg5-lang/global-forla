import { db, today } from "@/lib/db";
import { body, json } from "@/lib/http";

/** Records searches that found nothing, so editors know which plants to add next. */
export async function POST(req: Request) {
  const q = String((await body(req)).q || "").trim().toLowerCase().slice(0, 100);
  if (q.length >= 2)
    db()
      .prepare("INSERT INTO search_misses (q, count, last_at) VALUES (?, 1, ?) ON CONFLICT(q) DO UPDATE SET count = count + 1, last_at = excluded.last_at")
      .run(q, today());
  return json({ ok: true });
}
