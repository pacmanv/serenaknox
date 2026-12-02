import { lazy, Suspense, useSyncExternalStore } from 'react';
import { MotionConfig } from 'framer-motion';
import { Site } from './Site.jsx';
import { authLinkType } from './lib/supabaseClient.js';

const Studio = lazy(() => import('./studio/Studio.jsx'));

const subscribeHash = (cb) => {
  window.addEventListener('hashchange', cb);
  return () => window.removeEventListener('hashchange', cb);
};
const getHash = () => window.location.hash;

/** Tiny hash router: `#/studio` opens Serena's booking dashboard, everything else is the public site. */
export default function App() {
  const hash = useSyncExternalStore(subscribeHash, getHash, () => '');
  // Invite / password-reset emails land on `/#access_token=…`; Supabase then clears the hash.
  // Until Serena navigates elsewhere, keep her in the studio so she can choose a password.
  const isAuthLanding = authLinkType !== null && (hash === '' || hash.includes('access_token'));
  const isStudio = hash.startsWith('#/studio') || isAuthLanding;

  return (
    <MotionConfig reducedMotion="user">
      {isStudio ? (
        <Suspense fallback={<div className="min-h-screen bg-paper" />}>
          <Studio />
        </Suspense>
      ) : (
        <Site />
      )}
    </MotionConfig>
  );
}
