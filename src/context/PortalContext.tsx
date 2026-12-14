import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { api, ApiError } from '../lib/api';
import { getStageAccess, type StageAccess } from '../lib/progress';
import { readJSON, removeKey, STORAGE_KEYS, writeJSON } from '../lib/storage';
import type { Application, ApplicationStatus, InterviewDetails } from '../types';

export type Result = { ok: true } | { ok: false; error: string; fields?: Record<string, string> };

const fail = (err: unknown): Result =>
  err instanceof ApiError ? { ok: false, error: err.message, fields: err.fields } : { ok: false, error: 'Something went wrong. Please try again.' };

interface PortalContextValue {
  // Candidate
  activeApplication: Application | null;
  candidateToken: string | null;
  access: StageAccess;
  restoring: boolean;
  submitApplication: (form: FormData) => Promise<Result & { application?: Application }>;
  lookupApplication: (reference: string, contact: string) => Promise<Result>;
  closeApplication: () => Promise<void>;
  refreshApplication: () => Promise<void>;
  unlockTraining: (code: string) => Promise<Result>;
  setLesson: (lessonId: string, completed: boolean) => Promise<Result>;
  unlockDocuments: (code: string) => Promise<Result>;
  signDocument: (docId: string, name: string) => Promise<Result>;
  fetchMyResume: () => Promise<Blob>;

  // Admin
  adminToken: string | null;
  applications: Application[];
  adminLoading: boolean;
  adminError: string | null;
  adminLogin: (password: string) => Promise<Result>;
  adminLogout: () => void;
  loadApplications: () => Promise<void>;
  updateApplication: (
    id: string,
    patch: { status?: ApplicationStatus; note?: string; interview?: InterviewDetails | null; joiningDate?: string; approvals?: { documents?: boolean; joining?: boolean } },
  ) => Promise<Result>;
  deleteApplication: (id: string) => Promise<Result>;
  fetchResume: (id: string) => Promise<Blob>;
  downloadCsv: () => Promise<Result>;
}

const PortalContext = createContext<PortalContextValue | null>(null);

export function PortalProvider({ children }: { children: ReactNode }) {
  const [candidateToken, setCandidateToken] = useState<string | null>(() => readJSON<string | null>(STORAGE_KEYS.candidateToken, null));
  const [activeApplication, setActiveApplication] = useState<Application | null>(null);
  const [restoring, setRestoring] = useState<boolean>(() => !!readJSON<string | null>(STORAGE_KEYS.candidateToken, null));

  const [adminToken, setAdminToken] = useState<string | null>(() => readJSON<string | null>(STORAGE_KEYS.adminToken, null));
  const [applications, setApplications] = useState<Application[]>([]);
  const [adminLoading, setAdminLoading] = useState(false);
  const [adminError, setAdminError] = useState<string | null>(null);

  const saveCandidate = useCallback((token: string | null, app: Application | null) => {
    setCandidateToken(token);
    setActiveApplication(app);
    if (token) writeJSON(STORAGE_KEYS.candidateToken, token);
    else removeKey(STORAGE_KEYS.candidateToken);
  }, []);

  const setAdmin = useCallback((token: string | null) => {
    setAdminToken(token);
    if (token) writeJSON(STORAGE_KEYS.adminToken, token);
    else {
      removeKey(STORAGE_KEYS.adminToken);
      setApplications([]);
    }
  }, []);

  // Restore the candidate's application from the server on load.
  const refreshApplication = useCallback(async () => {
    const token = readJSON<string | null>(STORAGE_KEYS.candidateToken, null);
    if (!token) {
      setRestoring(false);
      return;
    }
    try {
      const { application } = await api.me(token);
      setActiveApplication(application);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) saveCandidate(null, null);
    } finally {
      setRestoring(false);
    }
  }, [saveCandidate]);

  useEffect(() => {
    refreshApplication();
    // Pick up admin decisions made elsewhere when the candidate returns to the tab.
    const onFocus = () => {
      if (document.visibilityState === 'visible') refreshApplication();
    };
    document.addEventListener('visibilitychange', onFocus);
    return () => document.removeEventListener('visibilitychange', onFocus);
  }, [refreshApplication]);

  const access = useMemo(() => getStageAccess(activeApplication), [activeApplication]);

  /** Runs a candidate action that returns the updated application. */
  const candidateAction = useCallback(
    async (fn: (token: string) => Promise<{ application: Application }>): Promise<Result> => {
      if (!candidateToken) return { ok: false, error: 'Please open your application first.' };
      try {
        const { application } = await fn(candidateToken);
        setActiveApplication(application);
        return { ok: true };
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) saveCandidate(null, null);
        return fail(err);
      }
    },
    [candidateToken, saveCandidate],
  );

  const handleAdminError = useCallback(
    (err: unknown): Result => {
      if (err instanceof ApiError && err.status === 401) setAdmin(null);
      return fail(err);
    },
    [setAdmin],
  );

  const loadApplications = useCallback(async () => {
    if (!adminToken) return;
    setAdminLoading(true);
    setAdminError(null);
    try {
      const { applications } = await api.adminList(adminToken);
      setApplications(applications);
    } catch (err) {
      const r = handleAdminError(err);
      if (!r.ok) setAdminError(r.error);
    } finally {
      setAdminLoading(false);
    }
  }, [adminToken, handleAdminError]);

  const value: PortalContextValue = {
    activeApplication,
    candidateToken,
    access,
    restoring,
    submitApplication: async (form) => {
      try {
        const { application, token } = await api.submitApplication(form);
        saveCandidate(token, application);
        return { ok: true, application };
      } catch (err) {
        return fail(err);
      }
    },
    lookupApplication: async (reference, contact) => {
      try {
        const { application, token } = await api.lookup(reference, contact);
        saveCandidate(token, application);
        return { ok: true };
      } catch (err) {
        return fail(err);
      }
    },
    closeApplication: async () => {
      if (candidateToken) api.logout(candidateToken).catch(() => {});
      saveCandidate(null, null);
    },
    refreshApplication,
    unlockTraining: (code) => candidateAction((t) => api.unlockTraining(t, code)),
    setLesson: (lessonId, completed) => candidateAction((t) => api.setLesson(t, lessonId, completed)),
    unlockDocuments: (code) => candidateAction((t) => api.unlockDocuments(t, code)),
    signDocument: (docId, name) => candidateAction((t) => api.signDocument(t, docId, name)),
    fetchMyResume: () => {
      if (!candidateToken) return Promise.reject(new ApiError('Not signed in.', 401));
      return api.myResume(candidateToken);
    },

    adminToken,
    applications,
    adminLoading,
    adminError,
    adminLogin: async (password) => {
      try {
        const { token } = await api.adminLogin(password);
        setAdmin(token);
        return { ok: true };
      } catch (err) {
        return fail(err);
      }
    },
    adminLogout: () => setAdmin(null),
    loadApplications,
    updateApplication: async (id, patch) => {
      if (!adminToken) return { ok: false, error: 'Please sign in again.' };
      try {
        const { application } = await api.adminUpdate(adminToken, id, patch);
        setApplications((list) => list.map((a) => (a.id === id ? application : a)));
        return { ok: true };
      } catch (err) {
        return handleAdminError(err);
      }
    },
    deleteApplication: async (id) => {
      if (!adminToken) return { ok: false, error: 'Please sign in again.' };
      try {
        await api.adminDelete(adminToken, id);
        setApplications((list) => list.filter((a) => a.id !== id));
        return { ok: true };
      } catch (err) {
        return handleAdminError(err);
      }
    },
    fetchResume: (id) => {
      if (!adminToken) return Promise.reject(new ApiError('Please sign in again.', 401));
      return api.adminResume(adminToken, id);
    },
    downloadCsv: async () => {
      if (!adminToken) return { ok: false, error: 'Please sign in again.' };
      try {
        const blob = await api.adminCsv(adminToken);
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `payandserve-applications-${new Date().toISOString().slice(0, 10)}.csv`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        return { ok: true };
      } catch (err) {
        return handleAdminError(err);
      }
    },
  };

  return <PortalContext.Provider value={value}>{children}</PortalContext.Provider>;
}

export function usePortal() {
  const ctx = useContext(PortalContext);
  if (!ctx) throw new Error('usePortal must be used inside PortalProvider');
  return ctx;
}
