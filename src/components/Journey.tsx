import type { Application } from '../types';
import { getJourney } from '../lib/progress';
import { Icon } from './ui/Icon';

export function Journey({ app, compact = false }: { app: Application | null; compact?: boolean }) {
  const steps = getJourney(app);
  return (
    <ol className={`grid gap-3 ${compact ? 'grid-cols-5' : 'grid-cols-1 sm:grid-cols-5'}`} aria-label="Onboarding progress">
      {steps.map((s, i) => {
        const tone =
          s.state === 'done'
            ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
            : s.state === 'current'
              ? 'border-brand-blue bg-surface text-navy-900 ring-4 ring-brand-blue/10'
              : s.state === 'blocked'
                ? 'border-red-200 bg-red-50 text-red-700'
                : 'border-navy-100 bg-surface text-navy-400';
        return (
          <li key={s.key} className={`flex items-center gap-3 rounded-xl border px-3.5 py-3 ${tone}`} aria-current={s.state === 'current' ? 'step' : undefined}>
            <span
              className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-semibold ${
                s.state === 'done' ? 'bg-emerald-600 text-white' : s.state === 'current' ? 'bg-brand-blue text-white' : s.state === 'blocked' ? 'bg-red-600 text-white' : 'bg-navy-100 text-navy-500'
              }`}
            >
              {s.state === 'done' ? <Icon name="check" size={14} strokeWidth={2.5} /> : s.state === 'blocked' ? <Icon name="close" size={14} strokeWidth={2.5} /> : i + 1}
            </span>
            {!compact && (
              <span className="min-w-0">
                <span className="block text-[13px] font-semibold leading-tight">{s.label}</span>
                <span className="block text-[11px] opacity-70">
                  {s.state === 'done' ? 'Completed' : s.state === 'current' ? 'In progress' : s.state === 'blocked' ? 'Closed' : 'Upcoming'}
                </span>
              </span>
            )}
          </li>
        );
      })}
    </ol>
  );
}
