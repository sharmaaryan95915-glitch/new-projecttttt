import type { ReactNode } from 'react';
import { Icon, type IconName } from './ui/Icon';

export function LockedState({ title, description, icon = 'lock', actions }: { title: string; description: ReactNode; icon?: IconName; actions?: ReactNode }) {
  return (
    <div className="mx-auto max-w-xl rounded-2xl border border-dashed border-navy-200 bg-navy-50/40 px-6 py-14 text-center">
      <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl border border-navy-100 bg-surface text-navy-700">
        <Icon name={icon} size={24} />
      </span>
      <h2 className="mt-5 font-display font-semiwide text-xl font-bold text-navy-900">{title}</h2>
      <div className="mt-2 text-[15px] leading-relaxed text-navy-500">{description}</div>
      {actions && <div className="mt-7 flex flex-wrap justify-center gap-3">{actions}</div>}
    </div>
  );
}
