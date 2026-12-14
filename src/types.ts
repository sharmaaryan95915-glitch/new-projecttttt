import type { Department } from './config/portal';

export const APPLICATION_STATUSES = [
  'Application Received',
  'Under Review',
  'Interview Approved',
  'Interview Rejected',
  'Interview Completed',
  'Selected',
  'Not Selected',
] as const;
export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number];

/** Statuses that grant access to the onboarding stages (training onward). */
export const ONBOARDING_ELIGIBLE: ApplicationStatus[] = ['Interview Approved', 'Interview Completed', 'Selected'];

export interface ResumeFile {
  name: string;
  size: number;
  type: string;
  /** Data URL kept for local preview when the file is small enough for localStorage. */
  dataUrl?: string;
}

export interface StatusEvent {
  status: ApplicationStatus;
  at: string;
  note?: string;
}

export interface InterviewDetails {
  date: string;
  time: string;
  mode: 'In-person' | 'Video call' | 'Phone call';
  instructions: string;
}

export interface TrainingProgress {
  unlocked: boolean;
  completedLessons: string[];
  completedAt?: string;
}

export interface DocumentSignature {
  signedName: string;
  signedAt: string;
}

export interface DocumentsProgress {
  unlocked: boolean;
  signatures: Record<string, DocumentSignature>;
}

export interface Application {
  id: string;
  fullName: string;
  mobile: string;
  email: string;
  city: string;
  state: string;
  preferredDate: string;
  preferredTime: string;
  department: Department;
  resume: ResumeFile | null;
  additionalInfo: string;
  status: ApplicationStatus;
  submittedAt: string;
  updatedAt: string;
  history: StatusEvent[];
  interview: InterviewDetails | null;
  joiningDate: string;
  training: TrainingProgress;
  documents: DocumentsProgress;
  isDemo?: boolean;
}

export type NewApplicationInput = Pick<
  Application,
  'fullName' | 'mobile' | 'email' | 'city' | 'state' | 'preferredDate' | 'preferredTime' | 'department' | 'resume' | 'additionalInfo'
>;
