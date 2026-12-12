import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { allPlants, getPlant, latestVersion, toCard, verLabel } from "@/lib/plants";
import { imageMap } from "@/lib/images";
import StatusBadge from "@/components/StatusBadge";
import ImageSlot from "@/components/ImageSlot";
import PlantCard from "@/components/PlantCard";
import { ProfileActions, Diseases } from "./ProfileClient";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = getPlant((await params).id);
  if (!p) return { title: "ไม่พบโปรไฟล์พืช" };
  return {
    title: `${p.name_th} (${p.scientific_name})`,
    description: `${p.name_th} · ${p.name_en} · ${p.scientific_name} — ${(p.appearance || p.history || "").slice(0, 150)}`,
  };
}

const TOC: [string, string][] = [
  ["sec-taxonomy", "อนุกรมวิธาน"], ["sec-history", "ประวัติ"], ["sec-appearance", "ลักษณะ"], ["sec-where", "แหล่งที่พบ"],
  ["sec-plant", "วิธีปลูก"], ["sec-care", "การดูแล"], ["sec-prop", "การขยายพันธุ์"], ["sec-disease", "โรคและการรักษา"],
  ["sec-sources", "แหล่งอ้างอิง"], ["sec-notes", "หมายเหตุ"],
];

function Sec({ id, n, en, th, children }: { id: string; n: string; en: string; th: string; children: React.ReactNode }) {
  return (
    <section id={id} className="psec">
      <div className="eyebrow">{n} · {en}</div>
      <h2 className="h2-prof">{th}</h2>
      {children}
    </section>
  );
}

export default async function PlantPage({ params }: Props) {
  const { id } = await params;
  const p = getPlant(id);
  if (!p) notFound();
  const images = imageMap();
  const lv = latestVersion(p.id);
  const sources = p.sources || [];
  const fam = p.family || "";
  const famLatin = fam.split(" (")[0];
  const famTh = (fam.match(/\((.*)\)/) || [])[1] || "";
  const isHerb = p.category === "ผักและสมุนไพร";
  const note =
    p.verification_status === "draft"
      ? p.verification_note || "ข้อมูลนี้ยังเป็นฉบับร่าง ยังไม่ได้ตรวจกับแหล่งอ้างอิง"
      : p.verification_status === "verified"
        ? "ตรวจกับแหล่งอ้างอิงที่เชื่อถือได้ และแนบแหล่งที่มาแล้ว"
        : "ผู้ดูแลข้อมูลตรวจชื่อและอนุกรมวิธานแล้ว กำลังรอแนบแหล่งอ้างอิง";
  const versionText = lv && lv.ver > 1 ? `${verLabel(lv.ver)} · แก้ไข ${lv.created_at}` : `v0.1 · บันทึก ${p.recorded_date || ""}`;
  const related = allPlants().filter((x) => x.category === p.category && x.id !== p.id).slice(0, 4).map((x) => toCard(x, images));
  const care: [string, string, string][] = [
    ["LIGHT", "แสง", p.care_light], ["WATER", "น้ำ", p.care_water], ["SOIL", "ดิน", p.care_soil],
    ["FERTILIZER", "ปุ๋ย", p.care_fertilizer], ["TEMPERATURE", "อุณหภูมิ", p.care_temperature],
  ];
  const facts: [string, string][] = [
    ["CATEGORY · หมวด", p.category], ["LIGHT · แสง", p.light], ["CARE · ความยาก", p.difficulty],
    ["SIZE · ขนาด", p.size], ["WATER · น้ำ", p.watering_summary], ["ORIGIN · ถิ่นกำเนิด", p.origin],
  ];

  return (
    <>
      <section className="wrap" style={{ paddingTop: 28 }}>
        <nav className="crumbs" aria-label="breadcrumb">
          <Link href="/explore">สำรวจ</Link>
          <span>/</span>
          <Link href={"/explore?cat=" + encodeURIComponent(p.category)}>{p.category}</Link>
          <span>/</span>
          <span className="cur">{p.name_th}</span>
        </nav>
        <div className="prof-top">
          <div className="prof-media">
            <div className="prof-main-img">
              <ImageSlot slot={"img-" + p.id} src={images["img-" + p.id]} placeholder={"ภาพหลัก · " + p.name_th} alt={p.name_th} />
            </div>
            <div className="prof-gallery">
              {[["whole", "ทั้งต้น"], ["leaf", "ใบ"], ["flower", "ดอก / ผล"]].map(([k, label]) => {
                const slot = `img-${p.id}-${k}`;
                return (
                  <div key={k}>
                    <ImageSlot slot={slot} src={images[slot]} placeholder={label} alt={`${p.name_th} · ${label}`} />
                  </div>
                );
              })}
            </div>
          </div>
          <div className="prof-info">
            <div className="st">
              <StatusBadge status={p.verification_status} size="lg" />
              <span className="ver">{versionText}</span>
            </div>
            <div className="stack" style={{ gap: 6 }}>
              <h1>{p.name_th}</h1>
              <div className="en">{p.name_en}</div>
              <div className="sciname">{p.scientific_name}</div>
              <div className="fam">วงศ์ {p.family}</div>
            </div>
            <dl className="facts">
              {facts.map(([k, v]) => (
                <div key={k}><dt>{k}</dt><dd>{v || "—"}</dd></div>
              ))}
            </dl>
            <ProfileActions id={p.id} cite={`GLOBAL FLORA. (2026). ${p.name_th} (${p.scientific_name}). สถานะ: ${{ draft: "ฉบับร่าง", reviewed: "ตรวจแล้ว", verified: "ยืนยันแล้ว" }[p.verification_status]}.`} />
            <div className="trust-note">
              <span className="eyebrow-sm">TRUST NOTE</span>
              <span>{note}</span>
              <a href="#sec-sources" className="link-btn">{sources.length ? `ดูแหล่งอ้างอิง ${sources.length} รายการ ↓` : "ยังไม่มีแหล่งอ้างอิง ↓"}</a>
            </div>
          </div>
        </div>
      </section>

      <section className="wrap prof-body">
        <aside className="toc">
          <span className="eyebrow-sm">CONTENTS</span>
          {TOC.map(([sid, th]) => <a key={sid} href={"#" + sid}>{th}</a>)}
        </aside>
        <div className="prof-content">
          <Sec id="sec-taxonomy" n="01" en="TAXONOMY" th="อนุกรมวิธาน">
            <div className="tax">
              {[
                ["อาณาจักร", "Kingdom", "Plantae", "", false],
                ["วงศ์", "Family", famLatin, famTh, false],
                ["สกุล", "Genus", (p.scientific_name || "").split(" ")[0], "", true],
                ["ชนิด", "Species", p.scientific_name, "", true],
              ].map(([r, en, v, s, it]) => (
                <div key={String(en)}>
                  <span className="r">{r} · {en}</span>
                  <span className="v" style={it ? { fontStyle: "italic" } : undefined}>{v}</span>
                  {s && <span className="s">{s}</span>}
                </div>
              ))}
            </div>
            <span className="small">ชื่อและอนุกรมวิธานจะตรวจเทียบกับ WFO · POWO · GBIF ในขั้นตอน Normalize</span>
          </Sec>
          <Sec id="sec-history" n="02" en="HISTORY" th="ประวัติ"><p className="prose">{p.history}</p></Sec>
          <Sec id="sec-appearance" n="03" en="APPEARANCE" th="ลักษณะ"><p className="prose">{p.appearance}</p></Sec>
          <Sec id="sec-where" n="04" en="DISTRIBUTION" th="แหล่งที่พบ">
            <p className="prose">{p.where_found}</p>
            <span className="small" style={{ fontSize: 14 }}>ถิ่นกำเนิด: {p.origin}</span>
          </Sec>
          <Sec id="sec-plant" n="05" en="HOW TO PLANT" th="วิธีปลูก">
            <ol className="steps">
              {(p.how_to_plant || []).map((t, i) => (
                <li key={i}><span className="n">{String(i + 1).padStart(2, "0")}</span><span className="t">{t.replace(/^\s*\d+\.\s*/, "")}</span></li>
              ))}
            </ol>
          </Sec>
          <Sec id="sec-care" n="06" en="CARE" th="การดูแล">
            <div className="care-grid">
              {care.map(([en, th, tx]) => (
                <div key={en}><span className="eyebrow-sm">{en}</span><span className="th">{th}</span><span className="tx">{tx || "—"}</span></div>
              ))}
            </div>
          </Sec>
          <Sec id="sec-prop" n="07" en="PROPAGATION" th="การขยายพันธุ์"><p className="prose">{p.propagation}</p></Sec>
          <Sec id="sec-disease" n="08" en="PESTS & DISEASES" th="โรคและการรักษา">
            <Diseases items={p.diseases || []} />
            <span style={{ fontFamily: "var(--ui)", fontSize: 14, color: "var(--forest)" }}>สารป้องกันกำจัดศัตรูพืชทุกชนิด ให้ใช้ตามฉลากและคำแนะนำของเจ้าหน้าที่เกษตร</span>
          </Sec>
          <Sec id="sec-sources" n="09" en="SOURCES" th="แหล่งอ้างอิง">
            {sources.length === 0 ? (
              <div className="dash-box">
                <span className="t">ยังไม่มีแหล่งอ้างอิง ข้อมูลนี้เป็นฉบับร่าง</span>
                <span className="d">เนื้อหาในหน้านี้ยังไม่ได้เทียบกับแหล่งอ้างอิงภายนอก โปรดใช้ด้วยความระมัดระวัง</span>
              </div>
            ) : (
              <ol className="src-list">
                {sources.map((s, i) => (
                  <li key={i}>
                    <span>{s.title}</span>{" "}
                    {s.url && <a href={s.url} target="_blank" rel="noopener noreferrer nofollow">{s.url}</a>}
                  </li>
                ))}
              </ol>
            )}
          </Sec>
          <Sec id="sec-notes" n="10" en="NOTES & CAUTIONS" th="หมายเหตุและข้อควรระวัง">
            {p.notes && <p className="prose">{p.notes}</p>}
            {isHerb && <div className="callout">หากใช้เป็นยาหรือสมุนไพร ควรปรึกษาแพทย์ก่อนใช้</div>}
            {!p.notes && !isHerb && <p className="muted">ยังไม่มีข้อควรระวังเพิ่มเติมสำหรับพืชชนิดนี้</p>}
          </Sec>
        </div>
      </section>

      {related.length > 0 && (
        <section className="wrap related">
          <div className="head">
            <div className="eyebrow">RELATED</div>
            <h2 className="h2-prof">พืชในหมวด{p.category}</h2>
          </div>
          <div className="card-grid">
            {related.map((c) => <PlantCard key={c.id} c={c} />)}
          </div>
        </section>
      )}
    </>
  );
}
