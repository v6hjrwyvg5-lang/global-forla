import Link from "next/link";
import { CATS, FEATURED, PIPELINE } from "@/lib/constants";
import { allPlants, statusCounts, toCard } from "@/lib/plants";
import { imageMap } from "@/lib/images";
import PlantCard from "@/components/PlantCard";
import StatusBadge from "@/components/StatusBadge";
import ImageSlot from "@/components/ImageSlot";
import HeroSearch from "./HeroSearch";

export const dynamic = "force-dynamic";

const SUGGEST: [string, string, boolean][] = [
  ["มะม่วง", "/explore?q=" + encodeURIComponent("มะม่วง"), false],
  ["Monstera", "/explore?q=Monstera", false],
  ["Ocimum", "/explore?q=Ocimum", true],
  ["ไม้ในบ้าน", "/explore?cat=" + encodeURIComponent("ไม้ในบ้าน"), false],
];

const PILLARS = [
  ["01", "DISCOVER", "ค้นพบ", "ค้นหาด้วยชื่อไทย อังกฤษ ชื่อวิทยาศาสตร์ ลักษณะ หรือถิ่นอาศัย"],
  ["02", "UNDERSTAND", "เข้าใจ", "โปรไฟล์ที่เชื่อมอนุกรมวิธาน ถิ่นอาศัย การปลูก และการดูแลไว้ด้วยกัน"],
  ["03", "COLLECT", "สะสม", "บันทึกพืชที่สนใจลงคอลเลกชัน พร้อมโน้ตส่วนตัว"],
  ["04", "CONTRIBUTE", "ร่วมแก้ไข", "เสนอแก้ไขพร้อมหลักฐาน และผ่านการตรวจของผู้ดูแลข้อมูลก่อนเผยแพร่"],
];

export default function Home() {
  const all = allPlants();
  const images = imageMap();
  const sc = statusCounts(all);
  const diseaseTotal = all.reduce((n, p) => n + (p.diseases || []).length, 0);
  const featured = FEATURED.map((s) => all.find((p) => p.scientific_name === s)).filter((p) => !!p).map((p) => toCard(p, images));
  const draftAll = (sc.draft || 0) === all.length;

  return (
    <>
      <section className="hero">
        <div className="wrap main">
          <div className="copy">
            <div className="kicker">GLOBAL BOTANICAL KNOWLEDGE ECOSYSTEM</div>
            <h1>Discover Every Plant. Understand Every Life.</h1>
            <p className="lede">สารานุกรมพืชภาษาไทยที่บอกคุณตรง ๆ ว่าข้อมูลแต่ละส่วนผ่านการตรวจแล้วหรือยัง — เพราะเป้าหมายไม่ใช่ข้อมูลมากที่สุด แต่เป็นความรู้ที่คนกล้าใช้</p>
            <HeroSearch />
            <div className="suggest">
              <span>ลองค้นหา</span>
              {SUGGEST.map(([label, href, it]) => (
                <Link key={label} href={href} style={it ? { fontStyle: "italic" } : undefined}>{label}</Link>
              ))}
            </div>
          </div>
          <div className="art">
            <ImageSlot slot="hero-illustration" src={images["hero-illustration"]} placeholder="ภาพประกอบพฤกษศาสตร์ลายเส้น (hero)" />
          </div>
        </div>
        <div className="stats-band">
          <div className="wrap stats">
            <div className="stat"><b>{all.length}</b><span>ชนิดพืช</span></div>
            <div className="stat"><b>{diseaseTotal}</b><span>โรคและศัตรูพืช</span></div>
            <div className="stat"><b>{sc.verified || 0}</b><span>ยืนยันกับแหล่งอ้างอิงแล้ว</span></div>
          </div>
        </div>
      </section>

      <section className="wrap home-sec">
        <div className="sec-head-row">
          <div className="stack" style={{ gap: 10 }}>
            <div className="eyebrow">CATEGORIES</div>
            <h2 className="h2-sec">หกหมวดหมู่พืช</h2>
          </div>
          <Link href="/explore" className="ui-link">ดูพืชทั้งหมด →</Link>
        </div>
        <div className="cat-grid">
          {CATS.map((c) => {
            const list = all.filter((p) => p.category === c.th);
            return (
              <Link key={c.th} href={"/explore?cat=" + encodeURIComponent(c.th)} className="cat-cell">
                <span className="top"><span className="en">{c.en}</span><span className="n">{list.length} ชนิด</span></span>
                <span className="th">{c.th}</span>
                <span className="ex">{list.slice(0, 3).map((p) => p.name_th).join(" · ")}</span>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="wrap home-sec">
        <div className="sec-head">
          <div className="eyebrow">FEATURED PLANTS</div>
          <h2 className="h2-sec">พืชแนะนำ</h2>
        </div>
        <div className="card-grid">
          {featured.map((c) => <PlantCard key={c.id} c={c} />)}
        </div>
      </section>

      <section className="wrap home-sec">
        <div className="sec-head" style={{ maxWidth: 640, marginBottom: 40 }}>
          <div className="eyebrow">FOUR PILLARS</div>
          <h2 className="h2-sec">จากการค้นพบ สู่ความเข้าใจ</h2>
        </div>
        <div className="pillars">
          {PILLARS.map(([n, en, th, d]) => (
            <div className="pillar" key={n}>
              <span className="no">{n}</span>
              <span className="en">{en}</span>
              <span className="th">{th}</span>
              <p>{d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="wrap home-sec">
        <div className="trust-box">
          <div className="intro">
            <div>
              <div className="eyebrow">VERIFICATION STATUS</div>
              <h2>ทุกโปรไฟล์บอกสถานะการตรวจสอบเสมอ</h2>
            </div>
            <p>
              ฐานข้อมูลเปิดอย่าง WFO, POWO และ GBIF ให้ได้เพียงชื่อและอนุกรมวิธาน ส่วนการปลูก การดูแล และโรคพืชต้องเขียนและตรวจเอง
              {draftAll
                ? ` ตอนนี้ข้อมูลทั้ง ${all.length} ชนิดยังเป็นฉบับร่าง และเราจะบอกคุณตรง ๆ จนกว่าจะตรวจเสร็จ`
                : ` ตอนนี้ยืนยันแล้ว ${sc.verified || 0} ชนิด ตรวจแล้ว ${sc.reviewed || 0} ชนิด และยังเป็นฉบับร่าง ${sc.draft || 0} ชนิด — เราจะบอกคุณตรง ๆ ทุกหน้า`}
            </p>
          </div>
          <div className="status-grid">
            <div><StatusBadge status="draft" size="md" /><span>ร่าง ยังไม่ได้ตรวจกับแหล่งอ้างอิง</span></div>
            <div><StatusBadge status="reviewed" size="md" /><span>ผู้ดูแลข้อมูลตรวจชื่อและอนุกรมวิธานแล้ว</span></div>
            <div><StatusBadge status="verified" size="md" /><span>ตรวจกับแหล่งอ้างอิงที่เชื่อถือได้ และแนบแหล่งที่มาแล้ว</span></div>
          </div>
          <div className="pipeline">
            {PIPELINE.map(([n, en, th]) => (
              <div key={n}><span className="k">{n} · {en}</span><span className="v">{th}</span></div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
