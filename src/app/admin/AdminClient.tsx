"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { EDITABLE_TEXT, PIPELINE, ROLE_LABEL, STATUS, STATUS_KEYS, type Plant, type Role, type Status } from "@/lib/constants";
import StatusBadge from "@/components/StatusBadge";
import { api, useApp } from "@/components/Providers";

export type Row = { id: string; name_th: string; name_en: string; sci: string; category: string; status: Status; srcCount: number; ver: string };
type Checks = { name?: boolean; tax?: boolean; care?: boolean };
type Version = { id: number; ver: number; status: Status; note: string; by_name: string; created_at: string };
type Detail = { plant: Plant; checks: Checks; versions: Version[] };
type Me = { id: number; name: string; email: string; role: Role };

const PAGE = 40;
const CHECKS: [keyof Checks, string][] = [
  ["name", "ตรวจชื่อวิทยาศาสตร์กับ WFO / POWO แล้ว"],
  ["tax", "ตรวจวงศ์และ synonym แล้ว"],
  ["care", "ตรวจเนื้อหาการปลูกและโรคพืชแล้ว"],
];

function formFrom(p: Plant): Record<string, string> {
  const f: Record<string, string> = {};
  for (const [k] of EDITABLE_TEXT) f[k] = String(p[k] ?? "");
  f.how_to_plant = (p.how_to_plant || []).join("\n");
  return f;
}

export default function AdminClient({ rows, counts, misses, me }: { rows: Row[]; counts: Record<string, number>; misses: { q: string; count: number; last_at: string }[]; me: Me }) {
  const [tab, setTab] = useState<"plants" | "misses" | "users">("plants");
  const [q, setQ] = useState("");
  const [fStatus, setFStatus] = useState<Status | null>(null);
  const [shown, setShown] = useState(PAGE);
  const [editId, setEditId] = useState<string | null>(null);

  const n = q.trim().toLowerCase();
  const list = useMemo(
    () => rows.filter((r) => (!fStatus || r.status === fStatus) && (!n || `${r.name_th} ${r.name_en} ${r.sci} ${r.id}`.toLowerCase().includes(n))),
    [rows, fStatus, n]
  );

  return (
    <>
      <section className="adm-hero">
        <div className="wrap-wide in">
          <div className="sec-head-row" style={{ marginBottom: 0 }}>
            <div className="stack" style={{ gap: 8 }}>
              <div className="eyebrow" style={{ color: "var(--pale)" }}>EDITORIAL WORKFLOW</div>
              <h1>ระบบผู้ดูแลข้อมูล</h1>
            </div>
            <div className="adm-tabs" role="tablist">
              <button aria-pressed={tab === "plants"} onClick={() => setTab("plants")}>รายการพืช</button>
              <button aria-pressed={tab === "misses"} onClick={() => setTab("misses")}>คำค้นที่ไม่พบ {misses.length ? `(${misses.length})` : ""}</button>
              {me.role === "admin" && <button aria-pressed={tab === "users"} onClick={() => setTab("users")}>ผู้ใช้</button>}
            </div>
          </div>
          <div className="adm-stats">
            {STATUS_KEYS.map((k) => (
              <div key={k}><span className="l">{STATUS[k].label}</span><span className="n">{counts[k] || 0}</span></div>
            ))}
          </div>
          <div className="adm-pipe">
            {PIPELINE.map(([no, en, th], i) => (
              <span key={no}><span className="k">{en}</span><span>{th}</span><span className="a">{i < 3 ? "→" : ""}</span></span>
            ))}
          </div>
        </div>
      </section>

      {tab === "plants" && (
        <section className="wrap-wide adm-body">
          <div className="adm-main">
            <div className="adm-tools">
              <input value={q} onChange={(e) => { setQ(e.target.value); setShown(PAGE); }} placeholder="ค้นหาพืช" aria-label="ค้นหาพืช" />
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                <button className="chip chip-sm" aria-pressed={!fStatus} onClick={() => setFStatus(null)}>ทั้งหมด <span className="n">{rows.length}</span></button>
                {STATUS_KEYS.map((k) => (
                  <button key={k} className="chip chip-sm" aria-pressed={fStatus === k} onClick={() => { setFStatus(fStatus === k ? null : k); setShown(PAGE); }}>
                    {STATUS[k].label} <span className="n">{counts[k] || 0}</span>
                  </button>
                ))}
              </div>
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th>PLANT</th><th>CATEGORY</th><th>STATUS</th><th>SOURCES</th><th>VERSION</th><th /></tr>
                </thead>
                <tbody>
                  {list.slice(0, shown).map((r) => (
                    <tr key={r.id} className={editId === r.id ? "sel" : undefined}>
                      <td><div className="nm">{r.name_th}</div><div className="sc">{r.sci}</div></td>
                      <td className="cg">{r.category}</td>
                      <td><StatusBadge status={r.status} /></td>
                      <td style={{ fontFamily: "var(--ui)", fontSize: 14 }}>{r.srcCount}</td>
                      <td className="vr">{r.ver}</td>
                      <td style={{ textAlign: "right" }}>
                        <button className="btn btn-soft btn-sm" onClick={() => setEditId(r.id)}>แก้ไข</button>
                      </td>
                    </tr>
                  ))}
                  {!list.length && (
                    <tr><td colSpan={6} className="muted" style={{ textAlign: "center", padding: 32 }}>ไม่พบพืช</td></tr>
                  )}
                </tbody>
              </table>
            </div>
            {list.length > shown && (
              <button className="more-btn" style={{ padding: "10px 24px", fontSize: 14 }} onClick={() => setShown(shown + PAGE)}>
                แสดงเพิ่ม (เหลืออีก {list.length - shown})
              </button>
            )}
          </div>
          <aside className="editor">
            {editId ? (
              <Editor key={editId} id={editId} onClose={() => setEditId(null)} />
            ) : (
              <div className="stack" style={{ gap: 8, padding: "24px 4px" }}>
                <span className="title" style={{ fontSize: 22 }}>เลือกพืชเพื่อตรวจและแก้ไข</span>
                <span style={{ fontSize: 16, color: "var(--forest)" }}>
                  กด “แก้ไข” ในตาราง เพื่อตรวจชื่อวิทยาศาสตร์ แนบแหล่งอ้างอิง และเปลี่ยนสถานะ ทุกการเปลี่ยนแปลงจะถูกบันทึกเป็นเวอร์ชัน
                </span>
              </div>
            )}
          </aside>
        </section>
      )}

      {tab === "misses" && (
        <section className="wrap-wide adm-body">
          <div className="adm-main">
            <p className="body-2">คำค้นที่ผู้ใช้ค้นแล้วไม่พบพืช ใช้เลือกพืชที่จะเพิ่มลงในสารานุกรมเป็นลำดับถัดไป</p>
            <div className="table-wrap">
              <table style={{ minWidth: 0 }}>
                <thead><tr><th>คำค้น</th><th>จำนวนครั้ง</th><th>ล่าสุด</th></tr></thead>
                <tbody>
                  {misses.map((m) => (
                    <tr key={m.q}><td className="nm">{m.q}</td><td>{m.count}</td><td className="vr">{m.last_at}</td></tr>
                  ))}
                  {!misses.length && <tr><td colSpan={3} className="muted" style={{ textAlign: "center", padding: 32 }}>ยังไม่มีคำค้นที่ไม่พบ</td></tr>}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {tab === "users" && me.role === "admin" && <Users me={me} />}
    </>
  );
}

function Editor({ id, onClose }: { id: string; onClose: () => void }) {
  const { flash } = useApp();
  const router = useRouter();
  const [d, setD] = useState<Detail | null>(null);
  const [form, setForm] = useState<Record<string, string>>({});
  const [checks, setChecks] = useState<Checks>({});
  const [src, setSrc] = useState({ title: "", url: "" });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  useEffect(() => {
    api<Detail>(`/api/admin/plants/${id}`, "GET").then(
      (r) => { setD(r); setForm(formFrom(r.plant)); setChecks(r.checks || {}); },
      (e) => setErr((e as Error).message)
    );
  }, [id]);

  if (err) return <span className="muted">{err}</span>;
  if (!d) return <span className="muted">กำลังโหลด…</span>;

  const p = d.plant;
  const sources = p.sources || [];
  const cantReview = !(checks.name && checks.tax);
  const cantVerify = cantReview || !checks.care || sources.length === 0;
  const dirty = JSON.stringify(form) !== JSON.stringify(formFrom(p));

  async function run(payload: Record<string, unknown>, msg: string) {
    setBusy(true);
    try {
      const r = await api<Detail>(`/api/admin/plants/${id}`, "PATCH", { ...payload, checks });
      setD(r);
      setChecks(r.checks || {});
      if (payload.data) setForm(formFrom(r.plant));
      flash(msg);
      router.refresh();
      return true;
    } catch (e) {
      flash((e as Error).message);
      return false;
    } finally {
      setBusy(false);
    }
  }

  const field = (k: string, label: string, kind: "input" | "textarea") => (
    <label className="field" key={k}>
      <span>{label}</span>
      {kind === "input" ? (
        <input value={form[k] || ""} onChange={(e) => setForm({ ...form, [k]: e.target.value })} style={k === "scientific_name" ? { fontStyle: "italic" } : undefined} />
      ) : (
        <textarea rows={k === "how_to_plant" ? 6 : 3} value={form[k] || ""} onChange={(e) => setForm({ ...form, [k]: e.target.value })} />
      )}
    </label>
  );

  return (
    <>
      <div className="hd">
        <div className="stack" style={{ gap: 2 }}>
          <span className="eyebrow-sm">EDITING · {p.id}</span>
          <span className="title">{p.name_th}</span>
        </div>
        <div className="stack" style={{ gap: 8, alignItems: "flex-end" }}>
          <StatusBadge status={p.verification_status} />
          <button className="link-btn" style={{ fontSize: 13 }} onClick={() => (!dirty || confirm("ยังไม่ได้บันทึกการแก้ไข ปิดหรือไม่?")) && onClose()}>ปิด</button>
        </div>
      </div>

      <div className="stack" style={{ gap: 12 }}>
        {EDITABLE_TEXT.slice(0, 4).map(([k, l, t]) => field(k, l, t))}
        <details className="more">
          <summary>แก้ไขเนื้อหาเพิ่มเติม (หมวด การดูแล วิธีปลูก ฯลฯ)</summary>
          <div className="stack" style={{ gap: 12 }}>
            {EDITABLE_TEXT.slice(4).map(([k, l, t]) => field(k, l, t))}
            {field("how_to_plant", "วิธีปลูก (หนึ่งขั้นตอนต่อบรรทัด)", "textarea")}
          </div>
        </details>
      </div>

      <div className="stack" style={{ gap: 8 }}>
        <span className="eyebrow-sm">REVIEW CHECKLIST</span>
        {CHECKS.map(([k, label]) => (
          <button key={k} className="check" role="checkbox" aria-checked={!!checks[k]} onClick={() => setChecks({ ...checks, [k]: !checks[k] })}>
            <span className="box">{checks[k] ? "✓" : ""}</span>
            <span>{label}</span>
          </button>
        ))}
      </div>

      <div className="stack" style={{ gap: 8 }}>
        <span className="eyebrow-sm">SOURCES · แหล่งอ้างอิง</span>
        {!sources.length && <span style={{ fontSize: 15, color: "var(--sage)" }}>ยังไม่มีแหล่งอ้างอิง</span>}
        {sources.map((s, i) => (
          <div className="src-item" key={i}>
            <span>{s.title}{s.url ? " — " + s.url : ""}</span>
            <button disabled={busy} onClick={() => confirm("ลบแหล่งอ้างอิงนี้?") && run({ action: "removeSource", index: i }, "ลบแหล่งอ้างอิงแล้ว")}>ลบ</button>
          </div>
        ))}
        <div className="src-add">
          <input value={src.title} onChange={(e) => setSrc({ ...src, title: e.target.value })} placeholder="ชื่อแหล่งอ้างอิง เช่น POWO — Mangifera indica" />
          <input value={src.url} onChange={(e) => setSrc({ ...src, url: e.target.value })} placeholder="URL (ถ้ามี)" type="url" />
          <button
            className="btn btn-ghost btn-sm"
            style={{ alignSelf: "flex-start" }}
            disabled={busy}
            onClick={async () => {
              if (!src.title.trim()) return flash("กรุณาใส่ชื่อแหล่งอ้างอิง");
              if (await run({ action: "addSource", ...src }, "แนบแหล่งอ้างอิงแล้ว")) setSrc({ title: "", url: "" });
            }}
          >
            + แนบแหล่งอ้างอิง
          </button>
        </div>
      </div>

      <div className="divided">
        <span className="eyebrow-sm">PUBLISH</span>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          <button className="btn btn-soft btn-md" style={{ color: "var(--ink)" }} disabled={busy} onClick={() => run({ action: "save", data: form }, "บันทึกเวอร์ชันใหม่แล้ว")}>บันทึกฉบับร่าง</button>
          <button className="btn btn-md" style={{ background: "var(--olive)", borderColor: "var(--olive)", color: "var(--ink)" }} disabled={busy || cantReview} onClick={() => run({ action: "review", data: form }, "เปลี่ยนสถานะเป็นตรวจแล้ว")}>ตรวจแล้ว</button>
          <button className="btn btn-md" disabled={busy || cantVerify} onClick={() => run({ action: "verify", data: form }, "ยืนยันและเผยแพร่แล้ว")}>✓ ยืนยันและเผยแพร่</button>
        </div>
        <span style={{ fontSize: 14, color: "var(--sage)" }}>
          {cantVerify
            ? cantReview
              ? "ติ๊กตรวจชื่อและวงศ์ก่อน จึงเปลี่ยนเป็น “ตรวจแล้ว” ได้ · การยืนยันต้องครบทุกข้อและมีแหล่งอ้างอิงอย่างน้อย 1 รายการ"
              : "การยืนยันต้องติ๊กครบทุกข้อ และแนบแหล่งอ้างอิงอย่างน้อย 1 รายการ"
            : "พร้อมยืนยันและเผยแพร่"}
          {dirty ? " · มีการแก้ไขที่ยังไม่บันทึก" : ""}
        </span>
      </div>

      <div className="divided" style={{ gap: 4 }}>
        <span className="eyebrow-sm" style={{ paddingBottom: 6 }}>VERSION HISTORY</span>
        {d.versions.map((h, i) => (
          <div className="hist" key={h.id}>
            <span className="v">v0.{h.ver}</span>
            <span className="stack">
              <span className="n">{h.note}</span>
              <span className="m">{h.created_at} · {STATUS[h.status]?.label} · {h.by_name}</span>
            </span>
            {i > 0 ? (
              <button className="link-btn" style={{ fontSize: 12 }} disabled={busy} onClick={() => confirm(`ย้อนกลับไปเป็น v0.${h.ver}?`) && run({ action: "revert", versionId: h.id, data: {} }, "ย้อนกลับแล้ว")}>ย้อนกลับ</button>
            ) : <span />}
          </div>
        ))}
      </div>
      <Link href={"/plants/" + p.id} className="link-btn" style={{ alignSelf: "flex-start" }}>ดูหน้าโปรไฟล์สาธารณะ →</Link>
    </>
  );
}

function Users({ me }: { me: Me }) {
  const { flash } = useApp();
  const [users, setUsers] = useState<(Me & { created_at: string })[] | null>(null);
  const load = () => api<{ users: (Me & { created_at: string })[] }>("/api/admin/users", "GET").then((r) => setUsers(r.users), (e) => flash(e.message));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { load(); }, []);
  return (
    <section className="wrap-wide adm-body">
      <div className="adm-main">
        <p className="body-2">กำหนดสิทธิ์: “บรรณาธิการ” แก้ไขข้อมูลพืชและรูปได้ · “ผู้ดูแลระบบ” จัดการผู้ใช้ได้ด้วย</p>
        <div className="table-wrap">
          <table>
            <thead><tr><th>ชื่อ</th><th>อีเมล</th><th>สมัครเมื่อ</th><th>บทบาท</th></tr></thead>
            <tbody>
              {(users || []).map((u) => (
                <tr key={u.id}>
                  <td className="nm">{u.name}</td>
                  <td>{u.email}</td>
                  <td className="vr">{u.created_at.slice(0, 10)}</td>
                  <td>
                    {u.id === me.id ? (
                      <span className="cg">{ROLE_LABEL[u.role]} (คุณ)</span>
                    ) : (
                      <select
                        value={u.role}
                        onChange={(e) => api("/api/admin/users", "PATCH", { id: u.id, role: e.target.value }).then(() => { flash("อัปเดตบทบาทแล้ว"); load(); }, (er) => flash(er.message))}
                        style={{ padding: "6px 10px", borderRadius: 8, border: "1px solid var(--pale)", background: "var(--ivory)", fontFamily: "var(--ui)", fontSize: 14 }}
                      >
                        {(Object.keys(ROLE_LABEL) as Role[]).map((r) => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}
                      </select>
                    )}
                  </td>
                </tr>
              ))}
              {!users && <tr><td colSpan={4} className="muted">กำลังโหลด…</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
