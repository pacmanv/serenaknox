import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';

/**
 * Scroll-driven Z-axis parallax: content starts pushed back in space and glides forward into focus
 * as it travels up the viewport. Only transform + opacity are animated (compositor-friendly).
 */
export function DepthReveal({ children, className = '', depth = 260, tilt = 8 }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'start 45%'] });
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 28, mass: 0.35 });
  const z = useTransform(progress, [0, 1], [-depth, 0]);
  const rotateX = useTransform(progress, [0, 1], [tilt, 0]);
  const opacity = useTransform(progress, [0, 0.55], [0.15, 1]);

  return (
    <div ref={ref} className={className} style={{ perspective: 1400 }}>
      <motion.div style={reduce ? undefined : { z, rotateX, opacity, transformOrigin: '50% 100%' }}>
        {children}
      </motion.div>
    </div>
  );
}
