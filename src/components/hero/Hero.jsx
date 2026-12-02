import { lazy, Suspense } from 'react';
import { motion } from 'framer-motion';
import { heroPhotos, mobileHeroPhotos } from '../../data/photos.js';
import { profile } from '../../data/site.js';
import { useMediaQuery } from '../../hooks/useMediaQuery.js';
import { useLightbox } from '../lightbox/LightboxContext.jsx';
import { ErrorBoundary } from '../ui/ErrorBoundary.jsx';
import { ArrowRight } from '../ui/Icons.jsx';
import { HeroCarousel } from './HeroCarousel.jsx';

const HeroGallery3D = lazy(() => import('./HeroGallery3D.jsx'));
const EASE = [0.22, 1, 0.36, 1];

const hasWebGL = () => {
  try {
    const c = document.createElement('canvas');
    return Boolean(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
};
const WEBGL = typeof document !== 'undefined' && hasWebGL();

const line = {
  hidden: { y: '110%' },
  show: (i) => ({ y: '0%', transition: { duration: 1.3, delay: 0.35 + i * 0.14, ease: EASE } }),
};
const fade = (delay) => ({
  initial: { opacity: 0, y: 14 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 1.1, delay, ease: EASE },
});

export function Hero() {
  const is3D = useMediaQuery('(min-width: 900px) and (pointer: fine)') && WEBGL;
  const { open } = useLightbox();
  const select = (i) => open(heroPhotos, i);
  // Phones get a shorter, all-Serena carousel.
  const carousel = <HeroCarousel photos={mobileHeroPhotos} onSelect={(i) => open(mobileHeroPhotos, i)} />;

  return (
    <section id="top" aria-labelledby="hero-heading" className="relative isolate flex min-h-[100svh] flex-col overflow-hidden">
      <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_50%_30%,#1c1c1c_0%,#0A0A0A_62%)]" />

      {is3D ? (
        <motion.div
          className="absolute inset-0"
          initial={{ opacity: 0, scale: 1.04 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 2, ease: EASE }}
        >
          <ErrorBoundary fallback={<div className="flex h-full items-start pt-28">{carousel}</div>}>
            <Suspense fallback={null}>
              <HeroGallery3D photos={heroPhotos} onSelect={select} />
            </Suspense>
          </ErrorBoundary>
        </motion.div>
      ) : (
        <motion.div className="pt-20" {...fade(0.2)}>
          {carousel}
        </motion.div>
      )}

      {/* Legibility veil for the headline */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-[55%] bg-gradient-to-t from-obsidian via-obsidian/75 to-transparent" />

      <div className="shell pointer-events-none relative z-10 mt-auto pb-12 pt-2 md:pb-28 md:pt-6">
        <motion.p className="eyebrow" {...fade(0.2)}>
          {profile.name} — <span className="hidden sm:inline">{profile.studio} · </span>
          {profile.region}
        </motion.p>
        <h1 id="hero-heading" className="display mt-5 text-[length:var(--text-hero)]">
          {[
            <>Capturing Light,</>,
            <>
              Form &amp; <em className="font-normal italic text-silver">Human Stories</em>
            </>,
          ].map((content, i) => (
            // Extra bottom room keeps descenders (the "g" in Light) inside the reveal mask;
            // the matching negative margin preserves the tight editorial leading.
            <span key={i} className="-mb-[0.14em] block overflow-hidden pb-[0.22em]">
              <motion.span className="block" variants={line} custom={i} initial="hidden" animate="show">
                {content}
              </motion.span>
            </span>
          ))}
        </h1>
        <div className="mt-5 flex flex-col gap-5 md:mt-8 md:flex-row md:items-end md:justify-between md:gap-6">
          <motion.p className="max-w-md text-[0.95rem] leading-relaxed text-silver md:text-[0.98rem]" {...fade(0.9)}>
            {profile.tagline} Portrait, editorial &amp; event photography from Warner Robins, across Middle Georgia.
          </motion.p>
          <motion.div className="pointer-events-auto flex flex-wrap gap-3" {...fade(1.05)}>
            <a href="#work" className="btn-ghost">
              View the work
            </a>
            <a href="#contact" className="btn-primary">
              Book a shoot <ArrowRight />
            </a>
          </motion.div>
        </div>
      </div>

      {is3D && (
        <motion.p
          className="pointer-events-none absolute right-8 top-28 z-10 hidden text-right text-[0.62rem] uppercase leading-6 tracking-[0.28em] text-smoke lg:block"
          {...fade(1.6)}
        >
          Drag or swipe sideways
          <br />
          Click a frame to open
        </motion.p>
      )}

      {/* Keyboard / screen-reader access to the WebGL frames */}
      {is3D && (
        <ul className="sr-only focus-within:not-sr-only focus-within:absolute focus-within:left-8 focus-within:top-28 focus-within:z-20 focus-within:flex focus-within:flex-wrap focus-within:gap-2">
          {heroPhotos.map((p, i) => (
            <li key={p.id}>
              <button type="button" onClick={() => select(i)} className="btn-ghost bg-obsidian">
                View {p.title}
              </button>
            </li>
          ))}
        </ul>
      )}

      <a
        href="#work"
        aria-label="Scroll to the work"
        className="absolute bottom-7 left-1/2 z-10 hidden -translate-x-1/2 md:flex flex-col items-center gap-3 text-[0.58rem] uppercase tracking-[0.4em] text-smoke"
      >
        Scroll
        <span className="relative block h-10 w-px overflow-hidden bg-white/10">
          <motion.span
            className="absolute inset-x-0 top-0 h-1/2 bg-bone"
            animate={{ y: ['-100%', '200%'] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
          />
        </span>
      </a>
    </section>
  );
}
