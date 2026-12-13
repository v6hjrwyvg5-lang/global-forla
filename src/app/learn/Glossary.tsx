"use client";
import { useState } from "react";
import { GLOSSARY } from "@/lib/constants";

export default function Glossary() {
  const [q, setQ] = useState("");
  const n = q.trim().toLowerCase();
  const list = GLOSSARY.filter((g) => !n || `${g.th} ${g.en} ${g.def}`.toLowerCase().includes(n));
  return (
    <section className="wrap gloss" id="glossary">
      <div className="gloss-head">
        <div className="stack" style={{ gap: 10 }}>
          <div className="eyebrow">GLOSSARY</div>
          <h2 className="h2-sec">อภิธานศัพท์</h2>
        </div>
        <input className="pill-input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="ค้นหาคำศัพท์" aria-label="ค้นหาคำศัพท์" />
      </div>
      <dl className="gloss-list">
        {list.map((g) => (
          <div key={g.en}>
            <dt><b>{g.th}</b><span>{g.en}</span></dt>
            <dd>{g.def}</dd>
          </div>
        ))}
      </dl>
      {!list.length && <p className="muted">ไม่พบคำศัพท์ “{q}”</p>}
    </section>
  );
}
