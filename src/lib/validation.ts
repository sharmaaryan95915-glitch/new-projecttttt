import { DEPARTMENTS } from '../config/portal';
import { todayISO } from './format';

export type FieldErrors<T extends string> = Partial<Record<T, string>>;

export const MAX_RESUME_BYTES = 5 * 1024 * 1024;
export const ACCEPTED_RESUME_EXT = ['.pdf', '.docx'];
export const ACCEPTED_RESUME_MIME = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Indian mobile number: 10 digits starting 6-9, optional +91 / 0 prefix. */
export function normaliseMobile(value: string): string {
  const digits = value.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith('0')) return digits.slice(1);
  return digits;
}

export function isValidMobile(value: string): boolean {
  return /^[6-9]\d{9}$/.test(normaliseMobile(value));
}

export function isValidEmail(value: string): boolean {
  return EMAIL_RE.test(value.trim());
}

export function validateResume(file: File): string | null {
  const name = file.name.toLowerCase();
  const okExt = ACCEPTED_RESUME_EXT.some((ext) => name.endsWith(ext));
  if (!okExt) return 'Please upload a PDF or DOCX file.';
  if (file.size > MAX_RESUME_BYTES) return 'File is larger than 5 MB.';
  if (file.size === 0) return 'The selected file is empty.';
  return null;
}

export type ApplicationField =
  | 'fullName'
  | 'mobile'
  | 'email'
  | 'city'
  | 'state'
  | 'preferredDate'
  | 'preferredTime'
  | 'department'
  | 'program'
  | 'internshipDuration'
  | 'resume'
  | 'consent';

export interface ApplicationFormValues {
  fullName: string;
  mobile: string;
  email: string;
  city: string;
  state: string;
  preferredDate: string;
  preferredTime: string;
  department: string;
  program: 'Job' | 'Internship';
  internshipDuration: string;
  resume: File | null;
  additionalInfo: string;
  consent: boolean;
}

export function validateApplication(v: ApplicationFormValues): FieldErrors<ApplicationField> {
  const e: FieldErrors<ApplicationField> = {};
  const name = v.fullName.trim();
  if (!name) e.fullName = 'Full name is required.';
  else if (name.length < 3) e.fullName = 'Please enter your full name.';
  else if (!/^[A-Za-z][A-Za-z .'-]*$/.test(name)) e.fullName = 'Use letters, spaces, dots or hyphens only.';

  if (!v.mobile.trim()) e.mobile = 'Mobile number is required.';
  else if (!isValidMobile(v.mobile)) e.mobile = 'Enter a valid 10-digit Indian mobile number.';

  if (!v.email.trim()) e.email = 'Email address is required.';
  else if (!isValidEmail(v.email)) e.email = 'Enter a valid email address.';

  if (!v.city.trim()) e.city = 'Current city is required.';
  if (!v.state) e.state = 'Please select your state.';
  if (v.program === 'Internship' && !v.internshipDuration) e.internshipDuration = 'Choose an internship duration.';

  if (!v.preferredDate) e.preferredDate = 'Choose a preferred interview date.';
  else if (v.preferredDate < todayISO()) e.preferredDate = 'Date cannot be in the past.';
  else if (new Date(v.preferredDate + 'T00:00:00').getDay() === 0) e.preferredDate = 'Interviews are not held on Sundays.';

  if (!v.preferredTime) e.preferredTime = 'Choose a preferred time slot.';
  if (!v.department || !(DEPARTMENTS as readonly string[]).includes(v.department)) e.department = 'Select a department / role.';

  if (!v.resume) e.resume = 'Please upload your resume (PDF or DOCX).';
  else {
    const err = validateResume(v.resume);
    if (err) e.resume = err;
  }

  if (!v.consent) e.consent = 'Please confirm the declaration to continue.';
  return e;
}
