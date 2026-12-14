import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { ACCESS_CODES, getOrderedDocuments, JOINING_LETTER_ID, TRAINING_LESSONS } from '../config/portal';
import { createApplication, loadApplications, saveApplications } from '../lib/api';
import { buildDemoApplications } from '../lib/demoData';
import { normaliseMobile } from '../lib/validation';
import { readJSON, removeKey, STORAGE_KEYS, writeJSON } from '../lib/storage';
import { getStageAccess, type StageAccess } from '../lib/progress';
import type { Application, ApplicationStatus, InterviewDetails, NewApplicationInput } from '../types';

type Result = { ok: true } | { ok: false; error: string };

interface PortalContextValue {
  applications: Application[];
  activeApplication: Application | null;
  access: StageAccess;
  storageWarning: string | null;

  submitApplication: (input: NewApplicationInput) => Application;
  findApplication: (referenceId: string, contact: string) => Application | null;
  setActiveApplication: (id: string | null) => void;

  // Admin
  isAdmin: boolean;
  adminLogin: (code: string) => Result;
  adminLogout: () => void;
  setStatus: (id: string, status: ApplicationStatus, note?: string) => void;
  approveInterview: (id: string, details: InterviewDetails) => void;
  rejectInterview: (id: string, note?: string) => void;
  updateInterview: (id: string, details: InterviewDetails) => void;
  setJoiningDate: (id: string, date: string) => void;
  deleteApplication: (id: string) => void;
  loadDemoData: () => number;
  resetAllData: () => void;

  // Candidate onboarding
  unlockTraining: (code: string) => Result;
  toggleLesson: (lessonId: string) => void;
  unlockDocuments: (code: string) => Result;
  signDocument: (docId: string, signedName: string) => Result;
}

const PortalContext = createContext<PortalContextValue | null>(null);

function codesMatch(input: string, expected: string) {
  return input.trim().toUpperCase() === expected.trim().toUpperCase();
}

export function PortalProvider({ children }: { children: ReactNode }) {
  const [applications, setApplications] = useState<Application[]>(() => loadApplications());
  const [activeId, setActiveId] = useState<string | null>(() => readJSON<string | null>(STORAGE_KEYS.activeApplicationId, null));
  const [isAdmin, setIsAdmin] = useState<boolean>(() => readJSON<boolean>(STORAGE_KEYS.adminSession, false));
  const [storageWarning, setStorageWarning] = useState<string | null>(null);

  // Persist on change.
  useEffect(() => {
    const ok = saveApplications(applications);
    setStorageWarning(ok ? null : 'Browser storage is full. Recent changes may not survive a refresh.');
  }, [applications]);
  useEffect(() => {
    if (activeId) writeJSON(STORAGE_KEYS.activeApplicationId, activeId);
    else removeKey(STORAGE_KEYS.activeApplicationId);
  }, [activeId]);
  useEffect(() => {
    if (isAdmin) writeJSON(STORAGE_KEYS.adminSession, true);
    else removeKey(STORAGE_KEYS.adminSession);
  }, [isAdmin]);

  // Keep multiple tabs of the same browser in sync (e.g. admin tab + candidate tab).
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (!e.key?.startsWith('payandserve:')) return;
      setApplications(loadApplications());
      setActiveId(readJSON<string | null>(STORAGE_KEYS.activeApplicationId, null));
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const activeApplication = useMemo(() => applications.find((a) => a.id === activeId) ?? null, [applications, activeId]);
  const access = useMemo(() => getStageAccess(activeApplication), [activeApplication]);

  const patch = useCallback((id: string, fn: (a: Application) => Application) => {
    setApplications((list) => list.map((a) => (a.id === id ? { ...fn(a), updatedAt: new Date().toISOString() } : a)));
  }, []);

  const withStatus = (a: Application, status: ApplicationStatus, note?: string): Application => {
    if (a.status === status && !note) return a;
    return { ...a, status, history: [...a.history, { status, at: new Date().toISOString(), note: note?.trim() || undefined }] };
  };

  const submitApplication = useCallback(
    (input: NewApplicationInput) => {
      const created = createApplication(input, new Set(applications.map((a) => a.id)));
      setApplications((list) => [created, ...list]);
      setActiveId(created.id);
      return created;
    },
    [applications],
  );

  const value: PortalContextValue = {
    applications,
    activeApplication,
    access,
    storageWarning,
    submitApplication,
    findApplication: (referenceId, contact) => {
      const ref = referenceId.trim().toUpperCase();
      const c = contact.trim().toLowerCase();
      return (
        applications.find(
          (a) => a.id.toUpperCase() === ref && (a.email.toLowerCase() === c || normaliseMobile(a.mobile) === normaliseMobile(c)),
        ) ?? null
      );
    },
    setActiveApplication: setActiveId,

    isAdmin,
    adminLogin: (code) => {
      if (!codesMatch(code, ACCESS_CODES.admin)) return { ok: false, error: 'Incorrect admin passcode.' };
      setIsAdmin(true);
      return { ok: true };
    },
    adminLogout: () => setIsAdmin(false),
    setStatus: (id, status, note) => patch(id, (a) => withStatus(a, status, note)),
    approveInterview: (id, details) =>
      patch(id, (a) => ({ ...withStatus(a, 'Interview Approved', `Interview scheduled: ${details.date} at ${details.time} (${details.mode}).`), interview: details })),
    rejectInterview: (id, note) => patch(id, (a) => withStatus(a, 'Interview Rejected', note)),
    updateInterview: (id, details) => patch(id, (a) => ({ ...a, interview: details })),
    setJoiningDate: (id, date) => patch(id, (a) => ({ ...a, joiningDate: date })),
    deleteApplication: (id) => {
      setApplications((list) => list.filter((a) => a.id !== id));
      if (activeId === id) setActiveId(null);
    },
    loadDemoData: () => {
      const ids = new Set(applications.map((a) => a.id));
      const fresh = buildDemoApplications().filter((d) => !ids.has(d.id));
      if (fresh.length) setApplications((list) => [...list, ...fresh.filter((d) => !list.some((a) => a.id === d.id))]);
      return fresh.length;
    },
    resetAllData: () => {
      setApplications([]);
      setActiveId(null);
      setIsAdmin(false);
    },

    unlockTraining: (code) => {
      if (!activeApplication || !access.interviewApproved) return { ok: false, error: 'Training is available only after interview approval.' };
      if (!codesMatch(code, ACCESS_CODES.training)) return { ok: false, error: 'Incorrect training access code. Please check and try again.' };
      patch(activeApplication.id, (a) => ({ ...a, training: { ...a.training, unlocked: true } }));
      return { ok: true };
    },
    toggleLesson: (lessonId) => {
      if (!activeApplication || !access.trainingUnlocked) return;
      patch(activeApplication.id, (a) => {
        const set = new Set(a.training.completedLessons);
        if (set.has(lessonId)) set.delete(lessonId);
        else set.add(lessonId);
        const completedLessons = TRAINING_LESSONS.map((l) => l.id).filter((id) => set.has(id));
        const done = completedLessons.length === TRAINING_LESSONS.length;
        return {
          ...a,
          training: { ...a.training, completedLessons, completedAt: done ? a.training.completedAt ?? new Date().toISOString() : undefined },
        };
      });
    },
    unlockDocuments: (code) => {
      if (!activeApplication || !access.trainingComplete) return { ok: false, error: 'Complete your training to access documents.' };
      if (!codesMatch(code, ACCESS_CODES.documents)) return { ok: false, error: 'Incorrect document access code. Please check and try again.' };
      patch(activeApplication.id, (a) => ({ ...a, documents: { ...a.documents, unlocked: true } }));
      return { ok: true };
    },
    signDocument: (docId, signedName) => {
      if (!activeApplication || !access.documentsUnlocked) return { ok: false, error: 'Documents are locked.' };
      const name = signedName.trim().replace(/\s+/g, ' ');
      if (name.toLowerCase() !== activeApplication.fullName.trim().replace(/\s+/g, ' ').toLowerCase()) {
        return { ok: false, error: `Signature must match your full legal name as submitted: "${activeApplication.fullName}".` };
      }
      if (docId === JOINING_LETTER_ID) {
        const others = getOrderedDocuments().filter((d) => d.id !== JOINING_LETTER_ID);
        if (others.some((d) => !activeApplication.documents.signatures[d.id])) {
          return { ok: false, error: 'Sign all other documents before the Joining Letter.' };
        }
      }
      patch(activeApplication.id, (a) => ({
        ...a,
        documents: { ...a.documents, signatures: { ...a.documents.signatures, [docId]: { signedName: name, signedAt: new Date().toISOString() } } },
      }));
      return { ok: true };
    },
  };

  return <PortalContext.Provider value={value}>{children}</PortalContext.Provider>;
}

export function usePortal() {
  const ctx = useContext(PortalContext);
  if (!ctx) throw new Error('usePortal must be used inside PortalProvider');
  return ctx;
}
