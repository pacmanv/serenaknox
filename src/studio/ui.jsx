// Small shared pieces for the studio dashboard.

const STATUS_STYLES = {
  pending: 'border-amber-200/30 text-amber-100',
  confirmed: 'border-emerald-200/30 text-emerald-100',
  completed: 'border-white/20 text-silver',
  declined: 'border-red-200/25 text-red-200/80',
};

export function StatusBadge({ status }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[0.6rem] uppercase tracking-[0.2em] ${STATUS_STYLES[status]}`}>
      <span className="h-1 w-1 rounded-full bg-current" aria-hidden />
      {status}
    </span>
  );
}

export const STATUS_DOT = {
  pending: 'bg-amber-200',
  confirmed: 'bg-emerald-200',
  completed: 'bg-silver',
  declined: 'bg-red-300/70',
};

export function Stat({ label, value, hint }) {
  return (
    <div className="glass rounded-2xl p-5">
      <p className="text-[0.6rem] uppercase tracking-[0.24em] text-smoke">{label}</p>
      <p className="mt-3 font-display text-4xl leading-none">{value}</p>
      {hint && <p className="mt-2 text-xs text-silver">{hint}</p>}
    </div>
  );
}
