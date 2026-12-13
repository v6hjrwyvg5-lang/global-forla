import type { Metadata } from "next";
import Link from "next/link";
import { ARTICLES } from "@/lib/articles";
import { imageMap } from "@/lib/images";
import ImageSlot from "@/components/ImageSlot";
import Glossary from "./Glossary";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "เรียนรู้" };

export default function LearnPage() {
  const images = imageMap();
  return (
    <>
      <section className="wrap learn-top">
        <div className="stack" style={{ gap: 10, maxWidth: 720 }}>
          <div className="eyebrow">LEARN</div>
          <h1 className="h1-page">เรียนรู้</h1>
          <p className="body-2">บทความพื้นฐานและอภิธานศัพท์ สำหรับอ่านโปรไฟล์พืชให้เข้าใจ</p>
        </div>
        <div className="article-grid">
          {ARTICLES.map((a, i) => (
            <Link key={a.slug} href={"/learn/" + a.slug} className="article-card">
              <div className="media">
                <ImageSlot slot={"learn-" + (i + 1)} src={images["learn-" + (i + 1)]} placeholder="ภาพประกอบบทความ" />
              </div>
              <div className="bd">
                <span className="eyebrow-sm">{a.tag} · {a.mins} นาที</span>
                <span className="t">{a.title}</span>
                <span className="d">{a.desc}</span>
              </div>
            </Link>
          ))}
        </div>
      </section>
      <Glossary />
    </>
  );
}
