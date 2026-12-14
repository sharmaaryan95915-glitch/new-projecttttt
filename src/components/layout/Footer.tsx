import { BRAND } from '../../config/portal';
import { hrefFor, NAV_ITEMS } from '../../lib/router';
import { Logo } from '../ui/Logo';

export function Footer() {
  return (
    <footer className="mt-auto border-t border-navy-100 bg-navy-950 text-white">
      <div className="mx-auto grid max-w-page gap-10 px-5 py-14 md:grid-cols-[1.4fr_1fr_1fr] lg:px-8">
        <div>
          <Logo tone="light" showTagline size={40} />
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-white/60">
            {BRAND.name} is a brand of {BRAND.legalName}. Careers & onboarding portal.
          </p>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-white/40">Candidate journey</p>
          <ul className="mt-4 space-y-2.5 text-sm">
            {NAV_ITEMS.map((n) => (
              <li key={n.route}>
                <a href={hrefFor(n.route)} className="text-white/70 hover:text-white">{n.label}</a>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-white/40">Hiring team</p>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><a href={hrefFor('admin')} className="text-white/70 hover:text-white">Recruitment Admin</a></li>
          </ul>
          <p className="mt-6 rounded-xl border border-white/10 p-4 text-xs leading-relaxed text-white/50">
            Prototype notice: all data is stored only in this browser. Nothing is sent to Pay&Serve.
          </p>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-page flex-col justify-between gap-2 px-5 py-5 text-xs text-white/40 sm:flex-row lg:px-8">
          <span>© {new Date().getFullYear()} {BRAND.legalName}. All rights reserved.</span>
          <span>{BRAND.tagline}</span>
        </div>
      </div>
    </footer>
  );
}
