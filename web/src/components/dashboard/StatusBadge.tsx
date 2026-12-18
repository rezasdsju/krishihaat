const BADGE_STYLES: Record<string, string> = {
  open: "bg-emerald-100 text-emerald-800 dark:bg-emerald-400/15 dark:text-emerald-200",
  confirmed: "bg-emerald-100 text-emerald-800 dark:bg-emerald-400/15 dark:text-emerald-200",
  paid: "bg-emerald-100 text-emerald-800 dark:bg-emerald-400/15 dark:text-emerald-200",
  VALID: "bg-emerald-100 text-emerald-800 dark:bg-emerald-400/15 dark:text-emerald-200",
  dispatched: "bg-sky-100 text-sky-800 dark:bg-sky-400/15 dark:text-sky-200",
  delivered: "bg-teal-100 text-teal-800 dark:bg-teal-400/15 dark:text-teal-200",
  pending: "bg-amber-100 text-amber-800 dark:bg-amber-300/15 dark:text-amber-200",
  unpaid: "bg-amber-100 text-amber-800 dark:bg-amber-300/15 dark:text-amber-200",
  refund_pending: "bg-orange-100 text-orange-800 dark:bg-orange-400/15 dark:text-orange-200",
  cancelled: "bg-rose-100 text-rose-800 dark:bg-rose-400/15 dark:text-rose-200",
  CANCELLED: "bg-rose-100 text-rose-800 dark:bg-rose-400/15 dark:text-rose-200",
  failed: "bg-rose-100 text-rose-800 dark:bg-rose-400/15 dark:text-rose-200",
  FAILED: "bg-rose-100 text-rose-800 dark:bg-rose-400/15 dark:text-rose-200",
};

function formatStatusLabel(status: string): string {
  if (status === "VALID" || status === "FAILED" || status === "CANCELLED") {
    return status;
  }

  return status
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export default function StatusBadge({ status }: { status: string }) {
  const style =
    BADGE_STYLES[status] ??
    "bg-stone-100 text-stone-700 dark:bg-white/10 dark:text-stone-300";

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-bold ${style}`}
    >
      {formatStatusLabel(status)}
    </span>
  );
}
