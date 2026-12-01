import { useRef } from 'react';
import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';

const SPRING = { stiffness: 160, damping: 18, mass: 0.6 };

/**
 * Glassmorphic surface with 3D perspective tilt and a specular highlight that follows the cursor.
 * @param {{ children: React.ReactNode, className?: string, innerClassName?: string, max?: number }} props
 */
export function TiltCard({ children, className = '', innerClassName = '', max = 7 }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const rotateX = useSpring(0, SPRING);
  const rotateY = useSpring(0, SPRING);
  const glareX = useMotionValue(50);
  const glareY = useMotionValue(30);
  const glareOpacity = useSpring(0, { stiffness: 120, damping: 20 });
  const glare = useMotionTemplate`radial-gradient(560px circle at ${glareX}% ${glareY}%, rgba(255,255,255,0.13), rgba(255,255,255,0.03) 28%, transparent 55%)`;
  const edge = useMotionTemplate`radial-gradient(300px circle at ${glareX}% ${glareY}%, rgba(255,255,255,0.35), transparent 60%)`;

  function handlePointerMove(e) {
    if (reduce || e.pointerType === 'touch' || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    rotateY.set((px - 0.5) * max * 2);
    rotateX.set(-(py - 0.5) * max * 2);
    glareX.set(px * 100);
    glareY.set(py * 100);
    glareOpacity.set(1);
  }

  function handlePointerLeave() {
    rotateX.set(0);
    rotateY.set(0);
    glareOpacity.set(0);
  }

  return (
    <div className={className} style={{ perspective: 1100 }}>
      <motion.div
        ref={ref}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
        className={`relative h-full will-change-transform ${innerClassName}`}
      >
        {children}
        {/* specular sheen */}
        <motion.span
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-[inherit]"
          style={{ background: glare, opacity: glareOpacity }}
        />
        {/* lit edge — masks a bright gradient to the 1px border */}
        <motion.span
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-[inherit] p-px [mask-composite:exclude] [mask:linear-gradient(#000_0_0)_content-box,linear-gradient(#000_0_0)]"
          style={{ background: edge, opacity: glareOpacity }}
        />
      </motion.div>
    </div>
  );
}
