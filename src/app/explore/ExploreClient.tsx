"use client";
import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { CATS, DIFFS, LIGHTS, STATUS, STATUS_KEYS, type CardData } from "@/lib/constants";
import PlantCard from "@/components/PlantCard";

const PAGE = 24;
type Key = "cat" | "light" | "diff" | "status";
const FIELD: Record<Key, keyof CardData> = { cat: "category", light: "light", diff: "difficulty", status: "status" };

export default function ExploreClient({ cards }: { cards: CardData[] }) {
  const sp = useSearchParams();
  const router = useRouter();
  const path = usePathname();
  const f = { cat: sp.get("cat"), light: sp.get("light"), diff: sp.get("diff"), status: sp.get("status") };
  const urlQ = sp.get("q") || "";
  const [q, setQ] = useState(urlQ);
  const [shown, setShown] = useState(PAGE);

  // keep the input in sync when the URL changes (e.g. back button, header search)
  useEffect(() => setQ(urlQ), [urlQ]);

  function push(patch: Partial<Record<Key | "q", string | null>>) {
    const p = new URLSearchParams(sp.toString());
    for (const [k, v] of Object.entries(patch)) {
      if (v) p.set(k, v);
      else p.delete(k);
    }
    setShown(PAGE);
    const s = p.toString();
    router.replace(path + (s ? "?" + s : ""), { scroll: false });
  }

  // debounce typing into the URL
  useEffect(() => {
    if (q === urlQ) return;
    const t = setTimeout(() => push({ q: q.trim() || null }), 250);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  const needle = urlQ.trim().toLowerCase();
  const list = useMemo(
    () =>
      cards.filter(
        (c) =>
          (Object.keys(FIELD) as Key[]).every((k) => !f[k] || c[FIELD[k]] === f[k]) &&
          (!needle || [c.name_th, c.name_en, c.sci, c.family].join(" ").toLowerCase().includes(needle))
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [cards, needle, f.cat, f.light, f.diff, f.status]
  );

  // Log searches that found nothing so editors know what to add next.
  useEffect(() => {
    if (!needle || list.length) return;
    const t = setTimeout(() => {
      fetch("/api/search-miss", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ q: needle }) }).catch(() => {});
    }, 1500);
    return () => clearTimeout(t);
  }, [needle, list.length]);

  const count = (k: keyof CardData) => {
    const c: Record<string, number> = {};
    cards.forEach((x) => { c[String(x[k])] = (c[String(x[k])] || 0) + 1; });
    return c;
  };
  const groups: { key: Key; en: string; opts: [string, string][]; counts: Record<string, number> }[] = [
    { key: "cat", en: "CATEGORY · หมวด", opts: CATS.map((c) => [c.th, c.th]), counts: count("category") },
    { key: "light", en: "LIGHT · แสง", opts: LIGHTS.map((x) => [x, x]), counts: count("light") },
    { key: "diff", en: "CARE · ความยาก", opts: DIFFS.map((x) => [x, x]), counts: count("difficulty") },
    { key: "status", en: "STATUS · สถานะ", opts: STATUS_KEYS.map((k) => [k, STATUS[k].label]), counts: count("status") },
  ];
  const hasFilters = !!(urlQ || f.cat || f.light || f.diff || f.status);

  return (
    <>
      <section className="page-hero">
        <div className="wrap in">
          <div className="eyebrow">EXPLORE</div>
          <h1 className="h1-page" style={{ fontSize: "clamp(36px,4.6vw,56px)" }}>สำรวจพืชทั้งหมด</h1>
          <div className="search-bar" role="search">
            <label className="sr-only" htmlFor="explore-q">ค้นหา</label>
            <input id="explore-q" value={q} onChange={(e) => setQ(e.target.value)} placeholder="ชื่อไทย อังกฤษ ชื่อวิทยาศาสตร์ หรือวงศ์" />
            {q && <button onClick={() => { setQ(""); push({ q: null }); }}>ล้าง</button>}
          </div>
        </div>
      </section>
      <section className="wrap explore-body">
        <div className="filters">
          {groups.map((g) => (
            <div className="filter-row" key={g.key}>
              <span>{g.en}</span>
              <div>
                <button className="chip" aria-pressed={!f[g.key]} onClick={() => push({ [g.key]: null })}>
                  <span>ทั้งหมด</span>
                </button>
                {g.opts.map(([val, label]) => (
                  <button key={val} className="chip" aria-pressed={f[g.key] === val} onClick={() => push({ [g.key]: f[g.key] === val ? null : val })}>
                    <span>{label}</span>
                    <span className="n">{g.counts[val] || 0}</span>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="result-row">
          <span className="t" aria-live="polite">พบ {list.length} ชนิด</span>
          {hasFilters && (
            <button className="link-btn" onClick={() => { setQ(""); router.replace(path, { scroll: false }); setShown(PAGE); }}>ล้างตัวกรองทั้งหมด</button>
          )}
        </div>
        {list.length === 0 && (
          <div className="empty-box">
            <span className="t">ไม่พบพืชที่ตรงกับคำค้น</span>
            <span className="d">เราบันทึกคำค้นที่ไม่พบไว้ทุกสัปดาห์ เพื่อใช้เลือกพืชที่จะเพิ่มลงในสารานุกรมเป็นลำดับถัดไป</span>
          </div>
        )}
        <div className="card-grid">
          {list.slice(0, shown).map((c) => <PlantCard key={c.id} c={c} />)}
        </div>
        {list.length > shown && (
          <button className="more-btn" onClick={() => setShown(shown + PAGE)}>แสดงเพิ่ม (เหลืออีก {list.length - shown} ชนิด)</button>
        )}
      </section>
    </>
  );
}
