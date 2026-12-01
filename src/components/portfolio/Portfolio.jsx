import { useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'framer-motion';
import { CATEGORIES, photos } from '../../data/photos.js';
import { useMediaQuery } from '../../hooks/useMediaQuery.js';
import { useLightbox } from '../lightbox/LightboxContext.jsx';
import { SectionHeading } from '../ui/SectionHeading.jsx';
import { PortfolioCard } from './PortfolioCard.jsx';

const EASE = [0.22, 1, 0.36, 1];

/** Greedy masonry: each photo goes to the currently shortest column (by aspect-ratio height). */
function toColumns(items, count) {
  const heights = Array(count).fill(0);
  const columns = Array.from({ length: count }, () => []);
  items.forEach((photo, order) => {
    const target = heights.indexOf(Math.min(...heights));
    columns[target].push({ photo, order });
    heights[target] += photo.h / photo.w;
  });
  return columns;
}

const countFor = (category) => (category === 'All' ? photos.length : photos.filter((p) => p.category === category).length);

export function Portfolio() {
  const [filter, setFilter] = useState('All');
  const { open } = useLightbox();
  const isLarge = useMediaQuery('(min-width: 1024px)');
  const isSmall = useMediaQuery('(min-width: 640px)');
  const columnCount = isLarge ? 3 : isSmall ? 2 : 1;

  const visible = filter === 'All' ? photos : photos.filter((p) => p.category === filter);
  const columns = toColumns(visible, columnCount);

  return (
    <section id="work" aria-labelledby="work-heading" className="section relative">
      <div className="shell">
        <SectionHeading
          id="work-heading"
          index="01"
          eyebrow="Curated Portfolio"
          title={
            <>
              Selected <em className="italic text-silver">work.</em>
            </>
          }
          aside="Seniors, couples, growing families and styled editorials from across Middle Georgia — alongside brand and architectural studies. Open any frame for the full image and camera notes."
        />

        <LayoutGroup>
          <div role="tablist" aria-label="Filter portfolio by category" className="no-scrollbar -mx-5 mt-14 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:flex-wrap sm:px-0">
            {CATEGORIES.map((c) => {
              const isActive = c === filter;
              return (
                <button
                  key={c}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setFilter(c)}
                  className={`relative shrink-0 rounded-full border px-5 py-2.5 text-[0.7rem] uppercase tracking-[0.2em] transition-colors duration-500 ${
                    isActive ? 'border-transparent text-obsidian' : 'border-white/10 text-silver hover:border-white/30 hover:text-bone'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="portfolio-filter"
                      className="absolute inset-0 rounded-full bg-bone"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    />
                  )}
                  <span className="relative">
                    {c} <sup className="ml-0.5 text-[0.55rem] opacity-60">{countFor(c)}</sup>
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-12 flex items-start gap-4 lg:gap-6">
            {columns.map((column, ci) => (
              <div key={ci} className={`flex min-w-0 flex-1 flex-col gap-4 lg:gap-6 ${ci === 1 ? 'sm:pt-16' : ''}`}>
                <AnimatePresence mode="popLayout" initial={false}>
                  {column.map(({ photo, order }) => (
                    <motion.div
                      key={photo.id}
                      layout
                      initial={{ opacity: 0, scale: 0.94, y: 30 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.94 }}
                      transition={{ duration: 0.8, ease: EASE, delay: Math.min(order, 8) * 0.03 }}
                    >
                      <PortfolioCard photo={photo} onOpen={() => open(visible, order)} />
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            ))}
          </div>
        </LayoutGroup>
      </div>
    </section>
  );
}
