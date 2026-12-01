import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { Lightbox } from './Lightbox.jsx';

const LightboxContext = createContext(null);

/** Owns the single site-wide lightbox so the hero and the portfolio share one viewer. */
export function LightboxProvider({ children }) {
  const [view, setView] = useState(null); // { items, index } | null

  const open = useCallback((items, index) => setView({ items, index }), []);
  const close = useCallback(() => setView(null), []);
  const step = useCallback(
    (delta) => setView((v) => (v ? { ...v, index: (v.index + delta + v.items.length) % v.items.length } : v)),
    [],
  );
  const value = useMemo(() => ({ open }), [open]);

  return (
    <LightboxContext.Provider value={value}>
      {children}
      <AnimatePresence>
        {view && <Lightbox key="lightbox" items={view.items} index={view.index} onClose={close} onStep={step} />}
      </AnimatePresence>
    </LightboxContext.Provider>
  );
}

export function useLightbox() {
  const ctx = useContext(LightboxContext);
  if (!ctx) throw new Error('useLightbox must be used inside <LightboxProvider>');
  return ctx;
}
