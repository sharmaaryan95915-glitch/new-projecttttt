import { Logo } from '../ui/Logo';
import { Icon, type IconName } from '../ui/Icon';

const TILES: { label: string; value: string; note: string; icon: IconName; pct: number }[] = [
  { label: 'Application', value: 'Approved', note: 'Interview confirmed', icon: 'calendar', pct: 100 },
  { label: 'Training', value: '4 / 4', note: 'Modules complete', icon: 'graduation', pct: 100 },
  { label: 'Documents', value: '6 / 7', note: 'Signed', icon: 'pen', pct: 86 },
  { label: 'Joining', value: 'Next', note: 'Joining letter', icon: 'flag', pct: 40 },
];
const STEPS = ['Apply', 'Interview', 'Training', 'Documents', 'Joining'];

/** Decorative preview of the candidate tracker, shown in the hero. */
export function PortalPreview() {
  return (
    <div
      role="img"
      aria-label="Preview of the Pay&Serve application tracker"
      className="relative overflow-hidden rounded-[22px] border border-white/12 bg-[#071331]/80 p-2 shadow-[0_40px_120px_-20px_rgba(47,110,246,0.55),inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-xl"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-10 -top-px h-px bg-linear-to-r from-transparent via-brand-cyan to-transparent" />
      <div className="rounded-2xl border border-white/8 bg-[#050d24]/90 text-left">
        <div className="flex items-center justify-between border-b border-white/8 px-4 py-3 sm:px-5">
          <Logo tone="light" size={24} />
          <div className="hidden items-center gap-1 text-xs text-white/55 sm:flex">
            {['Overview', 'Training', 'Documents', 'Joining'].map((t, i) => (
              <span key={t} className={`rounded-full px-3 py-1 ${i === 0 ? 'bg-white/10 text-white' : ''}`}>{t}</span>
            ))}
          </div>
          <span className="grid h-7 w-7 place-items-center rounded-full bg-linear-to-br from-brand-cyan to-brand-blue text-[11px] font-semibold text-white">A</span>
        </div>
        <div className="p-4 sm:p-6">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <p className="text-[11px] uppercase tracking-[0.16em] text-white/45">Application tracker</p>
              <p className="mt-1 text-lg font-semibold text-white sm:text-xl">Welcome back</p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-xs font-medium text-emerald-300">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" /> Interview approved
            </span>
          </div>
          <div className="mt-5 grid grid-cols-2 gap-2.5 lg:grid-cols-4">
            {TILES.map((t) => (
              <div key={t.label} className="rounded-xl border border-white/8 bg-white/[0.035] p-3.5">
                <div className="flex items-center justify-between text-white/50">
                  <span className="text-[11px]">{t.label}</span>
                  <Icon name={t.icon} size={14} className="text-brand-cyan" />
                </div>
                <p className="mt-2 font-display text-xl font-bold text-white" style={{ fontStretch: '115%' }}>{t.value}</p>
                <p className="text-[11px] text-white/45">{t.note}</p>
                <div className="mt-3 h-1 overflow-hidden rounded-full bg-white/8">
                  <div className="h-full rounded-full bg-linear-to-r from-brand-cyan to-brand-blue" style={{ width: `${t.pct}%` }} />
                </div>
              </div>
            ))}
          </div>
          <div className="mt-5 hidden items-center gap-2 sm:flex">
            {STEPS.map((s, i) => (
              <div key={s} className="flex flex-1 items-center gap-2">
                <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full text-[10px] font-bold ${i < 4 ? 'bg-brand-cyan text-[#04122e]' : 'border border-white/20 text-white/50'}`}>
                  {i < 3 ? <Icon name="check" size={12} strokeWidth={3} /> : i + 1}
                </span>
                <span className={`text-xs ${i < 4 ? 'text-white/80' : 'text-white/40'}`}>{s}</span>
                {i < STEPS.length - 1 && <span className={`h-px flex-1 ${i < 3 ? 'bg-brand-cyan/60' : 'bg-white/12'}`} />}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
