import { motion } from 'framer-motion';

const reveal = {
  hidden: { opacity: 0, y: 28 },
  show: { opacity: 1, y: 0, transition: { duration: 1.1, ease: [0.22, 1, 0.36, 1] } },
};

/** Editorial section header: numbered eyebrow, oversized serif title, optional aside copy. */
export function SectionHeading({ id, index, eyebrow, title, aside, children }) {
  return (
    <motion.header
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: '-12% 0px' }}
      transition={{ staggerChildren: 0.12 }}
      className="grid gap-8 lg:grid-cols-12 lg:items-end"
    >
      <div className="lg:col-span-8">
        <motion.p variants={reveal} className="eyebrow flex items-center gap-4">
          <span className="text-bone">{index}</span>
          <span className="h-px w-10 bg-white/25" aria-hidden />
          {eyebrow}
        </motion.p>
        <motion.h2 id={id} variants={reveal} className="display mt-6 text-[clamp(2.6rem,1.4rem+4.2vw,5.6rem)]">
          {title}
        </motion.h2>
      </div>
      {(aside || children) && (
        <motion.div variants={reveal} className="max-w-sm text-[0.95rem] leading-relaxed text-silver lg:col-span-4 lg:justify-self-end">
          {aside}
          {children}
        </motion.div>
      )}
    </motion.header>
  );
}
