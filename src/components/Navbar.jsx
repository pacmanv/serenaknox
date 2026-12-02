import { useState } from 'react';
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'framer-motion';
import { navLinks, profile } from '../data/site.js';
import { ArrowRight, Close, Menu } from './ui/Icons.jsx';

const EASE = [0.22, 1, 0.36, 1];

/** Floating glass navbar that tucks away while scrolling down and returns on scroll up. */
export function Navbar() {
  const { scrollY } = useScroll();
  const [isHidden, setIsHidden] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useMotionValueEvent(scrollY, 'change', (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setIsHidden(y > prev && y > 240 && !isMenuOpen);
    setIsScrolled(y > 40);
  });

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-6 sm:pt-5">
      <motion.nav
        aria-label="Main navigation"
        animate={{ y: isHidden ? -110 : 0 }}
        transition={{ duration: 0.6, ease: EASE }}
        className={`mx-auto flex max-w-[1380px] items-center justify-between rounded-full py-2.5 pl-5 pr-2.5 transition-[background-color,border-color,backdrop-filter] duration-700 sm:pl-7 ${
          isScrolled || isMenuOpen ? 'glass' : 'border border-transparent'
        }`}
      >
        <a href="#top" className="group flex items-baseline gap-3" aria-label={`${profile.name} — home`}>
          <span className="font-display text-[1.45rem] font-normal leading-none tracking-tight">{profile.name}</span>
          <span className="hidden text-[0.58rem] uppercase tracking-[0.32em] text-smoke transition-colors group-hover:text-silver sm:inline">
            {profile.studio}
          </span>
        </a>

        <div className="flex items-center gap-1">
          <ul className="mr-3 hidden items-center gap-1 md:flex">
            {navLinks.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  className="group relative px-4 py-2 text-[0.72rem] uppercase tracking-[0.2em] text-silver transition-colors duration-300 hover:text-bone"
                >
                  {link.label}
                  <span className="absolute inset-x-4 bottom-1 h-px origin-left scale-x-0 bg-bone transition-transform duration-500 ease-gallery group-hover:scale-x-100" />
                </a>
              </li>
            ))}
          </ul>
          {/* Phones: a compact booking shortcut always in reach. */}
          <a href="#contact" className="rounded-full bg-bone px-4 py-2 text-[0.65rem] font-medium uppercase tracking-[0.2em] text-obsidian sm:hidden">
            Book
          </a>
          <a href="#contact" className="btn-primary hidden sm:inline-flex">
            Book a Shoot <ArrowRight className="h-3.5 w-3.5" />
          </a>
          <button
            type="button"
            className="rounded-full p-3 text-bone md:hidden"
            aria-expanded={isMenuOpen}
            aria-controls="mobile-menu"
            aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
            onClick={() => setIsMenuOpen((v) => !v)}
          >
            {isMenuOpen ? <Close /> : <Menu />}
          </button>
        </div>
      </motion.nav>

      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            id="mobile-menu"
            className="glass mx-auto mt-2 max-w-[1380px] rounded-[28px] p-6 md:hidden"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.4, ease: EASE }}
          >
            <ul className="flex flex-col">
              {navLinks.map((link, i) => (
                <motion.li
                  key={link.href}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.05 * i, duration: 0.4 }}
                >
                  <a
                    href={link.href}
                    onClick={() => setIsMenuOpen(false)}
                    className="hairline block border-b py-4 font-display text-3xl font-light"
                  >
                    {link.label}
                  </a>
                </motion.li>
              ))}
            </ul>
            <a href="#contact" onClick={() => setIsMenuOpen(false)} className="btn-primary mt-6 w-full justify-center">
              Book a Shoot <ArrowRight className="h-3.5 w-3.5" />
            </a>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
