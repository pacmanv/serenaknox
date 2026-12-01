import { navLinks, profile } from '../data/site.js';
import { ArrowUpRight, Facebook, Instagram } from './ui/Icons.jsx';

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="hairline relative overflow-hidden border-t">
      <div className="shell pb-10 pt-20">
        <p aria-hidden className="display select-none text-[clamp(4rem,1rem+12vw,13rem)] leading-[0.85] text-white/[0.08]">
          {profile.studio}
        </p>

        <div className="mt-14 grid gap-10 sm:grid-cols-3">
          <nav aria-label="Footer">
            <p className="eyebrow">Navigate</p>
            <ul className="mt-4 space-y-2">
              {navLinks.map((l) => (
                <li key={l.href}>
                  <a href={l.href} className="text-sm text-silver transition-colors hover:text-bone">
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div>
            <p className="eyebrow">Follow</p>
            <ul className="mt-4 space-y-2 text-sm">
              <li>
                <a href={profile.instagram.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-silver hover:text-bone">
                  <Instagram /> {profile.instagram.handle}
                </a>
              </li>
              <li>
                <a href={profile.facebook.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-silver hover:text-bone">
                  <Facebook /> {profile.facebook.handle}
                </a>
              </li>
            </ul>
          </div>
          <div>
            <p className="eyebrow">Studio</p>
            <p className="mt-4 text-sm leading-relaxed text-silver">
              {profile.location}
              <br />
              Serving {profile.region}
            </p>
            <a
              href={profile.strangerSessionUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex items-center gap-1.5 text-sm text-bone underline-offset-4 hover:underline"
            >
              Apply for a Stranger Session <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>

        <div className="hairline mt-16 flex flex-col gap-3 border-t pt-6 text-[0.68rem] uppercase tracking-[0.2em] text-smoke sm:flex-row sm:justify-between">
          <p>
            © {year} {profile.studio} · All rights reserved
          </p>
          <a href="#/studio" className="transition-colors hover:text-silver">
            Studio login
          </a>
        </div>
      </div>
    </footer>
  );
}
