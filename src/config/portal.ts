/**
 * Pay&Serve portal configuration.
 *
 * - Background videos: below.
 * - Training lessons and onboarding documents: shared/onboarding.json.
 * - Access codes and the admin password: server environment variables
 *   (TRAINING_ACCESS_CODE, DOCUMENTS_ACCESS_CODE, ADMIN_PASSWORD). They are
 *   checked on the server and never shipped to the browser.
 */
import onboarding from '../../shared/onboarding.json';

export const BRAND = {
  name: 'Pay&Serve',
  tagline: 'A Unique Service Platform.',
  legalName: 'Prabhay Servico Infotech Solutions Private Limited',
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

export const DEPARTMENTS = onboarding.departments as unknown as readonly [
  'Operations Team',
  'Marketing & Digital Branding',
  'Telecaller / Calling Executive',
  'Human Resources (HR)',
];
export type Department = (typeof DEPARTMENTS)[number];

export interface TrainingLesson {
  id: string;
  title: string;
  description: string;
  /** Estimated duration label, e.g. "12 min". */
  duration: string;
  /** Hosted video URL (mp4/webm) or a YouTube/Vimeo URL. Leave empty until provided. */
  videoUrl: string;
  /** Path to a local video file in /public, e.g. "videos/training/lesson-1.mp4". */
  videoFile: string;
}

export interface OnboardingDocument {
  id: string;
  title: string;
  description: string;
  /** URL or /public path to the actual document (PDF). Leave empty until provided. */
  fileUrl: string;
}

/**
 * Lessons and documents are defined in shared/onboarding.json so the server
 * (which enforces progress) and this frontend always agree. Edit them there.
 */
export const TRAINING_LESSONS: TrainingLesson[] = onboarding.lessons;
export const ONBOARDING_DOCUMENTS: OnboardingDocument[] = onboarding.documents;
export const JOINING_LETTER_ID = onboarding.joiningLetterId;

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

export const INTERVIEW_TIME_SLOTS: string[] = onboarding.interviewTimeSlots;
export const PROGRAMS = onboarding.programs as unknown as readonly ['Job', 'Internship'];
export const INTERNSHIP_DURATIONS: string[] = onboarding.internshipDurations;

/**
 * Photos for the internship section. Put files in public/internships/ and set
 * src (e.g. './internships/office.jpg'); while empty, built-in illustrations are shown.
 */
export const INTERNSHIP_IMAGES: Record<'office' | 'team' | 'mentor' | 'certificate', { src: string; alt: string }> = {
  office: { src: '', alt: 'Interns working at the Pay&Serve office' },
  team: { src: '', alt: 'Team meeting with interns' },
  mentor: { src: '', alt: 'Mentor guiding an intern' },
  certificate: { src: '', alt: 'Internship completion certificate' },
};
