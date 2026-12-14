import { lazy } from 'react';
import { Lazy3D } from './Lazy3D';

const GlobeScene = lazy(() => import('./GlobeScene'));

/** Interactive 3D globe centred on India, with a flat gradient disc as fallback. */
export function Globe3D({ className = '' }: { className?: string }) {
  return (
    <Lazy3D
      scene={GlobeScene}
      className={className}
      fallback={<div className="h-4/5 w-4/5 rounded-full bg-radial from-brand-sky to-surface shadow-[inset_0_0_60px_rgba(47,110,246,0.15)]" />}
    >
      <div className="pointer-events-none absolute inset-[14%] rounded-full bg-brand-cyan/15 blur-3xl" aria-hidden="true" />
    </Lazy3D>
  );
}
