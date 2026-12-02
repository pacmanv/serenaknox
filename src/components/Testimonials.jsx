import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { profile, testimonials } from '../data/site.js';
import { ArrowLeft, ArrowRight } from './ui/Icons.jsx';

const AUTOPLAY_MS = 7000;
const SWIPE_PX = 60;
const EASE = [0.22, 1, 0.36, 1];
const pad = (n) => String(n).padStart(2, '0');

export function Testimonials() {
  const [index, setIndex] = useState(0);
  const [dir, setDir] = useState(1);
  const [isPaused, setIsPaused] = useState(false);
  const total = testimonials.length;
  const t = testimonials[index];

  const go = useCallback(
    (delta) => {
      setDir(delta);
      setIndex((i) => (i + delta + total) % total);
    },
    [total],
  );

  useEffect(() => {
    if (isPaused) return undefined;
    const id = setTimeout(() => go(1), AUTOPLAY_MS);
    return () => clearTimeout(id);
  }, [index, isPaused, go]);

  return (
    <section
      aria-labelledby="testimonials-heading"
      className="section hairline relative border-y bg-ink"
      onPointerEnter={() => setIsPaused(true)}
      onPointerLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
    >
      <div className="shell">
        <div className="flex items-center justify-between">
          <p id="testimonials-heading" className="eyebrow flex items-center gap-4">
            <span className="text-bone">04</span>
            <span className="h-px w-10 bg-white/25" aria-hidden />
            Kind words
          </p>
          <p className="hidden text-[0.68rem] uppercase tracking-[0.22em] text-smoke sm:block">
            {profile.rating.percent}% recommend · {profile.rating.source}
          </p>
        </div>

        <div className="relative mt-14 min-h-[300px] sm:min-h-[260px]" aria-live="polite">
          <span aria-hidden className="pointer-events-none absolute -left-2 -top-16 font-display text-[12rem] leading-none text-white/[0.06]">
            &ldquo;
          </span>
          <AnimatePresence mode="wait" custom={dir}>
            <motion.figure
              key={index}
              custom={dir}
              variants={{
                enter: (d) => ({ opacity: 0, x: d * 40, filter: 'blur(6px)' }),
                center: { opacity: 1, x: 0, filter: 'blur(0px)' },
                exit: (d) => ({ opacity: 0, x: d * -40, filter: 'blur(6px)' }),
              }}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.8, ease: EASE }}
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.2}
              onDragEnd={(_, info) => {
                if (info.offset.x < -SWIPE_PX) go(1);
                else if (info.offset.x > SWIPE_PX) go(-1);
              }}
              className="relative max-w-5xl cursor-grab touch-pan-y active:cursor-grabbing"
            >
              <blockquote className="display text-[clamp(1.9rem,1.1rem+2.6vw,3.9rem)] font-light leading-[1.12]">
                {t.quote}
              </blockquote>
              <figcaption className="mt-10 flex flex-wrap items-baseline gap-x-4 gap-y-1">
                <span className="text-sm uppercase tracking-[0.24em] text-bone">{t.name}</span>
                <span className="text-sm text-smoke">— {t.credit}</span>
              </figcaption>
            </motion.figure>
          </AnimatePresence>
        </div>

        <div className="mt-8 flex items-center gap-6 sm:mt-14">
          <button
            type="button"
            onClick={() => go(-1)}
            aria-label="Previous testimonial"
            className="flex h-12 w-12 items-center justify-center rounded-full border border-white/15 transition hover:border-bone hover:bg-white/5"
          >
            <ArrowLeft />
          </button>
          <button
            type="button"
            onClick={() => go(1)}
            aria-label="Next testimonial"
            className="flex h-12 w-12 items-center justify-center rounded-full border border-white/15 transition hover:border-bone hover:bg-white/5"
          >
            <ArrowRight />
          </button>
          <span className="text-[0.72rem] tabular-nums tracking-[0.2em] text-silver">
            {pad(index + 1)} <span className="text-smoke">/ {pad(total)}</span>
          </span>
          <span className="relative h-px flex-1 overflow-hidden bg-white/10">
            <motion.span
              key={`${index}-${isPaused}`}
              className="absolute inset-0 origin-left bg-bone/70"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: isPaused ? 0 : 1 }}
              transition={{ duration: isPaused ? 0.3 : AUTOPLAY_MS / 1000, ease: 'linear' }}
            />
          </span>
        </div>
      </div>
    </section>
  );
}
