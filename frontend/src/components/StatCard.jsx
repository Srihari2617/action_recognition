export default function StatCard({ icon: Icon, label, value, hint }) {
  return (
    <div className="card p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-500">{label}</p>
        <div className="rounded-lg bg-brand-50 p-2 text-brand-600 dark:bg-brand-600/15 dark:text-brand-100">
          <Icon size={16} />
        </div>
      </div>
      <p className="mt-3 truncate text-2xl font-semibold" title={String(value)}>{value}</p>
      {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
    </div>
  );
}
