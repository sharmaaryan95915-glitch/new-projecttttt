import { useTheme } from '../../lib/theme';
import { Icon } from './Icon';

/** Day / Night switch: a sliding knob with sun and moon. */
export function ThemeToggle({ className = '' }: { className?: string }) {
  const { theme, toggle } = useTheme();
  const night = theme === 'night';
  return (
    <button
      type="button"
      role="switch"
      aria-checked={night}
      aria-label="Night mode"
      title={night ? 'Switch to day mode' : 'Switch to night mode'}
      onClick={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        toggle(r.left + r.width / 2, r.top + r.height / 2);
      }}
      className={`relative inline-flex h-9 w-[68px] shrink-0 items-center rounded-full border border-navy-100 bg-navy-50 p-1 transition-colors hover:border-navy-200 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-brand-cyan ${className}`}
    >
      <Icon name="sun" size={14} className={`absolute left-2.5 transition-opacity duration-300 ${night ? 'opacity-60 text-navy-500' : 'opacity-0'}`} />
      <Icon name="moon" size={14} className={`absolute right-2.5 transition-opacity duration-300 ${night ? 'opacity-0' : 'opacity-60 text-navy-500'}`} />
      <span
        className={`relative grid h-7 w-7 place-items-center rounded-full shadow-md transition-all duration-500 ease-[cubic-bezier(.5,1.6,.4,1)] ${
          night ? 'translate-x-[30px] bg-linear-to-br from-indigo-400 to-brand-blue text-white shadow-brand-blue/40' : 'translate-x-0 bg-linear-to-br from-amber-300 to-orange-400 text-white shadow-amber-400/50'
        }`}
      >
        <Icon name={night ? 'moon' : 'sun'} size={15} strokeWidth={2.2} />
      </span>
    </button>
  );
}
