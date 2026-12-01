import { useState } from 'react';
import { motion } from 'framer-motion';
import { openSlots } from '../../lib/bookingStore.js';
import { addDays, formatLong, formatMonth, formatTime, monthGrid, startOfToday, toKey, WEEKDAYS } from '../../lib/dates.js';
import { ArrowLeft, ArrowRight } from '../ui/Icons.jsx';

/** Availability-aware date + time picker driven by the studio's schedule settings. */
export function BookingPicker({ snapshot, date, time, onChange, dateError, timeError }) {
  const today = startOfToday();
  const [month, setMonth] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1));
  const horizon = addDays(today, snapshot.settings.horizonDays);
  const minMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  const maxMonth = new Date(horizon.getFullYear(), horizon.getMonth(), 1);
  const cells = monthGrid(month);
  const todayKey = toKey(today);
  const slots = date ? openSlots(snapshot, date) : [];

  const shiftMonth = (delta) => setMonth((m) => new Date(m.getFullYear(), m.getMonth() + delta, 1));

  return (
    <div className="grid gap-8 md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
      <div>
        <div className="flex items-center justify-between">
          <p className="font-display text-2xl">{formatMonth(month)}</p>
          <div className="flex gap-1">
            <button
              type="button"
              onClick={() => shiftMonth(-1)}
              disabled={month <= minMonth}
              aria-label="Previous month"
              className="rounded-full p-2 text-silver transition hover:bg-white/5 hover:text-bone disabled:opacity-25"
            >
              <ArrowLeft />
            </button>
            <button
              type="button"
              onClick={() => shiftMonth(1)}
              disabled={month >= maxMonth}
              aria-label="Next month"
              className="rounded-full p-2 text-silver transition hover:bg-white/5 hover:text-bone disabled:opacity-25"
            >
              <ArrowRight />
            </button>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-7 text-center text-[0.6rem] uppercase tracking-[0.18em] text-smoke" aria-hidden>
          {WEEKDAYS.map((d) => (
            <span key={d} className="py-2">
              {d.slice(0, 2)}
            </span>
          ))}
        </div>
        <div role="grid" aria-label={`Available dates in ${formatMonth(month)}`} className="grid grid-cols-7 gap-1">
          {cells.map((cell) => {
            const isOpen = cell.inMonth && openSlots(snapshot, cell.key).length > 0;
            const isSelected = cell.key === date;
            return (
              <button
                key={cell.key}
                type="button"
                role="gridcell"
                disabled={!isOpen}
                aria-selected={isSelected}
                aria-label={`${formatLong(cell.key)}${isOpen ? '' : ' — unavailable'}`}
                onClick={() => onChange({ date: cell.key, time: '' })}
                className={`relative aspect-square rounded-full text-sm tabular-nums transition-colors duration-300 ${
                  !cell.inMonth ? 'invisible' : ''
                } ${isSelected ? 'text-obsidian' : isOpen ? 'text-bone hover:bg-white/10' : 'text-white/20 line-through decoration-white/10'}`}
              >
                {isSelected && (
                  <motion.span layoutId="booking-day" className="absolute inset-0 rounded-full bg-bone" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />
                )}
                <span className="relative">{cell.date.getDate()}</span>
                {cell.key === todayKey && !isSelected && (
                  <span className="absolute bottom-1.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-silver" aria-hidden />
                )}
              </button>
            );
          })}
        </div>
        {dateError && <p className="mt-3 text-xs text-red-300/90">{dateError}</p>}
      </div>

      <div className="md:border-l md:border-white/10 md:pl-8">
        <p className="field-label">Start time</p>
        {date ? (
          <>
            <p className="mt-1 text-sm text-silver">{formatLong(date)}</p>
            <div role="radiogroup" aria-label="Available start times" className="mt-5 grid grid-cols-2 gap-2">
              {slots.map((t) => {
                const isActive = t === time;
                return (
                  <button
                    key={t}
                    type="button"
                    role="radio"
                    aria-checked={isActive}
                    onClick={() => onChange({ date, time: t })}
                    className={`rounded-full border px-4 py-2.5 text-sm tabular-nums transition-all duration-300 ${
                      isActive ? 'border-bone bg-bone text-obsidian' : 'border-white/15 text-bone hover:border-white/40'
                    }`}
                  >
                    {formatTime(t)}
                  </button>
                );
              })}
            </div>
            <p className="mt-4 text-xs leading-relaxed text-smoke">Late-afternoon slots catch Middle Georgia&apos;s golden hour.</p>
          </>
        ) : (
          <p className="mt-2 text-sm leading-relaxed text-smoke">Choose an open date to see available start times.</p>
        )}
        {timeError && <p className="mt-3 text-xs text-red-300/90">{timeError}</p>}
      </div>
    </div>
  );
}
