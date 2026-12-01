import { lazy, Suspense, useSyncExternalStore } from 'react';
import { MotionConfig } from 'framer-motion';
import { Site } from './Site.jsx';

const Studio = lazy(() => import('./studio/Studio.jsx'));

const subscribeHash = (cb) => {
  window.addEventListener('hashchange', cb);
  return () => window.removeEventListener('hashchange', cb);
};
const getHash = () => window.location.hash;

/** Tiny hash router: `#/studio` opens Serena's booking dashboard, everything else is the public site. */
export default function App() {
  const hash = useSyncExternalStore(subscribeHash, getHash, () => '');
  const isStudio = hash.startsWith('#/studio');

  return (
    <MotionConfig reducedMotion="user">
      {isStudio ? (
        <Suspense fallback={<div className="min-h-screen bg-obsidian" />}>
          <Studio />
        </Suspense>
      ) : (
        <Site />
      )}
    </MotionConfig>
  );
}
