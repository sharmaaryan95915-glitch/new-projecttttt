import { useMemo, useState, type FormEvent } from 'react';
import { usePortal } from '../context/PortalContext';
import { formatDate, formatDateTime, formatFileSize, initials } from '../lib/format';
import { hrefFor, type Route } from '../lib/router';
import type { Application, ApplicationStatus } from '../types';
import { Button, LinkButton } from '../components/ui/Button';
import { Card, CardHeader } from '../components/ui/Card';
import { TextField } from '../components/ui/Field';
import { Icon } from '../components/ui/Icon';
import { Notice } from '../components/ui/Notice';
import { StatusBadge } from '../components/ui/StatusBadge';
import { PageBody, PageHeader } from '../components/layout/PageHeader';
import { Journey } from '../components/Journey';
import { ResumePreview } from '../components/ResumePreview';

export default function ApplicationPage() {
  const { activeApplication } = usePortal();
  return (
    <>
      <PageHeader
        eyebrow="My Application"
        title={activeApplication ? 'Application status' : 'Track your application'}
        description={
          activeApplication
            ? 'Follow every update from the hiring team and continue to the next stage once it unlocks.'
            : 'Enter your temporary reference ID with the email address or mobile number you applied with.'
        }
      />
      <PageBody>{activeApplication ? <ApplicationDashboard app={activeApplication} /> : <LookupForm />}</PageBody>
    </>
  );
}

function LookupForm() {
  const { lookupApplication } = usePortal();
  const [busy, setBusy] = useState(false);
  const [ref, setRef] = useState('');
  const [contact, setContact] = useState('');
  const [errors, setErrors] = useState<{ ref?: string; contact?: string; form?: string }>({});

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    const next: typeof errors = {};
    if (!ref.trim()) next.ref = 'Enter your reference ID.';
    if (!contact.trim()) next.contact = 'Enter your email address or mobile number.';
    if (next.ref || next.contact) return setErrors(next);
    setBusy(true);
    const res = await lookupApplication(ref, contact);
    setBusy(false);
    if (!res.ok) setErrors({ form: res.error });
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_1fr]">
      <Card>
        <CardHeader title="Find my application" subtitle="Your reference ID looks like PS-2612-ABC123." />
        <form onSubmit={submit} noValidate className="space-y-5 p-6">
          {errors.form && <Notice tone="error">{errors.form}</Notice>}
          <TextField
            label="Application Reference ID"
            name="reference"
            required
            placeholder="PS-XXXX-XXXXXX"
            className="font-mono uppercase tracking-wider"
            value={ref}
            onChange={(e) => {
              setRef(e.target.value);
              setErrors({});
            }}
            error={errors.ref}
            autoComplete="off"
          />
          <TextField
            label="Email address or mobile number"
            name="contact"
            required
            placeholder="name@example.com or 98XXXXXXXX"
            value={contact}
            onChange={(e) => {
              setContact(e.target.value);
              setErrors({});
            }}
            error={errors.contact}
          />
          <Button type="submit" size="lg" className="w-full" icon="search" disabled={busy}>{busy ? 'Searching…' : 'Track Application'}</Button>
        </form>
      </Card>
      <div className="space-y-4">
        <Card className="p-6">
          <p className="font-display font-wide text-lg font-extrabold uppercase text-navy-900">New here?</p>
          <p className="mt-2 text-sm text-navy-500">Submit an interview request to receive your reference ID.</p>
          <LinkButton href={hrefFor('schedule')} variant="secondary" iconRight="arrowRight" className="mt-5">Schedule My Interview</LinkButton>
        </Card>
        <Notice tone="neutral" title="Track from any device">
          Your application is stored securely with the Pay&Serve hiring team. Use your reference ID and the email or mobile number you applied with.
        </Notice>
      </div>
    </div>
  );
}

const NEXT_STEP: Record<ApplicationStatus, { tone: 'info' | 'warning' | 'success' | 'error' | 'neutral'; title: string; body: string; cta?: { label: string; route: Route } }> = {
  'Application Received': {
    tone: 'info',
    title: 'Awaiting review',
    body: 'Your interview request has been recorded. The hiring team will review it and update the status here. Submission does not mean your interview is approved.',
  },
  'Under Review': {
    tone: 'warning',
    title: 'Under review',
    body: 'The hiring team is reviewing your profile. You will see interview details here once a decision is made.',
  },
  'Interview Approved': {
    tone: 'success',
    title: 'Interview approved',
    body: 'Your interview has been approved. Review the schedule and instructions below. Training is now available — you will need the training access code shared by the hiring team.',
    cta: { label: 'Go to Training', route: 'training' },
  },
  'Interview Rejected': {
    tone: 'error',
    title: 'Interview request not approved',
    body: 'Thank you for your interest in Pay&Serve. We are unable to proceed with your interview request at this time.',
  },
  'Interview Completed': {
    tone: 'success',
    title: 'Interview completed',
    body: 'Your interview has been completed. Continue with your training while the hiring team finalises the outcome.',
    cta: { label: 'Continue Training', route: 'training' },
  },
  Selected: {
    tone: 'success',
    title: 'Congratulations — you have been selected',
    body: 'Complete your training and onboarding documents to receive your joining letter.',
    cta: { label: 'Continue Onboarding', route: 'training' },
  },
  'Not Selected': {
    tone: 'neutral',
    title: 'Not selected',
    body: 'Thank you for interviewing with Pay&Serve. We will not be moving forward at this time and wish you the very best.',
  },
};

function ApplicationDashboard({ app }: { app: Application }) {
  const { closeApplication, access, fetchMyResume } = usePortal();
  const [preview, setPreview] = useState(false);
  const resumeSource = useMemo(
    () => (app.resume ? { name: app.resume.name, size: app.resume.size, load: fetchMyResume } : null),
    [app.resume, fetchMyResume],
  );
  const step = NEXT_STEP[app.status];

  return (
    <div className="space-y-6">
      {/* Summary */}
      <Card className="overflow-hidden">
        <div className="flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-ink font-display font-wide text-lg font-bold text-white">{initials(app.fullName)}</span>
            <div className="min-w-0">
              <p className="truncate text-lg font-semibold text-navy-900">{app.fullName}</p>
              <p className="text-sm text-navy-500">{app.department} · {app.program === 'Internship' ? `Internship (${app.internshipDuration})` : 'Job'}</p>
            </div>
          </div>
          <div className="flex flex-col items-start gap-2 sm:items-end">
            <StatusBadge status={app.status} />
            <p className="text-xs text-navy-400">
              Ref <span className="font-mono font-medium text-navy-700">{app.id}</span> · Updated {formatDateTime(app.updatedAt)}
            </p>
          </div>
        </div>
        <div className="border-t border-navy-100 bg-navy-50/40 p-4 sm:p-6">
          <Journey app={app} />
          <div className="mt-4 flex flex-wrap gap-2 text-xs">
            {[
              { label: 'Document access', ok: access.documentsApproved },
              { label: 'Joining', ok: access.joiningApproved },
            ].map((x) => (
              <span key={x.label} className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-medium ${x.ok ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : 'border-navy-200 text-navy-500'}`}>
                <Icon name={x.ok ? 'check' : 'clock'} size={12} strokeWidth={x.ok ? 3 : 2} />
                {x.label}: {x.ok ? 'approved by HR' : 'awaiting HR approval'}
              </span>
            ))}
          </div>
        </div>
      </Card>

      <Notice tone={step.tone} title={step.title}>
        <p>{step.body}</p>
        {step.cta && (
          <a href={hrefFor(step.cta.route)} className="mt-2 inline-flex items-center gap-1.5 font-semibold underline-offset-2 hover:underline">
            {step.cta.label} <Icon name="arrowRight" size={15} />
          </a>
        )}
      </Notice>

      <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        <div className="space-y-6">
          {app.interview && access.interviewApproved && (
            <Card>
              <CardHeader eyebrow="Confirmed by hiring team" title="Interview details" />
              <dl className="grid gap-5 p-6 sm:grid-cols-3">
                <Detail icon="calendar" label="Date" value={formatDate(app.interview.date)} />
                <Detail icon="clock" label="Time" value={app.interview.time} />
                <Detail icon="video" label="Mode" value={app.interview.mode} />
              </dl>
              {app.interview.instructions && (
                <div className="border-t border-navy-100 px-6 py-5">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-navy-400">Instructions</p>
                  <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-navy-700">{app.interview.instructions}</p>
                </div>
              )}
            </Card>
          )}

          <Card>
            <CardHeader title="Submitted information" subtitle={`Submitted ${formatDateTime(app.submittedAt)}`} />
            <dl className="grid gap-x-6 gap-y-5 p-6 sm:grid-cols-2">
              <Detail icon="user" label="Full name" value={app.fullName} />
              <Detail icon="phone" label="Mobile" value={app.mobile} />
              <Detail icon="mail" label="Email" value={app.email} />
              <Detail icon="pin" label="Location" value={`${app.city}, ${app.state}`} />
              <Detail icon="calendar" label="Preferred date" value={formatDate(app.preferredDate)} />
              <Detail icon="clock" label="Preferred time" value={app.preferredTime} />
              <Detail icon="graduation" label="Applying for" value={app.program === 'Internship' ? `Internship · ${app.internshipDuration}` : 'Job'} />
              <Detail icon="briefcase" label="Department" value={app.department} />
              <div>
                <dt className="flex items-center gap-1.5 text-xs font-medium text-navy-400"><Icon name="file" size={14} /> Resume</dt>
                <dd className="mt-1 flex items-center gap-2">
                  <span className="truncate text-sm font-medium text-navy-900">{app.resume?.name ?? '—'}</span>
                  {app.resume && (
                    <button type="button" onClick={() => setPreview(true)} className="shrink-0 text-sm font-medium text-brand-blue hover:underline">
                      View
                    </button>
                  )}
                </dd>
                {app.resume && <p className="text-xs text-navy-400">{formatFileSize(app.resume.size)}</p>}
              </div>
              {app.additionalInfo && (
                <div className="sm:col-span-2">
                  <dt className="text-xs font-medium text-navy-400">Additional information</dt>
                  <dd className="mt-1 whitespace-pre-line text-sm text-navy-700">{app.additionalInfo}</dd>
                </div>
              )}
            </dl>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader title="Status history" />
            <ol className="relative space-y-5 p-6">
              {[...app.history].reverse().map((h, i) => (
                <li key={`${h.at}-${i}`} className="relative flex gap-4">
                  <span className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${i === 0 ? 'bg-brand-blue ring-4 ring-brand-blue/15' : 'bg-navy-200'}`} aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-navy-900">{h.status}</p>
                    <p className="text-xs text-navy-400">{formatDateTime(h.at)}</p>
                    {h.note && <p className="mt-1 text-sm text-navy-500">{h.note}</p>}
                  </div>
                </li>
              ))}
            </ol>
          </Card>

          <Card className="p-6">
            <p className="text-sm font-semibold text-navy-900">Using a shared device?</p>
            <p className="mt-1 text-sm text-navy-500">Sign out of this application on this browser. You can open it again with your reference ID.</p>
            <Button variant="secondary" size="sm" icon="logout" className="mt-4" onClick={() => closeApplication()}>
              Sign out on this device
            </Button>
          </Card>
        </div>
      </div>

      {resumeSource && <ResumePreview open={preview} onClose={() => setPreview(false)} file={resumeSource} />}
    </div>
  );
}

function Detail({ icon, label, value }: { icon: Parameters<typeof Icon>[0]['name']; label: string; value: string }) {
  return (
    <div className="min-w-0">
      <dt className="flex items-center gap-1.5 text-xs font-medium text-navy-400">
        <Icon name={icon} size={14} /> {label}
      </dt>
      <dd className="mt-1 wrap-break-word text-sm font-medium text-navy-900">{value || '—'}</dd>
    </div>
  );
}
