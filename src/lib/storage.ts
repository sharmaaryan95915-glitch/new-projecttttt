/** Thin, failure-tolerant wrapper around localStorage. */
const PREFIX = 'payandserve:';

export function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(PREFIX + key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

/** Returns false when the browser refuses the write (e.g. quota exceeded). */
export function writeJSON<T>(key: string, value: T): boolean {
  try {
    window.localStorage.setItem(PREFIX + key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function removeKey(key: string) {
  try {
    window.localStorage.removeItem(PREFIX + key);
  } catch {
    /* ignore */
  }
}

export const STORAGE_KEYS = {
  /** Session token for the candidate's own application (issued by the server). */
  candidateToken: 'candidate-token',
  /** Signed admin session token (expires after 12 hours). */
  adminToken: 'admin-token',
} as const;
