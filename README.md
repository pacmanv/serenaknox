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
| Booking repository (localStorage) | `src/lib/bookingStore.js` |
| Studio dashboard | `src/studio/` — open **`/#/studio`** (also linked as "Studio login" in the footer) |

## Before launch — please confirm

- **Email** — `profile.email` in `src/data/site.js` is a placeholder (`hello@serenaslens.com`); the current site lists no email.
- **Testimonials** — the quotes paraphrase the reviews on serenaslens.com; paste each client's exact words.
- **EXIF** — Facebook strips camera metadata, so the EXIF shown for Serena's photos is placeholder data.
- **Placeholder imagery** — Editorial / Commercial / Architecture include Unsplash images where Serena has no published work yet. Swap in her own files (drop them in `public/photos/` and edit `src/data/photos.js`). Higher-resolution originals will also look sharper in the lightbox than the 590px Facebook copies.

## Making bookings live

The booking system runs fully in the browser today: requests and schedule settings live in
`localStorage`, so the studio dashboard only sees requests made **in the same browser**. To receive
real requests from clients, back `src/lib/bookingStore.js` with a hosted database (Supabase, Firebase,
or a small API). Every mutation is already `async` and returns new objects, so only that one file needs
to change — and the studio route should then sit behind real authentication.
