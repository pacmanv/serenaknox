// Pure booking rules shared by every storage backend: shapes, availability and validation.
// The database re-checks the same rules in `request_booking` (see supabase/migrations/).

import { addDays, fromKey, startOfToday, toKey } from './dates.js';

export const STATUSES = ['pending', 'confirmed', 'declined', 'completed'];
const ACTIVE = new Set(['pending', 'confirmed']);
// Excludes ? & # % so an address can never smuggle extra mailto: headers.
export const EMAIL_RE = /^[^\s@?&#%]+@[^\s@?&#%]+\.[^\s@?&#%]{2,}$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
export const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;
/** Rejects impossible calendar days such as 2026-02-31. */
export const isValidDateKey = (k) => typeof k === 'string' && DATE_RE.test(k) && toKey(fromKey(k)) === k;

export const DEFAULT_SETTINGS = Object.freeze({
  // Sunday … Saturday
  weekdays: [false, false, true, true, true, true, true],
  slots: ['09:00', '11:00', '14:00', '16:30', '18:00'],
  blockedDates: [],
  leadDays: 2,
  horizonDays: 120,
});

export function normalizeSettings(raw) {
  const s = raw && typeof raw === 'object' ? raw : {};
  const weekdays =
    Array.isArray(s.weekdays) && s.weekdays.length === 7 ? s.weekdays.map(Boolean) : [...DEFAULT_SETTINGS.weekdays];
  const slots = Array.isArray(s.slots) ? [...new Set(s.slots.filter((t) => TIME_RE.test(t)))].sort() : [...DEFAULT_SETTINGS.slots];
  const blockedDates = Array.isArray(s.blockedDates) ? [...new Set(s.blockedDates.filter(isValidDateKey))].sort() : [];
  const clampInt = (v, min, max, dflt) => (Number.isInteger(v) && v >= min && v <= max ? v : dflt);
  return {
    weekdays,
    slots,
    blockedDates,
    leadDays: clampInt(s.leadDays, 0, 60, DEFAULT_SETTINGS.leadDays),
    horizonDays: clampInt(s.horizonDays, 7, 365, DEFAULT_SETTINGS.horizonDays),
  };
}

export function normalizeBookings(raw) {
  if (!Array.isArray(raw)) return [];
  const seen = new Set();
  const str = (v) => (typeof v === 'string' ? v : '');
  return raw
    .filter((b) => b && typeof b.id === 'string' && isValidDateKey(b.date) && TIME_RE.test(b.time) && STATUSES.includes(b.status))
    .filter((b) => (seen.has(b.id) ? false : seen.add(b.id)))
    .map((b) => ({
      id: b.id,
      name: str(b.name) || 'Unnamed client',
      email: str(b.email),
      shootType: str(b.shootType) || 'Custom Session',
      date: b.date,
      time: b.time,
      brief: str(b.brief),
      status: b.status,
      notes: str(b.notes),
      createdAt: str(b.createdAt),
    }));
}

/** Whether a calendar day can accept new bookings under the given settings. */
export function isDateBookable(settings, dateKey) {
  if (!isValidDateKey(dateKey)) return false;
  const day = fromKey(dateKey);
  const today = startOfToday();
  if (day < addDays(today, settings.leadDays)) return false;
  if (day > addDays(today, settings.horizonDays)) return false;
  if (!settings.weekdays[day.getDay()]) return false;
  return !settings.blockedDates.includes(dateKey);
}

/** Slots still open on a day. `ignoreId` lets an existing booking keep its own slot. */
export function openSlots(snapshot, dateKey, ignoreId = null) {
  if (!isDateBookable(snapshot.settings, dateKey)) return [];
  const taken = new Set(
    snapshot.bookings
      .filter((b) => b.date === dateKey && ACTIVE.has(b.status) && b.id !== ignoreId)
      .map((b) => b.time),
  );
  return snapshot.settings.slots.filter((t) => !taken.has(t));
}

/** Another active booking (other than `id`) already holds this date + time. */
export function slotClash(snapshot, id, date, time) {
  return snapshot.bookings.some((b) => b.id !== id && ACTIVE.has(b.status) && b.date === date && b.time === time);
}

/**
 * @param {{name?:string,email?:string,shootType?:string,date?:string,time?:string,brief?:string}} input
 * @param {string[]} shootTypes
 * @param {{bookings: object[], settings: object}} snapshot
 * @returns {Record<string,string>} field → message (empty when valid)
 */
export function validateBooking(input, shootTypes, snapshot) {
  const errors = {};
  const name = (input.name || '').trim();
  const email = (input.email || '').trim();
  const brief = (input.brief || '').trim();
  if (name.length < 2 || name.length > 80) errors.name = 'Please share your name.';
  if (!EMAIL_RE.test(email) || email.length > 120) errors.email = 'A valid email lets Serena reply.';
  if (!shootTypes.includes(input.shootType)) errors.shootType = 'Choose the kind of session.';
  if (!input.date) errors.date = 'Pick a preferred date.';
  else if (!openSlots(snapshot, input.date).length) errors.date = 'That date is no longer available.';
  if (!input.time) errors.time = 'Pick a start time.';
  else if (input.date && !openSlots(snapshot, input.date).includes(input.time)) errors.time = 'That time was just taken.';
  if (brief.length > 2000) errors.brief = 'Please keep the brief under 2000 characters.';
  return errors;
}

/** Trimmed copy of a validated form, ready to store. */
export function cleanBookingInput(input) {
  return {
    name: input.name.trim(),
    email: input.email.trim(),
    shootType: input.shootType,
    date: input.date,
    time: input.time,
    brief: (input.brief || '').trim(),
  };
}
