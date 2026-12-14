import { useEffect, useState } from 'react';
import { usePortal } from '../../context/PortalContext';
import { hrefFor, NAV_ITEMS, type Route } from '../../lib/router';
import { Icon } from '../ui/Icon';
import { Logo } from '../ui/Logo';
import { ThemeToggle } from '../ui/ThemeToggle';

export function Header({ route }: { route: Route }) {
  const { access, activeApplication } = usePortal();
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [route]);

  const locked: Partial<Record<Route, boolean>> = {
    training: !access.interviewApproved,
    documents: !access.documentsAllowed,
    joining: !access.joiningUnlocked,
  };

  const linkCls = (active: boolean) =>
    `relative inline-flex h-16 items-center gap-1.5 whitespace-nowrap px-2.5 text-[14px] font-medium transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-cyan ${
      active ? 'text-navy-900' : 'text-navy-500 hover:text-navy-900'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-navy-100 bg-surface/95 backdrop-blur-sm supports-backdrop-filter:bg-surface/85">
      <div className="mx-auto flex h-16 max-w-page items-center justify-between gap-4 px-5 lg:px-8">
        <a href={hrefFor('home')} className="rounded-lg focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-brand-cyan" aria-label="Pay&Serve — Home">
          <Logo size={34} />
        </a>

        <nav aria-label="Primary" className="hidden xl:block">
          <ul className="flex items-center">
            {NAV_ITEMS.map((item) => {
              const active = route === item.route;
              return (
                <li key={item.route}>
                  <a href={hrefFor(item.route)} className={linkCls(active)} aria-current={active ? 'page' : undefined}>
                    {locked[item.route] && <Icon name="lock" size={13} className="text-navy-300" aria-label="locked" />}
                    {item.label}
                    {active && <span className="absolute inset-x-3 bottom-0 h-[2px] rounded-full bg-brand-blue" />}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          {activeApplication && (
            <a
              href={hrefFor('application')}
              className="hidden items-center gap-2 rounded-full border border-navy-100 py-1 pl-1 pr-3 text-xs font-medium text-navy-700 hover:bg-navy-50 sm:flex"
              title="Your application"
            >
              <span className="grid h-6 w-6 place-items-center rounded-full bg-ink text-[10px] font-semibold text-white">
                {activeApplication.fullName.trim()[0]?.toUpperCase()}
              </span>
              <span className="font-mono">{activeApplication.id}</span>
            </a>
          )}
          <a
            href={hrefFor('admin')}
            className={`hidden h-9 items-center gap-1.5 rounded-full px-3.5 text-sm font-medium sm:inline-flex ${
              route === 'admin' ? 'bg-ink text-white' : 'text-navy-600 hover:bg-navy-50'
            }`}
          >
            <Icon name="shield" size={15} /> Admin
          </a>
          <button
            type="button"
            className="grid h-10 w-10 place-items-center rounded-full text-navy-700 hover:bg-navy-50 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-brand-cyan xl:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((o) => !o)}
          >
            <Icon name={open ? 'close' : 'menu'} size={22} />
          </button>
        </div>
      </div>

      {open && (
        <nav id="mobile-nav" aria-label="Mobile" className="border-t border-navy-100 bg-surface xl:hidden">
          <ul className="mx-auto max-w-page px-3 py-2">
            {[...NAV_ITEMS, { route: 'admin' as Route, label: 'Recruitment Admin' }].map((item) => {
              const active = route === item.route;
              return (
                <li key={item.route}>
                  <a
                    href={hrefFor(item.route)}
                    aria-current={active ? 'page' : undefined}
                    className={`flex items-center justify-between rounded-xl px-4 py-3 text-[15px] font-medium ${active ? 'bg-brand-sky text-navy-900' : 'text-navy-600 hover:bg-navy-50'}`}
                  >
                    {item.label}
                    {locked[item.route] && <Icon name="lock" size={15} className="text-navy-300" />}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      )}
    </header>
  );
}
