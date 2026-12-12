"use client";
import { useState } from "react";
import type { Disease } from "@/lib/constants";
import { useApp } from "@/components/Providers";

export function ProfileActions({ id, cite }: { id: string; cite: string }) {
  const { saved, toggleSave, flash } = useApp();
  const on = saved.has(id);
  async function copy() {
    const txt = `${cite} ${location.origin}/plants/${id}`;
    try {
      await navigator.clipboard.writeText(txt);
      flash("คัดลอกการอ้างอิงแล้ว");
    } catch {
      prompt("คัดลอกข้อความนี้", txt);
    }
  }
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
      <button className={"btn" + (on ? " btn-ghost" : "")} style={on ? { background: "var(--white)" } : undefined} aria-pressed={on} onClick={() => toggleSave(id)}>
        {on ? "✓ อยู่ในคอลเลกชันแล้ว" : "+ บันทึกลงคอลเลกชัน"}
      </button>
      <button className="btn btn-soft" onClick={copy}>คัดลอกการอ้างอิง</button>
    </div>
  );
}

export function Diseases({ items }: { items: Disease[] }) {
  const [open, setOpen] = useState(0);
  if (!items.length) return <p className="muted">ยังไม่มีข้อมูลโรคและศัตรูพืช</p>;
  return (
    <div className="acc">
      {items.map((d, i) => {
        const on = open === i;
        return (
          <div key={i}>
            <button onClick={() => setOpen(on ? -1 : i)} aria-expanded={on}>
              <span className="nm">{d.name}</span>
              <span className="sg" aria-hidden>{on ? "−" : "+"}</span>
            </button>
            {on && (
              <div className="panel">
                <div><span className="eyebrow-sm">SYMPTOMS · อาการ</span><span>{d.symptoms}</span></div>
                <div><span className="eyebrow-sm">TREATMENT · ป้องกันและรักษา</span><span>{d.treatment}</span></div>
                {d.note && <span className="note">หมายเหตุ: {d.note}</span>}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
