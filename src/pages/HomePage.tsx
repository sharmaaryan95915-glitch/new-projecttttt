import { Amp } from '../components/ui/Amp';
import { BACKGROUND_VIDEOS, DEPARTMENTS, INDIAN_STATES, TRAINING_LESSONS } from '../config/portal';
import { usePortal } from '../context/PortalContext';
import { hrefFor } from '../lib/router';
import { BackgroundVideo } from '../components/ui/BackgroundVideo';
import { LinkButton } from '../components/ui/Button';
import { Icon, type IconName } from '../components/ui/Icon';
import { StatusBadge } from '../components/ui/StatusBadge';
import { Journey } from '../components/Journey';
import { Logo3D } from '../components/three/Logo3D';
import { Globe3D } from '../components/three/Globe3D';
import { AnimatedShinyText } from '../components/magicui/animated-shiny-text';
import { BlurFade } from '../components/magicui/blur-fade';
import { BorderBeam } from '../components/magicui/border-beam';
import { MagicCard } from '../components/magicui/magic-card';
import { Marquee } from '../components/magicui/marquee';
import { NumberTicker } from '../components/magicui/number-ticker';
import { Particles } from '../components/magicui/particles';
import { ShimmerButton } from '../components/magicui/shimmer-button';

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

const MARQUEE_ITEMS = [...DEPARTMENTS, 'Structured training', 'Digital onboarding', 'Track your application anytime', 'E-sign your documents'];

export default function HomePage() {
  const { activeApplication } = usePortal();

  return (
    <>
      {/* HERO */}
      <section className="relative isolate overflow-hidden text-white">
        <BackgroundVideo source={BACKGROUND_VIDEOS.hero} />
        <Particles className="absolute inset-0" quantity={110} ease={70} size={0.5} color="#7fdcf6" />
        <div className="relative mx-auto grid max-w-page items-center gap-6 px-5 pb-16 pt-14 lg:grid-cols-[1.15fr_1fr] lg:px-8 lg:pb-24 lg:pt-20">
          <div>
            <BlurFade delay={0.05}>
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-medium">
                <span className="h-1.5 w-1.5 rounded-full bg-brand-cyan" aria-hidden="true" />
                <AnimatedShinyText className="mx-0 max-w-none text-white/75 via-white" shimmerWidth={80}>
                  Careers at Pay&Serve · Now hiring
                </AnimatedShinyText>
              </div>
            </BlurFade>
            <BlurFade delay={0.15}>
              <h1 className="font-display font-wide text-[40px] font-black uppercase leading-[0.92] tracking-tight sm:text-6xl lg:text-[72px]">
                <span className="whitespace-nowrap">Build your</span>
                <br />
                career with
                <br />
                <span className="bg-gradient-to-r from-brand-cyan via-sky-300 to-brand-blue bg-clip-text text-transparent">
                  Pay<Amp />Serve
                </span>
              </h1>
            </BlurFade>
            <BlurFade delay={0.25}>
              <p className="mt-7 max-w-xl text-base leading-relaxed text-white/75 sm:text-lg">
                Start your journey with us. Schedule your interview, complete your training and become part of our team.
              </p>
            </BlurFade>
            <BlurFade delay={0.35}>
              <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                <a href={hrefFor('schedule')} className="rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-cyan focus-visible:ring-offset-2 focus-visible:ring-offset-navy-950">
                  <ShimmerButton
                    tabIndex={-1}
                    background="linear-gradient(135deg,#2F6EF6,#1f9fd6)"
                    shimmerColor="#bff3ff"
                    className="h-12 w-full gap-2 px-6 text-base font-semibold sm:w-auto"
                  >
                    Schedule My Interview <Icon name="arrowRight" />
                  </ShimmerButton>
                </a>
                <LinkButton href={hrefFor('application')} variant="outlineLight" size="lg" icon="search">
                  Track My Application
                </LinkButton>
              </div>
            </BlurFade>
            {activeApplication && (
              <BlurFade delay={0.45}>
                <a
                  href={hrefFor('application')}
                  className="mt-8 inline-flex flex-wrap items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.06] px-4 py-3 text-sm backdrop-blur-sm hover:bg-white/10"
                >
                  <span className="text-white/60">Your application</span>
                  <span className="font-mono text-white/90">{activeApplication.id}</span>
                  <StatusBadge status={activeApplication.status} />
                </a>
              </BlurFade>
            )}
          </div>

          <BlurFade delay={0.2} className="order-first lg:order-none">
            <Logo3D className="mx-auto aspect-square w-full max-w-[300px] sm:max-w-[380px] lg:max-w-[520px]" />
          </BlurFade>
        </div>

        {/* Marquee strip */}
        <div className="relative border-t border-white/10 bg-white/[0.03]">
          <Marquee pauseOnHover className="py-4 [--duration:45s] [--gap:2.5rem]">
            {MARQUEE_ITEMS.map((t) => (
              <span key={t} className="flex items-center gap-2.5 whitespace-nowrap text-sm font-medium text-white/60">
                <span className="h-1.5 w-1.5 rounded-full bg-brand-cyan" aria-hidden="true" />
                {t}
              </span>
            ))}
          </Marquee>
        </div>
      </section>

      {/* STATS */}
      <section className="border-b border-navy-100 bg-white">
        <div className="mx-auto grid max-w-page grid-cols-2 gap-px bg-navy-100 lg:grid-cols-4">
          {[
            { v: DEPARTMENTS.length, l: 'Departments hiring' },
            { v: STEPS.length, l: 'Step guided onboarding' },
            { v: TRAINING_LESSONS.length, l: 'Training modules' },
            { v: INDIAN_STATES.length, l: 'States & UTs welcome' },
          ].map((s, i) => (
            <BlurFade key={s.l} inView delay={i * 0.08} className="bg-white px-5 py-8 text-center lg:py-10">
              <p className="font-display font-wide text-4xl font-black text-navy-900 sm:text-5xl">
                <NumberTicker value={s.v} className="tracking-normal text-navy-900" />
              </p>
              <p className="mt-2 text-sm text-navy-500">{s.l}</p>
            </BlurFade>
          ))}
        </div>
      </section>

      {/* JOURNEY */}
      <section className="mx-auto max-w-page px-5 py-20 lg:px-8 lg:py-24">
        <BlurFade inView className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-blue">How it works</p>
            <h2 className="mt-3 font-display font-wide text-3xl font-extrabold uppercase leading-none tracking-tight text-navy-900 sm:text-[44px]">
              Five steps to join
            </h2>
          </div>
          <p className="max-w-md text-navy-500">A clear, guided path from your first application to your first day — every stage unlocks when the previous one is complete.</p>
        </BlurFade>
        <div role="list" className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {STEPS.map((s, i) => (
            <BlurFade key={s.title} inView delay={i * 0.08}>
              <div role="listitem" className="h-full rounded-2xl">
                <MagicCard className="h-full rounded-2xl" gradientFrom="#2EC6EE" gradientTo="#2F6EF6" gradientColor="#e8f4fd" gradientSize={220}>
                  <div className="flex h-full flex-col p-6">
                    <div className="flex items-center justify-between">
                      <span className="font-display font-wide text-[40px] font-black leading-none text-navy-100">0{i + 1}</span>
                      <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-sky text-brand-blue">
                        <Icon name={s.icon} size={19} />
                      </span>
                    </div>
                    <h3 className="mt-6 text-base font-semibold text-navy-900">{s.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-navy-500">{s.body}</p>
                  </div>
                </MagicCard>
              </div>
            </BlurFade>
          ))}
        </div>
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
          <BlurFade inView>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-blue">Open departments</p>
            <h2 className="mt-3 font-display font-wide text-3xl font-extrabold uppercase leading-none tracking-tight text-navy-900 sm:text-[44px]">
              Find your team
            </h2>
          </BlurFade>
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {DEPARTMENTS.map((d, i) => (
              <BlurFade key={d} inView delay={i * 0.08}>
                <a
                  href={`${hrefFor('schedule')}?dept=${encodeURIComponent(d)}`}
                  className="group block h-full rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-cyan"
                >
                  <MagicCard className="h-full rounded-2xl" gradientFrom="#2EC6EE" gradientTo="#2F6EF6" gradientColor="#e8f4fd">
                    <div className="flex h-full flex-col p-6">
                      <span className="grid h-11 w-11 place-items-center rounded-xl bg-navy-900 text-brand-cyan transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:rotate-[-6deg]">
                        <Icon name={DEPT_META[d].icon} size={20} />
                      </span>
                      <h3 className="mt-6 text-[17px] font-semibold leading-snug text-navy-900">{d}</h3>
                      <p className="mt-2 flex-1 text-sm leading-relaxed text-navy-500">{DEPT_META[d].blurb}</p>
                      <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-brand-blue">
                        Apply for this role <Icon name="arrowRight" size={15} className="transition-transform group-hover:translate-x-1" />
                      </span>
                    </div>
                  </MagicCard>
                </a>
              </BlurFade>
            ))}
          </div>
        </div>
      </section>

      {/* GLOBE */}
      <section className="relative overflow-hidden bg-white">
        <div className="mx-auto grid max-w-page items-center gap-10 px-5 py-20 lg:grid-cols-2 lg:px-8 lg:py-24">
          <BlurFade inView>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-blue">Apply from anywhere</p>
            <h2 className="mt-3 font-display font-wide text-3xl font-extrabold uppercase leading-[0.95] tracking-tight text-navy-900 sm:text-[44px]">
              One portal,
              <br />
              all of India
            </h2>
            <p className="mt-5 max-w-lg text-navy-500">
              Candidates from every state and union territory can apply online, track their status and complete onboarding digitally — from any device.
            </p>
            <ul className="mt-6 space-y-2.5 text-sm text-navy-700">
              {['Secure online application with resume upload', 'Live status updates from the hiring team', 'Digital training and document signing'].map((t) => (
                <li key={t} className="flex items-center gap-2.5">
                  <span className="grid h-5 w-5 place-items-center rounded-full bg-brand-sky text-brand-blue"><Icon name="check" size={12} strokeWidth={2.5} /></span>
                  {t}
                </li>
              ))}
            </ul>
          </BlurFade>
          <BlurFade inView delay={0.1} className="relative mx-auto aspect-square w-full max-w-[520px]">
            <Globe3D className="h-full w-full" />
          </BlurFade>
        </div>
      </section>

      {/* INTERVIEW INTRO */}
      <section className="relative isolate overflow-hidden text-white">
        <BackgroundVideo source={BACKGROUND_VIDEOS.interview} overlay="strong" />
        <Particles className="absolute inset-0" quantity={60} ease={80} color="#7fdcf6" />
        <div className="relative mx-auto grid max-w-page gap-12 px-5 py-20 lg:grid-cols-2 lg:items-center lg:px-8 lg:py-24">
          <BlurFade inView>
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
          </BlurFade>
          <div role="list" className="grid gap-3">
            {[
              { icon: 'calendar' as IconName, t: 'Pick a preferred slot', d: 'Choose a date and time that works for you. Final timing is confirmed by HR.' },
              { icon: 'eye' as IconName, t: 'Track every update', d: 'Use your reference ID to check status and instructions at any time.' },
              { icon: 'shield' as IconName, t: 'Approval required', d: 'Submitting an application does not guarantee an interview.' },
            ].map((x, i) => (
              <BlurFade key={x.t} inView delay={i * 0.1} direction="left">
                <div role="listitem" className="relative flex gap-4 overflow-hidden rounded-2xl border border-white/10 bg-white/[0.05] p-5 backdrop-blur-sm">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white/10 text-brand-cyan">
                    <Icon name={x.icon} size={19} />
                  </span>
                  <span>
                    <span className="block font-semibold">{x.t}</span>
                    <span className="mt-1 block text-sm text-white/65">{x.d}</span>
                  </span>
                  {i === 0 && <BorderBeam size={90} duration={7} colorFrom="#2EC6EE" colorTo="#2F6EF6" />}
                </div>
              </BlurFade>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
