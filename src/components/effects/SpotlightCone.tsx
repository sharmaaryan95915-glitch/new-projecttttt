import type { ReactNode } from 'react';

/** A cone of light shining down on its content (like a stage spotlight). */
export function SpotlightCone({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`relative flex flex-col items-center ${className}`}>
      <div aria-hidden="true" className="spotlight-cone" />
      <div aria-hidden="true" className="spotlight-lamp" />
      <div aria-hidden="true" className="spotlight-pool" />
      <div className="relative z-10 mt-[150px]">{children}</div>
    </div>
  );
}
