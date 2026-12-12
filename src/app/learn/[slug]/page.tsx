import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ARTICLES } from "@/lib/articles";
import { imageMap } from "@/lib/images";
import ImageSlot from "@/components/ImageSlot";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const a = ARTICLES.find((x) => x.slug === slug);
  return a ? { title: a.title, description: a.desc } : {};
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;
  const i = ARTICLES.findIndex((x) => x.slug === slug);
  if (i < 0) notFound();
  const a = ARTICLES[i];
  const slot = "learn-" + (i + 1);
  return (
    <article className="article">
      <nav className="crumbs"><Link href="/learn">เรียนรู้</Link><span>/</span><span className="cur">{a.tag}</span></nav>
      <div className="stack" style={{ gap: 12 }}>
        <span className="eyebrow">{a.tag} · {a.mins} นาที</span>
        <h1 className="h1-page">{a.title}</h1>
        <p className="body-2" style={{ fontSize: 19 }}>{a.desc}</p>
      </div>
      <div className="media"><ImageSlot slot={slot} src={imageMap()[slot]} placeholder="ภาพประกอบบทความ" /></div>
      {a.body.map((b, j) => (
        <div key={j} className="stack" style={{ gap: 10 }}>
          {b.h && <h2>{b.h}</h2>}
          <p>{b.p}</p>
        </div>
      ))}
      <Link href="/learn#glossary" className="ui-link">ดูอภิธานศัพท์ →</Link>
    </article>
  );
}
