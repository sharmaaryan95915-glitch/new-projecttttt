import { useEffect, useState, type FormEvent } from 'react';
import { getOrderedDocuments, JOINING_LETTER_ID, type OnboardingDocument } from '../config/portal';
import { usePortal } from '../context/PortalContext';
import { formatDateTime } from '../lib/format';
import { hrefFor } from '../lib/router';
import type { Application } from '../types';
import { AccessCodeGate } from '../components/AccessCodeGate';
import { LockedState } from '../components/LockedState';
import { NoApplication } from '../components/NoApplication';
import { PageBody, PageHeader } from '../components/layout/PageHeader';
import { Button, LinkButton } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { TextField } from '../components/ui/Field';
import { Icon } from '../components/ui/Icon';
import { Modal } from '../components/ui/Modal';
import { Notice } from '../components/ui/Notice';
import { ProgressBar } from '../components/ui/ProgressBar';
import { Pill } from '../components/ui/StatusBadge';

export default function DocumentsPage() {
  const { activeApplication: app, access, unlockDocuments } = usePortal();

  let body;
  if (!app) body = <NoApplication stage="Documents" />;
  else if (!access.interviewApproved)
    body = (
      <LockedState
        title="Documents are locked"
        description="Documents become available after your interview is approved and your training is complete."
        actions={<LinkButton href={hrefFor('application')} variant="secondary">View My Application</LinkButton>}
      />
    );
  else if (!access.trainingComplete)
    body = (
      <LockedState
        icon="graduation"
        title="Complete your training first"
        description={`You have completed ${access.completedLessons} of ${access.totalLessons} training lessons. Finish all lessons to unlock document verification.`}
        actions={<LinkButton href={hrefFor('training')} iconRight="arrowRight">Go to Training</LinkButton>}
      />
    );
  else if (!access.documentsApproved)
    body = (
      <LockedState
        icon="clock"
        title="Waiting for document access approval"
        description={
          <>
            Training complete — well done! The Pay&amp;Serve hiring team now needs to approve document access for application{' '}
            <span className="font-mono text-navy-700">{app.id}</span>. This page updates automatically once it is approved.
          </>
        }
        actions={<LinkButton href={hrefFor('application')} variant="secondary">View My Application</LinkButton>}
      />
    );
  else if (!access.documentsUnlocked)
    body = (
      <AccessCodeGate
        title="Enter Document Access Code"
        description="Document access approved. Enter the document access code provided by the Pay&Serve hiring team to review and sign your joining documents."
        fieldLabel="Document access code"
        buttonLabel="Unlock Documents"
        onSubmit={unlockDocuments}
        candidateName={app.fullName}
      />
    );
  else body = <DocumentDashboard app={app} />;

  return (
    <>
      <PageHeader
        eyebrow="Documents"
        title="Document verification"
        description="Review each onboarding document and sign electronically by typing your full legal name. The Joining Letter is the final document."
      />
      <PageBody>{body}</PageBody>
    </>
  );
}

function DocumentDashboard({ app }: { app: Application }) {
  const { access } = usePortal();
  const docs = getOrderedDocuments();
  const [viewing, setViewing] = useState<OnboardingDocument | null>(null);
  const [signing, setSigning] = useState<OnboardingDocument | null>(null);
  const othersSigned = docs.filter((d) => d.id !== JOINING_LETTER_ID).every((d) => app.documents.signatures[d.id]);

  return (
    <div className="space-y-6">
      <Card className="grid gap-6 p-6 md:grid-cols-[1.3fr_1fr] md:items-center md:p-8">
        <div>
          <p className="text-sm text-navy-500">Signing as</p>
          <p className="mt-1 font-display font-wide text-2xl font-extrabold uppercase text-navy-900">{app.fullName}</p>
          <p className="mt-1 text-sm text-navy-500">{app.department}</p>
        </div>
        <div className="rounded-2xl border border-navy-100 p-5">
          <ProgressBar value={access.documentsPercent} label="Documents signed" />
          <p className="mt-3 text-sm text-navy-500">{access.signedCount} of {access.totalDocuments} documents signed</p>
        </div>
      </Card>

      {access.documentsComplete && (
        <Notice tone="success" title="All documents signed">
          <p>Your onboarding paperwork is complete. The Joining section is now unlocked.</p>
          <a href={hrefFor('joining')} className="mt-2 inline-flex items-center gap-1.5 font-semibold hover:underline">
            Go to Joining <Icon name="arrowRight" size={15} />
          </a>
        </Notice>
      )}

      <Card className="overflow-hidden">
        <ul className="divide-y divide-navy-100">
          {docs.map((doc, i) => {
            const sig = app.documents.signatures[doc.id];
            const isLetter = doc.id === JOINING_LETTER_ID;
            const blocked = isLetter && !othersSigned && !sig;
            return (
              <li key={doc.id} className={`flex flex-col gap-4 p-5 sm:p-6 lg:flex-row lg:items-center lg:justify-between ${isLetter ? 'bg-brand-sky/40' : ''}`}>
                <div className="flex min-w-0 gap-4">
                  <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${sig ? 'bg-emerald-600 text-white' : isLetter ? 'bg-ink text-brand-cyan' : 'bg-navy-50 text-navy-600'}`}>
                    {sig ? <Icon name="check" strokeWidth={2.5} /> : <span className="font-display font-wide text-xs font-black">{String(i + 1).padStart(2, '0')}</span>}
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold text-navy-900">{doc.title}</h3>
                      {isLetter && <span className="rounded-full bg-ink px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white">Final document</span>}
                      <Pill tone={sig ? 'done' : blocked ? 'locked' : 'pending'}>{sig ? 'Signed' : blocked ? 'Locked' : 'Pending'}</Pill>
                    </div>
                    <p className="mt-0.5 text-sm text-navy-500">{doc.description}</p>
                    {sig && (
                      <p className="mt-2 text-xs text-navy-500">
                        Signed by <span className="font-medium text-navy-800">{sig.signedName}</span> · {formatDateTime(sig.signedAt)}
                      </p>
                    )}
                    {blocked && <p className="mt-2 text-xs text-navy-500">Sign all other documents to unlock the Joining Letter.</p>}
                  </div>
                </div>
                <div className="flex shrink-0 gap-2 pl-[60px] lg:pl-0">
                  <Button size="sm" variant="secondary" icon="eye" onClick={() => setViewing(doc)}>View Document</Button>
                  {!sig && (
                    <Button size="sm" icon="pen" onClick={() => setSigning(doc)} disabled={blocked}>
                      Accept &amp; Sign
                    </Button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </Card>

      <Notice tone="neutral" title="About electronic signatures in this prototype">
        Your typed-name signature, the date and time, and your IP address are recorded securely with the Pay&Serve hiring team.
      </Notice>

      <DocumentViewer
        doc={viewing}
        onClose={() => setViewing(null)}
        signedAt={viewing ? app.documents.signatures[viewing.id]?.signedAt : undefined}
        onSign={
          viewing && !app.documents.signatures[viewing.id] && !(viewing.id === JOINING_LETTER_ID && !othersSigned)
            ? () => {
                setSigning(viewing);
                setViewing(null);
              }
            : undefined
        }
      />
      <SignDialog key={signing?.id ?? 'none'} doc={signing} app={app} onClose={() => setSigning(null)} />
    </div>
  );
}

function DocumentViewer({ doc, onClose, onSign, signedAt }: { doc: OnboardingDocument | null; onClose: () => void; onSign?: () => void; signedAt?: string }) {
  return (
    <Modal
      open={!!doc}
      onClose={onClose}
      title={doc?.title ?? ''}
      subtitle={signedAt ? `Signed ${formatDateTime(signedAt)}` : 'Pending signature'}
      size="xl"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Close</Button>
          {onSign && <Button icon="pen" onClick={onSign}>Accept &amp; Sign</Button>}
        </>
      }
    >
      {doc?.fileUrl ? (
        <iframe src={doc.fileUrl} title={doc.title} className="h-[65vh] w-full rounded-xl border border-navy-100" />
      ) : (
        <div className="rounded-xl border border-navy-100 bg-surface">
          <div className="flex items-center justify-between border-b border-navy-100 px-6 py-4">
            <img src="./logo.png" alt="Pay&Serve" className="h-8 w-8" />
            <span className="text-xs font-medium uppercase tracking-[0.14em] text-navy-400">Placeholder</span>
          </div>
          <div className="px-6 py-10 sm:px-10">
            <p className="font-display font-wide text-xl font-extrabold uppercase text-navy-900">{doc?.title}</p>
            <div className="mt-6 space-y-3" aria-hidden="true">
              {[100, 92, 96, 70, 0, 100, 88, 94, 60].map((w, i) => (w ? <div key={i} className="h-2.5 rounded-full bg-navy-100" style={{ width: `${w}%` }} /> : <div key={i} className="h-3" />))}
            </div>
            <Notice tone="info" className="mt-8" title="Document content pending">
              The official document will be provided by Pay&Serve HR and displayed here. No legal content has been added to this prototype.
            </Notice>
          </div>
        </div>
      )}
    </Modal>
  );
}

function SignDialog({ doc, app, onClose }: { doc: OnboardingDocument | null; app: Application; onClose: () => void }) {
  const { signDocument } = usePortal();
  const [name, setName] = useState('');
  const [agree, setAgree] = useState(false);
  const [error, setError] = useState<string | undefined>();
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    if (!doc) return;
    const t = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(t);
  }, [doc]);

  const [busy, setBusy] = useState(false);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    if (!agree) return setError('Please confirm that you have read and accept this document.');
    if (!name.trim()) return setError('Type your full legal name to sign.');
    setBusy(true);
    const res = await signDocument(doc!.id, name);
    setBusy(false);
    if (!res.ok) return setError(res.error);
    onClose();
  };

  return (
    <Modal open={!!doc} onClose={onClose} title={`Accept & Sign`} subtitle={doc?.title} size="md">
      <form onSubmit={submit} noValidate className="space-y-5">
        <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-navy-100 p-4 text-sm text-navy-700">
          <input
            type="checkbox"
            checked={agree}
            onChange={(e) => {
              setAgree(e.target.checked);
              setError(undefined);
            }}
            className="mt-0.5 h-4 w-4 shrink-0 rounded-sm border-navy-300 text-brand-blue focus:ring-brand-blue"
          />
          <span>I have read and accept the <strong>{doc?.title}</strong>.</span>
        </label>

        <TextField
          label="Full legal name (electronic signature)"
          name="signature"
          required
          autoComplete="off"
          placeholder={app.fullName}
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            setError(undefined);
          }}
          hint={`Must match the name on your application: ${app.fullName}`}
        />

        <div className="rounded-xl border border-dashed border-navy-200 bg-navy-50/50 px-5 py-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-navy-400">Signature preview</p>
          <p className="mt-2 min-h-[40px] border-b border-navy-300 pb-1 font-serif text-2xl italic text-navy-900">{name || ' '}</p>
          <p className="mt-2 text-xs text-navy-500">Date & time: {formatDateTime(now.toISOString())}</p>
        </div>

        {error && <Notice tone="error">{error}</Notice>}

        <p className="text-xs text-navy-400">By signing, you confirm you have read and accept this document.</p>

        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" icon="pen" disabled={busy}>{busy ? 'Signing…' : 'Sign Document'}</Button>
        </div>
      </form>
    </Modal>
  );
}
