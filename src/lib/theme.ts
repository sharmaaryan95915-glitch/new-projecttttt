import { useCallback, useEffect, useState } from 'react';

export type Theme = 'day' | 'night';
const KEY = 'payandserve:theme';

function current(): Theme {
  return document.documentElement.classList.contains('dark') ? 'night' : 'day';
}

function apply(theme: Theme) {
  const root = document.documentElement;
  root.classList.toggle('dark', theme === 'night');
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'night' ? '#070f22' : '#0A1A3A');
}

/** Day / night theme. The choice is remembered; until then it follows the device setting. */
export function useTheme() {
  const [theme, setTheme] = useState<Theme>(current);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => {
      if (localStorage.getItem(KEY)) return;
      const t: Theme = mq.matches ? 'night' : 'day';
      apply(t);
      setTheme(t);
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  /** Switch theme with a circular reveal from (x, y) where View Transitions are supported. */
  const toggle = useCallback((x?: number, y?: number) => {
    const next: Theme = current() === 'night' ? 'day' : 'night';
    try {
      localStorage.setItem(KEY, next);
    } catch {
      /* storage unavailable: theme still switches for this visit */
    }
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const doc = document as Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void> } };
    if (!doc.startViewTransition || reduced) {
      const root = document.documentElement;
      root.classList.add('theme-fade');
      apply(next);
      setTheme(next);
      window.setTimeout(() => root.classList.remove('theme-fade'), 500);
      return;
    }
    const cx = x ?? window.innerWidth / 2;
    const cy = y ?? 0;
    const r = Math.hypot(Math.max(cx, window.innerWidth - cx), Math.max(cy, window.innerHeight - cy));
    const vt = doc.startViewTransition(() => {
      apply(next);
      setTheme(next);
    });
    vt.ready.then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${cx}px ${cy}px)`, `circle(${r}px at ${cx}px ${cy}px)`] },
        { duration: 650, easing: 'cubic-bezier(.4,0,.2,1)', pseudoElement: '::view-transition-new(root)' },
      );
    });
  }, []);

  return { theme, toggle };
}

/** True while night mode is on; updates live when the theme changes. */
export function useIsNight() {
  const [night, setNight] = useState(() => current() === 'night');
  useEffect(() => {
    const mo = new MutationObserver(() => setNight(current() === 'night'));
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => mo.disconnect();
  }, []);
  return night;
}
