import { useState } from 'react';
import { isDateBookable, openSlots, toggleBlockedDate } from '../lib/bookingStore.js';
import { formatLong, formatMonth, formatTime, fromKey, monthGrid, startOfToday, toKey, WEEKDAYS } from '../lib/dates.js';
import { ArrowLeft, ArrowRight } from '../components/ui/Icons.jsx';
import { STATUS_DOT, StatusBadge } from './ui.jsx';

const HATCH = 'bg-[repeating-linear-gradient(135deg,rgba(255,255,255,0.06)_0_5px,transparent_5px_11px)]';

function groupByDate(bookings) {
  return bookings.reduce((acc, b) => {
    if (b.status === 'declined') return acc;
    return { ...acc, [b.date]: [...(acc[b.date] ?? []), b].sort((x, y) => x.time.localeCompare(y.time)) };
  }, {});
}

export function CalendarPanel({ snapshot }) {
  const today = startOfToday();
  const todayKey = toKey(today);
  const [month, setMonth] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1));
  const [selected, setSelected] = useState(todayKey);
  const [error, setError] = useState('');
  const { settings } = snapshot;
  const byDate = groupByDate(snapshot.bookings);
  const cells = monthGrid(month);

  const selectedBookings = byDate[selected] ?? [];
  const isBlocked = settings.blockedDates.includes(selected);
  const isWorkday = settings.weekdays[fromKey(selected).getDay()];
  const slots = openSlots(snapshot, selected);
  const dayState = isBlocked ? 'Blocked' : !isWorkday ? 'Day off (weekly schedule)' : isDateBookable(settings, selected) ? 'Open for booking' : 'Outside booking window';

  const shift = (d) => setMonth((m) => new Date(m.getFullYear(), m.getMonth() + d, 1));

  return (
    <div className="grid gap-6 xl:grid-cols-12">
      <div className="glass rounded-3xl p-5 sm:p-7 xl:col-span-8">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-3xl">{formatMonth(month)}</h3>
          <div className="flex gap-1">
            <button type="button" onClick={() => shift(-1)} aria-label="Previous month" className="rounded-full p-2 text-silver hover:bg-white/5 hover:text-bone">
              <ArrowLeft />
            </button>
            <button type="button" onClick={() => shift(1)} aria-label="Next month" className="rounded-full p-2 text-silver hover:bg-white/5 hover:text-bone">
              <ArrowRight />
            </button>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-7 gap-1 text-center text-[0.6rem] uppercase tracking-[0.18em] text-smoke" aria-hidden>
          {WEEKDAYS.map((d) => (
            <span key={d} className="pb-2">
              {d}
            </span>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1">
          {cells.map((cell) => {
            const items = byDate[cell.key] ?? [];
            const blocked = settings.blockedDates.includes(cell.key);
            const off = !settings.weekdays[cell.date.getDay()];
            const isSel = cell.key === selected;
            return (
              <button
                key={cell.key}
                type="button"
                onClick={() => setSelected(cell.key)}
                aria-pressed={isSel}
                aria-label={`${formatLong(cell.key)}: ${items.length} session${items.length === 1 ? '' : 's'}${blocked ? ', blocked' : ''}`}
                className={`relative flex min-h-[64px] flex-col rounded-xl border p-1.5 text-left transition sm:min-h-[92px] sm:p-2 ${
                  isSel ? 'border-bone' : 'border-white/5 hover:border-white/20'
                } ${cell.inMonth ? '' : 'opacity-30'} ${blocked ? HATCH : ''} ${off && !blocked ? 'bg-white/[0.015]' : ''}`}
              >
                <span className={`self-start text-xs tabular-nums ${cell.key === todayKey ? 'rounded-full bg-bone px-1.5 text-obsidian' : off ? 'text-smoke' : 'text-bone'}`}>
                  {cell.date.getDate()}
                </span>
                <span className="mt-auto hidden flex-col gap-0.5 sm:flex">
                  {items.slice(0, 2).map((b) => (
                    <span key={b.id} className="flex items-center gap-1 truncate text-[0.62rem] text-silver">
                      <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${STATUS_DOT[b.status]}`} />
                      {formatTime(b.time).replace(':00', '')} {b.name.split(' ')[0]}
                    </span>
                  ))}
                  {items.length > 2 && <span className="text-[0.6rem] text-smoke">+{items.length - 2} more</span>}
                </span>
                {items.length > 0 && (
                  <span className="mt-auto flex gap-0.5 sm:hidden">
                    {items.map((b) => (
                      <span key={b.id} className={`h-1.5 w-1.5 rounded-full ${STATUS_DOT[b.status]}`} />
                    ))}
                  </span>
                )}
              </button>
            );
          })}
        </div>
        <div className="mt-5 flex flex-wrap gap-4 text-[0.62rem] uppercase tracking-[0.18em] text-smoke">
          <span className="flex items-center gap-2"><span className={`h-1.5 w-1.5 rounded-full ${STATUS_DOT.pending}`} /> Pending</span>
          <span className="flex items-center gap-2"><span className={`h-1.5 w-1.5 rounded-full ${STATUS_DOT.confirmed}`} /> Confirmed</span>
          <span className="flex items-center gap-2"><span className={`h-1.5 w-1.5 rounded-full ${STATUS_DOT.completed}`} /> Completed</span>
          <span className="flex items-center gap-2"><span className={`h-3 w-4 rounded ${HATCH}`} /> Blocked</span>
        </div>
      </div>

      <aside className="glass rounded-3xl p-6 sm:p-7 xl:col-span-4">
        <p className="eyebrow">Selected day</p>
        <h3 className="display mt-3 text-3xl">{formatLong(selected)}</h3>
        <p className="mt-2 text-sm text-silver">{dayState}</p>

        <button
          type="button"
          onClick={() => toggleBlockedDate(selected).catch((e) => setError(e.message))}
          className={`${isBlocked ? 'btn-primary' : 'btn-ghost'} mt-6 w-full justify-center`}
        >
          {isBlocked ? 'Unblock this day' : 'Block this day'}
        </button>
        {error && <p className="mt-3 text-xs text-red-300/90">{error}</p>}

        <p className="eyebrow mt-10">Sessions</p>
        {selectedBookings.length ? (
          <ul className="mt-3">
            {selectedBookings.map((b) => (
              <li key={b.id} className="hairline border-t py-4">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm text-bone">{formatTime(b.time)}</span>
                  <StatusBadge status={b.status} />
                </div>
                <p className="mt-1 font-display text-xl">{b.name}</p>
                <p className="text-xs text-silver">{b.shootType}</p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-sm text-smoke">No sessions booked.</p>
        )}

        <p className="eyebrow mt-10">Open start times</p>
        <p className="mt-3 text-sm text-silver">{slots.length ? slots.map(formatTime).join(' · ') : 'None'}</p>
      </aside>
    </div>
  );
}
