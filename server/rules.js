import { readFileSync } from 'node:fs';

export const onboarding = JSON.parse(readFileSync(new URL('../shared/onboarding.json', import.meta.url), 'utf8'));

export const LESSON_IDS = onboarding.lessons.map((l) => l.id);
export const DOCUMENT_IDS = [
  ...onboarding.documents.filter((d) => d.id !== onboarding.joiningLetterId).map((d) => d.id),
  onboarding.joiningLetterId,
];

/** Mirrors src/lib/progress.ts so the server is the authority on stage access. */
export function stageAccess(app) {
  const interviewApproved = onboarding.onboardingEligible.includes(app.status);
  const completed = app.training.completedLessons.filter((id) => LESSON_IDS.includes(id)).length;
  const trainingComplete = interviewApproved && app.training.unlocked && completed >= LESSON_IDS.length;
  const signed = DOCUMENT_IDS.filter((id) => app.documents.signatures[id]).length;
  const documentsApproved = !!app.approvals?.documents;
  const documentsAllowed = trainingComplete && documentsApproved;
  const documentsUnlocked = documentsAllowed && app.documents.unlocked;
  const documentsComplete = documentsUnlocked && signed === DOCUMENT_IDS.length;
  return {
    interviewApproved,
    trainingUnlocked: interviewApproved && app.training.unlocked,
    trainingComplete,
    documentsApproved,
    documentsAllowed,
    documentsUnlocked,
    documentsComplete,
    joiningUnlocked: documentsComplete && !!app.approvals?.joining,
  };
}

const MOBILE_RE = /^[6-9]\d{9}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const NAME_RE = /^[A-Za-z][A-Za-z .'-]*$/;

export function normaliseMobile(v) {
  const d = String(v || '').replace(/\D/g, '');
  if (d.length === 12 && d.startsWith('91')) return d.slice(2);
  if (d.length === 11 && d.startsWith('0')) return d.slice(1);
  return d;
}

const todayISO = () => {
  const d = new Date();
  // Interview dates are in India Standard Time.
  return new Date(d.getTime() + 330 * 60000).toISOString().slice(0, 10);
};

/** Server-side validation of the application form. Returns { value } or { errors }. */
export function validateApplication(body) {
  const v = {
    fullName: String(body.fullName ?? '').trim().replace(/\s+/g, ' '),
    mobile: normaliseMobile(body.mobile),
    email: String(body.email ?? '').trim().toLowerCase(),
    city: String(body.city ?? '').trim(),
    state: String(body.state ?? '').trim(),
    preferredDate: String(body.preferredDate ?? ''),
    preferredTime: String(body.preferredTime ?? ''),
    department: String(body.department ?? ''),
    program: String(body.program ?? 'Job'),
    internshipDuration: String(body.internshipDuration ?? ''),
    additionalInfo: String(body.additionalInfo ?? '').trim().slice(0, 1000),
  };
  const e = {};
  if (v.fullName.length < 3 || v.fullName.length > 100 || !NAME_RE.test(v.fullName)) e.fullName = 'Enter your full name (letters only).';
  if (!MOBILE_RE.test(v.mobile)) e.mobile = 'Enter a valid 10-digit Indian mobile number.';
  if (!EMAIL_RE.test(v.email) || v.email.length > 200) e.email = 'Enter a valid email address.';
  if (!v.city || v.city.length > 100) e.city = 'Current city is required.';
  if (!v.state || v.state.length > 100) e.state = 'Please select your state.';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v.preferredDate) || v.preferredDate < todayISO()) e.preferredDate = 'Choose a valid future date.';
  else if (new Date(v.preferredDate + 'T00:00:00Z').getUTCDay() === 0) e.preferredDate = 'Interviews are not held on Sundays.';
  if (!onboarding.interviewTimeSlots.includes(v.preferredTime)) e.preferredTime = 'Choose a preferred time slot.';
  if (!onboarding.departments.includes(v.department)) e.department = 'Select a department / role.';
  if (!onboarding.programs.includes(v.program)) e.program = 'Choose job or internship.';
  if (v.program === 'Internship') {
    if (!onboarding.internshipDurations.includes(v.internshipDuration)) e.internshipDuration = 'Choose an internship duration.';
  } else v.internshipDuration = '';
  return Object.keys(e).length ? { errors: e } : { value: v };
}

/** Accepts PDF or DOCX, verified by extension and file signature. */
export function checkResume(file) {
  if (!file) return 'Please upload your resume (PDF or DOCX).';
  const name = file.originalname.toLowerCase();
  const isPdf = name.endsWith('.pdf') && file.buffer.subarray(0, 4).toString() === '%PDF';
  const isDocx = name.endsWith('.docx') && file.buffer[0] === 0x50 && file.buffer[1] === 0x4b;
  if (!isPdf && !isDocx) return 'Please upload a valid PDF or DOCX file.';
  return null;
}
