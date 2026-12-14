import crypto from 'node:crypto';

const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
if (!process.env.SESSION_SECRET) {
  console.warn('SESSION_SECRET is not set — using a random one. Admin sessions will reset on every restart.');
}

const ADMIN_SESSION_HOURS = 12;

export const sha256 = (v) => crypto.createHash('sha256').update(v).digest('hex');
export const randomToken = () => crypto.randomBytes(32).toString('base64url');

/** Constant-time string comparison (case-insensitive for access codes when asked). */
export function safeEqual(a, b, { caseInsensitive = false } = {}) {
  const x = Buffer.from(sha256(caseInsensitive ? String(a).trim().toUpperCase() : String(a)));
  const y = Buffer.from(sha256(caseInsensitive ? String(b).trim().toUpperCase() : String(b)));
  return crypto.timingSafeEqual(x, y);
}

function sign(payload) {
  return crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
}

export function createAdminToken() {
  const exp = Date.now() + ADMIN_SESSION_HOURS * 3600_000;
  const payload = `admin.${exp}`;
  return `${payload}.${sign(payload)}`;
}

export function verifyAdminToken(token) {
  if (!token) return false;
  const parts = token.split('.');
  if (parts.length !== 3 || parts[0] !== 'admin') return false;
  const payload = `${parts[0]}.${parts[1]}`;
  const expected = sign(payload);
  if (expected.length !== parts[2].length) return false;
  if (!crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(parts[2]))) return false;
  return Number(parts[1]) > Date.now();
}

export function bearer(req) {
  const h = req.get('authorization') || '';
  return h.startsWith('Bearer ') ? h.slice(7).trim() : '';
}

/** Small in-memory rate limiter — enough for a single instance. */
const buckets = new Map();
export function rateLimit({ windowMs, max, key }) {
  return (req, res, next) => {
    const k = `${key}:${req.ip}`;
    const now = Date.now();
    const b = buckets.get(k);
    if (!b || b.reset < now) {
      buckets.set(k, { count: 1, reset: now + windowMs });
      return next();
    }
    b.count += 1;
    if (b.count > max) {
      res.set('Retry-After', String(Math.ceil((b.reset - now) / 1000)));
      return res.status(429).json({ error: 'Too many attempts. Please wait a few minutes and try again.' });
    }
    next();
  };
}
setInterval(() => {
  const now = Date.now();
  for (const [k, b] of buckets) if (b.reset < now) buckets.delete(k);
}, 60_000).unref();

/**
 * Brute-force guard for the admin sign-in: counts only FAILED attempts.
 * One IP is locked after `max` failures; all sign-ins are locked after
 * `globalMax` failures from any IPs (stops attacks spread over many IPs).
 */
export function createLoginGuard({ windowMs, max, globalMax }) {
  const fails = new Map();
  let all = { count: 0, reset: 0 };
  setInterval(() => {
    const now = Date.now();
    for (const [k, b] of fails) if (b.reset < now) fails.delete(k);
  }, 60_000).unref();
  return {
    /** Seconds until this IP may try again (0 = allowed). */
    blockedFor(ip) {
      const now = Date.now();
      const b = fails.get(ip);
      if (b && b.reset >= now && b.count >= max) return Math.ceil((b.reset - now) / 1000);
      if (all.reset >= now && all.count >= globalMax) return Math.ceil((all.reset - now) / 1000);
      return 0;
    },
    fail(ip) {
      const now = Date.now();
      let b = fails.get(ip);
      if (!b || b.reset < now) fails.set(ip, (b = { count: 0, reset: now + windowMs }));
      b.count += 1;
      if (all.reset < now) all = { count: 0, reset: now + windowMs };
      all.count += 1;
    },
    success(ip) {
      fails.delete(ip);
    },
  };
}

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export function generateReferenceId(date = new Date()) {
  const yy = String(date.getFullYear()).slice(-2);
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const suffix = Array.from(crypto.randomBytes(6), (b) => ALPHABET[b % ALPHABET.length]).join('');
  return `PS-${yy}${mm}-${suffix}`;
}
