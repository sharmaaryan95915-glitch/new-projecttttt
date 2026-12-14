/**
 * Data access layer.
 *
 * Today every function reads/writes the browser's localStorage, so data lives
 * on THIS device only and is never sent to Pay&Serve. When a backend is
 * introduced, replace the bodies of these functions with authenticated API
 * calls — the rest of the app only talks to this module via PortalContext.
 */
import { generateReferenceId } from './id';
import { readJSON, writeJSON, STORAGE_KEYS } from './storage';
import type { Application, ApplicationStatus, NewApplicationInput } from '../types';

export function loadApplications(): Application[] {
  const list = readJSON<Application[]>(STORAGE_KEYS.applications, []);
  return Array.isArray(list) ? list : [];
}

export function saveApplications(list: Application[]): boolean {
  if (writeJSON(STORAGE_KEYS.applications, list)) return true;
  // Quota fallback: drop stored resume previews (metadata is kept) and retry.
  const slim = list.map((a) => (a.resume ? { ...a, resume: { ...a.resume, dataUrl: undefined } } : a));
  return writeJSON(STORAGE_KEYS.applications, slim);
}

export function createApplication(input: NewApplicationInput, existingIds: Set<string>): Application {
  let id = generateReferenceId();
  while (existingIds.has(id)) id = generateReferenceId();
  const now = new Date().toISOString();
  const status: ApplicationStatus = 'Application Received';
  return {
    ...input,
    id,
    status,
    submittedAt: now,
    updatedAt: now,
    history: [{ status, at: now, note: 'Application submitted from the candidate portal.' }],
    interview: null,
    joiningDate: '',
    training: { unlocked: false, completedLessons: [] },
    documents: { unlocked: false, signatures: {} },
  };
}

export function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}
