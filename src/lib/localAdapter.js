// Browser-only booking storage (localStorage). Used when no Supabase project is configured,
// e.g. local development without a .env.local — requests stay on this one device.

import { addDays, startOfToday, toKey } from './dates.js';
import { isDateBookable, normalizeBookings, normalizeSettings } from './bookingRules.js';

const KEYS = { bookings: 'sl.bookings.v1', settings: 'sl.settings.v1' };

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

const load = () => ({
  bookings: normalizeBookings(readJson(KEYS.bookings, [])),
  settings: normalizeSettings(readJson(KEYS.settings, null)),
});

const newId = () =>
  typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `b_${Date.now()}_${Math.random().toString(36).slice(2)}`;

/**
 * @param {{ getState: () => object, setState: (patch: object) => void }} store
 */
export function createLocalAdapter({ getState, setState }) {
  const refresh = async () => setState(load());

  const writeBookings = (bookings) => {
    writeJson(KEYS.bookings, bookings);
    setState({ bookings });
  };

  return {
    start() {
      setState({ ...load(), ready: true, auth: { ready: true, user: null, isAdmin: true } });
      // Keep multiple open tabs (public site + studio) in sync.
      window.addEventListener('storage', (e) => {
        // A null key means localStorage.clear() ran in another tab.
        if (e.key === null || e.key === KEYS.bookings || e.key === KEYS.settings) setState(load());
      });
    },

    refresh,

    async createBooking(clean) {
      const booking = { ...clean, id: newId(), status: 'pending', notes: '', createdAt: new Date().toISOString() };
      writeBookings([...getState().bookings, booking]);
      return booking;
    },

    async updateBooking(id, patch) {
      await refresh();
      const { bookings } = getState();
      if (!bookings.some((b) => b.id === id)) throw new Error('Booking not found.');
      writeBookings(bookings.map((b) => (b.id === id ? { ...b, ...patch } : b)));
    },

    async deleteBooking(id) {
      await refresh();
      writeBookings(getState().bookings.filter((b) => b.id !== id));
    },

    async saveSettings(settings) {
      writeJson(KEYS.settings, settings);
      setState({ settings });
    },

    /** Adds a few example requests so the studio dashboard can be explored. */
    async loadSampleBookings() {
      await refresh();
      const { settings, bookings } = getState();
      const today = startOfToday();
      const nextOpen = (from) => {
        for (let i = from; i < from + 30; i += 1) {
          const key = toKey(addDays(today, i));
          if (isDateBookable(settings, key)) return key;
        }
        return toKey(addDays(today, from));
      };
      const slot = (i) => settings.slots[i % Math.max(settings.slots.length, 1)] || '16:30';
      const samples = [
        { name: 'Avery Collins', email: 'avery@example.com', shootType: 'Senior Session', date: nextOpen(settings.leadDays), time: slot(4), brief: 'Class of 2027 — would love golden hour with my Georgia Southern pennant.', status: 'pending' },
        { name: 'Jordan & Mia Reyes', email: 'reyes@example.com', shootType: 'Maternity & Newborn', date: nextOpen(settings.leadDays + 5), time: slot(3), brief: 'Pregnancy announcement by the lake, ultrasound photos as props.', status: 'confirmed' },
        { name: 'Peach State Florals', email: 'studio@example.com', shootType: 'Brand & Commercial', date: nextOpen(settings.leadDays + 12), time: slot(1), brief: 'Seasonal product images + owner headshots for our website.', status: 'pending' },
      ].map((s) => ({ ...s, id: newId(), notes: '', createdAt: new Date().toISOString() }));
      writeBookings([...bookings, ...samples]);
    },
  };
}
