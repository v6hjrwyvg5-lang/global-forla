"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { CardData } from "@/lib/constants";
import StatusBadge from "@/components/StatusBadge";
import ImageSlot from "@/components/ImageSlot";
import { api, useApp } from "@/components/Providers";

export type SavedItem = { card: CardData; note: string; date: string };

function NoteField({ id, initial }: { id: string; initial: string }) {
  const [v, setV] = useState(initial);
  const [state, setState] = useState<"" | "saving" | "saved" | "error">("");
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    setState("saving");
    const t = setTimeout(() => {
      api("/api/collections", "PATCH", { plantId: id, note: v }).then(() => setState("saved"), () => setState("error"));
    }, 600);
    return () => clearTimeout(t);
  }, [v, id]);
  return (
    <label className="stack" style={{ gap: 6 }}>
      <span className="eyebrow-sm" style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
        <span>MY NOTE · โน้ตส่วนตัว</span>
        <span style={{ letterSpacing: 0, fontWeight: 400 }}>
          {state === "saving" ? "กำลังบันทึก…" : state === "saved" ? "บันทึกแล้ว" : state === "error" ? "บันทึกไม่สำเร็จ" : ""}
        </span>
      </span>
      <textarea value={v} onChange={(e) => setV(e.target.value)} rows={3} placeholder="เช่น ปลูกไว้หน้าบ้าน รดน้ำทุกเช้า" />
    </label>
  );
}

export default function CollectionsClient({ items }: { items: SavedItem[] }) {
  const { saved, toggleSave } = useApp();
  const visible = items.filter((i) => saved.has(i.card.id));
  if (!visible.length)
    return (
      <div className="empty-box" style={{ gap: 14 }}>
        <span className="t">ยังไม่มีพืชในคอลเลกชัน</span>
        <span className="d" style={{ maxWidth: 440 }}>กดปุ่ม “บันทึก” บนการ์ดหรือหน้าโปรไฟล์ เพื่อเก็บพืชที่สนใจพร้อมจดโน้ตส่วนตัว</span>
        <Link href="/explore" className="btn" style={{ padding: "10px 24px" }}>เริ่มสำรวจพืช</Link>
      </div>
    );
  return (
    <div className="stack" style={{ gap: 16 }}>
      {visible.map(({ card: c, note, date }) => (
        <div className="coll-item" key={c.id}>
          <div className="thumb">
            <ImageSlot slot={"img-" + c.id} src={c.img} placeholder={"ภาพ" + c.name_th} alt={c.name_th} />
          </div>
          <div className="bd">
            <div className="hd">
              <Link href={"/plants/" + c.id} className="nm">
                <b>{c.name_th}</b>
                <span><span style={{ fontFamily: "var(--ui)" }}>{c.name_en}</span> · <i>{c.sci}</i></span>
              </Link>
              <StatusBadge status={c.status} />
            </div>
            <NoteField id={c.id} initial={note} />
            <div className="ft">
              <span>บันทึกเมื่อ {date}</span>
              <div style={{ display: "flex", gap: 16 }}>
                <Link href={"/plants/" + c.id}>เปิดโปรไฟล์</Link>
                <button onClick={() => toggleSave(c.id)}>นำออก</button>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
