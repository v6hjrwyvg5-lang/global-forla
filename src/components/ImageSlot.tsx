"use client";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { useApp } from "./Providers";

const Icon = () => (
  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <rect x="3" y="3" width="18" height="18" rx="2" />
    <circle cx="8.5" cy="8.5" r="1.5" />
    <path d="m21 15-5-5L5 21" />
  </svg>
);

/**
 * Image placeholder that shows an uploaded image when one exists.
 * Editors/admins can click or drag a file onto it to upload, or remove it.
 */
export default function ImageSlot({ slot, src, placeholder, alt }: { slot: string; src?: string; placeholder: string; alt?: string }) {
  const { user, flash } = useApp();
  const editable = !!user && (user.role === "editor" || user.role === "admin");
  const [url, setUrl] = useState(src);
  const [busy, setBusy] = useState(false);
  const [over, setOver] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  async function upload(file: File | undefined) {
    if (!file) return;
    if (!file.type.startsWith("image/")) return flash("รองรับเฉพาะไฟล์รูปภาพ");
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const r = await fetch(`/api/images/${slot}`, { method: "POST", body: fd });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || "อัปโหลดไม่สำเร็จ");
      setUrl(j.url);
      flash("อัปโหลดรูปแล้ว");
      router.refresh();
    } catch (e) {
      flash((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  // slots can sit inside links (cards); don't navigate when an editor picks a file
  function pick(e: React.SyntheticEvent) {
    e.preventDefault();
    e.stopPropagation();
    input.current?.click();
  }

  async function remove() {
    if (!confirm("ลบรูปนี้?")) return;
    setBusy(true);
    const r = await fetch(`/api/images/${slot}`, { method: "DELETE" });
    setBusy(false);
    if (r.ok) {
      setUrl(undefined);
      flash("ลบรูปแล้ว");
      router.refresh();
    }
  }

  const dnd = editable
    ? {
        onDragOver: (e: React.DragEvent) => { e.preventDefault(); setOver(true); },
        onDragLeave: () => setOver(false),
        onDrop: (e: React.DragEvent) => { e.preventDefault(); e.stopPropagation(); setOver(false); upload(e.dataTransfer.files[0]); },
      }
    : {};

  return (
    <div className={"slot" + (editable ? " editable" : "") + (over ? " over" : "")} {...dnd}>
      {url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={url} alt={alt || placeholder} loading="lazy" decoding="async" />
      ) : (
        <>
          <div
            className="slot-empty"
            onClick={editable ? pick : undefined}
            role={editable ? "button" : "img"}
            aria-label={placeholder}
            tabIndex={editable ? 0 : undefined}
            onKeyDown={editable ? (e) => (e.key === "Enter" || e.key === " ") && pick(e) : undefined}
          >
            <Icon />
            <span className="cap">{placeholder}</span>
            {editable && <span className="sub">คลิกหรือลากรูปมาวาง</span>}
          </div>
          <div className="slot-ring" />
        </>
      )}
      {editable && url && (
        <div className="slot-tools">
          <button type="button" onClick={pick}>เปลี่ยนรูป</button>
          <button type="button" onClick={(e) => { e.preventDefault(); e.stopPropagation(); remove(); }}>ลบ</button>
        </div>
      )}
      {/* rendered in <body> so its programmatic click never bubbles into a parent link */}
      {editable && mounted && createPortal(<input ref={input} type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/avif" hidden onChange={(e) => { upload(e.target.files?.[0]); e.target.value = ""; }} />, document.body)}
      {busy && <div className="slot-busy">กำลังอัปโหลด…</div>}
    </div>
  );
}
