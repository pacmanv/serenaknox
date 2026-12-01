import { DepthReveal } from '../ui/DepthReveal.jsx';
import { ArrowUpRight } from '../ui/Icons.jsx';
import { TiltCard } from '../ui/TiltCard.jsx';

/** Masonry tile: glides forward on scroll, tilts with a specular sheen on hover. */
export function PortfolioCard({ photo, onOpen }) {
  return (
    <DepthReveal depth={190} tilt={7}>
      <TiltCard max={5} innerClassName="group overflow-hidden rounded-[4px] bg-graphite">
        <button type="button" onClick={onOpen} className="relative block w-full text-left" aria-label={`Open ${photo.title}`}>
          <img
            src={photo.thumb || photo.src}
            alt={photo.title}
            width={photo.w}
            height={photo.h}
            loading="lazy"
            decoding="async"
            style={{ aspectRatio: `${photo.w} / ${photo.h}` }}
            className="block h-auto w-full object-cover brightness-[0.88] saturate-[0.85] transition-[transform,filter] duration-[1400ms] ease-gallery group-hover:scale-[1.045] group-hover:brightness-100 group-hover:saturate-100"
          />
          <span className="absolute inset-x-0 bottom-0 flex translate-y-3 items-end justify-between gap-4 bg-gradient-to-t from-black/75 via-black/30 to-transparent p-5 pt-16 opacity-0 transition-all duration-700 ease-gallery group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
            <span>
              <span className="block text-[0.6rem] uppercase tracking-[0.28em] text-silver">{photo.category}</span>
              <span className="mt-1 block font-display text-2xl leading-tight text-bone">{photo.title}</span>
            </span>
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/30 text-bone">
              <ArrowUpRight />
            </span>
          </span>
        </button>
      </TiltCard>
    </DepthReveal>
  );
}
