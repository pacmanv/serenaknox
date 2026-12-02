# Serena's Lens — portfolio & booking site

A bright, gallery-style 3D portfolio (warm off-white with a fern-green accent) for **Serena Knox Photography** (Warner Robins, Middle Georgia),
built with React 18, Vite, Tailwind CSS, Framer Motion and Three.js (React Three Fiber).

## Run it

```bash
npm install
npm run dev      # http://localhost:5178
npm run build    # production build in dist/
npm run preview  # serve the production build
```

## What's where

| Area | File |
| --- | --- |
| Copy: bio, services, testimonials, contact details | `src/data/site.js` |
| Portfolio photos, categories, EXIF | `src/data/photos.js` |
| Serena's photos (from her Facebook page) | `public/photos/` |
| 3D cylindrical hero (desktop, WebGL) | `src/components/hero/HeroGallery3D.jsx` |
| Swipeable perspective carousel (mobile / touch / no-WebGL) | `src/components/hero/HeroCarousel.jsx` |
| Booking form + availability calendar | `src/components/contact/` |
| Booking repository (Supabase, localStorage fallback) | `src/lib/bookingStore.js` → `supabaseAdapter.js` / `localAdapter.js` |
| Booking rules (availability, validation) | `src/lib/bookingRules.js` |
| Database schema + security rules | `supabase/migrations/` |
| Studio dashboard | `src/studio/` — open **`/#/studio`** (also linked as "Studio login" in the footer) |

## Before launch — please confirm

- **Email** — `profile.email` in `src/data/site.js` is a placeholder (`hello@serenaslens.com`); the current site lists no email.
- **Testimonials** — the quotes paraphrase the reviews on serenaslens.com; paste each client's exact words.
- **EXIF** — Facebook strips camera metadata, so the EXIF shown for Serena's photos is placeholder data.
- **Placeholder imagery** — Editorial / Commercial / Architecture include Unsplash images where Serena has no published work yet. Swap in her own files (drop them in `public/photos/` and edit `src/data/photos.js`). Higher-resolution originals will also look sharper in the lightbox than the 590px Facebook copies.

## Bookings backend (Supabase)

Booking requests and Serena's schedule live in the Supabase project **serenas-lens**. Schema, security
rules and functions are in `supabase/migrations/`.

- **Visitors** can read the schedule and which slots are taken (never anyone's name or email). They create
  requests only through the `request_booking` database function, which re-checks every rule and always
  stores the request as *pending*. A partial unique index stops two people holding the same slot.
- **Serena** signs in at `/#/studio`. Only accounts listed in `public.studio_admins` can read or change
  bookings and the schedule; new requests appear live.
- **No keys set?** The site falls back to browser-only storage (demo mode), handy for local design work.

### Configuration

Copy `.env.example` to `.env.local` and add the same two variables wherever the site is hosted:

| Variable | Where to find it |
| --- | --- |
| `VITE_SUPABASE_URL` | Supabase → Project Settings → Data API |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Supabase → Project Settings → API Keys (the *publishable* key — never the secret key) |

### Giving Serena access (one-time)

1. **Authentication → Sign In / Providers** — turn off *Allow new users to sign up*.
2. **Authentication → URL Configuration** — set *Site URL* to the live site (e.g. `https://serenaslens.com`)
   and add `http://localhost:5178` under *Redirect URLs* for local testing.
3. **Authentication → Users → Invite user** — enter Serena's email. The invite link opens the studio and
   asks her to choose a password.
4. **SQL Editor** — make her a studio admin:

   ```sql
   insert into public.studio_admins (user_id)
   select id from auth.users where email = 'her-email@example.com';
   ```

"Forgot password" on the studio sign-in screen sends a reset link that works the same way.

### Limits to know

- The free Supabase plan pauses a project after about a week without activity; Pro avoids this.
- Supabase's built-in email sender is rate-limited and meant for testing. For reliable invite/reset emails,
  add an SMTP provider under **Authentication → Emails → SMTP Settings**.
- Spam protection is light (a honeypot, 3 open requests per email, 20 requests per hour site-wide).
