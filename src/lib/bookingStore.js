// Booking repository. Persists to localStorage so the site works with zero backend.
// Every mutation is async and returns new objects, so this module can later be swapped
// for a real API (Supabase, Firebase, a small Express server) without touching the UI.

import { addDays, fromKey, startOfToday, toKey } from './dates.js';

const KEYS = { bookings: 'sl.bookings.v1', settings: 'sl.settings.v1' };
export const STATUSES = ['pending', 'confirmed', 'declined', 'completed'];
const ACTIVE = new Set(['pending', 'confirmed']);
// Excludes ? & # % so an address can never smuggle extra mailto: headers.
const EMAIL_RE = /^[^\s@?&#%]+@[^\s@?&#%]+\.[^\s@?&#%]{2,}$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;
/** Rejects impossible calendar days such as 2026-02-31. */
const isValidDateKey = (k) => typeof k === 'string' && DATE_RE.test(k) && toKey(fromKey(k)) === k;

export const DEFAULT_SETTINGS = Object.freeze({
  // Sunday … Saturday
  weekdays: [false, false, true, true, true, true, true],
  slots: ['09:00', '11:00', '14:00', '16:30', '18:00'],
  blockedDates: [],
  leadDays: 2,
  horizonDays: 120,
});

// ---------- persistence ----------

function readJson(key, fallback) {
  let raw = null;
  try {
    raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    // Keep unreadable data instead of silently overwriting it on the next save.
    try {
      if (raw) window.localStorage.setItem(`${key}.corrupt-${Date.now()}`, raw);
    } catch {
      /* storage unavailable — nothing more we can do */
    }
    return fallback;
  }
}

function writeJson(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    throw new Error('Could not save — browser storage is full or disabled.', { cause: err });
  }
}

function normalizeSettings(raw) {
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

function normalizeBookings(raw) {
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

function load() {
  return {
    bookings: normalizeBookings(readJson(KEYS.bookings, [])),
    settings: normalizeSettings(readJson(KEYS.settings, null)),
  };
}

// ---------- in-memory snapshot + subscriptions ----------

let state = typeof window === 'undefined' ? { bookings: [], settings: { ...DEFAULT_SETTINGS } } : load();
const listeners = new Set();

function commit(next) {
  if (next.bookings !== state.bookings) writeJson(KEYS.bookings, next.bookings);
  if (next.settings !== state.settings) writeJson(KEYS.settings, next.settings);
  state = next;
  listeners.forEach((fn) => fn());
}

if (typeof window !== 'undefined') {
  // Keep multiple open tabs (public site + studio) in sync.
  window.addEventListener('storage', (e) => {
    // A null key means localStorage.clear() ran in another tab.
    if (e.key !== null && e.key !== KEYS.bookings && e.key !== KEYS.settings) return;
    state = load();
    listeners.forEach((fn) => fn());
  });
}

/** Re-reads storage before a mutation so another open tab's writes are never clobbered. */
function refresh() {
  if (typeof window !== 'undefined') state = load();
}

export const getState = () => state;
export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

// ---------- availability (pure) ----------

/** Whether a calendar day can accept new bookings under the current settings. */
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

// ---------- validation ----------

/**
 * @param {{name?:string,email?:string,shootType?:string,date?:string,time?:string,brief?:string}} input
 * @param {string[]} shootTypes
 * @returns {Record<string,string>} field → message (empty when valid)
 */
export function validateBooking(input, shootTypes) {
  const errors = {};
  const name = (input.name || '').trim();
  const email = (input.email || '').trim();
  const brief = (input.brief || '').trim();
  if (name.length < 2 || name.length > 80) errors.name = 'Please share your name.';
  if (!EMAIL_RE.test(email) || email.length > 120) errors.email = 'A valid email lets Serena reply.';
  if (!shootTypes.includes(input.shootType)) errors.shootType = 'Choose the kind of session.';
  if (!input.date) errors.date = 'Pick a preferred date.';
  else if (!openSlots(state, input.date).length) errors.date = 'That date is no longer available.';
  if (!input.time) errors.time = 'Pick a start time.';
  else if (input.date && !openSlots(state, input.date).includes(input.time)) errors.time = 'That time was just taken.';
  if (brief.length > 2000) errors.brief = 'Please keep the brief under 2000 characters.';
  return errors;
}

// ---------- mutations ----------

const newId = () =>
  typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `b_${Date.now()}_${Math.random().toString(36).slice(2)}`;

export async function createBooking(input, shootTypes) {
  refresh();
  const errors = validateBooking(input, shootTypes);
  if (Object.keys(errors).length) {
    const err = new Error('Validation failed');
    err.fields = errors;
    throw err;
  }
  const booking = {
    id: newId(),
    name: input.name.trim(),
    email: input.email.trim(),
    shootType: input.shootType,
    date: input.date,
    time: input.time,
    brief: (input.brief || '').trim(),
    status: 'pending',
    notes: '',
    createdAt: new Date().toISOString(),
  };
  commit({ ...state, bookings: [...state.bookings, booking] });
  return booking;
}

function patchBooking(id, patch) {
  refresh();
  if (!state.bookings.some((b) => b.id === id)) throw new Error('Booking not found.');
  commit({ ...state, bookings: state.bookings.map((b) => (b.id === id ? { ...b, ...patch } : b)) });
}

export async function setBookingStatus(id, status) {
  if (!STATUSES.includes(status)) throw new Error(`Unknown status: ${status}`);
  refresh();
  if (status === 'confirmed') {
    const booking = state.bookings.find((b) => b.id === id);
    const clash = state.bookings.some(
      (b) => b.id !== id && b.status === 'confirmed' && b.date === booking?.date && b.time === booking?.time,
    );
    if (clash) throw new Error('Another session is already confirmed for that slot.');
  }
  patchBooking(id, { status });
}

export async function setBookingNotes(id, notes) {
  patchBooking(id, { notes: String(notes).slice(0, 2000) });
}

export async function deleteBooking(id) {
  refresh();
  commit({ ...state, bookings: state.bookings.filter((b) => b.id !== id) });
}

export async function saveSettings(patch) {
  refresh();
  commit({ ...state, settings: normalizeSettings({ ...state.settings, ...patch }) });
}

export async function toggleBlockedDate(dateKey) {
  if (!isValidDateKey(dateKey)) throw new Error('Invalid date.');
  refresh();
  const { blockedDates } = state.settings;
  const next = blockedDates.includes(dateKey) ? blockedDates.filter((d) => d !== dateKey) : [...blockedDates, dateKey];
  await saveSettings({ blockedDates: next });
}

/** Adds a few example requests so the studio dashboard can be explored. */
export async function loadSampleBookings() {
  refresh();
  const today = startOfToday();
  const nextOpen = (from) => {
    for (let i = from; i < from + 30; i += 1) {
      const key = toKey(addDays(today, i));
      if (isDateBookable(state.settings, key)) return key;
    }
    return toKey(addDays(today, from));
  };
  const d1 = nextOpen(state.settings.leadDays);
  const d2 = nextOpen(state.settings.leadDays + 5);
  const d3 = nextOpen(state.settings.leadDays + 12);
  const slot = (i) => state.settings.slots[i % Math.max(state.settings.slots.length, 1)] || '16:30';
  const samples = [
    { name: 'Avery Collins', email: 'avery@example.com', shootType: 'Senior Session', date: d1, time: slot(4), brief: 'Class of 2027 — would love golden hour with my Georgia Southern pennant.', status: 'pending' },
    { name: 'Jordan & Mia Reyes', email: 'reyes@example.com', shootType: 'Maternity & Newborn', date: d2, time: slot(3), brief: 'Pregnancy announcement by the lake, ultrasound photos as props.', status: 'confirmed' },
    { name: 'Peach State Florals', email: 'studio@example.com', shootType: 'Brand & Commercial', date: d3, time: slot(1), brief: 'Seasonal product images + owner headshots for our website.', status: 'pending' },
  ].map((s) => ({ ...s, id: newId(), notes: '', createdAt: new Date().toISOString() }));
  commit({ ...state, bookings: [...state.bookings, ...samples] });
}
