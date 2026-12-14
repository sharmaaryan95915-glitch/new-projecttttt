import { DEPARTMENTS, INTERNSHIP_DURATIONS, type Department } from '../config/portal';
import { BlurFade } from '../components/magicui/blur-fade';
import { MagicCard } from '../components/magicui/magic-card';
import { Particles } from '../components/magicui/particles';
import { ShimmerButton } from '../components/magicui/shimmer-button';
import { CursorGlow } from '../components/effects/CursorGlow';
import { LightBeams } from '../components/effects/LightBeams';
import { CertificateCard, InternshipPhoto } from '../components/internships/InternshipArt';
import { Button, LinkButton } from '../components/ui/Button';
import { Icon, type IconName } from '../components/ui/Icon';

export const INTERNSHIP_APPLY_HREF = '#schedule?type=internship';

const BENEFITS: { icon: IconName; title: string; body: string }[] = [
  { icon: 'briefcase', title: 'Real corporate office experience', body: 'Work alongside the Pay&Serve team on day-to-day business, not classroom exercises.' },
  { icon: 'user', title: 'Mentorship from team leads', body: 'A mentor guides you, reviews your work and helps you grow every week.' },
  { icon: 'sparkle', title: 'Live projects', body: 'Contribute to real campaigns, operations and customer conversations.' },
  { icon: 'file', title: 'Certificate of completion', body: 'Complete your internship successfully and receive a Pay&Serve internship certificate.' },
  { icon: 'clock', title: 'Flexible durations', body: `Choose ${INTERNSHIP_DURATIONS[0].toLowerCase()} to ${INTERNSHIP_DURATIONS[INTERNSHIP_DURATIONS.length - 1].toLowerCase()} — whatever fits your studies.` },
  { icon: 'flag', title: 'Path to a full-time role', body: 'Strong performers may be considered for full-time openings at Pay&Serve.' },
];

const TRACKS: Record<Department, string[]> = {
  'Operations Team': ['Service delivery workflows', 'Vendor & order coordination', 'Reporting with spreadsheets'],
  'Marketing & Digital Branding': ['Social media content', 'Campaign planning', 'Brand design basics'],
  'Telecaller / Calling Executive': ['Customer communication', 'Lead follow-up', 'CRM basics'],
  'Human Resources (HR)': ['Recruitment coordination', 'Onboarding processes', 'Employee engagement'],
};

const STEPS = ['Apply online', 'Interview', 'Training', 'Documents & joining', 'Internship', 'Certificate'];

export default function InternshipsPage() {
  return (
    <>
      {/* HERO */}
      <section className="stay-dark relative isolate overflow-hidden bg-ink-deep text-white">
        <LightBeams count={5} />
        <Particles className="absolute inset-0" quantity={70} ease={70} size={0.5} color="#7fdcf6" />
        <CursorGlow />
        <div aria-hidden="true" className="pointer-events-none absolute -right-40 top-10 h-[520px] w-[520px] rounded-full bg-[radial-gradient(closest-side,rgba(46,198,238,0.28),transparent)]" />
        <div className="relative z-10 mx-auto grid max-w-page items-center gap-12 px-5 py-16 lg:grid-cols-[1.05fr_1fr] lg:px-8 lg:py-24">
          <div>
            <BlurFade delay={0.05}>
              <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-white/80">
                <Icon name="graduation" size={14} className="text-brand-cyan" /> Internships at Pay&amp;Serve
              </p>
            </BlurFade>
            <BlurFade delay={0.12}>
              <h1 className="font-display font-wide text-[38px] font-black uppercase leading-[0.92] tracking-tight sm:text-6xl lg:text-[68px]">
                Want an <span className="hero-gradient-text">internship?</span>
              </h1>
            </BlurFade>
            <BlurFade delay={0.2}>
              <p className="mt-6 max-w-xl text-base leading-relaxed text-white/70 sm:text-lg">
                Get real-world corporate office experience with the Pay&amp;Serve team, learn from mentors on live projects and earn a certificate when you complete your internship.
              </p>
            </BlurFade>
            <BlurFade delay={0.28}>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <a href={INTERNSHIP_APPLY_HREF} className="rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-cyan">
                  <ShimmerButton tabIndex={-1} background="linear-gradient(135deg,#2F6EF6,#1f9fd6)" shimmerColor="#bff3ff" className="h-12 w-full gap-2 px-6 text-base font-semibold shadow-[0_0_40px_-6px_rgba(46,198,238,0.7)] sm:w-auto">
                    Apply for Internship <Icon name="arrowRight" />
                  </ShimmerButton>
                </a>
                <Button variant="outlineLight" size="lg" onClick={() => document.getElementById('internships-tracks')?.scrollIntoView({ behavior: 'smooth' })}>Explore tracks</Button>
              </div>
            </BlurFade>
            <BlurFade delay={0.34}>
              <div className="mt-8 flex flex-wrap gap-2">
                {INTERNSHIP_DURATIONS.map((d) => (
                  <span key={d} className="rounded-full border border-white/12 bg-white/[0.06] px-3 py-1 text-xs text-white/75">{d}</span>
                ))}
              </div>
            </BlurFade>
          </div>

          <BlurFade delay={0.2} className="relative mx-auto w-full max-w-[520px]">
            <div className="relative aspect-[4/3.4]">
              <InternshipPhoto scene="office" className="absolute left-0 top-0 aspect-[4/3] w-[82%] rotate-[-3deg] border border-white/15 shadow-[0_30px_80px_-20px_rgba(47,110,246,0.6)]" />
              <div className="emblem-float absolute -bottom-2 right-0 w-[58%] rotate-[4deg]">
                <CertificateCard />
              </div>
              <span className="absolute -left-3 bottom-10 inline-flex items-center gap-2 rounded-2xl border border-white/15 bg-ink/80 px-3 py-2 text-xs backdrop-blur-md">
                <span className="grid h-7 w-7 place-items-center rounded-full bg-emerald-500 text-white"><Icon name="check" size={14} strokeWidth={3} /></span>
                Certificate on completion
              </span>
            </div>
          </BlurFade>
        </div>
      </section>

      {/* BENEFITS */}
      <section className="mx-auto max-w-page px-5 py-20 lg:px-8 lg:py-24">
        <BlurFade inView>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-blue">Why intern with us</p>
          <h2 className="mt-3 font-display font-wide text-3xl font-extrabold uppercase leading-none tracking-tight text-navy-900 sm:text-[44px]">Learn by doing</h2>
        </BlurFade>
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {BENEFITS.map((b, i) => (
            <BlurFade key={b.title} inView delay={i * 0.06}>
              <MagicCard className="h-full rounded-2xl" gradientFrom="#2EC6EE" gradientTo="#2F6EF6" gradientColor="var(--color-brand-sky)">
                <div className="flex h-full flex-col p-6">
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-ink text-brand-cyan"><Icon name={b.icon} size={20} /></span>
                  <h3 className="mt-5 text-[17px] font-semibold text-navy-900">{b.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-navy-500">{b.body}</p>
                </div>
              </MagicCard>
            </BlurFade>
          ))}
        </div>
      </section>

      {/* GALLERY */}
      <section className="border-y border-navy-100 bg-navy-50/50">
        <div className="mx-auto max-w-page px-5 py-20 lg:px-8 lg:py-24">
          <BlurFade inView className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-blue">Life as an intern</p>
              <h2 className="mt-3 font-display font-wide text-3xl font-extrabold uppercase leading-none tracking-tight text-navy-900 sm:text-[44px]">Inside the office</h2>
            </div>
            <p className="max-w-md text-navy-500">Desk work, team meetings and one-to-one mentoring — a real taste of corporate life.</p>
          </BlurFade>
          <div className="mt-12 grid gap-4 md:grid-cols-3">
            {([
              { scene: 'office', t: 'Your desk, your projects', d: 'Hands-on work with real tools from day one.' },
              { scene: 'team', t: 'Team meetings', d: 'Join stand-ups, reviews and planning sessions.' },
              { scene: 'mentor', t: 'Mentorship', d: 'Regular feedback from experienced team leads.' },
            ] as const).map((g, i) => (
              <BlurFade key={g.scene} inView delay={i * 0.08}>
                <figure className="overflow-hidden rounded-2xl border border-navy-100 bg-surface">
                  <InternshipPhoto scene={g.scene} className="aspect-[4/3] rounded-none" />
                  <figcaption className="p-5">
                    <p className="font-semibold text-navy-900">{g.t}</p>
                    <p className="mt-1 text-sm text-navy-500">{g.d}</p>
                  </figcaption>
                </figure>
              </BlurFade>
            ))}
          </div>
        </div>
      </section>

      {/* TRACKS */}
      <section id="internships-tracks" className="mx-auto max-w-page scroll-mt-20 px-5 py-20 lg:px-8 lg:py-24">
        <BlurFade inView>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-blue">Internship tracks</p>
          <h2 className="mt-3 font-display font-wide text-3xl font-extrabold uppercase leading-none tracking-tight text-navy-900 sm:text-[44px]">Pick your track</h2>
        </BlurFade>
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {DEPARTMENTS.map((d, i) => (
            <BlurFade key={d} inView delay={i * 0.06}>
              <a href={`#schedule?type=internship&dept=${encodeURIComponent(d)}`} className="group block h-full rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-cyan">
                <MagicCard className="h-full rounded-2xl" gradientFrom="#2EC6EE" gradientTo="#2F6EF6" gradientColor="var(--color-brand-sky)">
                  <div className="flex h-full flex-col p-6">
                    <h3 className="text-[17px] font-semibold leading-snug text-navy-900">{d}</h3>
                    <ul className="mt-4 flex-1 space-y-2 text-sm text-navy-500">
                      {TRACKS[d].map((t) => (
                        <li key={t} className="flex gap-2"><Icon name="check" size={15} className="mt-0.5 shrink-0 text-brand-cyan" strokeWidth={2.5} />{t}</li>
                      ))}
                    </ul>
                    <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-brand-blue">
                      Apply as intern <Icon name="arrowRight" size={15} className="transition-transform group-hover:translate-x-1" />
                    </span>
                  </div>
                </MagicCard>
              </a>
            </BlurFade>
          ))}
        </div>
      </section>

      {/* HOW IT WORKS + CERTIFICATE */}
      <section className="stay-dark relative isolate overflow-hidden bg-ink-deep text-white">
        <LightBeams count={4} className="opacity-60" />
        <div className="relative mx-auto grid max-w-page items-center gap-12 px-5 py-20 lg:grid-cols-2 lg:px-8 lg:py-24">
          <BlurFade inView>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-cyan">How it works</p>
            <h2 className="mt-3 font-display font-wide text-3xl font-extrabold uppercase leading-[0.95] tracking-tight sm:text-[44px]">From application to certificate</h2>
            <ol className="mt-8 space-y-3">
              {STEPS.map((s, i) => (
                <li key={s} className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-linear-to-br from-brand-cyan to-brand-blue text-sm font-bold">{i + 1}</span>
                  <span className="font-medium">{s}</span>
                </li>
              ))}
            </ol>
            <p className="mt-6 text-sm text-white/55">Interns use the same portal: track your application, complete training and sign documents online.</p>
          </BlurFade>
          <BlurFade inView delay={0.1} className="mx-auto w-full max-w-[460px]">
            <div className="relative">
              <div aria-hidden="true" className="absolute inset-[-12%] rounded-full bg-[radial-gradient(closest-side,rgba(46,198,238,0.3),transparent)]" />
              <div className="emblem-float relative"><CertificateCard /></div>
            </div>
          </BlurFade>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-page px-5 py-20 text-center lg:px-8">
        <BlurFade inView>
          <h2 className="font-display font-wide text-3xl font-extrabold uppercase leading-none tracking-tight text-navy-900 sm:text-[44px]">Start your internship journey</h2>
          <p className="mx-auto mt-4 max-w-lg text-navy-500">Applications take a few minutes. Choose “Internship” on the form and pick your duration.</p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <LinkButton href={INTERNSHIP_APPLY_HREF} size="lg" iconRight="arrowRight">Apply for Internship</LinkButton>
            <LinkButton href="#application" variant="secondary" size="lg" icon="search">Track My Application</LinkButton>
          </div>
        </BlurFade>
      </section>
    </>
  );
}
