import { useEffect, useRef, useState, type ChangeEvent, type DragEvent, type FormEvent } from 'react';
import { BACKGROUND_VIDEOS, DEPARTMENTS, INDIAN_STATES, INTERNSHIP_DURATIONS, INTERVIEW_TIME_SLOTS } from '../config/portal';
import { usePortal } from '../context/PortalContext';
import { formatDate, formatFileSize, todayISO } from '../lib/format';
import { hrefFor } from '../lib/router';
import {
  ACCEPTED_RESUME_EXT,
  normaliseMobile,
  validateApplication,
  validateResume,
  type ApplicationField,
  type ApplicationFormValues,
  type FieldErrors,
} from '../lib/validation';
import type { Application } from '../types';
import { BackgroundVideo } from '../components/ui/BackgroundVideo';
import { Button, LinkButton } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { SelectField, TextAreaField, TextField, FieldShell } from '../components/ui/Field';
import { Icon } from '../components/ui/Icon';
import { Notice } from '../components/ui/Notice';
import { PageBody } from '../components/layout/PageHeader';
import { ResumePreview } from '../components/ResumePreview';


function hashParams() {
  const q = window.location.hash.split('?')[1];
  return new URLSearchParams(q ?? '');
}

function deptFromHash(): string {
  const d = hashParams().get('dept');
  return d && (DEPARTMENTS as readonly string[]).includes(d) ? d : '';
}

function programFromHash(): 'Job' | 'Internship' {
  return hashParams().get('type') === 'internship' ? 'Internship' : 'Job';
}

const EMPTY: ApplicationFormValues = {
  fullName: '',
  mobile: '',
  email: '',
  city: '',
  state: '',
  preferredDate: '',
  preferredTime: '',
  department: '',
  program: 'Job',
  internshipDuration: '',
  resume: null,
  additionalInfo: '',
  consent: false,
};

const FIELD_ORDER: ApplicationField[] = ['program', 'internshipDuration', 'fullName', 'mobile', 'email', 'city', 'state', 'preferredDate', 'preferredTime', 'department', 'resume', 'consent'];

export default function SchedulePage() {
  const { submitApplication } = usePortal();
  const [values, setValues] = useState<ApplicationFormValues>(() => ({ ...EMPTY, department: deptFromHash(), program: programFromHash() }));
  const [errors, setErrors] = useState<FieldErrors<ApplicationField>>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<Application | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    const onHash = () => {
      const d = deptFromHash();
      if (d) setValues((v) => ({ ...v, department: d }));
      if (hashParams().get('type') === 'internship') setValues((v) => ({ ...v, program: 'Internship' }));
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const set = <K extends keyof ApplicationFormValues>(key: K, value: ApplicationFormValues[K]) => {
    setValues((v) => ({ ...v, [key]: value }));
    if (errors[key as ApplicationField]) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const text = (key: keyof ApplicationFormValues) => (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    set(key, e.target.value as never);

  const blurValidate = (key: ApplicationField) => () => {
    const all = validateApplication(values);
    setErrors((e) => ({ ...e, [key]: all[key] }));
  };

  const pickFile = (file: File | undefined | null) => {
    if (!file) return;
    const err = validateResume(file);
    if (err) {
      setErrors((e) => ({ ...e, resume: err }));
      set('resume', null);
      return;
    }
    set('resume', file);
    setErrors((e) => ({ ...e, resume: undefined }));
  };

  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragOver(false);
    pickFile(e.dataTransfer.files?.[0]);
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const errs = validateApplication(values);
    setErrors(errs);
    const firstBad = FIELD_ORDER.find((k) => errs[k]);
    if (firstBad) {
      const el = formRef.current?.querySelector<HTMLElement>(`[name="${firstBad}"]`);
      el?.focus();
      el?.scrollIntoView({ block: 'center', behavior: 'smooth' });
      return;
    }
    setSubmitting(true);
    setServerError(null);
    const form = new FormData();
    form.append('fullName', values.fullName.trim().replace(/\s+/g, ' '));
    form.append('mobile', normaliseMobile(values.mobile));
    form.append('email', values.email.trim().toLowerCase());
    form.append('city', values.city.trim());
    form.append('state', values.state);
    form.append('preferredDate', values.preferredDate);
    form.append('preferredTime', values.preferredTime);
    form.append('department', values.department);
    form.append('program', values.program);
    form.append('internshipDuration', values.program === 'Internship' ? values.internshipDuration : '');
    form.append('additionalInfo', values.additionalInfo.trim());
    form.append('consent', String(values.consent));
    form.append('resume', values.resume!);
    const res = await submitApplication(form);
    setSubmitting(false);
    if (res.ok && res.application) {
      setSubmitted(res.application);
      window.scrollTo({ top: 0 });
    } else if (!res.ok) {
      setServerError(res.error);
      if (res.fields) setErrors(res.fields as FieldErrors<ApplicationField>);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const resetForm = () => {
    setValues(EMPTY);
    setErrors({});
    setSubmitted(null);
    if (fileInput.current) fileInput.current.value = '';
  };

  const errorCount = Object.values(errors).filter(Boolean).length;

  return (
    <>
      {/* Interview introduction banner with optional background video */}
      <section className="stay-dark relative isolate overflow-hidden text-white">
        <BackgroundVideo source={BACKGROUND_VIDEOS.interview} />
        <div className="relative mx-auto max-w-page px-5 pb-14 pt-14 lg:px-8 lg:pb-16 lg:pt-20">
          <p className="mb-4 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-brand-cyan">
            <span className="h-px w-6 bg-brand-cyan" aria-hidden="true" />
            Schedule Interview
          </p>
          <h1 className="font-display font-wide text-[34px] font-black uppercase leading-[0.95] tracking-tight sm:text-5xl lg:text-[62px]">
            Request your
            <br />
            interview
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-white/70 sm:text-lg">
            Share your details and preferred slot. The hiring team will review your request and confirm the interview schedule.
          </p>
        </div>
      </section>

      <PageBody>
        {submitted ? (
          <SubmissionSuccess app={submitted} onNew={resetForm} />
        ) : (
          <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
            <form ref={formRef} onSubmit={onSubmit} noValidate aria-describedby="form-note">
              {serverError && <Notice tone="error" title={serverError} className="mb-6" />}
              {!serverError && errorCount > 0 && (
                <Notice tone="error" title={`Please fix ${errorCount} field${errorCount > 1 ? 's' : ''} before submitting.`} className="mb-6" />
              )}

              <Card className="mb-6">
                <SectionTitle n="01" title="What are you applying for?" />
                <div className="px-6 pb-6">
                  <div role="radiogroup" aria-label="Programme" className="grid gap-3 sm:grid-cols-2">
                    {([
                      { v: 'Job', t: 'Job', d: 'Full-time role with the Pay&Serve team.', icon: 'briefcase' },
                      { v: 'Internship', t: 'Internship', d: 'Real corporate office experience with a certificate.', icon: 'graduation' },
                    ] as const).map((o) => {
                      const on = values.program === o.v;
                      return (
                        <button
                          key={o.v}
                          type="button"
                          role="radio"
                          aria-checked={on}
                          onClick={() => set('program', o.v)}
                          className={`flex items-start gap-3 rounded-2xl border p-4 text-left transition-all focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-brand-cyan ${
                            on ? 'border-brand-blue bg-brand-sky shadow-[0_0_0_3px_rgba(47,110,246,0.15)]' : 'border-navy-100 hover:border-navy-200 hover:bg-navy-50'
                          }`}
                        >
                          <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${on ? 'bg-brand-blue text-white' : 'bg-navy-50 text-navy-500'}`}>
                            <Icon name={o.icon} size={19} />
                          </span>
                          <span className="flex-1">
                            <span className="flex items-center justify-between font-semibold text-navy-900">
                              {o.t}
                              <span className={`grid h-5 w-5 place-items-center rounded-full border-2 ${on ? 'border-brand-blue bg-brand-blue text-white' : 'border-navy-200'}`}>
                                {on && <Icon name="check" size={11} strokeWidth={3} />}
                              </span>
                            </span>
                            <span className="mt-0.5 block text-sm text-navy-500">{o.d}</span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  {values.program === 'Internship' && (
                    <SelectField
                      label="Internship duration"
                      name="internshipDuration"
                      required
                      wrapperClassName="mt-5 sm:max-w-xs"
                      value={values.internshipDuration}
                      onChange={text('internshipDuration')}
                      onBlur={blurValidate('internshipDuration')}
                      error={errors.internshipDuration}
                    >
                      <option value="">Choose a duration</option>
                      {INTERNSHIP_DURATIONS.map((d) => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </SelectField>
                  )}
                </div>
              </Card>

              <Card className="mb-6">
                <SectionTitle n="02" title="Personal details" />
                <div className="grid gap-5 px-6 pb-6 sm:grid-cols-2">
                  <TextField label="Full Name" name="fullName" required autoComplete="name" placeholder="As per government ID" value={values.fullName} onChange={text('fullName')} onBlur={blurValidate('fullName')} error={errors.fullName} wrapperClassName="sm:col-span-2" />
                  <TextField label="Mobile Number" name="mobile" required type="tel" inputMode="tel" autoComplete="tel" placeholder="10-digit mobile number" value={values.mobile} onChange={text('mobile')} onBlur={blurValidate('mobile')} error={errors.mobile} hint="Indian mobile number, e.g. 98XXXXXXXX" maxLength={16} />
                  <TextField label="Email Address" name="email" required type="email" autoComplete="email" placeholder="name@example.com" value={values.email} onChange={text('email')} onBlur={blurValidate('email')} error={errors.email} />
                  <TextField label="Current Location / City" name="city" required autoComplete="address-level2" placeholder="e.g. Lucknow" value={values.city} onChange={text('city')} onBlur={blurValidate('city')} error={errors.city} />
                  <SelectField label="State" name="state" required value={values.state} onChange={text('state')} onBlur={blurValidate('state')} error={errors.state}>
                    <option value="">Select state / UT</option>
                    {INDIAN_STATES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </SelectField>
                </div>
              </Card>

              <Card className="mb-6">
                <SectionTitle n="03" title="Interview preference" />
                <div className="grid gap-5 px-6 pb-6 sm:grid-cols-2">
                  <TextField label="Preferred Interview Date" name="preferredDate" required type="date" min={todayISO()} value={values.preferredDate} onChange={text('preferredDate')} onBlur={blurValidate('preferredDate')} error={errors.preferredDate} hint="Monday to Saturday" />
                  <SelectField label="Preferred Interview Time" name="preferredTime" required value={values.preferredTime} onChange={text('preferredTime')} onBlur={blurValidate('preferredTime')} error={errors.preferredTime}>
                    <option value="">Select a time slot</option>
                    {INTERVIEW_TIME_SLOTS.map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </SelectField>
                  <SelectField label={values.program === 'Internship' ? 'Select Internship Track / Department' : 'Select Department / Job Role'} name="department" required value={values.department} onChange={text('department')} onBlur={blurValidate('department')} error={errors.department} wrapperClassName="sm:col-span-2">
                    <option value="">Choose a department</option>
                    {DEPARTMENTS.map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </SelectField>
                </div>
              </Card>

              <Card className="mb-6">
                <SectionTitle n="04" title="Resume & additional information" />
                <div className="grid gap-5 px-6 pb-6">
                  <FieldShell label="Upload Resume / CV" required error={errors.resume} hint="PDF or DOCX, maximum 5 MB.">
                    {({ id, describedBy, invalid }) => (
                      <div
                        onDragOver={(e) => {
                          e.preventDefault();
                          setDragOver(true);
                        }}
                        onDragLeave={() => setDragOver(false)}
                        onDrop={onDrop}
                        className={`rounded-xl border-2 border-dashed p-5 transition-colors ${
                          invalid ? 'border-red-300 bg-red-50/40' : dragOver ? 'border-brand-blue bg-brand-sky' : 'border-navy-200 bg-navy-50/40'
                        }`}
                      >
                        <input
                          ref={fileInput}
                          id={id}
                          name="resume"
                          type="file"
                          accept={[...ACCEPTED_RESUME_EXT, '.pdf,application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'].join(',')}
                          className="sr-only"
                          aria-describedby={describedBy}
                          aria-invalid={invalid}
                          onChange={(e) => pickFile(e.target.files?.[0])}
                        />
                        {values.resume ? (
                          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                            <div className="flex min-w-0 items-center gap-3">
                              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-surface text-brand-blue ring-1 ring-navy-100">
                                <Icon name="file" size={20} />
                              </span>
                              <div className="min-w-0">
                                <p className="truncate text-sm font-medium text-navy-900">{values.resume.name}</p>
                                <p className="text-xs text-navy-400">
                                  {formatFileSize(values.resume.size)} · {values.resume.name.toLowerCase().endsWith('.pdf') ? 'PDF' : 'DOCX'}
                                </p>
                              </div>
                            </div>
                            <div className="flex flex-wrap gap-2">
                              <Button size="sm" variant="secondary" icon="eye" onClick={() => setPreviewOpen(true)}>Preview</Button>
                              <Button size="sm" variant="secondary" onClick={() => fileInput.current?.click()}>Replace</Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                icon="trash"
                                aria-label="Remove resume"
                                onClick={() => {
                                  set('resume', null);
                                  if (fileInput.current) fileInput.current.value = '';
                                }}
                              >
                                Remove
                              </Button>
                            </div>
                          </div>
                        ) : (
                          <div className="flex flex-col items-center py-4 text-center">
                            <span className="grid h-12 w-12 place-items-center rounded-full bg-surface text-brand-blue ring-1 ring-navy-100">
                              <Icon name="upload" size={20} />
                            </span>
                            <p className="mt-3 text-sm text-navy-700">
                              <button type="button" className="font-semibold text-brand-blue hover:underline focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-brand-cyan" onClick={() => fileInput.current?.click()}>
                                Choose a file
                              </button>{' '}
                              or drag and drop it here
                            </p>
                          </div>
                        )}
                      </div>
                    )}
                  </FieldShell>

                  <TextAreaField
                    label="Additional Information"
                    name="additionalInfo"
                    placeholder="Experience, languages, availability, or anything else you'd like us to know (optional)"
                    value={values.additionalInfo}
                    onChange={text('additionalInfo')}
                    maxLength={1000}
                    hint={`${values.additionalInfo.length}/1000 characters`}
                  />

                  <div>
                    <label className="flex cursor-pointer items-start gap-3 text-sm text-navy-700">
                      <input
                        type="checkbox"
                        name="consent"
                        checked={values.consent}
                        onChange={(e) => set('consent', e.target.checked)}
                        className="mt-0.5 h-4 w-4 shrink-0 rounded-sm border-navy-300 text-brand-blue focus:ring-brand-blue"
                        aria-invalid={!!errors.consent}
                      />
                      <span>
                        I confirm the information above is accurate, and I understand that submitting this application <strong>does not mean my interview is approved</strong>.
                      </span>
                    </label>
                    {errors.consent && <p role="alert" className="mt-1.5 pl-7 text-xs font-medium text-red-600">{errors.consent}</p>}
                  </div>
                </div>
              </Card>

              <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p id="form-note" className="text-xs text-navy-400">Fields marked <span className="text-red-600">*</span> are required.</p>
                <Button type="submit" size="lg" iconRight="arrowRight" disabled={submitting}>
                  {submitting ? 'Submitting…' : 'Submit Application'}
                </Button>
              </div>
            </form>

            <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
              <Notice tone="warning" title="Submission is not approval">
                Submitting this form only records an interview request. Your interview is confirmed only after the hiring team approves it.
              </Notice>
              <Card className="p-5">
                <p className="text-sm font-semibold text-navy-900">After you submit</p>
                <ol className="mt-3 space-y-3 text-sm text-navy-500">
                  {['You receive a temporary reference ID.', 'Track status under My Application.', 'Once approved, your interview details appear there.'].map((t, i) => (
                    <li key={t} className="flex gap-3">
                      <span className="font-display font-wide text-xs font-bold text-brand-blue">0{i + 1}</span>
                      {t}
                    </li>
                  ))}
                </ol>
              </Card>
              <Notice tone="neutral" title="Your data is secure">
                Your personal details and resume are encrypted and stored securely with the Pay&Serve hiring team. Each mobile number and email address can be used for at most 2 applications.
              </Notice>
            </aside>
          </div>
        )}
      </PageBody>

      {values.resume && <ResumePreview open={previewOpen} onClose={() => setPreviewOpen(false)} file={values.resume} />}
    </>
  );
}

function SectionTitle({ n, title }: { n: string; title: string }) {
  return (
    <div className="flex items-center gap-3 px-6 pb-5 pt-6">
      <span className="font-display font-wide text-sm font-black text-brand-blue">{n}</span>
      <h2 className="text-base font-semibold text-navy-900">{title}</h2>
    </div>
  );
}

function SubmissionSuccess({ app, onNew }: { app: Application; onNew: () => void }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(app.id);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };
  return (
    <div className="mx-auto max-w-2xl">
      <Card className="overflow-hidden">
        <div className="border-b border-navy-100 bg-emerald-50/60 px-8 py-8 text-center">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-emerald-600 text-white">
            <Icon name="check" size={26} strokeWidth={2.5} />
          </span>
          <h2 className="mt-5 font-display font-wide text-2xl font-extrabold uppercase text-navy-900">Application received</h2>
          <p className="mt-2 text-navy-500">Thank you, {app.fullName.split(' ')[0]}. Your interview request has been sent to the Pay&Serve hiring team.</p>
        </div>
        <div className="px-8 py-7">
          <p className="text-center text-xs font-semibold uppercase tracking-[0.16em] text-navy-400">Temporary reference ID</p>
          <div className="mt-3 flex items-center justify-center gap-3">
            <span className="font-mono text-2xl font-semibold tracking-wider text-navy-900 sm:text-3xl">{app.id}</span>
            <Button size="sm" variant="secondary" onClick={copy} aria-live="polite">{copied ? 'Copied' : 'Copy'}</Button>
          </div>
          <p className="mt-2 text-center text-xs text-navy-400">Save this ID. You can track your application from any device with this ID and your email or mobile number.</p>

          <dl className="mt-7 grid gap-x-6 gap-y-3 rounded-xl border border-navy-100 p-5 text-sm sm:grid-cols-2">
            <div><dt className="text-navy-400">Applying for</dt><dd className="font-medium text-navy-900">{app.program === 'Internship' ? `Internship · ${app.internshipDuration}` : 'Job'}</dd></div>
            <div><dt className="text-navy-400">Department</dt><dd className="font-medium text-navy-900">{app.department}</dd></div>
            <div><dt className="text-navy-400">Preferred slot</dt><dd className="font-medium text-navy-900">{formatDate(app.preferredDate)} · {app.preferredTime}</dd></div>
            <div><dt className="text-navy-400">Status</dt><dd className="font-medium text-navy-900">{app.status}</dd></div>
            <div><dt className="text-navy-400">Resume</dt><dd className="truncate font-medium text-navy-900">{app.resume?.name}</dd></div>
          </dl>

          <Notice tone="warning" className="mt-5">
            This is not an interview confirmation. Your request will be reviewed, and the status will update under My Application once the hiring team takes action.
          </Notice>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <LinkButton href={hrefFor('application')} iconRight="arrowRight">View My Application</LinkButton>
            <Button variant="secondary" onClick={onNew}>Submit another application</Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
