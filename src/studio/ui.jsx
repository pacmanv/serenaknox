// Small shared pieces for the studio dashboard.

const STATUS_STYLES = {
  pending: 'border-amber-300 bg-amber-50 text-amber-800',
  confirmed: 'border-fern/30 bg-mint text-fern',
  completed: 'border-ink/20 text-muted',
  declined: 'border-red-700/20 text-red-700',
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
  pending: 'bg-amber-400',
  confirmed: 'bg-fern',
  completed: 'bg-faint',
  declined: 'bg-red-400',
};

export function Stat({ label, value, hint }) {
  return (
    <div className="glass rounded-2xl p-5">
      <p className="text-[0.6rem] uppercase tracking-[0.24em] text-faint">{label}</p>
      <p className="mt-3 font-display text-4xl leading-none">{value}</p>
      {hint && <p className="mt-2 text-xs text-muted">{hint}</p>}
    </div>
  );
}
