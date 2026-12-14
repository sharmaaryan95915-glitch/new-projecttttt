import type { ReactNode } from 'react';
import { Icon, type IconName } from './Icon';

type Tone = 'info' | 'warning' | 'success' | 'error' | 'neutral';

const TONES: Record<Tone, { box: string; icon: IconName }> = {
  info: { box: 'border-sky-200 bg-sky-50 text-sky-900', icon: 'info' },
  warning: { box: 'border-amber-200 bg-amber-50 text-amber-900', icon: 'alert' },
  success: { box: 'border-emerald-200 bg-emerald-50 text-emerald-900', icon: 'check' },
  error: { box: 'border-red-200 bg-red-50 text-red-800', icon: 'alert' },
  neutral: { box: 'border-navy-100 bg-navy-50 text-navy-700', icon: 'info' },
};

export function Notice({ tone = 'info', title, children, className = '' }: { tone?: Tone; title?: string; children?: ReactNode; className?: string }) {
  const t = TONES[tone];
  return (
    <div className={`flex gap-3 rounded-xl border px-4 py-3 text-sm ${t.box} ${className}`} role={tone === 'error' ? 'alert' : 'status'}>
      <Icon name={t.icon} size={18} className="mt-0.5 shrink-0" />
      <div className="min-w-0">
        {title && <p className="font-semibold">{title}</p>}
        {children && <div className={title ? 'mt-0.5 opacity-90' : ''}>{children}</div>}
      </div>
    </div>
  );
}
