import { useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react';

const control =
  'block w-full rounded-xl border bg-surface px-3.5 text-[15px] text-navy-900 placeholder:text-navy-300 transition-colors focus:outline-hidden focus:ring-4 disabled:bg-navy-50 disabled:text-navy-400';
const ok = 'border-navy-200 hover:border-navy-300 focus:border-brand-blue focus:ring-brand-blue/15';
const bad = 'border-red-400 focus:border-red-500 focus:ring-red-500/15';

interface FieldShellProps {
  label: string;
  required?: boolean;
  error?: string;
  hint?: ReactNode;
  children: (ids: { id: string; describedBy?: string; invalid: boolean }) => ReactNode;
  className?: string;
}

export function FieldShell({ label, required, error, hint, children, className = '' }: FieldShellProps) {
  const id = useId();
  const hintId = hint ? `${id}-hint` : undefined;
  const errId = error ? `${id}-err` : undefined;
  const describedBy = [hintId, errId].filter(Boolean).join(' ') || undefined;
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-navy-800">
        {label}
        {required && <span className="ml-0.5 text-red-600" aria-hidden="true">*</span>}
      </label>
      {children({ id, describedBy, invalid: !!error })}
      {hint && !error && <p id={hintId} className="mt-1.5 text-xs text-navy-400">{hint}</p>}
      {error && <p id={errId} role="alert" className="mt-1.5 text-xs font-medium text-red-600">{error}</p>}
    </div>
  );
}

type Base = { label: string; error?: string; hint?: ReactNode; wrapperClassName?: string };

export function TextField({ label, error, hint, required, wrapperClassName, className = '', ...rest }: Base & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <FieldShell label={label} required={required} error={error} hint={hint} className={wrapperClassName}>
      {({ id, describedBy, invalid }) => (
        <input
          id={id}
          aria-invalid={invalid}
          aria-describedby={describedBy}
          aria-required={required}
          className={`${control} h-11 ${invalid ? bad : ok} ${className}`}
          {...rest}
        />
      )}
    </FieldShell>
  );
}

export function SelectField({ label, error, hint, required, wrapperClassName, className = '', children, ...rest }: Base & SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <FieldShell label={label} required={required} error={error} hint={hint} className={wrapperClassName}>
      {({ id, describedBy, invalid }) => (
        <div className="relative">
          <select
            id={id}
            aria-invalid={invalid}
            aria-describedby={describedBy}
            aria-required={required}
            className={`${control} h-11 appearance-none pr-10 ${invalid ? bad : ok} ${className}`}
            {...rest}
          >
            {children}
          </select>
          <svg className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-navy-400" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M6 9l6 6 6-6" />
          </svg>
        </div>
      )}
    </FieldShell>
  );
}

export function TextAreaField({ label, error, hint, required, wrapperClassName, className = '', ...rest }: Base & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <FieldShell label={label} required={required} error={error} hint={hint} className={wrapperClassName}>
      {({ id, describedBy, invalid }) => (
        <textarea
          id={id}
          aria-invalid={invalid}
          aria-describedby={describedBy}
          className={`${control} min-h-[112px] py-3 ${invalid ? bad : ok} ${className}`}
          {...rest}
        />
      )}
    </FieldShell>
  );
}
