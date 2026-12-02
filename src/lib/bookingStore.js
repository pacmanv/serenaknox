// Booking repository used by the site and the studio. Picks a storage backend once:
//  - Supabase when VITE_SUPABASE_URL + VITE_SUPABASE_PUBLISHABLE_KEY are set (production);
//  - localStorage otherwise (offline development / demo).
// The UI only talks to this module, so it never needs to know which one is active.

import {
  DEFAULT_SETTINGS,
  STATUSES,
  cleanBookingInput,
  isDateBookable,
  isValidDateKey,
  normalizeSettings,
  openSlots,
  slotClash,
  validateBooking as validateAgainst,
} from './bookingRules.js';
import { getSupabase, isSupabaseConfigured } from './supabaseClient.js';
import { createLocalAdapter } from './localAdapter.js';
import { createSupabaseAdapter } from './supabaseAdapter.js';

export { DEFAULT_SETTINGS, STATUSES, isDateBookable, openSlots };

/** @type {'supabase' | 'local'} */
export const BACKEND = isSupabaseConfigured ? 'supabase' : 'local';

let state = {
  bookings: [],
  settings: { ...DEFAULT_SETTINGS },
  ready: false,
  error: '',
  auth: { ready: false, user: null, isAdmin: false, needsPassword: false },
};
const listeners = new Set();

function setState(patch) {
  state = { ...state, ...patch };
  listeners.forEach((fn) => fn());
}

export const getState = () => state;
export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

const store = { getState, setState };
const adapter = isSupabaseConfigured ? createSupabaseAdapter(getSupabase, store) : createLocalAdapter(store);
if (typeof window !== 'undefined') adapter.start();

/** Calls an operation only one backend offers (sign-in is Supabase-only, sample data local-only). */
function backendOnly(name) {
  return (...args) => {
    if (!adapter[name]) return Promise.reject(new Error(`"${name}" is not available with ${BACKEND} storage.`));
    return adapter[name](...args);
  };
}

// ---------- public site ----------

export const validateBooking = (input, shootTypes) => validateAgainst(input, shootTypes, state);

export async function createBooking(input, shootTypes) {
  // Re-read availability first so a slot taken a moment ago is caught before submitting.
  await adapter.refresh();
  const errors = validateBooking(input, shootTypes);
  if (Object.keys(errors).length) {
    const err = new Error('Validation failed');
    err.fields = errors;
    throw err;
  }
  return adapter.createBooking(cleanBookingInput(input));
}

// ---------- studio ----------

export async function setBookingStatus(id, status) {
  if (!STATUSES.includes(status)) throw new Error(`Unknown status: ${status}`);
  const booking = state.bookings.find((b) => b.id === id);
  if (!booking) throw new Error('Booking not found.');
  if ((status === 'confirmed' || status === 'pending') && slotClash(state, id, booking.date, booking.time)) {
    throw new Error('Another request already holds that date and time.');
  }
  await adapter.updateBooking(id, { status });
}

export const setBookingNotes = (id, notes) => adapter.updateBooking(id, { notes: String(notes).slice(0, 2000) });
export const deleteBooking = (id) => adapter.deleteBooking(id);
export const saveSettings = (patch) => adapter.saveSettings(normalizeSettings({ ...state.settings, ...patch }));

export async function toggleBlockedDate(dateKey) {
  if (!isValidDateKey(dateKey)) throw new Error('Invalid date.');
  const { blockedDates } = state.settings;
  const next = blockedDates.includes(dateKey) ? blockedDates.filter((d) => d !== dateKey) : [...blockedDates, dateKey];
  await saveSettings({ blockedDates: next });
}

/** Demo data — only offered in browser-storage mode. */
export const canLoadSamples = Boolean(adapter.loadSampleBookings);
export const loadSampleBookings = backendOnly('loadSampleBookings');

// ---------- studio auth (Supabase only) ----------

export const signIn = backendOnly('signIn');
export const signOut = backendOnly('signOut');
export const setPassword = backendOnly('setPassword');
export const sendPasswordReset = backendOnly('sendPasswordReset');
