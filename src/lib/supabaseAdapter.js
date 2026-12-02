// Supabase-backed booking storage.
//  - Visitors read the schedule and anonymous "taken" slots, and create requests only through
//    the `request_booking` database function (which re-validates everything server-side).
//  - Serena signs in; once `is_studio_admin()` confirms her account she gets the full booking
//    table plus live updates. Row-level security enforces all of this in the database.

import { normalizeBookings, normalizeSettings } from './bookingRules.js';
import { authLinkType } from './supabaseClient.js';

const OFFLINE = 'Could not reach the booking system. Please check your connection and try again.';
const FOCUS_REFRESH_MS = 30_000;
const FORM_FIELDS = new Set(['name', 'email', 'shootType', 'date', 'time', 'brief']);

const fromRow = (r) => ({
  id: r.id,
  name: r.name,
  email: r.email,
  shootType: r.shoot_type,
  date: r.session_date,
  time: r.session_time,
  brief: r.brief,
  status: r.status,
  notes: r.notes,
  createdAt: r.created_at,
});

/** A slot someone else holds — visitors never receive names or emails. */
const fromTakenSlot = (r) => ({
  id: `taken:${r.session_date}:${r.session_time}`,
  name: 'Reserved',
  date: r.session_date,
  time: r.session_time,
  status: 'pending',
});

const settingsFromRow = (r) =>
  normalizeSettings({ weekdays: r.weekdays, slots: r.slots, blockedDates: r.blocked_dates, leadDays: r.lead_days, horizonDays: r.horizon_days });

const settingsToRow = (s) => ({
  weekdays: s.weekdays,
  slots: s.slots,
  blocked_dates: s.blockedDates,
  lead_days: s.leadDays,
  horizon_days: s.horizonDays,
  updated_at: new Date().toISOString(),
});

function toError(error) {
  if (error?.code === '23505') return new Error('Another request already holds that date and time.', { cause: error });
  const isNetwork = !error?.code && /fetch|network|failed to|import/i.test(error?.message ?? '');
  return new Error(isNetwork || !error?.message ? OFFLINE : error.message, { cause: error });
}

/** Awaits the lazily-loaded client, turning a failed download into the friendly offline message. */
async function clientOrThrow(getClient) {
  try {
    return await getClient();
  } catch (err) {
    throw toError(err);
  }
}

/**
 * @param {() => Promise<import('@supabase/supabase-js').SupabaseClient>} getClient
 * @param {{ getState: () => object, setState: (patch: object) => void }} store
 */
export function createSupabaseAdapter(getClient, { getState, setState }) {
  let isListening = false;
  // Every path to the client attaches the auth listener once — so if the first download failed
  // (flaky mobile data), a later sign-in still updates the studio.
  const client = async () => {
    const db = await clientOrThrow(getClient);
    if (!isListening) {
      isListening = true;
      listenForAuth(db);
    }
    return db;
  };
  let loadSeq = 0;
  let sessionSeq = 0;
  let channel = null;
  let refreshTimer = 0;
  let lastFocusRefresh = 0;
  let currentUserId;

  async function loadBookings(db, isAdmin) {
    if (isAdmin) {
      const { data, error } = await db.from('bookings').select('*').order('session_date').order('session_time');
      if (error) throw toError(error);
      return normalizeBookings(data.map(fromRow));
    }
    const { data, error } = await db.rpc('taken_slots');
    if (error) throw toError(error);
    return normalizeBookings(data.map(fromTakenSlot));
  }

  async function refresh() {
    const seq = ++loadSeq;
    try {
      const db = await client();
      const [settingsRes, bookings] = await Promise.all([
        db.from('studio_settings').select('*').eq('id', 1).single(),
        loadBookings(db, getState().auth.isAdmin),
      ]);
      if (settingsRes.error) throw toError(settingsRes.error);
      if (seq === loadSeq) setState({ settings: settingsFromRow(settingsRes.data), bookings, ready: true, error: '' });
    } catch (err) {
      if (seq === loadSeq) setState({ ready: true, error: err.message });
      throw err;
    }
  }

  const refreshQuietly = () => refresh().catch(() => {}); // failure is already in state.error
  const scheduleRefresh = () => {
    clearTimeout(refreshTimer);
    refreshTimer = setTimeout(refreshQuietly, 250);
  };

  function syncRealtime(db, isAdmin) {
    if (isAdmin && !channel) {
      channel = db
        .channel('studio-bookings')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'bookings' }, scheduleRefresh)
        .subscribe();
    } else if (!isAdmin && channel) {
      db.removeChannel(channel);
      channel = null;
    }
  }

  async function applySession(db, session) {
    const seq = ++sessionSeq;
    const user = session?.user ?? null;
    let isAdmin = false;
    if (user) {
      const { data, error } = await db.rpc('is_studio_admin');
      isAdmin = !error && data === true;
    }
    if (seq !== sessionSeq) return; // a newer sign-in/out superseded this one
    const needsPassword = Boolean(user && getState().auth.needsPassword);
    setState({ auth: { ready: true, user: user ? { id: user.id, email: user.email ?? '' } : null, isAdmin, needsPassword } });
    syncRealtime(db, isAdmin);
    await refreshQuietly();
  }

  function listenForAuth(db) {
    db.auth.onAuthStateChange((event, session) => {
      const userId = session?.user?.id ?? null;
      if (event === 'PASSWORD_RECOVERY') setState({ auth: { ...getState().auth, needsPassword: true } });
      if (userId === currentUserId) return; // token refreshes etc. — nothing to reload
      currentUserId = userId;
      // Supabase advises against awaiting other client calls inside this callback.
      setTimeout(() => applySession(db, session), 0);
    });
  }

  async function updateBookingRow(id, row) {
    const db = await client();
    const { data, error } = await db.from('bookings').update(row).eq('id', id).select().maybeSingle();
    if (error) throw toError(error);
    if (!data) throw new Error('That booking could not be updated. It may have been deleted, or you were signed out.');
    setState({ bookings: getState().bookings.map((b) => (b.id === id ? fromRow(data) : b)) });
  }

  return {
    start() {
      setState({ auth: { ...getState().auth, needsPassword: authLinkType !== null } });
      client() // loads supabase-js and attaches the auth listener, which triggers the first load
        .catch((err) => setState({ ready: true, error: err.message, auth: { ...getState().auth, ready: true } }));
      // Pick up slots booked by others when a visitor returns to the tab.
      window.addEventListener('focus', () => {
        if (Date.now() - lastFocusRefresh < FOCUS_REFRESH_MS) return;
        lastFocusRefresh = Date.now();
        refreshQuietly();
      });
    },

    refresh,

    async createBooking(clean) {
      const db = await client();
      const { data: id, error } = await db.rpc('request_booking', {
        p_name: clean.name,
        p_email: clean.email,
        p_shoot_type: clean.shootType,
        p_date: clean.date,
        p_time: clean.time,
        p_brief: clean.brief,
      });
      if (error) {
        // request_booking raises P0001 and names the offending field in HINT (date, time, email
        // or form). Other errors (network, permissions) carry PostgREST's own hints — not fields.
        if (error.code !== 'P0001' || !error.hint) throw toError(error);
        const err = new Error(error.message);
        err.fields = { [FORM_FIELDS.has(error.hint) ? error.hint : 'form']: error.message };
        if (error.hint === 'date' || error.hint === 'time') refreshQuietly();
        throw err;
      }
      const booking = { ...clean, id, status: 'pending', notes: '', createdAt: new Date().toISOString() };
      setState({ bookings: [...getState().bookings, booking] });
      return booking;
    },

    updateBooking(id, patch) {
      const row = {};
      if ('status' in patch) row.status = patch.status;
      if ('notes' in patch) row.notes = patch.notes;
      return updateBookingRow(id, row);
    },

    async deleteBooking(id) {
      const db = await client();
      const { data, error } = await db.from('bookings').delete().eq('id', id).select('id');
      if (error) throw toError(error);
      if (!data.length) throw new Error('That booking could not be deleted. You may have been signed out.');
      setState({ bookings: getState().bookings.filter((b) => b.id !== id) });
    },

    async saveSettings(settings) {
      const db = await client();
      const { data, error } = await db.from('studio_settings').update(settingsToRow(settings)).eq('id', 1).select().maybeSingle();
      if (error) throw toError(error);
      if (!data) throw new Error('Your schedule could not be saved. You may have been signed out.');
      setState({ settings: settingsFromRow(data) });
    },

    async signIn(email, password) {
      const db = await client();
      const { error } = await db.auth.signInWithPassword({ email: email.trim(), password });
      if (!error) return;
      if (error.code === 'invalid_credentials' || /invalid login/i.test(error.message)) throw new Error('That email and password do not match.');
      throw toError(error);
    },

    async signOut() {
      const db = await client();
      const { error } = await db.auth.signOut();
      if (error) throw toError(error);
    },

    async setPassword(password) {
      const db = await client();
      const { error } = await db.auth.updateUser({ password });
      if (error) throw toError(error);
      setState({ auth: { ...getState().auth, needsPassword: false } });
    },

    async sendPasswordReset(email) {
      const db = await client();
      const { error } = await db.auth.resetPasswordForEmail(email.trim(), { redirectTo: `${window.location.origin}/` });
      if (error) throw toError(error);
    },
  };
}
