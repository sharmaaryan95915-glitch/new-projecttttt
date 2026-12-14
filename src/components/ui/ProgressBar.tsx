export function ProgressBar({ value, label }: { value: number; label: string }) {
  const v = Math.max(0, Math.min(100, value));
  return (
    <div>
      <div className="mb-2 flex items-center justify-between text-sm">
        <span className="font-medium text-navy-700">{label}</span>
        <span className="font-display font-semibold tabular-nums text-navy-900" style={{ fontStretch: '112%' }}>{v}%</span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-navy-100" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={v} aria-label={label}>
        <div className="h-full rounded-full bg-brand-blue transition-[width] duration-500" style={{ width: `${v}%` }} />
      </div>
    </div>
  );
}
