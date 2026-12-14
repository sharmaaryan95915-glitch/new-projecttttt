import type { ApplicationStatus } from '../../types';

const STYLES: Record<ApplicationStatus, string> = {
  'Application Received': 'bg-navy-50 text-navy-700 ring-navy-200',
  'Under Review': 'bg-amber-50 text-amber-800 ring-amber-200',
  'Interview Approved': 'bg-sky-50 text-sky-800 ring-sky-200',
  'Interview Rejected': 'bg-red-50 text-red-700 ring-red-200',
  'Interview Completed': 'bg-indigo-50 text-indigo-700 ring-indigo-200',
  Selected: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  'Not Selected': 'bg-zinc-100 text-zinc-700 ring-zinc-200',
};

export function StatusBadge({ status, className = '' }: { status: ApplicationStatus; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${STYLES[status]} ${className}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" aria-hidden="true" />
      {status}
    </span>
  );
}

export function Pill({ tone, children }: { tone: 'done' | 'pending' | 'locked'; children: string }) {
  const s = {
    done: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
    pending: 'bg-amber-50 text-amber-800 ring-amber-200',
    locked: 'bg-navy-50 text-navy-500 ring-navy-200',
  }[tone];
  return <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${s}`}>{children}</span>;
}
