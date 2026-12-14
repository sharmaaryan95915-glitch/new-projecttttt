import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';
import { useRef, type ReactNode } from 'react';

/** Content tilted back in 3D that rises flat as it scrolls into view. */
export function ScrollRise({ children, className = '' }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'start 35%'] });
  const p = useSpring(scrollYProgress, { stiffness: 90, damping: 22, mass: 0.4 });
  const rotateX = useTransform(p, [0, 1], [32, 0]);
  const scale = useTransform(p, [0, 1], [0.88, 1]);
  const y = useTransform(p, [0, 1], [60, 0]);
  return (
    <div ref={ref} className={`[perspective:1400px] ${className}`}>
      <motion.div style={reduced ? undefined : { rotateX, scale, y, transformOrigin: '50% 0%' }}>{children}</motion.div>
    </div>
  );
}
