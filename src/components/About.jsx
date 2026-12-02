import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion';
import { bio, milestones, profile } from '../data/site.js';

const SPRING = { stiffness: 90, damping: 20, mass: 0.6 };
const EASE = [0.22, 1, 0.36, 1];

export function About() {
  const reduce = useReducedMotion();
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, SPRING);
  const sy = useSpring(my, SPRING);
  // Layered depth: photo, frame and caption drift at different rates for a parallax "window".
  const photoX = useTransform(sx, [-1, 1], [-12, 12]);
  const photoY = useTransform(sy, [-1, 1], [-10, 10]);
  const innerX = useTransform(sx, [-1, 1], [10, -10]);
  const innerY = useTransform(sy, [-1, 1], [8, -8]);
  const frameX = useTransform(sx, [-1, 1], [-26, 26]);
  const frameY = useTransform(sy, [-1, 1], [-20, 20]);
  const capX = useTransform(sx, [-1, 1], [22, -22]);
  const capY = useTransform(sy, [-1, 1], [16, -16]);

  function handlePointerMove(e) {
    if (reduce || e.pointerType === 'touch') return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set(((e.clientX - r.left) / r.width) * 2 - 1);
    my.set(((e.clientY - r.top) / r.height) * 2 - 1);
  }

  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="section relative"
      onPointerMove={handlePointerMove}
      onPointerLeave={() => {
        mx.set(0);
        my.set(0);
      }}
    >
      <div className="shell grid gap-16 lg:grid-cols-12 lg:gap-10">
        {/* Portrait */}
        <div className="relative lg:col-span-5">
          <motion.div
            aria-hidden
            style={{ x: frameX, y: frameY }}
            className="absolute -inset-4 translate-x-6 translate-y-6 border border-white/15 sm:-inset-6"
          />
          <motion.figure
            style={{ x: photoX, y: photoY }}
            initial={{ clipPath: 'inset(100% 0 0 0)' }}
            whileInView={{ clipPath: 'inset(0% 0 0 0)' }}
            viewport={{ once: true, margin: '-15% 0px' }}
            transition={{ duration: 1.6, ease: EASE }}
            className="relative aspect-[4/5] overflow-hidden bg-graphite sm:aspect-[5/7]"
          >
            <motion.img
              src="/photos/serena-portrait.jpg"
              alt="Serena Knox holding her camera in the window of a vintage truck"
              width={700}
              height={980}
              loading="lazy"
              decoding="async"
              style={{ x: innerX, y: innerY, scale: 1.1 }}
              className="h-full w-full object-cover object-[50%_62%]"
            />
          </motion.figure>
          <motion.figcaption
            style={{ x: capX, y: capY }}
            className="glass absolute -bottom-8 right-4 rounded-2xl px-6 py-5 sm:-right-8"
          >
            <p className="font-display text-2xl">{profile.name}</p>
            <p className="mt-1 text-[0.62rem] uppercase tracking-[0.26em] text-silver">Photographer · {profile.location}</p>
          </motion.figcaption>
        </div>

        {/* Copy */}
        <div className="lg:col-span-6 lg:col-start-7 lg:pt-16">
          <p className="eyebrow flex items-center gap-4">
            <span className="text-bone">03</span>
            <span className="h-px w-10 bg-white/25" aria-hidden />
            About the photographer
          </p>
          <h2 id="about-heading" className="display mt-6 text-[clamp(2.5rem,1.4rem+3.6vw,5rem)]">
            Preserving life&apos;s beautiful moments, <em className="italic text-silver">with heart.</em>
          </h2>
          <div className="mt-10 space-y-5 text-[1.02rem] leading-[1.8] text-silver">
            {bio.map((p) => (
              <p key={p.slice(0, 24)}>{p}</p>
            ))}
          </div>

          <p className="mt-10 inline-flex items-center gap-3 rounded-full border border-white/10 px-4 py-2 text-[0.68rem] uppercase tracking-[0.22em] text-bone">
            <span className="h-1.5 w-1.5 rounded-full bg-bone" aria-hidden />
            {profile.rating.percent}% recommend · {profile.rating.count} reviews on {profile.rating.source}
          </p>

          <h3 className="eyebrow mt-16">Selected moments</h3>
          <ul className="mt-5">
            {milestones.map((m) => (
              <li
                key={m.title}
                className="hairline group grid grid-cols-[5.5rem_1fr] gap-4 border-t py-5 transition-colors duration-500 hover:bg-white/[0.02] sm:grid-cols-[6.5rem_1fr_auto]"
              >
                <span className="text-[0.72rem] uppercase tracking-[0.2em] text-smoke">{m.year}</span>
                <span className="font-display text-xl text-bone transition-transform duration-500 ease-gallery group-hover:translate-x-1">
                  {m.title}
                </span>
                <span className="col-start-2 text-sm text-silver sm:col-start-3 sm:text-right">{m.detail}</span>
              </li>
            ))}
          </ul>
          <p className="mt-10 font-display text-3xl italic text-silver">— Serena</p>
        </div>
      </div>
    </section>
  );
}
