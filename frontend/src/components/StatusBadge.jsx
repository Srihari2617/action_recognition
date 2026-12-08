const STYLES = {
  COMPLETED: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400",
  FAILED: "bg-red-50 text-red-700 dark:bg-red-950/50 dark:text-red-400",
  PROCESSING: "bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-400",
  PENDING: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300",
};

export default function StatusBadge({ status }) {
  return (
    <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${STYLES[status] || STYLES.PENDING}`}>
      {status.charAt(0) + status.slice(1).toLowerCase()}
    </span>
  );
}
