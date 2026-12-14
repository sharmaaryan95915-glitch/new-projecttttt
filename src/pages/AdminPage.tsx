import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { ACCESS_CODES, DEPARTMENTS, INTERVIEW_TIME_SLOTS } from '../config/portal';
import { usePortal } from '../context/PortalContext';
import { formatDate, formatDateTime, formatFileSize, initials, todayISO } from '../lib/format';
import { getStageAccess } from '../lib/progress';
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

export default function AdminPage() {
  const { isAdmin } = usePortal();
  return (
    <>
      <PageHeader
        eyebrow="Recruitment Admin"
        title="Hiring console"
        description="Review interview requests, approve or reject candidates, schedule interviews and manage application status."
        aside={
          <span className="inline-flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-800">
            <Icon name="alert" size={14} /> Demo mode · local data only
          </span>
        }
      />
      <PageBody>{isAdmin ? <AdminConsole /> : <AdminLogin />}</PageBody>
    </>
  );
}

function AdminLogin() {
  const { adminLogin } = usePortal();
  const [code, setCode] = useState('');
  const [error, setError] = useState<string>();
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return setError('Enter the admin passcode.');
    const r = adminLogin(code);
    if (!r.ok) setError(r.error);
  };
  return (
    <div className="mx-auto max-w-md">
      <Card>
        <CardHeader title="Authorised hiring personnel" subtitle="Sign in to the Recruitment Admin console." />
        <form onSubmit={submit} noValidate className="space-y-5 p-6">
          <TextField
            label="Admin passcode"
            name="admin-code"
            type="password"
            required
            autoComplete="off"
            value={code}
            onChange={(e) => {
              setCode(e.target.value);
              setError(undefined);
            }}
            error={error}
            className="font-mono tracking-wider"
          />
          <Button type="submit" size="lg" className="w-full" icon="shield">Sign in</Button>
          <Notice tone="warning">
            Prototype only: this passcode is checked in the browser and is not secure. Demo passcode: <span className="font-mono font-semibold">{ACCESS_CODES.admin}</span>
          </Notice>
        </form>
      </Card>
    </div>
  );
}

type Filter = 'All' | ApplicationStatus;

function AdminConsole() {
  const { applications, adminLogout, loadDemoData, resetAllData } = usePortal();
  const [filter, setFilter] = useState<Filter>('All');
  const [dept, setDept] = useState('All');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [flash, setFlash] = useState<string | null>(null);

  useEffect(() => {
    if (!flash) return;
    const t = window.setTimeout(() => setFlash(null), 3500);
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
      .filter((a) => !q || [a.fullName, a.id, a.email, a.mobile, a.city].some((v) => v.toLowerCase().includes(q)))
      .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));
  }, [applications, filter, dept, query]);

  const selected = applications.find((a) => a.id === selectedId) ?? null;

  const stats = [
    { label: 'Total applications', value: counts.All },
    { label: 'Awaiting action', value: (counts['Application Received'] ?? 0) + (counts['Under Review'] ?? 0) },
    { label: 'Interviews approved', value: counts['Interview Approved'] ?? 0 },
    { label: 'Selected', value: counts['Selected'] ?? 0 },
  ];

  return (
    <div className="space-y-6">
      <Notice tone="warning" title="Local demo data">
        Approvals and status changes are saved only in this browser. They are not shared with other devices or with candidates elsewhere. Open the candidate portal in this same browser to see the effect.
      </Notice>
      {flash && <Notice tone="success">{flash}</Notice>}

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((s) => (
          <Card key={s.label} className="p-5">
            <p className="text-xs font-medium uppercase tracking-[0.12em] text-navy-400">{s.label}</p>
            <p className="mt-2 font-display font-wide text-3xl font-black text-navy-900">{s.value}</p>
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
            <Button
              size="sm"
              variant="secondary"
              icon="sparkle"
              onClick={() => {
                const n = loadDemoData();
                setFlash(n ? `${n} demo application${n > 1 ? 's' : ''} added.` : 'Demo data is already loaded.');
              }}
            >
              Load demo data
            </Button>
            <Button size="sm" variant="danger" icon="trash" onClick={() => setConfirmReset(true)}>Reset all data</Button>
            <Button size="sm" variant="ghost" icon="logout" onClick={adminLogout}>Sign out</Button>
          </div>
        </div>

        {visible.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-navy-50 text-navy-400"><Icon name="file" size={22} /></span>
            <p className="mt-4 font-medium text-navy-900">{applications.length ? 'No applications match these filters' : 'No applications yet'}</p>
            <p className="mt-1 text-sm text-navy-500">
              {applications.length ? 'Try clearing the search or filters.' : 'Applications submitted on this device will appear here. You can also load demo data.'}
            </p>
          </div>
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left text-sm">
                <thead className="bg-navy-50/60 text-xs uppercase tracking-[0.08em] text-navy-500">
                  <tr>
                    <th scope="col" className="px-5 py-3 font-medium">Candidate</th>
                    <th scope="col" className="px-5 py-3 font-medium">Department</th>
                    <th scope="col" className="px-5 py-3 font-medium">Preferred slot</th>
                    <th scope="col" className="px-5 py-3 font-medium">Status</th>
                    <th scope="col" className="px-5 py-3 font-medium"><span className="sr-only">Actions</span></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-navy-100">
                  {visible.map((a) => (
                    <tr key={a.id} className="hover:bg-navy-50/40">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-navy-900 text-xs font-semibold text-white">{initials(a.fullName)}</span>
                          <div className="min-w-0">
                            <p className="font-medium text-navy-900">
                              {a.fullName}
                              {a.isDemo && <span className="ml-2 rounded bg-navy-50 px-1.5 py-0.5 text-[10px] font-medium uppercase text-navy-400">Demo</span>}
                            </p>
                            <p className="font-mono text-xs text-navy-400">{a.id}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-navy-600">{a.department}</td>
                      <td className="whitespace-nowrap px-5 py-4 text-navy-600">{formatDate(a.preferredDate)}<br /><span className="text-xs text-navy-400">{a.preferredTime}</span></td>
                      <td className="px-5 py-4"><StatusBadge status={a.status} /></td>
                      <td className="px-5 py-4 text-right">
                        <Button size="sm" variant="secondary" onClick={() => setSelectedId(a.id)}>Review</Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {/* Mobile list */}
            <ul className="divide-y divide-navy-100 md:hidden">
              {visible.map((a) => (
                <li key={a.id}>
                  <button type="button" onClick={() => setSelectedId(a.id)} className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left hover:bg-navy-50/40">
                    <span className="min-w-0">
                      <span className="block truncate font-medium text-navy-900">{a.fullName}</span>
                      <span className="block truncate text-xs text-navy-400">{a.department} · <span className="font-mono">{a.id}</span></span>
                      <span className="mt-2 block"><StatusBadge status={a.status} /></span>
                    </span>
                    <Icon name="arrowRight" className="shrink-0 text-navy-300" />
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
      </Card>

      {selected && <ReviewDialog app={selected} onClose={() => setSelectedId(null)} onDone={setFlash} />}

      <Modal
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        title="Reset all data?"
        subtitle="This clears every application and onboarding progress stored in this browser."
        footer={
          <>
            <Button variant="secondary" onClick={() => setConfirmReset(false)}>Cancel</Button>
            <Button
              variant="danger"
              icon="trash"
              onClick={() => {
                resetAllData();
                setConfirmReset(false);
              }}
            >
              Reset everything
            </Button>
          </>
        }
      >
        <p className="text-sm text-navy-600">This cannot be undone. You will also be signed out of the admin console.</p>
      </Modal>
    </div>
  );
}

function ReviewDialog({ app, onClose, onDone }: { app: Application; onClose: () => void; onDone: (msg: string) => void }) {
  const { approveInterview, rejectInterview, setStatus, updateInterview, setJoiningDate, deleteApplication } = usePortal();
  const [tab, setTab] = useState<'details' | 'interview' | 'status'>('details');
  const [preview, setPreview] = useState(false);
  const [interview, setInterview] = useState<InterviewDetails>(
    app.interview ?? {
      date: app.preferredDate >= todayISO() ? app.preferredDate : todayISO(),
      time: app.preferredTime,
      mode: 'In-person',
      instructions: '',
    },
  );
  const [iErrors, setIErrors] = useState<{ date?: string; time?: string }>({});
  const [status, setStatusValue] = useState<ApplicationStatus>(app.status);
  const [note, setNote] = useState('');
  const [rejectNote, setRejectNote] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const progress = getStageAccess(app);

  const validInterview = () => {
    const e: typeof iErrors = {};
    if (!interview.date) e.date = 'Select an interview date.';
    if (!interview.time) e.time = 'Select an interview time.';
    setIErrors(e);
    return !e.date && !e.time;
  };

  const approve = () => {
    if (!validInterview()) return;
    approveInterview(app.id, interview);
    onDone(`Interview approved for ${app.fullName}.`);
    onClose();
  };

  const saveInterview = () => {
    if (!validInterview()) return;
    updateInterview(app.id, interview);
    onDone('Interview details updated.');
  };

  const isApproved = ['Interview Approved', 'Interview Completed', 'Selected'].includes(app.status);
  const tabs = [
    { key: 'details', label: 'Candidate' },
    { key: 'interview', label: 'Interview decision' },
    { key: 'status', label: 'Status & onboarding' },
  ] as const;

  return (
    <Modal open onClose={onClose} title={app.fullName} subtitle={`${app.id} · ${app.department}`} size="xl">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <StatusBadge status={app.status} />
        <div role="tablist" aria-label="Review sections" className="inline-flex rounded-full bg-navy-50 p-1">
          {tabs.map((t) => (
            <button
              key={t.key}
              role="tab"
              type="button"
              aria-selected={tab === t.key}
              onClick={() => setTab(t.key)}
              className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${tab === t.key ? 'bg-white text-navy-900 shadow-sm' : 'text-navy-500 hover:text-navy-900'}`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {tab === 'details' && (
        <div className="space-y-5">
          <dl className="grid gap-x-6 gap-y-4 rounded-xl border border-navy-100 p-5 text-sm sm:grid-cols-2">
            {[
              ['Mobile', app.mobile],
              ['Email', app.email],
              ['Location', `${app.city}, ${app.state}`],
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
              <Button icon="check" onClick={saveInterview}>Save interview details</Button>
            ) : (
              <Button variant="success" icon="check" onClick={approve}>Approve interview</Button>
            )}
          </div>

          {!isApproved && app.status !== 'Interview Rejected' && (
            <div className="rounded-xl border border-red-100 bg-red-50/40 p-5">
              <p className="text-sm font-semibold text-navy-900">Reject interview request</p>
              <TextField
                label="Reason (internal, optional)"
                wrapperClassName="mt-3"
                placeholder="e.g. Profile does not match current openings"
                value={rejectNote}
                onChange={(e) => setRejectNote(e.target.value)}
              />
              <div className="mt-3 flex justify-end">
                <Button
                  variant="danger"
                  icon="close"
                  onClick={() => {
                    rejectInterview(app.id, rejectNote);
                    onDone(`Interview request rejected for ${app.fullName}.`);
                    onClose();
                  }}
                >
                  Reject interview
                </Button>
              </div>
            </div>
          )}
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
              disabled={status === app.status && !note.trim()}
              onClick={() => {
                setStatus(app.id, status, note);
                setNote('');
                onDone(`Status updated to “${status}”.`);
              }}
            >
              Update status
            </Button>
          </div>
          {status === 'Interview Approved' && !app.interview && (
            <Notice tone="info">Tip: use the Interview decision tab to approve with a date, time and instructions.</Notice>
          )}

          <div className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end">
            <TextField
              label="Joining date"
              type="date"
              value={app.joiningDate}
              onChange={(e) => setJoiningDate(app.id, e.target.value)}
              hint="Shown on the candidate's Joining page. Leave empty to show “To be confirmed”."
            />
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
                <span className="text-sm text-red-700">Delete this application permanently?</span>
                <Button
                  size="sm"
                  variant="danger"
                  onClick={() => {
                    deleteApplication(app.id);
                    onDone('Application deleted.');
                    onClose();
                  }}
                >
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

      {app.resume && <ResumePreview open={preview} onClose={() => setPreview(false)} file={app.resume} />}
    </Modal>
  );
}
