import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react';
import type { PointerEvent } from 'react';

/**
 * The real Pay&Serve logo on a glass tile: floats gently, tilts toward the
 * pointer with spring physics, and a light sweep passes across it.
 */
export function LogoEmblem({ size = 120, className = '' }: { size?: number; className?: string }) {
  const reduced = useReducedMotion();
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const rx = useSpring(useTransform(py, [-1, 1], [14, -14]), { stiffness: 140, damping: 16 });
  const ry = useSpring(useTransform(px, [-1, 1], [-14, 14]), { stiffness: 140, damping: 16 });

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (reduced) return;
    const r = e.currentTarget.getBoundingClientRect();
    px.set(((e.clientX - r.left) / r.width) * 2 - 1);
    py.set(((e.clientY - r.top) / r.height) * 2 - 1);
  };
  const reset = () => {
    px.set(0);
    py.set(0);
  };

  return (
    <div className={`relative grid place-items-center [perspective:800px] ${className}`} onPointerMove={onMove} onPointerLeave={reset} style={{ width: size * 1.9, height: size * 1.9 }}>
      <div aria-hidden="true" className="emblem-halo" />
      <div className="emblem-float relative">
      <motion.div className="relative" style={{ rotateX: rx, rotateY: ry, transformStyle: 'preserve-3d' }}>
        <div
          className="emblem-tile relative grid place-items-center overflow-hidden rounded-[28%]"
          style={{ width: size, height: size }}
        >
          <img src="./logo.png" alt="Pay&Serve" className="relative z-10 h-[68%] w-[68%] object-contain drop-shadow-[0_6px_16px_rgba(46,198,238,0.45)]" style={{ transform: 'translateZ(30px)' }} />
          <span aria-hidden="true" className="emblem-shine" />
        </div>
      </motion.div>
      </div>
    </div>
  );
}
