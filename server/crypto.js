import crypto from 'node:crypto';

/**
 * Encryption at rest for candidates' personal data (AES-256-GCM) and keyed
 * "blind indexes" (HMAC-SHA256) so we can match a mobile number or email
 * without storing it in plain text.
 *
 * The key comes from DATA_ENCRYPTION_KEY (any long random string). Keep it
 * safe and never change it: data encrypted with a lost key cannot be read.
 * Values written by an older build (plain text) are still read, and are
 * encrypted on the next server start by migrate().
 */

const PRIMARY = process.env.DATA_ENCRYPTION_KEY || '';
const FALLBACK = process.env.SESSION_SECRET || '';

if (!PRIMARY && !FALLBACK) {
  console.error('DATA_ENCRYPTION_KEY is not set. Set it to a long random string (keep it safe — it protects candidate data).');
  process.exit(1);
}
if (!PRIMARY) console.warn('DATA_ENCRYPTION_KEY is not set — deriving the data key from SESSION_SECRET. Set DATA_ENCRYPTION_KEY in production.');

const derive = (secret, label) => crypto.createHash('sha256').update(`payandserve:${label}:${secret}`).digest();

// Encrypt with the primary key; decrypt with whichever key works (lets an older fallback-key value still be read).
const ENC_KEYS = [PRIMARY, FALLBACK].filter(Boolean).map((s) => derive(s, 'enc'));
const INDEX_KEY = derive(PRIMARY || FALLBACK, 'index');

const TEXT_PREFIX = 'enc1:';
const BIN_MAGIC = Buffer.from('ENC1');

function seal(plain) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', ENC_KEYS[0], iv);
  const ct = Buffer.concat([cipher.update(plain), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), ct]);
}

function open(buf) {
  const iv = buf.subarray(0, 12);
  const tag = buf.subarray(12, 28);
  const ct = buf.subarray(28);
  for (const key of ENC_KEYS) {
    try {
      const d = crypto.createDecipheriv('aes-256-gcm', key, iv);
      d.setAuthTag(tag);
      return Buffer.concat([d.update(ct), d.final()]);
    } catch {
      /* try the next key */
    }
  }
  throw new Error('Unable to decrypt stored data — check DATA_ENCRYPTION_KEY.');
}

export const isEncryptedText = (v) => typeof v === 'string' && v.startsWith(TEXT_PREFIX);

export function encryptText(v) {
  const s = String(v ?? '');
  if (!s || isEncryptedText(s)) return s;
  return TEXT_PREFIX + seal(Buffer.from(s, 'utf8')).toString('base64');
}

export function decryptText(v) {
  if (!isEncryptedText(v)) return v ?? '';
  return open(Buffer.from(v.slice(TEXT_PREFIX.length), 'base64')).toString('utf8');
}

export const isEncryptedBytes = (b) => Buffer.isBuffer(b) && b.subarray(0, 4).equals(BIN_MAGIC);

export function encryptBytes(b) {
  if (isEncryptedBytes(b)) return b;
  return Buffer.concat([BIN_MAGIC, seal(b)]);
}

export function decryptBytes(b) {
  if (!isEncryptedBytes(b)) return b;
  return open(b.subarray(4));
}

/** Lowercase; drop "+tags" and, for Gmail, dots — so one inbox counts as one email. */
export function canonicalEmail(email) {
  const e = String(email ?? '').trim().toLowerCase();
  const at = e.lastIndexOf('@');
  if (at < 1) return e;
  let local = e.slice(0, at).split('+')[0];
  let domain = e.slice(at + 1);
  if (domain === 'googlemail.com') domain = 'gmail.com';
  if (domain === 'gmail.com') local = local.replace(/\./g, '');
  return `${local}@${domain}`;
}

export const blindIndex = (kind, value) => crypto.createHmac('sha256', INDEX_KEY).update(`${kind}:${value}`).digest('hex');
