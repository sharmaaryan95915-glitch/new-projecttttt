import { Amp } from '../components/ui/Amp';
import { BACKGROUND_VIDEOS, DEPARTMENTS } from '../config/portal';
import { usePortal } from '../context/PortalContext';
import { hrefFor } from '../lib/router';
import { BackgroundVideo } from '../components/ui/BackgroundVideo';
import { LinkButton } from '../components/ui/Button';
import { Icon, type IconName } from '../components/ui/Icon';
import { StatusBadge } from '../components/ui/StatusBadge';
import { Journey } from '../components/Journey';

const STEPS: { title: string; body: string; icon: IconName }[] = [
  { title: 'Apply', body: 'Submit your details, preferred interview slot and resume.', icon: 'file' },
  { title: 'Interview', body: 'Our hiring team reviews your request and confirms a slot.', icon: 'calendar' },
  { title: 'Training', body: 'Unlock training with your access code and complete each lesson.', icon: 'graduation' },
  { title: 'Documents', body: 'Review and e-sign your onboarding documents.', icon: 'pen' },
  { title: 'Joining', body: 'Receive your joining letter and welcome to the team.', icon: 'flag' },
];

const DEPT_META: Record<(typeof DEPARTMENTS)[number], { icon: IconName; blurb: string }> = {
  'Operations Team': { icon: 'briefcase', blurb: 'Keep service delivery running smoothly and on time.' },
  'Marketing & Digital Branding': { icon: 'sparkle', blurb: 'Shape how people discover and experience Pay&Serve.' },
  'Telecaller / Calling Executive': { icon: 'phone', blurb: 'Be the first voice customers hear from our team.' },
  'Human Resources (HR)': { icon: 'user', blurb: 'Help us hire, onboard and support our people.' },
};

export default function HomePage() {
  const { activeApplication } = usePortal();

  return (
    <>
      {/* HERO */}
      <section className="relative isolate overflow-hidden text-white">
        <BackgroundVideo source={BACKGROUND_VIDEOS.hero} />
        <div className="relative mx-auto grid max-w-page gap-12 px-5 pb-20 pt-20 lg:grid-cols-[1.35fr_1fr] lg:items-end lg:px-8 lg:pb-28 lg:pt-28">
          <div>
            <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-medium tracking-wide text-white/80">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-cyan" aria-hidden="true" />
              Careers at Pay&Serve · Now hiring
            </p>
            <h1 className="font-display font-wide text-[40px] font-black uppercase leading-[0.92] tracking-tight sm:text-6xl lg:text-[76px]">
              <span className="whitespace-nowrap">Build your</span>
              <br />
              career with
              <br />
              <span className="text-brand-cyan">Pay<Amp />Serve</span>
            </h1>
            <p className="mt-7 max-w-xl text-base leading-relaxed text-white/75 sm:text-lg">
              Start your journey with us. Schedule your interview, complete your training and become part of our team.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <LinkButton href={hrefFor('schedule')} variant="light" size="lg" iconRight="arrowRight">
                Schedule My Interview
              </LinkButton>
              <LinkButton href={hrefFor('application')} variant="outlineLight" size="lg" icon="search">
                Track My Application
              </LinkButton>
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-6 backdrop-blur-sm">
            {activeApplication ? (
              <>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/50">Your application</p>
                <p className="mt-3 text-lg font-semibold">{activeApplication.fullName}</p>
                <p className="text-sm text-white/60">{activeApplication.department}</p>
                <div className="mt-4 flex items-center justify-between gap-3">
                  <span className="font-mono text-sm text-white/70">{activeApplication.id}</span>
                  <StatusBadge status={activeApplication.status} />
                </div>
                <a href={hrefFor('application')} className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-brand-cyan hover:underline">
                  View details <Icon name="arrowRight" size={15} />
                </a>
              </>
            ) : (
              <>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/50">Hiring process</p>
                <ul className="mt-4 space-y-3">
                  {STEPS.map((s, i) => (
                    <li key={s.title} className="flex items-center gap-3 text-sm">
                      <span className="font-display font-wide w-7 text-xs font-bold text-brand-cyan">0{i + 1}</span>
                      <span className="text-white/85">{s.title}</span>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        </div>
      </section>

      {/* JOURNEY */}
      <section className="mx-auto max-w-page px-5 py-20 lg:px-8 lg:py-24">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-blue">How it works</p>
            <h2 className="mt-3 font-display font-wide text-3xl font-extrabold uppercase leading-none tracking-tight text-navy-900 sm:text-[44px]">
              Five steps to join
            </h2>
          </div>
          <p className="max-w-md text-navy-500">A clear, guided path from your first application to your first day — every stage unlocks when the previous one is complete.</p>
        </div>
        <ol className="mt-12 grid gap-px overflow-hidden rounded-2xl border border-navy-100 bg-navy-100 sm:grid-cols-2 lg:grid-cols-5">
          {STEPS.map((s, i) => (
            <li key={s.title} className="flex flex-col bg-white p-6">
              <div className="flex items-center justify-between">
                <span className="font-display font-wide text-[40px] font-black leading-none text-navy-100">0{i + 1}</span>
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-sky text-brand-blue">
                  <Icon name={s.icon} size={19} />
                </span>
              </div>
              <h3 className="mt-6 text-base font-semibold text-navy-900">{s.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-navy-500">{s.body}</p>
            </li>
          ))}
        </ol>
        {activeApplication && (
          <div className="mt-8">
            <p className="mb-3 text-sm font-medium text-navy-600">Your progress</p>
            <Journey app={activeApplication} />
          </div>
        )}
      </section>

      {/* DEPARTMENTS */}
      <section className="border-y border-navy-100 bg-navy-50/50">
        <div className="mx-auto max-w-page px-5 py-20 lg:px-8 lg:py-24">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-blue">Open departments</p>
          <h2 className="mt-3 font-display font-wide text-3xl font-extrabold uppercase leading-none tracking-tight text-navy-900 sm:text-[44px]">
            Find your team
          </h2>
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {DEPARTMENTS.map((d) => (
              <a
                key={d}
                href={`${hrefFor('schedule')}?dept=${encodeURIComponent(d)}`}
                className="group flex flex-col rounded-2xl border border-navy-100 bg-white p-6 transition-colors hover:border-brand-blue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-cyan"
              >
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-navy-900 text-brand-cyan">
                  <Icon name={DEPT_META[d].icon} size={20} />
                </span>
                <h3 className="mt-6 text-[17px] font-semibold leading-snug text-navy-900">{d}</h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-navy-500">{DEPT_META[d].blurb}</p>
                <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-brand-blue">
                  Apply for this role <Icon name="arrowRight" size={15} className="transition-transform group-hover:translate-x-0.5" />
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* INTERVIEW INTRO */}
      <section className="relative isolate overflow-hidden text-white">
        <BackgroundVideo source={BACKGROUND_VIDEOS.interview} overlay="strong" />
        <div className="relative mx-auto grid max-w-page gap-12 px-5 py-20 lg:grid-cols-2 lg:items-center lg:px-8 lg:py-24">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-cyan">Your interview</p>
            <h2 className="mt-3 font-display font-wide text-3xl font-extrabold uppercase leading-[0.95] tracking-tight sm:text-[44px]">
              What to expect
            </h2>
            <p className="mt-5 max-w-lg text-white/70">
              Request your preferred slot online. Our hiring team reviews each request and confirms the final interview date, time and instructions in your application tracker.
            </p>
            <LinkButton href={hrefFor('schedule')} variant="light" size="lg" iconRight="arrowRight" className="mt-8">
              Request an Interview
            </LinkButton>
          </div>
          <ul className="grid gap-3">
            {[
              { icon: 'calendar' as IconName, t: 'Pick a preferred slot', d: 'Choose a date and time that works for you. Final timing is confirmed by HR.' },
              { icon: 'eye' as IconName, t: 'Track every update', d: 'Use your reference ID to check status and instructions at any time.' },
              { icon: 'shield' as IconName, t: 'Approval required', d: 'Submitting an application does not guarantee an interview.' },
            ].map((x) => (
              <li key={x.t} className="flex gap-4 rounded-2xl border border-white/10 bg-white/[0.05] p-5">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white/10 text-brand-cyan">
                  <Icon name={x.icon} size={19} />
                </span>
                <span>
                  <span className="block font-semibold">{x.t}</span>
                  <span className="mt-1 block text-sm text-white/65">{x.d}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
