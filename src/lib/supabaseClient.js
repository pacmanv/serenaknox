// Supabase connection, configured from Vite env vars (see .env.example).
// Both values are public by design: the database's row-level security decides what
// a visitor or Serena can do, never this key. Leave them unset to run on localStorage.

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

export const isSupabaseConfigured = Boolean(url && key);

/**
 * Read before the client consumes the URL: an invite or password-reset email lands on
 * `/#access_token=…&type=invite|recovery`, and the studio must then ask for a new password.
 * @type {'invite' | 'recovery' | null}
 */
export const authLinkType =
  typeof window === 'undefined' ? null : (/[#&]type=(invite|recovery)(&|$)/.exec(window.location.hash)?.[1] ?? null);

let clientPromise = null;

/**
 * The Supabase client, loaded on first use so supabase-js (~60 KB gzip) stays out of the
 * initial bundle — the page paints first, availability arrives a moment later.
 * @returns {Promise<import('@supabase/supabase-js').SupabaseClient>}
 */
export function getSupabase() {
  if (!isSupabaseConfigured) return Promise.reject(new Error('Supabase is not configured.'));
  clientPromise ??= import('@supabase/supabase-js')
    .then(({ createClient }) => createClient(url, key, { auth: { persistSession: true, detectSessionInUrl: true } }))
    .catch((err) => {
      clientPromise = null; // allow a retry, e.g. after a flaky connection
      throw err;
    });
  return clientPromise;
}
