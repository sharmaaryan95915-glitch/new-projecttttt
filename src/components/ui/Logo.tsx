import { Amp } from './Amp';
import { BRAND } from '../../config/portal';

export function Logo({ tone = 'dark', showTagline = false, size = 36 }: { tone?: 'dark' | 'light'; showTagline?: boolean; size?: number }) {
  const text = tone === 'dark' ? 'text-navy-900' : 'text-white';
  const sub = tone === 'dark' ? 'text-navy-400' : 'text-white/60';
  return (
    <span className="flex items-center gap-2.5">
      <img src="./logo.png" alt="" width={size} height={size} className="shrink-0" style={{ width: size, height: size }} />
      <span className="flex flex-col leading-none">
        <span className={`font-display text-[19px] font-extrabold tracking-tight ${text}`} style={{ fontStretch: '125%' }}>
          Pay<Amp className="text-brand-blue" />Serve
        </span>
        {showTagline && <span className={`mt-1 text-[11px] font-medium tracking-wide ${sub}`}>{BRAND.tagline}</span>}
      </span>
    </span>
  );
}
