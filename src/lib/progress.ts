import { getOrderedDocuments, JOINING_LETTER_ID, TRAINING_LESSONS } from '../config/portal';
import { ONBOARDING_ELIGIBLE, type Application } from '../types';

/** The single source of truth for which onboarding stages a candidate can reach. */
export function getStageAccess(app: Application | null) {
  const interviewApproved = !!app && ONBOARDING_ELIGIBLE.includes(app.status);
  const totalLessons = TRAINING_LESSONS.length;
  const completedLessons = app ? app.training.completedLessons.filter((id) => TRAINING_LESSONS.some((l) => l.id === id)).length : 0;
  const trainingComplete = interviewApproved && !!app?.training.unlocked && totalLessons > 0 && completedLessons >= totalLessons;

  const docs = getOrderedDocuments();
  const signedCount = app ? docs.filter((d) => app.documents.signatures[d.id]).length : 0;
  const documentsApproved = !!app?.approvals?.documents;
  const joiningApproved = !!app?.approvals?.joining;
  const documentsAllowed = trainingComplete && documentsApproved;
  const documentsComplete = documentsAllowed && !!app?.documents.unlocked && signedCount === docs.length;
  const joiningLetterSigned = !!app?.documents.signatures[JOINING_LETTER_ID];

  return {
    hasApplication: !!app,
    interviewApproved,
    trainingUnlocked: interviewApproved && !!app?.training.unlocked,
    totalLessons,
    completedLessons,
    trainingPercent: totalLessons ? Math.round((completedLessons / totalLessons) * 100) : 0,
    trainingComplete,
    documentsApproved,
    documentsAllowed,
    documentsUnlocked: documentsAllowed && !!app?.documents.unlocked,
    totalDocuments: docs.length,
    signedCount,
    documentsPercent: docs.length ? Math.round((signedCount / docs.length) * 100) : 0,
    documentsComplete,
    joiningLetterSigned,
    joiningApproved,
    joiningUnlocked: documentsComplete && joiningApproved,
  };
}

export type StageAccess = ReturnType<typeof getStageAccess>;

export interface JourneyStep {
  key: string;
  label: string;
  state: 'done' | 'current' | 'upcoming' | 'blocked';
}

export function getJourney(app: Application | null): JourneyStep[] {
  const a = getStageAccess(app);
  const rejected = app?.status === 'Interview Rejected' || app?.status === 'Not Selected';
  const steps: { key: string; label: string; done: boolean }[] = [
    { key: 'apply', label: 'Application', done: a.hasApplication },
    { key: 'interview', label: 'Interview Approval', done: a.interviewApproved },
    { key: 'training', label: 'Training', done: a.trainingComplete },
    { key: 'documents', label: 'Documents', done: a.documentsComplete },
    { key: 'joining', label: 'Joining', done: a.joiningUnlocked },
  ];
  let currentAssigned = false;
  return steps.map((s) => {
    if (s.done) return { key: s.key, label: s.label, state: 'done' as const };
    if (!currentAssigned) {
      currentAssigned = true;
      return { key: s.key, label: s.label, state: rejected ? ('blocked' as const) : ('current' as const) };
    }
    return { key: s.key, label: s.label, state: 'upcoming' as const };
  });
}
