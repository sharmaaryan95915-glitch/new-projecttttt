/**
 * HTTP client for the Pay&Serve API (server/index.js).
 * VITE_API_URL lets a separately hosted frontend point at the API; by default
 * the API is served from the same origin as the site.
 */
import type { Application, InterviewDetails, ApplicationStatus } from '../types';

const BASE = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '');

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public fields?: Record<string, string>,
  ) {
    super(message);
  }
}

async function request<T>(path: string, init: RequestInit & { token?: string | null; json?: unknown } = {}): Promise<T> {
  const headers = new Headers(init.headers);
  if (init.token) headers.set('Authorization', `Bearer ${init.token}`);
  let body = init.body;
  if (init.json !== undefined) {
    headers.set('Content-Type', 'application/json');
    body = JSON.stringify(init.json);
  }
  let res: Response;
  try {
    res = await fetch(`${BASE}/api${path}`, { ...init, headers, body });
  } catch {
    throw new ApiError('Could not reach the server. Check your internet connection and try again.', 0);
  }
  if (!res.ok) {
    let data: { error?: string; fields?: Record<string, string> } = {};
    try {
      data = await res.json();
    } catch {
      /* non-JSON error */
    }
    throw new ApiError(data.error || `Request failed (${res.status}).`, res.status, data.fields);
  }
  const type = res.headers.get('content-type') || '';
  return (type.includes('application/json') ? res.json() : res.blob()) as Promise<T>;
}

type AppResult = { application: Application };
type AppWithToken = AppResult & { token: string };

export const api = {
  submitApplication: (form: FormData) => request<AppWithToken>('/applications', { method: 'POST', body: form }),
  lookup: (reference: string, contact: string) => request<AppWithToken>('/applications/lookup', { method: 'POST', json: { reference, contact } }),

  me: (token: string) => request<AppResult>('/me', { token }),
  logout: (token: string) => request<{ ok: true }>('/me/logout', { method: 'POST', token }),
  myResume: (token: string) => request<Blob>('/me/resume', { token }),
  unlockTraining: (token: string, code: string) => request<AppResult>('/me/training/unlock', { method: 'POST', token, json: { code } }),
  setLesson: (token: string, lessonId: string, completed: boolean) =>
    request<AppResult>(`/me/training/lessons/${encodeURIComponent(lessonId)}`, { method: 'POST', token, json: { completed } }),
  unlockDocuments: (token: string, code: string) => request<AppResult>('/me/documents/unlock', { method: 'POST', token, json: { code } }),
  signDocument: (token: string, docId: string, name: string) =>
    request<AppResult>(`/me/documents/${encodeURIComponent(docId)}/sign`, { method: 'POST', token, json: { name, accepted: true } }),

  adminLogin: (password: string) => request<{ token: string }>('/admin/login', { method: 'POST', json: { password } }),
  adminList: (token: string) => request<{ applications: Application[] }>('/admin/applications', { token }),
  adminCsv: (token: string) => request<Blob>('/admin/applications.csv', { token }),
  adminResume: (token: string, id: string) => request<Blob>(`/admin/applications/${encodeURIComponent(id)}/resume`, { token }),
  adminUpdate: (
    token: string,
    id: string,
    patch: { status?: ApplicationStatus; note?: string; interview?: InterviewDetails | null; joiningDate?: string; approvals?: { documents?: boolean; joining?: boolean } },
  ) => request<AppResult>(`/admin/applications/${encodeURIComponent(id)}`, { method: 'PATCH', token, json: patch }),
  adminDelete: (token: string, id: string) => request<{ ok: true }>(`/admin/applications/${encodeURIComponent(id)}`, { method: 'DELETE', token }),
};
