import { cn } from "@/lib/utils";

const styles: Record<string, string> = {
  available: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  inactive: "bg-slate-100 text-slate-700 ring-slate-200",
  service: "bg-amber-50 text-amber-800 ring-amber-200",
  rental: "bg-blue-50 text-blue-700 ring-blue-200",
  purchase: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  paid: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  pending: "bg-amber-50 text-amber-800 ring-amber-200",
  unpaid: "bg-slate-100 text-slate-700 ring-slate-200",
  failed: "bg-rose-50 text-rose-700 ring-rose-200",
  refunded: "bg-violet-50 text-violet-700 ring-violet-200",
  pending_verification: "bg-amber-50 text-amber-800 ring-amber-200",
  approved: "bg-blue-50 text-blue-700 ring-blue-200",
  handover: "bg-cyan-50 text-cyan-700 ring-cyan-200",
  active: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  overdue: "bg-rose-50 text-rose-700 ring-rose-200",
  completed: "bg-slate-100 text-slate-700 ring-slate-200",
  cancelled: "bg-orange-50 text-orange-700 ring-orange-200",
  rejected: "bg-rose-50 text-rose-700 ring-rose-200",
  online: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  offline: "bg-slate-100 text-slate-700 ring-slate-200",
  attention: "bg-rose-50 text-rose-700 ring-rose-200",
  inside: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  outside: "bg-rose-50 text-rose-700 ring-rose-200",
  unknown: "bg-slate-100 text-slate-700 ring-slate-200",
};

export function StatusBadge({ value, label }: { value: string; label?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded px-2.5 py-1 text-xs font-bold capitalize ring-1",
        styles[value] ?? "bg-slate-100 text-slate-700 ring-slate-200",
      )}
    >
      {label ?? value.replaceAll("_", " ")}
    </span>
  );
}
