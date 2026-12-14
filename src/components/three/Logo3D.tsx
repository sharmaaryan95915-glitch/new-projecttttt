import { lazy } from 'react';
import { Lazy3D } from './Lazy3D';

const LogoScene = lazy(() => import('./LogoScene'));

/** Interactive 3D Pay&Serve logo, with the flat logo as fallback. */
export function Logo3D({ className = '' }: { className?: string }) {
  return (
    <Lazy3D
      scene={LogoScene}
      className={className}
      fallback={<img src="./logo.png" alt="" className="h-3/5 w-3/5 object-contain drop-shadow-[0_20px_60px_rgba(46,198,238,0.35)]" />}
    >
      {/* soft glow behind the model */}
      <div className="pointer-events-none absolute inset-[15%] rounded-full bg-brand-cyan/20 blur-3xl" aria-hidden="true" />
    </Lazy3D>
  );
}
