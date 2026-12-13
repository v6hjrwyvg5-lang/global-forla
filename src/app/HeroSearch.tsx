"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function HeroSearch() {
  const [q, setQ] = useState("");
  const router = useRouter();
  return (
    <form
      className="hero-search"
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        router.push("/explore" + (q.trim() ? "?q=" + encodeURIComponent(q.trim()) : ""));
      }}
    >
      <label className="sr-only" htmlFor="hero-q">ค้นหาพืช</label>
      <input id="hero-q" value={q} onChange={(e) => setQ(e.target.value)} placeholder="ค้นหาด้วยชื่อไทย อังกฤษ หรือชื่อวิทยาศาสตร์" />
      <button type="submit">ค้นหา</button>
    </form>
  );
}
