import { STATUS, type Status } from "@/lib/constants";

export default function StatusBadge({ status, size }: { status: Status; size?: "md" | "lg" }) {
  const s = STATUS[status] || STATUS.draft;
  return (
    <span className={"badge" + (size ? " badge-" + size : "")} style={{ background: s.bg, color: s.fg, borderColor: s.bd }}>
      <span className="ic" aria-hidden>{s.icon}</span>
      {s.label}
    </span>
  );
}
