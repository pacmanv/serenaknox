import { services } from '../data/site.js';
import { DepthReveal } from './ui/DepthReveal.jsx';
import { ArrowRight } from './ui/Icons.jsx';
import { SectionHeading } from './ui/SectionHeading.jsx';
import { TiltCard } from './ui/TiltCard.jsx';

/** Pre-selects the shoot type in the booking form, then scrolls to it. */
function enquire(shootType) {
  window.dispatchEvent(new CustomEvent('sl:preselect', { detail: shootType }));
  document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
}

export function Services() {
  return (
    <section id="services" aria-labelledby="services-heading" className="section relative overflow-hidden">
      <div aria-hidden className="pointer-events-none absolute -right-40 top-20 h-[520px] w-[520px] rounded-full bg-leaf/[0.10] blur-3xl" />
      <div className="shell">
        <SectionHeading
          id="services-heading"
          index="02"
          eyebrow="Services & Specialisms"
          title={
            <>
              Three ways to
              <br />
              <em className="italic text-leaf">work together.</em>
            </>
          }
          aside="Every session is shaped around your story — whether it is a family reunion, a classic portrait, a brand launch or a styled editorial. Pricing is tailored to each brief."
        />

        <p className="mt-10 text-[0.62rem] uppercase tracking-[0.28em] text-faint lg:hidden" aria-hidden>
          Swipe to compare →
        </p>
        {/* Phones: one swipeable row instead of three tall stacked cards. Desktop: staggered grid. */}
        <div className="no-scrollbar -mx-5 mt-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-6 sm:-mx-8 sm:px-8 lg:mx-0 lg:mt-24 lg:grid lg:grid-cols-3 lg:gap-6 lg:overflow-visible lg:px-0 lg:pb-0">
          {services.map((s, i) => (
            <DepthReveal
              key={s.id}
              depth={200}
              className={`w-[82vw] max-w-[420px] shrink-0 snap-center lg:w-auto lg:max-w-none ${i === 1 ? 'lg:translate-y-16' : ''}`}
            >
              <TiltCard sheen="surface" innerClassName="glass flex flex-col rounded-[28px] p-7 sm:p-8 lg:min-h-[520px] lg:p-10">
                <div className="flex items-start justify-between">
                  <span className="font-display text-6xl font-light leading-none text-leaf/70">{s.index}</span>
                  <span className="eyebrow mt-2">Specialism</span>
                </div>
                <h3 className="display mt-10 text-[2.4rem]">{s.title}</h3>
                <p className="mt-4 text-[0.95rem] leading-relaxed text-muted">{s.lede}</p>

                <p className="eyebrow mt-10">Deliverables</p>
                <ul className="mt-4 space-y-0">
                  {s.deliverables.map((d) => (
                    <li key={d} className="hairline flex items-center gap-3 border-t py-3 text-[0.9rem] text-ink/90">
                      <span className="h-1 w-1 rounded-full bg-leaf" aria-hidden />
                      {d}
                    </li>
                  ))}
                </ul>

                <button
                  type="button"
                  onClick={() => enquire(s.shootType)}
                  className="group mt-auto flex items-center justify-between pt-10 text-left text-[0.7rem] uppercase tracking-[0.24em] text-ink"
                >
                  Enquire about this
                  <span className="flex h-11 w-11 items-center justify-center rounded-full border border-ink/20 transition-all duration-500 ease-gallery group-hover:border-fern group-hover:bg-fern group-hover:text-white">
                    <ArrowRight />
                  </span>
                </button>
              </TiltCard>
            </DepthReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
