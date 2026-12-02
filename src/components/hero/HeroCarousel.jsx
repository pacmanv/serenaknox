import { useEffect, useRef } from 'react';

const ROTATE_DEG = 26;
const DEPTH_PX = 70;

/**
 * Mobile/touch fallback for the 3D hero: native scroll-snap carousel (buttery on touch devices)
 * with a per-card CSS perspective transform driven from scroll position — no WebGL needed.
 */
export function HeroCarousel({ photos, onSelect }) {
  const trackRef = useRef(null);
  const cardRefs = useRef([]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return undefined;
    let frame = 0;

    function paint() {
      frame = 0;
      const mid = track.scrollLeft + track.clientWidth / 2;
      cardRefs.current.forEach((card) => {
        if (!card) return;
        const center = card.offsetLeft + card.offsetWidth / 2;
        const d = Math.max(-1.6, Math.min(1.6, (center - mid) / card.offsetWidth));
        const abs = Math.abs(d);
        // Pull neighbours inward so they peek in from the screen edges.
        const pull = -d * card.offsetWidth * 0.12;
        card.style.transform = `perspective(900px) translateX(${pull}px) rotateY(${-d * ROTATE_DEG}deg) translateZ(${-abs * DEPTH_PX}px)`;
        card.style.opacity = String(1 - Math.min(abs, 1.4) * 0.35);
        card.style.zIndex = String(10 - Math.round(abs * 4));
      });
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(paint);
    };

    // Start on the second frame so there is a card on either side.
    const second = cardRefs.current[1];
    if (second) track.scrollLeft = second.offsetLeft - (track.clientWidth - second.offsetWidth) / 2;
    paint();
    track.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(frame);
      track.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [photos]);

  return (
    <div
      ref={trackRef}
      className="no-scrollbar flex w-full snap-x snap-mandatory items-center gap-2 overflow-x-auto overscroll-x-contain px-[23vw] py-4"
      aria-label="Featured photographs — swipe to browse"
    >
      {photos.map((p, i) => (
        <button
          key={p.id}
          ref={(el) => {
            cardRefs.current[i] = el;
          }}
          type="button"
          onClick={() => onSelect(i)}
          className="relative aspect-[4/5] w-[54vw] max-w-[300px] shrink-0 snap-center overflow-hidden rounded-[2px] bg-mist shadow-[0_30px_60px_-25px_rgba(28,31,26,0.35)] will-change-transform"
          aria-label={`View ${p.title}`}
        >
          <img
            src={p.thumb || p.src}
            alt=""
            width={p.w}
            height={p.h}
            loading={i < 3 ? 'eager' : 'lazy'}
            decoding="async"
            className="h-full w-full object-cover"
            draggable={false}
          />
          <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent px-3 pb-3 pt-10 text-left text-[0.62rem] uppercase tracking-[0.22em] text-white/90">
            {p.title}
          </span>
        </button>
      ))}
    </div>
  );
}
