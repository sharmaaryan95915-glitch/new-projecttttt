import { useEffect, useRef } from 'react';

/**
 * Soft light that follows the pointer inside its parent (which must be
 * position: relative). Eased with requestAnimationFrame for smooth motion.
 */
export function CursorGlow({ color = 'rgba(46,198,238,0.18)', size = 520 }: { color?: string; size?: number }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    const parent = el?.parentElement;
    if (!el || !parent) return;
    if (window.matchMedia('(pointer: coarse), (prefers-reduced-motion: reduce)').matches) return;
    let tx = 0, ty = 0, x = 0, y = 0, raf = 0, visible = false;
    const tick = () => {
      x += (tx - x) * 0.12;
      y += (ty - y) * 0.12;
      el.style.transform = `translate3d(${x - size / 2}px, ${y - size / 2}px, 0)`;
      if (Math.abs(tx - x) > 0.3 || Math.abs(ty - y) > 0.3) raf = requestAnimationFrame(tick);
      else raf = 0;
    };
    const move = (e: PointerEvent) => {
      const r = parent.getBoundingClientRect();
      tx = e.clientX - r.left;
      ty = e.clientY - r.top;
      if (!visible) {
        x = tx; y = ty; visible = true;
        el.style.opacity = '1';
      }
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const leave = () => {
      visible = false;
      el.style.opacity = '0';
    };
    parent.addEventListener('pointermove', move);
    parent.addEventListener('pointerleave', leave);
    return () => {
      parent.removeEventListener('pointermove', move);
      parent.removeEventListener('pointerleave', leave);
      cancelAnimationFrame(raf);
    };
  }, [size]);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none absolute left-0 top-0 z-0 rounded-full opacity-0 transition-opacity duration-500"
      style={{ width: size, height: size, background: `radial-gradient(circle, ${color}, transparent 65%)` }}
    />
  );
}
