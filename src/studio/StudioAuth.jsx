import { useState } from 'react';
import { motion } from 'framer-motion';
import { sendPasswordReset, setPassword, signIn, signOut } from '../lib/bookingStore.js';
import { ArrowRight } from '../components/ui/Icons.jsx';

const MIN_PASSWORD = 8;

function Panel({ eyebrow, title, children }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7 }}
      className="glass mx-auto w-full max-w-md rounded-[32px] p-8 sm:p-10"
    >
      <p className="eyebrow">{eyebrow}</p>
      <h1 className="display mt-4 text-4xl">{title}</h1>
      <div className="mt-8">{children}</div>
    </motion.section>
  );
}

function Message({ tone, children }) {
  if (!children) return null;
  const tones = { error: 'border-red-700/20 text-red-700', ok: 'border-fern/30 bg-mint text-fern' };
  return (
    <p role={tone === 'error' ? 'alert' : 'status'} className={`rounded-xl border px-4 py-3 text-sm ${tones[tone]}`}>
      {children}
    </p>
  );
}

/** Runs an async action with busy + error state. */
function useAction() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const run = async (fn) => {
    setBusy(true);
    setError('');
    try {
      await fn();
      return true;
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.');
      return false;
    } finally {
      setBusy(false);
    }
  };
  return { busy, error, run };
}

export function SignInForm() {
  const [email, setEmail] = useState('');
  const [password, setPasswordValue] = useState('');
  const [resetSent, setResetSent] = useState(false);
  const { busy, error, run } = useAction();

  const handleReset = () => {
    if (!email.trim()) {
      run(() => Promise.reject(new Error('Enter your email first, then choose “Forgot password”.')));
      return;
    }
    run(() => sendPasswordReset(email)).then((ok) => setResetSent(ok));
  };

  return (
    <Panel eyebrow="Studio" title="Sign in">
      <form
        className="space-y-7"
        onSubmit={(e) => {
          e.preventDefault();
          run(() => signIn(email, password));
        }}
      >
        <label className="block">
          <span className="field-label">Email</span>
          <input type="email" autoComplete="username" required className="field" value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label className="block">
          <span className="field-label">Password</span>
          <input
            type="password"
            autoComplete="current-password"
            required
            className="field"
            value={password}
            onChange={(e) => setPasswordValue(e.target.value)}
          />
        </label>
        <Message tone="error">{error}</Message>
        <Message tone="ok">{resetSent && 'Check your inbox for a link to choose a new password.'}</Message>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <button type="button" onClick={handleReset} className="text-xs uppercase tracking-[0.2em] text-faint underline-offset-4 hover:text-ink hover:underline">
            Forgot password
          </button>
          <button type="submit" className="btn-primary" disabled={busy}>
            {busy ? 'Signing in…' : 'Sign in'} <ArrowRight />
          </button>
        </div>
      </form>
    </Panel>
  );
}

export function SetPasswordForm() {
  const [password, setPasswordValue] = useState('');
  const [confirm, setConfirm] = useState('');
  const { busy, error, run } = useAction();

  return (
    <Panel eyebrow="Welcome" title="Choose a password">
      <form
        className="space-y-7"
        onSubmit={(e) => {
          e.preventDefault();
          if (password.length < MIN_PASSWORD) {
            run(() => Promise.reject(new Error(`Use at least ${MIN_PASSWORD} characters.`)));
            return;
          }
          if (password !== confirm) {
            run(() => Promise.reject(new Error('The two passwords do not match.')));
            return;
          }
          run(() => setPassword(password)).then((ok) => {
            if (ok) window.location.hash = '#/studio';
          });
        }}
      >
        <p className="text-sm leading-relaxed text-muted">You will use this with your email to sign in to the studio.</p>
        <label className="block">
          <span className="field-label">New password</span>
          <input
            type="password"
            autoComplete="new-password"
            minLength={MIN_PASSWORD}
            required
            className="field"
            value={password}
            onChange={(e) => setPasswordValue(e.target.value)}
          />
        </label>
        <label className="block">
          <span className="field-label">Confirm password</span>
          <input type="password" autoComplete="new-password" required className="field" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
        </label>
        <Message tone="error">{error}</Message>
        <button type="submit" className="btn-primary" disabled={busy}>
          {busy ? 'Saving…' : 'Save password'} <ArrowRight />
        </button>
      </form>
    </Panel>
  );
}

export function NoAccess({ email }) {
  const { busy, error, run } = useAction();
  return (
    <Panel eyebrow="Studio" title="No studio access">
      <p className="text-sm leading-relaxed text-muted">
        You are signed in as <span className="text-ink">{email}</span>, but this account has not been given access to the studio yet.
      </p>
      <div className="mt-6">
        <Message tone="error">{error}</Message>
      </div>
      <button type="button" onClick={() => run(signOut)} className="btn-ghost mt-6" disabled={busy}>
        Sign out
      </button>
    </Panel>
  );
}
