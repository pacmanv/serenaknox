import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { profile, shootTypes } from '../../data/site.js';
import { useBookingStore } from '../../hooks/useBookingStore.js';
import { createBooking } from '../../lib/bookingStore.js';
import { formatLong, formatTime } from '../../lib/dates.js';
import { ArrowRight, ArrowUpRight, Facebook, Instagram, Mail, Pin } from '../ui/Icons.jsx';
import { BookingPicker } from './BookingPicker.jsx';

// `referralCode` is a honeypot — a name browsers will not autofill.
const EMPTY = { name: '', email: '', shootType: '', date: '', time: '', brief: '', referralCode: '' };
const EASE = [0.22, 1, 0.36, 1];

function Field({ id, label, error, children }) {
  return (
    <div>
      <label htmlFor={id} className="field-label">
        {label}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="mt-2 text-xs text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}

export function Contact() {
  const snapshot = useBookingStore();
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle'); // idle | submitting | success
  const [booking, setBooking] = useState(null);

  // "Enquire" buttons on the service cards pre-select a shoot type.
  useEffect(() => {
    const handlePreselect = (e) => {
      if (shootTypes.includes(e.detail)) setForm((f) => ({ ...f, shootType: e.detail }));
    };
    window.addEventListener('sl:preselect', handlePreselect);
    return () => window.removeEventListener('sl:preselect', handlePreselect);
  }, []);

  const update = (patch) => {
    setForm((f) => ({ ...f, ...patch }));
    setErrors((e) => {
      const next = { ...e };
      Object.keys(patch).forEach((k) => delete next[k]);
      return next;
    });
  };

  async function handleSubmit(e) {
    e.preventDefault();
    if (status === 'submitting') return;
    // Honeypot: bots fill hidden fields; quietly pretend success.
    if (form.referralCode) {
      setBooking(null);
      setStatus('success');
      return;
    }
    setStatus('submitting');
    try {
      const created = await createBooking(form, shootTypes);
      setBooking(created);
      setStatus('success');
      setForm(EMPTY);
      // The confirmation is shorter than the form — bring it into view.
      document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch (err) {
      setErrors(err.fields ?? { form: err.message || 'Something went wrong — please try again.' });
      setStatus('idle');
    }
  }

  const describedBy = (field) => (errors[field] ? `${field}-error` : undefined);

  return (
    <section id="contact" aria-labelledby="contact-heading" className="section relative">
      <div className="shell grid gap-14 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-4">
          <p className="eyebrow flex items-center gap-4">
            <span className="text-fern">05</span>
            <span className="h-px w-10 bg-ink/25" aria-hidden />
            Contact & Booking
          </p>
          <h2 id="contact-heading" className="display mt-6 text-[clamp(2.6rem,1.4rem+3.6vw,5rem)]">
            Get in touch — <em className="italic text-leaf">let&apos;s tell your story.</em>
          </h2>
          <p className="mt-6 max-w-sm leading-relaxed text-muted">
            We would love to hear from you. Pick an open date, share a few words about what you have in mind, and
            Serena will reply personally to confirm.
          </p>

          <ul className="mt-12 space-y-0 text-sm">
            <li className="hairline border-t py-4">
              <a href={`mailto:${profile.email}`} className="group flex items-center justify-between text-ink">
                <span className="flex items-center gap-3">
                  <Mail /> {profile.email}
                </span>
                <ArrowUpRight className="h-4 w-4 opacity-40 transition group-hover:opacity-100" />
              </a>
            </li>
            <li className="hairline border-t py-4">
              <a href={profile.instagram.url} target="_blank" rel="noopener noreferrer" className="group flex items-center justify-between text-ink">
                <span className="flex items-center gap-3">
                  <Instagram /> {profile.instagram.handle}
                </span>
                <ArrowUpRight className="h-4 w-4 opacity-40 transition group-hover:opacity-100" />
              </a>
            </li>
            <li className="hairline border-t py-4">
              <a href={profile.facebook.url} target="_blank" rel="noopener noreferrer" className="group flex items-center justify-between text-ink">
                <span className="flex items-center gap-3">
                  <Facebook /> {profile.facebook.handle}
                </span>
                <ArrowUpRight className="h-4 w-4 opacity-40 transition group-hover:opacity-100" />
              </a>
            </li>
            <li className="hairline flex items-center gap-3 border-y py-4 text-muted">
              <Pin /> {profile.location} · {profile.region}
            </li>
          </ul>
        </div>

        <div className="glass relative rounded-[32px] p-6 sm:p-10 lg:col-span-8 lg:p-12">
          <AnimatePresence mode="wait" initial={false}>
            {status === 'success' ? (
              <motion.div
                key="done"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.7, ease: EASE }}
                className="flex min-h-[520px] flex-col justify-center"
                role="status"
              >
                <p className="eyebrow">Request received</p>
                <h3 className="display mt-5 text-5xl">Thank you{booking ? `, ${booking.name.split(' ')[0]}` : ''}.</h3>
                {booking && (
                  <p className="mt-6 max-w-lg leading-relaxed text-muted">
                    Your {booking.shootType.toLowerCase()} request for{' '}
                    <span className="text-fern">
                      {formatLong(booking.date)} at {formatTime(booking.time)}
                    </span>{' '}
                    is being held. Serena will be in touch at <span className="text-fern">{booking.email}</span> to confirm the details.
                  </p>
                )}
                <button type="button" onClick={() => setStatus('idle')} className="btn-ghost mt-10 self-start">
                  Make another request
                </button>
              </motion.div>
            ) : (
              <motion.form
                key="form"
                onSubmit={handleSubmit}
                noValidate
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.7, ease: EASE }}
                className="space-y-10"
              >
                <div className="grid gap-10 sm:grid-cols-2">
                  <Field id="name" label="Name" error={errors.name}>
                    <input
                      id="name"
                      className="field"
                      autoComplete="name"
                      placeholder="Your full name"
                      value={form.name}
                      onChange={(e) => update({ name: e.target.value })}
                      aria-invalid={Boolean(errors.name)}
                      aria-describedby={describedBy('name')}
                      maxLength={80}
                      required
                    />
                  </Field>
                  <Field id="email" label="Email" error={errors.email}>
                    <input
                      id="email"
                      type="email"
                      className="field"
                      autoComplete="email"
                      placeholder="you@example.com"
                      value={form.email}
                      onChange={(e) => update({ email: e.target.value })}
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={describedBy('email')}
                      maxLength={120}
                      required
                    />
                  </Field>
                </div>

                <Field id="shootType" label="Shoot type" error={errors.shootType}>
                  <div className="relative">
                    <select
                      id="shootType"
                      className="field cursor-pointer appearance-none pr-10"
                      value={form.shootType}
                      onChange={(e) => update({ shootType: e.target.value })}
                      aria-invalid={Boolean(errors.shootType)}
                      aria-describedby={describedBy('shootType')}
                      required
                    >
                      <option value="" disabled className="bg-paper">
                        Select the kind of session
                      </option>
                      {shootTypes.map((t) => (
                        <option key={t} value={t} className="bg-paper">
                          {t}
                        </option>
                      ))}
                    </select>
                    <span aria-hidden className="pointer-events-none absolute right-1 top-1/2 -translate-y-1/2 text-muted">
                      ⌄
                    </span>
                  </div>
                </Field>

                <fieldset>
                  <legend className="field-label mb-5">Preferred date</legend>
                  <BookingPicker
                    snapshot={snapshot}
                    date={form.date}
                    time={form.time}
                    onChange={update}
                    dateError={errors.date}
                    timeError={errors.time}
                  />
                </fieldset>

                <Field id="brief" label="Project brief" error={errors.brief}>
                  <textarea
                    id="brief"
                    rows={4}
                    className="field resize-none"
                    placeholder="Who is being photographed, the feeling you want, locations you love…"
                    value={form.brief}
                    onChange={(e) => update({ brief: e.target.value })}
                    aria-describedby={describedBy('brief')}
                    maxLength={2000}
                  />
                </Field>

                {/* Honeypot — hidden from people, tempting to bots */}
                <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
                  <label htmlFor="referralCode">Referral code</label>
                  <input
                    id="referralCode"
                    name="referralCode"
                    tabIndex={-1}
                    autoComplete="new-password"
                    value={form.referralCode}
                    onChange={(e) => update({ referralCode: e.target.value })}
                  />
                </div>

                {errors.form && <p className="text-sm text-red-700">{errors.form}</p>}
                {snapshot.error && !errors.form && (
                  <p role="alert" className="text-sm text-red-700">
                    Live availability could not be loaded right now. Please try again shortly, or email {profile.email}.
                  </p>
                )}

                <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                  <p className="max-w-xs text-xs leading-relaxed text-faint">
                    Your slot is held as pending until Serena confirms. No payment is taken online.
                  </p>
                  <button type="submit" className="btn-primary justify-center" disabled={status === 'submitting'}>
                    {status === 'submitting' ? 'Sending…' : 'Request this session'} <ArrowRight />
                  </button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
