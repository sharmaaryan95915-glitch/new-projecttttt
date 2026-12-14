/**
 * Pay&Serve portal configuration.
 *
 * Everything you are expected to change lives in this file:
 *  - access codes for the Training and Documents sections
 *  - background video sources
 *  - training lessons (video URLs / files)
 *  - onboarding document list
 *
 * NOTE: This is a frontend-only prototype. Codes defined here ship to the
 * browser and are NOT secure. Replace with server-side verification when a
 * backend is introduced (see src/lib/api.ts).
 */

export const BRAND = {
  name: 'Pay&Serve',
  tagline: 'A Unique Service Platform.',
  legalName: 'Prabhay Servico Infotech Solutions Private Limited',
} as const;

/** Placeholder access codes — replace with the real codes when provided. */
export const ACCESS_CODES = {
  training: 'TRAIN-2026',
  documents: 'DOCS-2026',
  /** Demo passcode for the Recruitment Admin screen (prototype only). */
  admin: 'ADMIN-2026',
} as const;

export interface VideoSource {
  /** Video URL or path to a file in /public (e.g. "/videos/hero.mp4"). Leave empty to use the fallback. */
  src: string;
  /** Optional poster image shown while the video loads or if it fails. */
  poster?: string;
}

/**
 * Background videos. Drop files into /public/videos and reference them here,
 * e.g. { src: '/videos/hero.mp4', poster: '/videos/hero-poster.jpg' }.
 * Videos are always autoplay, muted, looped and playsInline.
 */
export const BACKGROUND_VIDEOS: Record<'hero' | 'interview', VideoSource> = {
  hero: { src: '', poster: '' },
  interview: { src: '', poster: '' },
};

export const DEPARTMENTS = [
  'Operations Team',
  'Marketing & Digital Branding',
  'Telecaller / Calling Executive',
  'Human Resources (HR)',
] as const;
export type Department = (typeof DEPARTMENTS)[number];

export interface TrainingLesson {
  id: string;
  title: string;
  description: string;
  /** Estimated duration label, e.g. "12 min". */
  duration: string;
  /** Hosted video URL (mp4/webm) or a YouTube/Vimeo embed URL. Leave empty until provided. */
  videoUrl: string;
  /** Path to a local video file in /public, e.g. "/videos/training/lesson-1.mp4". */
  videoFile: string;
}

/** Training lessons — video slots intentionally left empty until videos are provided. */
export const TRAINING_LESSONS: TrainingLesson[] = [
  {
    id: 'lesson-1',
    title: 'Lesson 1 · Welcome to Pay&Serve',
    description: 'Introduction session. Video content will be added by the Pay&Serve team.',
    duration: '—',
    videoUrl: '',
    videoFile: '',
  },
  {
    id: 'lesson-2',
    title: 'Lesson 2 · Department Orientation',
    description: 'Orientation for your assigned department. Video content will be added.',
    duration: '—',
    videoUrl: '',
    videoFile: '',
  },
  {
    id: 'lesson-3',
    title: 'Lesson 3 · Tools & Workflow',
    description: 'Overview of daily tools and workflow. Video content will be added.',
    duration: '—',
    videoUrl: '',
    videoFile: '',
  },
  {
    id: 'lesson-4',
    title: 'Lesson 4 · Standards & Conduct',
    description: 'Service standards and workplace conduct. Video content will be added.',
    duration: '—',
    videoUrl: '',
    videoFile: '',
  },
];

export interface OnboardingDocument {
  id: string;
  title: string;
  description: string;
  /** URL or /public path to the actual document (PDF). Leave empty until provided. */
  fileUrl: string;
}

/**
 * Onboarding documents. The Joining Letter is always rendered last regardless
 * of its position here (see getOrderedDocuments).
 */
export const ONBOARDING_DOCUMENTS: OnboardingDocument[] = [
  { id: 'candidate-info', title: 'Candidate Information Form', description: 'Personal and contact details on record.', fileUrl: '' },
  { id: 'identity', title: 'Identity Verification Document', description: 'Declaration for identity verification.', fileUrl: '' },
  { id: 'employee-info', title: 'Employee Information Form', description: 'Employment and payroll related information.', fileUrl: '' },
  { id: 'policies', title: 'Company Policies & Guidelines', description: 'Acknowledgement of company policies.', fileUrl: '' },
  { id: 'confidentiality', title: 'Confidentiality Agreement', description: 'Non-disclosure and data confidentiality terms.', fileUrl: '' },
  { id: 'other', title: 'Other Joining Documents', description: 'Additional joining formalities.', fileUrl: '' },
  { id: 'joining-letter', title: 'Joining Letter', description: 'Final document — your official joining letter.', fileUrl: '' },
];

export const JOINING_LETTER_ID = 'joining-letter';

export function getOrderedDocuments(): OnboardingDocument[] {
  const rest = ONBOARDING_DOCUMENTS.filter((d) => d.id !== JOINING_LETTER_ID);
  const letter = ONBOARDING_DOCUMENTS.find((d) => d.id === JOINING_LETTER_ID);
  return letter ? [...rest, letter] : rest;
}

/** Joining date placeholder shown on the Joining screen until HR sets it. */
export const DEFAULT_JOINING_DATE_LABEL = 'To be confirmed by HR';

export const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Goa', 'Gujarat', 'Haryana',
  'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur',
  'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana',
  'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal', 'Andaman and Nicobar Islands', 'Chandigarh',
  'Dadra and Nagar Haveli and Daman and Diu', 'Delhi', 'Jammu and Kashmir', 'Ladakh', 'Lakshadweep', 'Puducherry',
];

export const INTERVIEW_TIME_SLOTS = [
  '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM', '12:00 PM', '12:30 PM',
  '02:00 PM', '02:30 PM', '03:00 PM', '03:30 PM', '04:00 PM', '04:30 PM', '05:00 PM',
];
