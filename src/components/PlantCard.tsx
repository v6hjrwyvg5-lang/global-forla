"use client";
import Link from "next/link";
import type { CardData } from "@/lib/constants";
import StatusBadge from "./StatusBadge";
import ImageSlot from "./ImageSlot";
import { useApp } from "./Providers";

export default function PlantCard({ c }: { c: CardData }) {
  const { saved, toggleSave } = useApp();
  const on = saved.has(c.id);
  const href = "/plants/" + c.id;
  return (
    <article className="pcard">
      <div className="media">
        <ImageSlot key={c.img || "none"} slot={"img-" + c.id} src={c.img} placeholder={"ภาพ" + c.name_th} alt={c.name_th} />
      </div>
      <div className="bd">
        <div className="row1">
          <span className="cat">{c.category}</span>
          <StatusBadge status={c.status} />
        </div>
        <Link href={href} className="names">
          <h3>{c.name_th}</h3>
          <div className="en">{c.name_en}</div>
          <div className="sci">{c.sci}</div>
        </Link>
        <div className="tags">
          <span className="tag">{c.light}</span>
          <span className="tag">{c.difficulty}</span>
        </div>
        <div className="foot">
          <Link href={href} className="open">ดูโปรไฟล์ →</Link>
          <button className="save-btn" aria-pressed={on} onClick={() => toggleSave(c.id)}>
            {on ? "✓ บันทึกแล้ว" : "+ บันทึก"}
          </button>
        </div>
      </div>
    </article>
  );
}
