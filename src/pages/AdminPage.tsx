import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { DEPARTMENTS, INTERVIEW_TIME_SLOTS } from '../config/portal';
import { usePortal, type Result } from '../context/PortalContext';
import { formatDate, formatDateTime, formatFileSize, initials, todayISO } from '../lib/format';
import { getStageAccess } from '../lib/progress';
import { readJSON, writeJSON } from '../lib/storage';
import { APPLICATION_STATUSES, type Application, type ApplicationStatus, type InterviewDetails } from '../types';
import { PageBody, PageHeader } from '../components/layout/PageHeader';
import { Button } from '../components/ui/Button';
import { Card, CardHeader } from '../components/ui/Card';
import { SelectField, TextAreaField, TextField } from '../components/ui/Field';
import { Icon } from '../components/ui/Icon';
import { Modal } from '../components/ui/Modal';
import { Notice } from '../components/ui/Notice';
import { StatusBadge } from '../components/ui/StatusBadge';
import { ResumePreview } from '../components/ResumePreview';
import { BorderBeam } from '../components/magicui/border-beam';
import { NumberTicker } from '../components/magicui/number-ticker';

const REFRESH_MS = 30_000;
const LAST_SEEN_KEY = 'admin-last-seen';

export default function AdminPage() {
  const { adminToken } = usePortal();
  return (
    <>
      <PageHeader
        eyebrow="Recruitment Admin"
        title="Hiring console"
        description="Every application submitted on the website arrives here. Review candidates, approve or reject interviews, and manage onboarding."
        aside={
          adminToken ? (
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-800">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
              </span>
              Live · auto-refreshing
            </span>
          ) : undefined
        }
      />
      <PageBody>{adminToken ? <AdminConsole /> : <AdminLogin />}</PageBody>
    </>
  );
}

function AdminLogin() {
  const { adminLogin } = usePortal();
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    if (!password) return setError('Enter the admin password.');
    setBusy(true);
    const r = await adminLogin(password);
    setBusy(false);
    if (!r.ok) setError(r.error);
  };
  return (
    <div className="mx-auto max-w-md">
      <Card className="relative overflow-hidden">
        <CardHeader title="Authorised hiring personnel" subtitle="Sign in to the Recruitment Admin console." />
        <form onSubmit={submit} noValidate className="space-y-5 p-6">
          <TextField
            label="Admin password"
            name="admin-password"
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              setError(undefined);
            }}
            error={error}
          />
          <Button type="submit" size="lg" className="w-full" icon="shield" disabled={busy}>
            {busy ? 'Signing in…' : 'Sign in'}
          </Button>
          <p className="text-xs leading-relaxed text-navy-400">
            The password is set on the server (ADMIN_PASSWORD). Sessions expire after 12 hours.
          </p>
        </form>
        <BorderBeam size={120} duration={8} colorFrom="#2EC6EE" colorTo="#2F6EF6" borderWidth={1.5} />
      </Card>
    </div>
  );
}

type Filter = 'All' | ApplicationStatus;

function AdminConsole() {
  const { applications, adminLoading, adminError, loadApplications, adminLogout, downloadCsv } = usePortal();
  const [filter, setFilter] = useState<Filter>('All');
  const [dept, setDept] = useState('All');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [flash, setFlash] = useState<{ tone: 'success' | 'error'; text: string } | null>(null);
  const [lastSeen] = useState<string>(() => readJSON<string>(LAST_SEEN_KEY, ''));
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null);
  const loaded = useRef(false);

  useEffect(() => {
    const load = () => loadApplications().then(() => setUpdatedAt(new Date()));
    load();
    const t = window.setInterval(() => document.visibilityState === 'visible' && load(), REFRESH_MS);
    return () => window.clearInterval(t);
  }, [loadApplications]);

  // Remember when the admin last looked, so newer applications get a "New" badge next time.
  useEffect(() => {
    if (applications.length && !loaded.current) {
      loaded.current = true;
      writeJSON(LAST_SEEN_KEY, new Date().toISOString());
    }
  }, [applications.length]);

  useEffect(() => {
    if (!flash) return;
    const t = window.setTimeout(() => setFlash(null), 4000);
    return () => window.clearTimeout(t);
  }, [flash]);

  const counts = useMemo(() => {
    const c: Record<string, number> = { All: applications.length };
    APPLICATION_STATUSES.forEach((s) => (c[s] = applications.filter((a) => a.status === s).length));
    return c;
  }, [applications]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return applications
      .filter((a) => filter === 'All' || a.status === filter)
      .filter((a) => dept === 'All' || a.department === dept)
      .filter((a) => !q || [a.fullName, a.id, a.email, a.mobile, a.city].some((v) => v.toLowerCase().includes(q)));
  }, [applications, filter, dept, query]);

  const selected = applications.find((a) => a.id === selectedId) ?? null;
  const isNew = (a: Application) => !!lastSeen && a.submittedAt > lastSeen;
  const newCount = applications.filter(isNew).length;

  const stats = [
    { label: 'Total applications', value: counts.All },
    { label: 'Awaiting action', value: (counts['Application Received'] ?? 0) + (counts['Under Review'] ?? 0) },
    { label: 'Interviews approved', value: counts['Interview Approved'] ?? 0 },
    { label: 'Need your approval', value: applications.filter((a) => { const s = getStageAccess(a); return (s.trainingComplete && !s.documentsApproved) || (s.documentsComplete && !s.joiningApproved); }).length },
  ];

  return (
    <div className="space-y-6">
      {adminError && <Notice tone="error" title="Couldn't load applications">{adminError}</Notice>}
      {flash && <Notice tone={flash.tone}>{flash.text}</Notice>}
      {newCount > 0 && (
        <Notice tone="info" title={`${newCount} new application${newCount > 1 ? 's' : ''} since your last visit`}>
          They're marked “New” in the list below.
        </Notice>
      )}

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((s) => (
          <Card key={s.label} className="relative overflow-hidden p-5">
            <p className="text-xs font-medium uppercase tracking-[0.12em] text-navy-400">{s.label}</p>
            <p className="mt-2 font-display font-wide text-3xl font-black text-navy-900">
              {s.value === 0 ? <span>0</span> : <NumberTicker value={s.value} className="tracking-normal text-navy-900" />}
            </p>
          </Card>
        ))}
      </div>

      <Card>
        <div className="flex flex-col gap-4 border-b border-navy-100 p-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="grid flex-1 gap-3 sm:grid-cols-[1.4fr_1fr_1fr]">
            <TextField label="Search" placeholder="Name, reference, email, mobile, city" value={query} onChange={(e) => setQuery(e.target.value)} />
            <SelectField label="Status" value={filter} onChange={(e) => setFilter(e.target.value as Filter)}>
              <option value="All">All statuses ({counts.All})</option>
              {APPLICATION_STATUSES.map((s) => (
                <option key={s} value={s}>{s} ({counts[s]})</option>
              ))}
            </SelectField>
            <SelectField label="Department" value={dept} onChange={(e) => setDept(e.target.value)}>
              <option value="All">All departments</option>
              {DEPARTMENTS.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </SelectField>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="secondary" icon="refresh" disabled={adminLoading} onClick={() => loadApplications().then(() => setUpdatedAt(new Date()))}>
              {adminLoading ? 'Refreshing…' : 'Refresh'}
            </Button>
            <Button
              size="sm"
              variant="secondary"
              icon="file"
              onClick={async () => {
                const r = await downloadCsv();
                if (!r.ok) setFlash({ tone: 'error', text: r.error });
              }}
            >
              Export CSV
            </Button>
            <Button size="sm" variant="ghost" icon="logout" onClick={adminLogout}>Sign out</Button>
          </div>
        </div>

        {visible.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-navy-50 text-navy-400"><Icon name="file" size={22} /></span>
            <p className="mt-4 font-medium text-navy-900">
              {adminLoading && !applications.length ? 'Loading applications…' : applications.length ? 'No applications match these filters' : 'No applications yet'}
            </p>
            <p className="mt-1 text-sm text-navy-500">
              {applications.length ? 'Try clearing the search or filters.' : 'New applications from the website will appear here automatically.'}
            </p>
          </div>
        ) : (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left text-sm">
                <thead className="bg-navy-50/60 text-xs uppercase tracking-[0.08em] text-navy-500">
                  <tr>
                    <th scope="col" className="px-5 py-3 font-medium">Candidate</th>
                    <th scope="col" className="px-5 py-3 font-medium">Department</th>
                    <th scope="col" className="px-5 py-3 font-medium">Preferred slot</th>
                    <th scope="col" className="px-5 py-3 font-medium">Status</th>
                    <th scope="col" className="px-5 py-3 font-medium">Approvals</th>
                    <th scope="col" className="px-5 py-3 font-medium"><span className="sr-only">Actions</span></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-navy-100">
                  {visible.map((a) => (
                    <tr key={a.id} className="hover:bg-navy-50/40">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-ink text-xs font-semibold text-white">{initials(a.fullName)}</span>
                          <div className="min-w-0">
                            <p className="font-medium text-navy-900">
                              {a.fullName}
                              {isNew(a) && <span className="ml-2 rounded-full bg-brand-blue px-2 py-0.5 text-[10px] font-semibold uppercase text-white">New</span>}
                            </p>
                            <p className="font-mono text-xs text-navy-400">{a.id} · {formatDateTime(a.submittedAt)}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-navy-600">{a.department}<span className="mt-1 block"><ProgramTag app={a} /></span></td>
                      <td className="whitespace-nowrap px-5 py-4 text-navy-600">{formatDate(a.preferredDate)}<br /><span className="text-xs text-navy-400">{a.preferredTime}</span></td>
                      <td className="px-5 py-4"><StatusBadge status={a.status} /></td>
                      <td className="px-5 py-4"><ApprovalChips app={a} /></td>
                      <td className="px-5 py-4 text-right">
                        <Button size="sm" variant="secondary" onClick={() => setSelectedId(a.id)}>Review</Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <ul className="divide-y divide-navy-100 md:hidden">
              {visible.map((a) => (
                <li key={a.id}>
                  <button type="button" onClick={() => setSelectedId(a.id)} className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left hover:bg-navy-50/40">
                    <span className="min-w-0">
                      <span className="block truncate font-medium text-navy-900">
                        {a.fullName}
                        {isNew(a) && <span className="ml-2 rounded-full bg-brand-blue px-2 py-0.5 text-[10px] font-semibold uppercase text-white">New</span>}
                      </span>
                      <span className="block truncate text-xs text-navy-400">{a.department} · <span className="font-mono">{a.id}</span></span>
                      <span className="mt-2 flex flex-wrap items-center gap-1.5"><StatusBadge status={a.status} /><ProgramTag app={a} /><ApprovalChips app={a} /></span>
                    </span>
                    <Icon name="arrowRight" className="shrink-0 text-navy-300" />
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
        {updatedAt && <p className="border-t border-navy-100 px-5 py-3 text-xs text-navy-400">Last updated {formatDateTime(updatedAt.toISOString())}</p>}
      </Card>

      {selected && (
        <ReviewDialog
          key={selected.id}
          app={selected}
          onClose={() => setSelectedId(null)}
          onDone={(text) => setFlash({ tone: 'success', text })}
        />
      )}
    </div>
  );
}

function ApprovalChips({ app }: { app: Application }) {
  const a = getStageAccess(app);
  const chips: { label: string; tone: 'ok' | 'wait' | 'off' }[] = [
    { label: 'Docs', tone: a.documentsApproved ? 'ok' : a.trainingComplete ? 'wait' : 'off' },
    { label: 'Joining', tone: a.joiningApproved ? 'ok' : a.documentsComplete ? 'wait' : 'off' },
  ];
  const cls = { ok: 'border-emerald-200 bg-emerald-50 text-emerald-700', wait: 'border-amber-200 bg-amber-50 text-amber-800', off: 'border-navy-100 text-navy-400' };
  return (
    <span className="inline-flex flex-wrap gap-1.5">
      {chips.map((c) => (
        <span key={c.label} title={c.tone === 'ok' ? 'Approved' : c.tone === 'wait' ? 'Needs your approval' : 'Not yet'} className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium ${cls[c.tone]}`}>
          {c.tone === 'ok' ? <Icon name="check" size={11} strokeWidth={3} /> : c.tone === 'wait' ? <Icon name="clock" size={11} /> : null}
          {c.label}
        </span>
      ))}
    </span>
  );
}

function ProgramTag({ app }: { app: Application }) {
  return app.program === 'Internship' ? (
    <span className="inline-flex items-center rounded-full bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-700">Internship · {app.internshipDuration}</span>
  ) : (
    <span className="inline-flex items-center rounded-full bg-sky-50 px-2 py-0.5 text-[11px] font-semibold text-sky-800">Job</span>
  );
}

function ReviewDialog({ app, onClose, onDone }: { app: Application; onClose: () => void; onDone: (msg: string) => void }) {
  const { updateApplication, deleteApplication, fetchResume } = usePortal();
  const [tab, setTab] = useState<'details' | 'interview' | 'approvals' | 'status'>('details');
  const [preview, setPreview] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [interview, setInterview] = useState<InterviewDetails>(
    app.interview ?? { date: app.preferredDate >= todayISO() ? app.preferredDate : todayISO(), time: app.preferredTime, mode: 'In-person', instructions: '' },
  );
  const [iErrors, setIErrors] = useState<{ date?: string; time?: string }>({});
  const [status, setStatusValue] = useState<ApplicationStatus>(app.status);
  const [note, setNote] = useState('');
  const [rejectNote, setRejectNote] = useState('');
  const [joining, setJoining] = useState(app.joiningDate);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const progress = getStageAccess(app);
  const resumeSource = useMemo(
    () => (app.resume ? { name: app.resume.name, size: app.resume.size, load: () => fetchResume(app.id) } : null),
    [app.resume, app.id, fetchResume],
  );

  /** Runs a server action with a busy state and error reporting. */
  const run = async (fn: () => Promise<Result>, success: string, close = false) => {
    setBusy(true);
    setError(null);
    const r = await fn();
    setBusy(false);
    if (!r.ok) return setError(r.error);
    onDone(success);
    if (close) onClose();
  };

  const validInterview = () => {
    const e: typeof iErrors = {};
    if (!interview.date) e.date = 'Select an interview date.';
    if (!interview.time) e.time = 'Select an interview time.';
    setIErrors(e);
    return !e.date && !e.time;
  };

  const isApproved = ['Interview Approved', 'Interview Completed', 'Selected'].includes(app.status);
  const tabs = [
    { key: 'details', label: 'Candidate' },
    { key: 'interview', label: 'Interview decision' },
    { key: 'approvals', label: 'Access approvals' },
    { key: 'status', label: 'Status & onboarding' },
  ] as const;

  return (
    <Modal open onClose={onClose} title={app.fullName} subtitle={`${app.id} · ${app.department}`} size="xl">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <StatusBadge status={app.status} />
        <div role="tablist" aria-label="Review sections" className="inline-flex flex-wrap rounded-2xl bg-navy-50 p-1">
          {tabs.map((t) => (
            <button
              key={t.key}
              role="tab"
              type="button"
              aria-selected={tab === t.key}
              onClick={() => setTab(t.key)}
              className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${tab === t.key ? 'bg-surface text-navy-900 shadow-xs' : 'text-navy-500 hover:text-navy-900'}`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {error && <Notice tone="error" className="mb-5">{error}</Notice>}

      {tab === 'details' && (
        <div className="space-y-5">
          <dl className="grid gap-x-6 gap-y-4 rounded-xl border border-navy-100 p-5 text-sm sm:grid-cols-2">
            {[
              ['Mobile', app.mobile],
              ['Email', app.email],
              ['Location', `${app.city}, ${app.state}`],
              ['Applying for', app.program === 'Internship' ? `Internship · ${app.internshipDuration}` : 'Job'],
              ['Department', app.department],
              ['Preferred date', formatDate(app.preferredDate)],
              ['Preferred time', app.preferredTime],
              ['Submitted', formatDateTime(app.submittedAt)],
              ['Last updated', formatDateTime(app.updatedAt)],
            ].map(([k, v]) => (
              <div key={k}>
                <dt className="text-xs text-navy-400">{k}</dt>
                <dd className="break-words font-medium text-navy-900">{v}</dd>
              </div>
            ))}
            <div className="sm:col-span-2">
              <dt className="text-xs text-navy-400">Additional information</dt>
              <dd className="whitespace-pre-line text-navy-700">{app.additionalInfo || '—'}</dd>
            </div>
          </dl>
          <div className="flex flex-col gap-3 rounded-xl border border-navy-100 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-center gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-sky text-brand-blue"><Icon name="file" /></span>
              <div className="min-w-0">
                <p className="truncate font-medium text-navy-900">{app.resume?.name ?? 'No resume'}</p>
                {app.resume && <p className="text-xs text-navy-400">{formatFileSize(app.resume.size)}</p>}
              </div>
            </div>
            {app.resume && <Button size="sm" variant="secondary" icon="eye" onClick={() => setPreview(true)}>View resume</Button>}
          </div>
          <div className="flex justify-end">
            <Button onClick={() => setTab('interview')} iconRight="arrowRight">Continue to decision</Button>
          </div>
        </div>
      )}

      {tab === 'interview' && (
        <div className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-3">
            <TextField label="Interview date" type="date" required min={todayISO()} value={interview.date} onChange={(e) => setInterview({ ...interview, date: e.target.value })} error={iErrors.date} />
            <SelectField label="Interview time" required value={interview.time} onChange={(e) => setInterview({ ...interview, time: e.target.value })} error={iErrors.time}>
              <option value="">Select time</option>
              {INTERVIEW_TIME_SLOTS.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </SelectField>
            <SelectField label="Mode" value={interview.mode} onChange={(e) => setInterview({ ...interview, mode: e.target.value as InterviewDetails['mode'] })}>
              <option>In-person</option>
              <option>Video call</option>
              <option>Phone call</option>
            </SelectField>
          </div>
          <TextAreaField
            label="Interview instructions"
            placeholder="Venue / meeting link, documents to bring, reporting time, contact person…"
            value={interview.instructions}
            onChange={(e) => setInterview({ ...interview, instructions: e.target.value })}
            maxLength={1000}
          />
          <div className="flex flex-wrap justify-end gap-2">
            {isApproved ? (
              <Button icon="check" disabled={busy} onClick={() => validInterview() && run(() => updateApplication(app.id, { interview }), 'Interview details updated.')}>
                Save interview details
              </Button>
            ) : (
              <Button
                variant="success"
                icon="check"
                disabled={busy}
                onClick={() =>
                  validInterview() &&
                  run(
                    () =>
                      updateApplication(app.id, {
                        status: 'Interview Approved',
                        note: `Interview scheduled: ${formatDate(interview.date)} at ${interview.time} (${interview.mode}).`,
                        interview,
                      }),
                    `Interview approved for ${app.fullName}.`,
                    true,
                  )
                }
              >
                Approve interview
              </Button>
            )}
          </div>

          {!isApproved && app.status !== 'Interview Rejected' && (
            <div className="rounded-xl border border-red-100 bg-red-50/40 p-5">
              <p className="text-sm font-semibold text-navy-900">Reject interview request</p>
              <TextField
                label="Note to candidate (optional)"
                wrapperClassName="mt-3"
                placeholder="e.g. Profile does not match current openings"
                value={rejectNote}
                onChange={(e) => setRejectNote(e.target.value)}
              />
              <div className="mt-3 flex justify-end">
                <Button
                  variant="danger"
                  icon="close"
                  disabled={busy}
                  onClick={() => run(() => updateApplication(app.id, { status: 'Interview Rejected', note: rejectNote }), `Interview request rejected for ${app.fullName}.`, true)}
                >
                  Reject interview
                </Button>
              </div>
            </div>
          )}
        </div>
      )}

      {tab === 'approvals' && (
        <div className="space-y-4">
          <p className="text-sm text-navy-500">
            Give application <span className="font-mono text-navy-700">{app.id}</span> access to the next stages. You can approve in advance — each stage opens for the
            candidate as soon as the previous one is complete and it is approved here.
          </p>
          {([
            {
              key: 'documents' as const,
              title: 'Document access',
              icon: 'file' as const,
              approved: progress.documentsApproved,
              at: app.approvals.documents?.approvedAt,
              ready: progress.trainingComplete,
              readyText: progress.trainingComplete ? 'Training complete — ready for document access.' : `Training: ${progress.completedLessons}/${progress.totalLessons} lessons complete.`,
              help: 'Lets the candidate open the Documents page (they still need the document access code).',
            },
            {
              key: 'joining' as const,
              title: 'Joining',
              icon: 'flag' as const,
              approved: progress.joiningApproved,
              at: app.approvals.joining?.approvedAt,
              ready: progress.documentsComplete,
              readyText: progress.documentsComplete ? 'All documents signed — ready for joining approval.' : `Documents: ${progress.signedCount}/${progress.totalDocuments} signed.`,
              help: 'Unlocks the Joining page with the joining confirmation for this candidate.',
            },
          ]).map((s) => (
            <div key={s.key} className={`rounded-xl border p-5 ${s.approved ? 'border-emerald-200 bg-emerald-50/50' : s.ready ? 'border-amber-200 bg-amber-50/50' : 'border-navy-100'}`}>
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex gap-3">
                  <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${s.approved ? 'bg-emerald-600 text-white' : 'bg-navy-50 text-navy-600'}`}>
                    <Icon name={s.approved ? 'check' : s.icon} size={19} />
                  </span>
                  <div>
                    <p className="font-semibold text-navy-900">
                      {s.title}{' '}
                      <span className={`ml-1 text-xs font-medium ${s.approved ? 'text-emerald-700' : s.ready ? 'text-amber-800' : 'text-navy-400'}`}>
                        {s.approved ? `Approved${s.at ? ' · ' + formatDateTime(s.at) : ''}` : s.ready ? 'Waiting for your approval' : 'Not approved'}
                      </span>
                    </p>
                    <p className="mt-0.5 text-sm text-navy-500">{s.readyText}</p>
                    <p className="mt-0.5 text-xs text-navy-400">{s.help}</p>
                  </div>
                </div>
                {s.approved ? (
                  <Button size="sm" variant="secondary" disabled={busy} onClick={() => run(() => updateApplication(app.id, { approvals: { [s.key]: false } }), `${s.title} approval withdrawn for ${app.fullName}.`)}>
                    Withdraw
                  </Button>
                ) : (
                  <Button size="sm" variant="success" icon="check" disabled={busy} onClick={() => run(() => updateApplication(app.id, { approvals: { [s.key]: true } }), `${s.title} approved for ${app.fullName}.`)}>
                    Approve {s.title.toLowerCase()}
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'status' && (
        <div className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-[1fr_1.4fr_auto] sm:items-end">
            <SelectField label="Application status" value={status} onChange={(e) => setStatusValue(e.target.value as ApplicationStatus)}>
              {APPLICATION_STATUSES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </SelectField>
            <TextField label="Note (shown to candidate)" placeholder="Optional" value={note} onChange={(e) => setNote(e.target.value)} />
            <Button
              disabled={busy || (status === app.status && !note.trim())}
              onClick={() => run(() => updateApplication(app.id, { status, note }), `Status updated to “${status}”.`).then(() => setNote(''))}
            >
              Update status
            </Button>
          </div>
          {status === 'Interview Approved' && !app.interview && (
            <Notice tone="info">Tip: use the Interview decision tab to approve with a date, time and instructions.</Notice>
          )}

          <div className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end">
            <TextField label="Joining date" type="date" value={joining} onChange={(e) => setJoining(e.target.value)} hint="Shown on the candidate's Joining page. Leave empty to show “To be confirmed”." />
            <Button variant="secondary" disabled={busy || joining === app.joiningDate} onClick={() => run(() => updateApplication(app.id, { joiningDate: joining }), 'Joining date saved.')}>
              Save date
            </Button>
          </div>

          <div className="grid gap-3 rounded-xl border border-navy-100 p-5 text-sm sm:grid-cols-3">
            <div>
              <p className="text-xs text-navy-400">Training</p>
              <p className="font-medium text-navy-900">{progress.trainingUnlocked ? `${progress.completedLessons}/${progress.totalLessons} lessons` : 'Not unlocked'}</p>
            </div>
            <div>
              <p className="text-xs text-navy-400">Documents</p>
              <p className="font-medium text-navy-900">{progress.documentsUnlocked ? `${progress.signedCount}/${progress.totalDocuments} signed` : 'Not unlocked'}</p>
            </div>
            <div>
              <p className="text-xs text-navy-400">Joining</p>
              <p className="font-medium text-navy-900">{progress.joiningUnlocked ? 'Completed' : 'Pending'}</p>
            </div>
          </div>

          <div>
            <p className="mb-3 text-sm font-semibold text-navy-900">History</p>
            <ol className="space-y-3">
              {[...app.history].reverse().map((h, i) => (
                <li key={`${h.at}-${i}`} className="flex gap-3 text-sm">
                  <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-navy-300" aria-hidden="true" />
                  <span>
                    <span className="font-medium text-navy-900">{h.status}</span> <span className="text-navy-400">· {formatDateTime(h.at)}</span>
                    {h.note && <span className="block text-navy-500">{h.note}</span>}
                  </span>
                </li>
              ))}
            </ol>
          </div>

          <div className="flex justify-between border-t border-navy-100 pt-5">
            {confirmDelete ? (
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm text-red-700">Delete this application and its resume permanently?</span>
                <Button size="sm" variant="danger" disabled={busy} onClick={() => run(() => deleteApplication(app.id), 'Application deleted.', true)}>
                  Yes, delete
                </Button>
                <Button size="sm" variant="ghost" onClick={() => setConfirmDelete(false)}>Cancel</Button>
              </div>
            ) : (
              <Button size="sm" variant="danger" icon="trash" onClick={() => setConfirmDelete(true)}>Delete application</Button>
            )}
          </div>
        </div>
      )}

      {resumeSource && <ResumePreview open={preview} onClose={() => setPreview(false)} file={resumeSource} />}
    </Modal>
  );
}
