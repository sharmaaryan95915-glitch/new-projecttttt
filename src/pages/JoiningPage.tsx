import { Amp } from '../components/ui/Amp';
import { DEFAULT_JOINING_DATE_LABEL, JOINING_LETTER_ID } from '../config/portal';
import { usePortal } from '../context/PortalContext';
import { formatDate, formatDateTime } from '../lib/format';
import { hrefFor } from '../lib/router';
import { LockedState } from '../components/LockedState';
import { NoApplication } from '../components/NoApplication';
import { PageBody, PageHeader } from '../components/layout/PageHeader';
import { LinkButton } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Icon, type IconName } from '../components/ui/Icon';
import { Journey } from '../components/Journey';

export default function JoiningPage() {
  const { activeApplication: app, access } = usePortal();

  if (!app || !access.joiningUnlocked) {
    const next = !app
      ? null
      : !access.interviewApproved
        ? { route: 'application' as const, label: 'View My Application' }
        : !access.trainingComplete
          ? { route: 'training' as const, label: 'Continue Training' }
          : !access.documentsComplete
            ? { route: 'documents' as const, label: 'Complete Documents' }
            : { route: 'application' as const, label: 'View My Application' };
    const awaitingApproval = !!app && access.documentsComplete && !access.joiningApproved;
    return (
      <>
        <PageHeader eyebrow="Joining" title="Joining" description="Your joining details appear here once every onboarding document has been signed." />
        <PageBody>
          {!app ? (
            <NoApplication stage="Joining" />
          ) : (
            <div className="space-y-8">
              <Journey app={app} />
              <LockedState
                icon={awaitingApproval ? 'clock' : 'flag'}
                title={awaitingApproval ? 'Waiting for joining approval' : 'Joining is locked'}
                description={
                  awaitingApproval
                    ? 'All documents are signed. The Pay&Serve hiring team will review them and approve your joining — this page unlocks automatically.'
                    : `Complete all onboarding steps to unlock joining. Documents signed: ${access.signedCount} of ${access.totalDocuments}.`
                }
                actions={next && <LinkButton href={hrefFor(next.route)} iconRight="arrowRight">{next.label}</LinkButton>}
              />
            </div>
          )}
        </PageBody>
      </>
    );
  }

  const letter = app.documents.signatures[JOINING_LETTER_ID];
  const items: { icon: IconName; label: string; value: string; ok?: boolean }[] = [
    { icon: 'user', label: 'Candidate name', value: app.fullName },
    { icon: 'briefcase', label: 'Assigned department', value: app.department },
    { icon: 'file', label: 'Joining Letter', value: letter ? `Signed · ${formatDateTime(letter.signedAt)}` : 'Pending', ok: !!letter },
    { icon: 'calendar', label: 'Joining date', value: app.joiningDate ? formatDate(app.joiningDate) : DEFAULT_JOINING_DATE_LABEL },
  ];

  return (
    <>
      <section className="relative isolate overflow-hidden bg-ink-deep text-white">
        <div
          className="absolute inset-0 opacity-30"
          style={{
            backgroundImage: 'linear-gradient(rgba(46,198,238,0.12) 1px, transparent 1px), linear-gradient(90deg, rgba(46,198,238,0.12) 1px, transparent 1px)',
            backgroundSize: '56px 56px',
            maskImage: 'radial-gradient(ellipse at 50% 0%, black 25%, transparent 75%)',
            WebkitMaskImage: 'radial-gradient(ellipse at 50% 0%, black 25%, transparent 75%)',
          }}
          aria-hidden="true"
        />
        <div className="relative mx-auto max-w-page px-5 py-20 text-center lg:px-8 lg:py-28">
          <img src="./logo.png" alt="" className="mx-auto h-16 w-16" />
          <p className="mt-8 text-xs font-semibold uppercase tracking-[0.2em] text-brand-cyan">Onboarding complete</p>
          <h1 className="mx-auto mt-4 max-w-4xl font-display font-wide text-4xl font-black uppercase leading-[0.95] tracking-tight sm:text-6xl lg:text-[76px]">
            Congratulations!
            <br />
            <span className="text-brand-cyan">Welcome to Pay<Amp />Serve.</span>
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-lg text-white/70">
            {app.fullName.split(' ')[0]}, you've completed every onboarding step. We're glad to have you on the team.
          </p>
        </div>
      </section>

      <PageBody>
        <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          <Card>
            <dl className="grid divide-y divide-navy-100 sm:grid-cols-2 sm:divide-y-0">
              {items.map((it, i) => (
                <div key={it.label} className={`flex gap-4 p-6 ${i >= 2 ? 'sm:border-t sm:border-navy-100' : ''} ${i % 2 === 1 ? 'sm:border-l sm:border-navy-100' : ''}`}>
                  <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${it.ok ? 'bg-emerald-50 text-emerald-600' : 'bg-brand-sky text-brand-blue'}`}>
                    <Icon name={it.icon} size={19} />
                  </span>
                  <div className="min-w-0">
                    <dt className="text-xs font-medium uppercase tracking-[0.12em] text-navy-400">{it.label}</dt>
                    <dd className="mt-1 wrap-break-word font-semibold text-navy-900">{it.value}</dd>
                  </div>
                </div>
              ))}
            </dl>
          </Card>

          <Card className="flex flex-col justify-between p-6">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.12em] text-navy-400">Final onboarding status</p>
              <p className="mt-3 flex items-center gap-2 font-display font-wide text-2xl font-extrabold uppercase text-emerald-600">
                <Icon name="check" size={26} strokeWidth={2.5} /> Complete
              </p>
              <ul className="mt-5 space-y-2.5 text-sm text-navy-600">
                {['Interview approved', `Training completed (${access.totalLessons} lessons)`, `Documents signed (${access.totalDocuments})`, 'Joining Letter signed'].map((t) => (
                  <li key={t} className="flex items-center gap-2">
                    <Icon name="check" size={16} className="text-emerald-600" strokeWidth={2.25} /> {t}
                  </li>
                ))}
              </ul>
            </div>
            <p className="mt-6 text-xs leading-relaxed text-navy-400">
              Your joining date and reporting details will be confirmed by Pay&Serve HR. This prototype does not notify HR automatically.
            </p>
          </Card>
        </div>
        <div className="mt-8">
          <Journey app={app} />
        </div>
      </PageBody>
    </>
  );
}
