import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { profile } from '../data/site.js';
import { deleteBooking, loadSampleBookings, setBookingNotes, setBookingStatus } from '../lib/bookingStore.js';
import { formatTime, fromKey, startOfToday, toKey } from '../lib/dates.js';
import { downloadIcs } from '../lib/ics.js';
import { StatusBadge } from './ui.jsx';

const FILTERS = [
  ['upcoming', 'Upcoming'],
  ['pending', 'Pending'],
  ['confirmed', 'Confirmed'],
  ['completed', 'Completed'],
  ['declined', 'Declined'],
  ['all', 'All'],
];

function matches(filter, booking, todayKey) {
  if (filter === 'all') return true;
  if (filter === 'upcoming') return booking.date >= todayKey && (booking.status === 'pending' || booking.status === 'confirmed');
  return booking.status === filter;
}

function ActionButton({ children, onClick, tone = 'ghost' }) {
  const tones = {
    primary: 'border-bone bg-bone text-obsidian hover:bg-white',
    ghost: 'border-white/15 text-bone hover:border-white/40',
    danger: 'border-transparent text-red-200/70 hover:text-red-200',
  };
  return (
    <button type="button" onClick={onClick} className={`rounded-full border px-4 py-2 text-[0.62rem] uppercase tracking-[0.2em] transition ${tones[tone]}`}>
      {children}
    </button>
  );
}

function BookingCard({ booking, onError }) {
  const date = fromKey(booking.date);
  const run = (fn) => fn().catch((e) => onError(e.message));
  const subject = encodeURIComponent(`Your ${booking.shootType} with ${profile.studio}`);

  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.98 }}
      transition={{ duration: 0.4 }}
      className="glass grid gap-6 rounded-3xl p-6 md:grid-cols-[120px_minmax(0,1fr)] xl:grid-cols-[120px_minmax(0,1fr)_auto]"
    >
      <div className="flex items-baseline gap-3 md:block">
        <p className="text-[0.62rem] uppercase tracking-[0.24em] text-smoke">{date.toLocaleDateString('en-US', { weekday: 'short' })}</p>
        <p className="font-display text-5xl leading-none">{date.getDate()}</p>
        <p className="text-sm text-silver md:mt-1">{date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}</p>
        <p className="text-sm text-bone md:mt-3">{formatTime(booking.time)}</p>
      </div>

      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-3">
          <h3 className="font-display text-2xl">{booking.name}</h3>
          <StatusBadge status={booking.status} />
        </div>
        <p className="mt-1 text-sm text-silver">
          {booking.shootType} ·{' '}
          <a href={`mailto:${encodeURIComponent(booking.email)}?subject=${subject}`} className="text-bone underline-offset-4 hover:underline">
            {booking.email}
          </a>
        </p>
        {booking.brief && <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-bone/85">{booking.brief}</p>}
        <label className="mt-5 block">
          <span className="sr-only">Private notes for {booking.name}</span>
          <textarea
            defaultValue={booking.notes}
            rows={2}
            placeholder="Private notes — location ideas, wardrobe, invoice sent…"
            onBlur={(e) => {
              if (e.target.value !== booking.notes) run(() => setBookingNotes(booking.id, e.target.value));
            }}
            className="w-full resize-none rounded-xl border border-white/10 bg-white/[0.02] px-3 py-2 text-sm text-bone placeholder:text-smoke focus:border-white/30 focus:outline-none"
          />
        </label>
      </div>

      <div className="flex flex-wrap content-start gap-2 md:col-span-2 xl:col-span-1 xl:w-44 xl:flex-col">
        {(booking.status === 'pending' || booking.status === 'declined') && (
          <ActionButton tone="primary" onClick={() => run(() => setBookingStatus(booking.id, 'confirmed'))}>
            Confirm
          </ActionButton>
        )}
        {booking.status === 'pending' && (
          <ActionButton onClick={() => run(() => setBookingStatus(booking.id, 'declined'))}>Decline</ActionButton>
        )}
        {booking.status === 'confirmed' && (
          <>
            <ActionButton onClick={() => run(() => setBookingStatus(booking.id, 'completed'))}>Mark shot</ActionButton>
            <ActionButton onClick={() => downloadIcs(booking, profile.studio)}>Add to calendar</ActionButton>
          </>
        )}
        {booking.status === 'completed' && (
          <ActionButton onClick={() => run(() => setBookingStatus(booking.id, 'confirmed'))}>Reopen</ActionButton>
        )}
        <ActionButton
          tone="danger"
          onClick={() => {
            if (window.confirm(`Delete ${booking.name}'s request? This cannot be undone.`)) run(() => deleteBooking(booking.id));
          }}
        >
          Delete
        </ActionButton>
      </div>
    </motion.li>
  );
}

export function RequestsPanel({ snapshot }) {
  const [filter, setFilter] = useState('upcoming');
  const [error, setError] = useState('');
  const todayKey = toKey(startOfToday());
  const list = [...snapshot.bookings]
    .sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`))
    .filter((b) => matches(filter, b, todayKey));

  return (
    <div>
      <div className="no-scrollbar flex gap-2 overflow-x-auto">
        {FILTERS.map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setFilter(key)}
            aria-pressed={filter === key}
            className={`shrink-0 rounded-full border px-4 py-2 text-[0.65rem] uppercase tracking-[0.2em] transition ${
              filter === key ? 'border-bone bg-bone text-obsidian' : 'border-white/10 text-silver hover:text-bone'
            }`}
          >
            {label}{' '}
            <span className="opacity-60">{snapshot.bookings.filter((b) => matches(key, b, todayKey)).length}</span>
          </button>
        ))}
      </div>

      {error && (
        <p role="alert" className="mt-5 rounded-xl border border-red-300/20 px-4 py-3 text-sm text-red-200/90">
          {error}
        </p>
      )}

      {list.length === 0 ? (
        <div className="glass mt-8 rounded-3xl p-10 text-center">
          <p className="font-display text-3xl">Nothing here yet.</p>
          <p className="mx-auto mt-3 max-w-md text-sm text-silver">
            New requests from the booking form on your site appear here as <em>pending</em>. Confirm, decline or add them to your calendar.
          </p>
          {snapshot.bookings.length === 0 && (
            <button type="button" onClick={() => loadSampleBookings().catch((e) => setError(e.message))} className="btn-ghost mt-8">
              Load sample requests
            </button>
          )}
        </div>
      ) : (
        <ul className="mt-8 space-y-4">
          <AnimatePresence initial={false}>
            {list.map((b) => (
              <BookingCard key={b.id} booking={b} onError={setError} />
            ))}
          </AnimatePresence>
        </ul>
      )}
    </div>
  );
}
