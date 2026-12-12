"use client";
import { createContext, useCallback, useContext, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import type { Role } from "@/lib/constants";

export type SessionUser = { id: number; name: string; email: string; role: Role } | null;

type Ctx = {
  user: SessionUser;
  saved: Set<string>;
  toggleSave: (plantId: string) => Promise<void>;
  flash: (msg: string) => void;
};

const C = createContext<Ctx | null>(null);

export function useApp() {
  const c = useContext(C);
  if (!c) throw new Error("Providers missing");
  return c;
}

export async function api<T = unknown>(url: string, method: string, data?: unknown): Promise<T> {
  const r = await fetch(url, {
    method,
    headers: data === undefined ? undefined : { "Content-Type": "application/json" },
    body: data === undefined ? undefined : JSON.stringify(data),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error((j as { error?: string }).error || "เกิดข้อผิดพลาด ลองใหม่อีกครั้ง");
  return j as T;
}

export default function Providers({ user, savedIds, children }: { user: SessionUser; savedIds: string[]; children: React.ReactNode }) {
  const [saved, setSaved] = useState(() => new Set(savedIds));
  const [toast, setToast] = useState<string | null>(null);
  const t = useRef<ReturnType<typeof setTimeout>>(undefined);
  const router = useRouter();
  const path = usePathname();

  const flash = useCallback((msg: string) => {
    clearTimeout(t.current);
    setToast(msg);
    t.current = setTimeout(() => setToast(null), 2400);
  }, []);

  const toggleSave = useCallback(
    async (id: string) => {
      if (!user) {
        router.push("/login?next=" + encodeURIComponent(path));
        return;
      }
      const was = saved.has(id);
      const next = new Set(saved);
      if (was) next.delete(id);
      else next.add(id);
      setSaved(next);
      try {
        await api("/api/collections", "POST", { plantId: id });
        flash(was ? "นำออกจากคอลเลกชันแล้ว" : "บันทึกลงคอลเลกชันแล้ว");
        router.refresh();
      } catch (e) {
        setSaved(saved);
        flash((e as Error).message);
      }
    },
    [user, saved, router, path, flash]
  );

  return (
    <C.Provider value={{ user, saved, toggleSave, flash }}>
      {children}
      {toast && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}
    </C.Provider>
  );
}
