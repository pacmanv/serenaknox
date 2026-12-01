import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { profile } from '../data/site.js';
import { useBookingStore } from '../hooks/useBookingStore.js';
import { openSlots } from '../lib/bookingStore.js';
import { addDays, startOfToday, toKey } from '../lib/dates.js';
import { ArrowLeft } from '../components/ui/Icons.jsx';
import { AvailabilityPanel } from './AvailabilityPanel.jsx';
import { CalendarPanel } from './CalendarPanel.jsx';
import { RequestsPanel } from './RequestsPanel.jsx';
import { Stat } from './ui.jsx';

const TABS = [
  ['requests', 'Requests'],
  ['calendar', 'Calendar'],
  ['availability', 'Availability'],
];
const LOOKAHEAD_DAYS = 14;

function computeStats(snapshot) {
  const today = startOfToday();
  const todayKey = toKey(today);
  const monthPrefix = todayKey.slice(0, 7);
  const { bookings } = snapshot;
  const openDays = Array.from({ length: LOOKAHEAD_DAYS }, (_, i) => toKey(addDays(today, i))).filter(
    (k) => openSlots(snapshot, k).length > 0,
  ).length;
  return {
    pending: bookings.filter((b) => b.status === 'pending').length,
    upcoming: bookings.filter((b) => b.status === 'confirmed' && b.date >= todayKey).length,
    thisMonth: bookings.filter((b) => (b.status === 'confirmed' || b.status === 'completed') && b.date.startsWith(monthPrefix)).length,
    openDays,
  };
}

/** Serena's private scheduling dashboard (`#/studio`). */
export default function Studio() {
  const snapshot = useBookingStore();
  const [tab, setTab] = useState('requests');
  const stats = computeStats(snapshot);

  useEffect(() => {
    const prev = document.title;
    document.title = `Studio — ${profile.studio}`;
    window.scrollTo(0, 0);
    return () => {
      document.title = prev;
    };
  }, []);

  return (
    <div className="grain min-h-screen bg-obsidian">
      <header className="hairline border-b">
        <div className="shell flex items-center justify-between py-5">
          <div className="flex items-baseline gap-3">
            <span className="font-display text-2xl">{profile.name}</span>
            <span className="text-[0.6rem] uppercase tracking-[0.32em] text-smoke">Studio</span>
          </div>
          <a href="#top" className="btn-ghost">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to site
          </a>
        </div>
      </header>

      <main className="shell py-12 lg:py-16">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
          <p className="eyebrow">Scheduling</p>
          <h1 className="display mt-4 text-[clamp(2.6rem,1.6rem+3vw,4.5rem)]">
            Good to see you, <em className="italic text-silver">Serena.</em>
          </h1>
        </motion.div>

        <p className="mt-6 max-w-3xl rounded-2xl border border-amber-200/15 bg-amber-200/[0.03] px-5 py-4 text-sm leading-relaxed text-amber-50/80">
          <strong className="font-medium text-amber-50">Demo storage:</strong> requests and schedule settings are saved in
          this browser only. Before launch, connect the booking store to a backend (for example Supabase) so requests made
          on clients&apos; devices reach you here.
        </p>

        <div className="mt-10 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Stat label="Awaiting reply" value={stats.pending} hint="Pending requests" />
          <Stat label="Upcoming" value={stats.upcoming} hint="Confirmed sessions" />
          <Stat label="This month" value={stats.thisMonth} hint="Booked or shot" />
          <Stat label="Open days" value={stats.openDays} hint={`Next ${LOOKAHEAD_DAYS} days`} />
        </div>

        <div role="tablist" aria-label="Studio sections" className="mt-12 flex gap-1 border-b border-white/10">
          {TABS.map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={tab === key}
              onClick={() => setTab(key)}
              className={`relative px-5 py-3 text-[0.7rem] uppercase tracking-[0.22em] transition-colors ${tab === key ? 'text-bone' : 'text-smoke hover:text-silver'}`}
            >
              {label}
              {tab === key && <motion.span layoutId="studio-tab" className="absolute inset-x-3 -bottom-px h-px bg-bone" />}
            </button>
          ))}
        </div>

        <div className="mt-8" role="tabpanel">
          {tab === 'requests' && <RequestsPanel snapshot={snapshot} />}
          {tab === 'calendar' && <CalendarPanel snapshot={snapshot} />}
          {tab === 'availability' && <AvailabilityPanel snapshot={snapshot} />}
        </div>
      </main>
    </div>
  );
}
