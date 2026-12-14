import type { ReactNode } from 'react';

/** Inner-page heading band with stretched display typography. */
export function PageHeader({ eyebrow, title, description, aside }: { eyebrow: string; title: ReactNode; description?: ReactNode; aside?: ReactNode }) {
  return (
    <section className="border-b border-navy-100 bg-gradient-to-b from-brand-sky/70 to-white">
      <div className="mx-auto flex max-w-page flex-col gap-6 px-5 pb-10 pt-12 lg:flex-row lg:items-end lg:justify-between lg:px-8 lg:pb-12 lg:pt-16">
        <div className="max-w-3xl">
          <p className="mb-4 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-brand-blue">
            <span className="h-px w-6 bg-brand-blue" aria-hidden="true" />
            {eyebrow}
          </p>
          <h1 className="font-display font-wide text-[34px] font-extrabold uppercase leading-[0.98] tracking-tight text-navy-900 sm:text-5xl lg:text-[58px]">
            {title}
          </h1>
          {description && <p className="mt-5 max-w-2xl text-base leading-relaxed text-navy-500 sm:text-lg">{description}</p>}
        </div>
        {aside && <div className="shrink-0">{aside}</div>}
      </div>
    </section>
  );
}

export function PageBody({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-page px-5 py-10 lg:px-8 lg:py-14 ${className}`}>{children}</div>;
}
