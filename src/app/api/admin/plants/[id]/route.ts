import { EDITABLE_TEXT, type Plant, type Source } from "@/lib/constants";
import { body, fail, json, requireEditor } from "@/lib/http";
import { commitPlant, getChecks, getPlant, revertPlant, versions, type Checks } from "@/lib/plants";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: Request, { params }: Ctx) {
  const u = await requireEditor();
  if (u instanceof Response) return u;
  const { id } = await params;
  const plant = getPlant(id);
  if (!plant) return fail("ไม่พบพืช", 404);
  return json({ plant, checks: getChecks(id), versions: versions(id) });
}

function cleanData(raw: unknown): Partial<Plant> {
  const out: Record<string, unknown> = {};
  if (!raw || typeof raw !== "object") return out;
  const r = raw as Record<string, unknown>;
  for (const [k] of EDITABLE_TEXT) {
    if (typeof r[k] === "string") out[k] = (r[k] as string).trim().slice(0, 20000) || (k === "notes" ? null : "");
  }
  if (typeof r.how_to_plant === "string")
    out.how_to_plant = r.how_to_plant.split("\n").map((s) => s.trim()).filter(Boolean).slice(0, 40);
  return out as Partial<Plant>;
}

function cleanChecks(raw: unknown): Checks {
  const r = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  return { name: !!r.name, tax: !!r.tax, care: !!r.care };
}

export async function PATCH(req: Request, { params }: Ctx) {
  const u = await requireEditor();
  if (u instanceof Response) return u;
  const { id } = await params;
  const plant = getPlant(id);
  if (!plant) return fail("ไม่พบพืช", 404);
  const b = await body(req);
  const by = u.name;
  const sources: Source[] = plant.sources || [];

  switch (b.action) {
    case "save":
    case "review":
    case "verify": {
      const checks = cleanChecks(b.checks);
      if (b.action !== "save" && !(checks.name && checks.tax)) return fail("ต้องตรวจชื่อและวงศ์ก่อน");
      if (b.action === "verify" && !(checks.care && sources.length > 0))
        return fail("การยืนยันต้องติ๊กครบทุกข้อ และแนบแหล่งอ้างอิงอย่างน้อย 1 รายการ");
      const status = b.action === "save" ? "draft" : b.action === "review" ? "reviewed" : "verified";
      const note = b.action === "save" ? "บันทึกการแก้ไข (ฉบับร่าง)" : b.action === "review" ? "เปลี่ยนสถานะเป็น “ตรวจแล้ว”" : "ยืนยันและเผยแพร่";
      const data = cleanData(b.data);
      if (data.name_th === "" || data.scientific_name === "") return fail("ชื่อไทยและชื่อวิทยาศาสตร์ห้ามว่าง");
      commitPlant(id, { data, status, checks }, note, by);
      break;
    }
    case "addSource": {
      const title = String(b.title || "").trim().slice(0, 300);
      const url = String(b.url || "").trim().slice(0, 1000);
      if (!title) return fail("กรุณาใส่ชื่อแหล่งอ้างอิง");
      if (url && !/^https?:\/\//i.test(url)) return fail("URL ต้องขึ้นต้นด้วย http:// หรือ https://");
      const src: Source = url ? { title, url } : { title };
      commitPlant(id, { sources: [...sources, src], checks: cleanChecks(b.checks) }, "แนบแหล่งอ้างอิง: " + title, by);
      break;
    }
    case "removeSource": {
      const i = Number(b.index);
      const s = sources[i];
      if (!s) return fail("ไม่พบแหล่งอ้างอิง", 404);
      const next = sources.filter((_, j) => j !== i);
      // Removing the last source of a verified plant downgrades it — verified requires sources.
      const status = plant.verification_status === "verified" && next.length === 0 ? "reviewed" : undefined;
      commitPlant(id, { sources: next, status, checks: cleanChecks(b.checks) }, "ลบแหล่งอ้างอิง: " + s.title, by);
      break;
    }
    case "revert": {
      try {
        revertPlant(id, Number(b.versionId), by);
      } catch {
        return fail("ไม่พบเวอร์ชัน", 404);
      }
      break;
    }
    default:
      return fail("คำสั่งไม่ถูกต้อง");
  }
  return json({ plant: getPlant(id), checks: getChecks(id), versions: versions(id) });
}
