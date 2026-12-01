import { useState } from 'react';
import { DEFAULT_SETTINGS, saveSettings, toggleBlockedDate } from '../lib/bookingStore.js';
import { formatShort, formatTime, startOfToday, toKey, WEEKDAYS } from '../lib/dates.js';
import { Close } from '../components/ui/Icons.jsx';

function Card({ title, hint, children }) {
  return (
    <section className="glass rounded-3xl p-6 sm:p-8">
      <h3 className="font-display text-2xl">{title}</h3>
      {hint && <p className="mt-1 text-sm text-silver">{hint}</p>}
      <div className="mt-6">{children}</div>
    </section>
  );
}

function NumberSetting({ label, value, min, max, suffix, onCommit }) {
  return (
    <label className="block">
      <span className="field-label">{label}</span>
      <span className="flex items-baseline gap-3">
        <input
          type="number"
          min={min}
          max={max}
          defaultValue={value}
          key={value}
          onBlur={(e) => {
            const n = Number.parseInt(e.target.value, 10);
            if (Number.isInteger(n) && n >= min && n <= max) onCommit(n);
            else e.target.value = String(value);
          }}
          className="field w-24 tabular-nums"
        />
        <span className="text-sm text-silver">{suffix}</span>
      </span>
    </label>
  );
}

export function AvailabilityPanel({ snapshot }) {
  const { settings } = snapshot;
  const [newSlot, setNewSlot] = useState('10:00');
  const [newBlock, setNewBlock] = useState('');
  const [error, setError] = useState('');
  const save = (patch) => saveSettings(patch).catch((e) => setError(e.message));
  const todayKey = toKey(startOfToday());

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {error && (
        <p role="alert" className="rounded-xl border border-red-300/20 px-4 py-3 text-sm text-red-200/90 lg:col-span-2">
          {error}
        </p>
      )}

      <Card title="Weekly schedule" hint="Days clients can request sessions.">
        <div className="grid grid-cols-7 gap-2">
          {WEEKDAYS.map((d, i) => {
            const on = settings.weekdays[i];
            return (
              <button
                key={d}
                type="button"
                aria-pressed={on}
                onClick={() => save({ weekdays: settings.weekdays.map((v, j) => (j === i ? !v : v)) })}
                className={`rounded-2xl border py-4 text-[0.7rem] uppercase tracking-[0.16em] transition ${
                  on ? 'border-bone bg-bone text-obsidian' : 'border-white/10 text-smoke hover:text-bone'
                }`}
              >
                {d}
              </button>
            );
          })}
        </div>
      </Card>

      <Card title="Session start times" hint="Offered on every open day. Booked times disappear automatically.">
        <ul className="flex flex-wrap gap-2">
          {settings.slots.map((t) => (
            <li key={t} className="flex items-center gap-1 rounded-full border border-white/15 py-1.5 pl-4 pr-1.5 text-sm tabular-nums">
              {formatTime(t)}
              <button
                type="button"
                aria-label={`Remove ${formatTime(t)}`}
                onClick={() => save({ slots: settings.slots.filter((s) => s !== t) })}
                className="rounded-full p-1 text-smoke transition hover:bg-white/10 hover:text-bone"
              >
                <Close className="h-3.5 w-3.5" />
              </button>
            </li>
          ))}
          {settings.slots.length === 0 && <li className="text-sm text-smoke">No times — clients cannot book.</li>}
        </ul>
        <form
          className="mt-6 flex items-end gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (newSlot) save({ slots: [...settings.slots, newSlot] });
          }}
        >
          <label className="flex-1">
            <span className="field-label">Add a time</span>
            <input type="time" value={newSlot} onChange={(e) => setNewSlot(e.target.value)} className="field tabular-nums" step={900} />
          </label>
          <button type="submit" className="btn-ghost">
            Add
          </button>
        </form>
      </Card>

      <Card title="Booking window" hint="How far ahead clients can book.">
        <div className="grid gap-8 sm:grid-cols-2">
          <NumberSetting label="Minimum notice" value={settings.leadDays} min={0} max={60} suffix="days" onCommit={(n) => save({ leadDays: n })} />
          <NumberSetting label="Book up to" value={settings.horizonDays} min={7} max={365} suffix="days ahead" onCommit={(n) => save({ horizonDays: n })} />
        </div>
        <button type="button" onClick={() => save({ ...DEFAULT_SETTINGS, blockedDates: settings.blockedDates })} className="mt-8 text-xs uppercase tracking-[0.2em] text-smoke underline-offset-4 hover:text-bone hover:underline">
          Restore default schedule
        </button>
      </Card>

      <Card title="Blocked dates" hint="Holidays, weddings elsewhere, days off.">
        <form
          className="flex items-end gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (newBlock && !settings.blockedDates.includes(newBlock)) {
              toggleBlockedDate(newBlock).catch((err) => setError(err.message));
              setNewBlock('');
            }
          }}
        >
          <label className="flex-1">
            <span className="field-label">Block a date</span>
            <input type="date" min={todayKey} value={newBlock} onChange={(e) => setNewBlock(e.target.value)} className="field" />
          </label>
          <button type="submit" className="btn-ghost">
            Block
          </button>
        </form>
        <ul className="mt-6 flex flex-wrap gap-2">
          {settings.blockedDates.map((d) => (
            <li key={d} className="flex items-center gap-1 rounded-full border border-white/15 py-1.5 pl-4 pr-1.5 text-sm">
              {formatShort(d)}
              <button
                type="button"
                aria-label={`Unblock ${formatShort(d)}`}
                onClick={() => toggleBlockedDate(d).catch((err) => setError(err.message))}
                className="rounded-full p-1 text-smoke transition hover:bg-white/10 hover:text-bone"
              >
                <Close className="h-3.5 w-3.5" />
              </button>
            </li>
          ))}
          {settings.blockedDates.length === 0 && <li className="text-sm text-smoke">No blocked dates.</li>}
        </ul>
      </Card>
    </div>
  );
}
