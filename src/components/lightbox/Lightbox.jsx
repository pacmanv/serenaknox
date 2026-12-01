import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Aperture, ArrowLeft, ArrowRight, Close, Pin } from '../ui/Icons.jsx';

const EXIF_ROWS = [
  ['camera', 'Camera'],
  ['lens', 'Lens'],
  ['focal', 'Focal length'],
  ['aperture', 'Aperture'],
  ['shutter', 'Shutter'],
  ['iso', 'Sensitivity'],
];
const SWIPE_THRESHOLD = 80;
const pad = (n) => String(n).padStart(2, '0');

/** Full-screen viewer with EXIF panel, keyboard + swipe navigation, focus management and scroll lock. */
export function Lightbox({ items, index, onClose, onStep }) {
  const photo = items[index];
  const closeRef = useRef(null);
  const dialogRef = useRef(null);
  const dirRef = useRef(1);

  useEffect(() => {
    const previouslyFocused = document.activeElement;
    const { overflow } = document.body.style;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = overflow;
      if (previouslyFocused instanceof HTMLElement) previouslyFocused.focus();
    };
  }, []);

  useEffect(() => {
    function handleKey(e) {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowLeft') go(-1);
      if (e.key === 'Tab') trapFocus(e);
    }
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  });

  /** Keeps Tab focus cycling inside the dialog (aria-modal). */
  function trapFocus(e) {
    const focusable = dialogRef.current?.querySelectorAll('button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])');
    if (!focusable?.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const inside = dialogRef.current.contains(document.activeElement);
    if (e.shiftKey && (document.activeElement === first || !inside)) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && (document.activeElement === last || !inside)) {
      e.preventDefault();
      first.focus();
    }
  }

  function go(delta) {
    dirRef.current = delta;
    onStep(delta);
  }

  return createPortal(
    <motion.div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={`${photo.title} — photo ${index + 1} of ${items.length}`}
      className="fixed inset-0 z-[90] flex flex-col bg-obsidian/[0.97] backdrop-blur-xl lg:flex-row"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
    >
      {/* Image stage */}
      <div className="relative flex min-h-0 flex-1 items-center justify-center px-4 pb-4 pt-20 lg:px-24 lg:py-16">
        <AnimatePresence mode="popLayout" initial={false} custom={dirRef.current}>
          <motion.img
            key={photo.id}
            src={photo.src}
            alt={photo.title}
            custom={dirRef.current}
            variants={{
              enter: (d) => ({ opacity: 0, x: d * 60, scale: 0.97 }),
              center: { opacity: 1, x: 0, scale: 1 },
              exit: (d) => ({ opacity: 0, x: d * -60, scale: 0.97 }),
            }}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.25}
            onDragEnd={(_, info) => {
              if (info.offset.x < -SWIPE_THRESHOLD) go(1);
              else if (info.offset.x > SWIPE_THRESHOLD) go(-1);
            }}
            className="max-h-full max-w-full cursor-grab select-none object-contain shadow-[0_40px_120px_-30px_rgba(0,0,0,0.9)] active:cursor-grabbing"
            draggable={false}
          />
        </AnimatePresence>

        {items.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="Previous photo"
              className="absolute left-3 top-1/2 hidden -translate-y-1/2 rounded-full border border-white/15 p-3 text-bone transition hover:bg-white/10 sm:block lg:left-8"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label="Next photo"
              className="absolute right-3 top-1/2 hidden -translate-y-1/2 rounded-full border border-white/15 p-3 text-bone transition hover:bg-white/10 sm:block lg:right-8"
            >
              <ArrowRight className="h-5 w-5" />
            </button>
          </>
        )}
      </div>

      {/* Metadata panel */}
      <aside className="hairline relative border-t px-6 py-6 lg:w-[340px] lg:border-l lg:border-t-0 lg:px-10 lg:py-16">
        <p className="eyebrow">
          {pad(index + 1)} / {pad(items.length)} · {photo.category}
        </p>
        <h3 className="display mt-4 text-3xl lg:text-4xl">{photo.title}</h3>
        <p className="mt-3 flex items-center gap-2 text-sm text-silver">
          <Pin className="h-3.5 w-3.5" /> {photo.location} · {photo.author}
        </p>

        <dl className="mt-8 hidden grid-cols-2 gap-x-6 gap-y-5 sm:grid lg:grid-cols-1">
          {EXIF_ROWS.map(([key, label]) => (
            <div key={key} className="hairline border-t pt-3">
              <dt className="text-[0.62rem] uppercase tracking-[0.24em] text-smoke">{label}</dt>
              <dd className="mt-1 text-sm text-bone">{photo.exif?.[key] ?? '—'}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-4 flex items-center gap-2 text-xs text-smoke sm:hidden">
          <Aperture className="h-3.5 w-3.5" /> {photo.exif?.camera} · {photo.exif?.aperture} · {photo.exif?.shutter}
        </p>
      </aside>

      <button
        ref={closeRef}
        type="button"
        onClick={onClose}
        aria-label="Close viewer"
        className="absolute right-4 top-4 z-10 flex items-center gap-2 rounded-full border border-white/15 bg-obsidian/60 px-4 py-2 text-[0.65rem] uppercase tracking-[0.24em] text-bone backdrop-blur transition hover:bg-white/10 lg:right-[364px] lg:top-6"
      >
        Close <Close className="h-4 w-4" />
      </button>
    </motion.div>,
    document.body,
  );
}
