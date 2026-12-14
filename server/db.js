import pg from 'pg';
import { blindIndex, canonicalEmail, decryptBytes, decryptText, encryptBytes, encryptText, isEncryptedBytes } from './crypto.js';

const { Pool } = pg;

if (!process.env.DATABASE_URL) {
  console.error('DATABASE_URL is not set. Point it at a PostgreSQL database.');
  process.exit(1);
}

// Render's internal database URL (host "dpg-…-a") needs no TLS; its external URL (*.render.com) does.
const needsTls = /render\.com/.test(process.env.DATABASE_URL) || process.env.PGSSLMODE === 'require';

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: needsTls ? { rejectUnauthorized: false } : false,
  max: 10,
});

export const query = (text, params) => pool.query(text, params);

/** Idempotent schema setup — safe to run on every boot. */
export async function migrate() {
  await query(`
    CREATE TABLE IF NOT EXISTS applications (
      id               TEXT PRIMARY KEY,
      full_name        TEXT NOT NULL,
      mobile           TEXT NOT NULL,
      email            TEXT NOT NULL,
      city             TEXT NOT NULL,
      state            TEXT NOT NULL,
      preferred_date   DATE NOT NULL,
      preferred_time   TEXT NOT NULL,
      department       TEXT NOT NULL,
      additional_info  TEXT NOT NULL DEFAULT '',
      status           TEXT NOT NULL DEFAULT 'Application Received',
      history          JSONB NOT NULL DEFAULT '[]'::jsonb,
      interview        JSONB,
      joining_date     DATE,
      training         JSONB NOT NULL DEFAULT '{"unlocked":false,"completedLessons":[]}'::jsonb,
      documents        JSONB NOT NULL DEFAULT '{"unlocked":false,"signatures":{}}'::jsonb,
      submitted_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
      updated_at       TIMESTAMPTZ NOT NULL DEFAULT now()
    );
    CREATE INDEX IF NOT EXISTS applications_submitted_idx ON applications (submitted_at DESC);
    CREATE INDEX IF NOT EXISTS applications_email_idx ON applications (lower(email));

    CREATE TABLE IF NOT EXISTS resumes (
      application_id TEXT PRIMARY KEY REFERENCES applications(id) ON DELETE CASCADE,
      file_name      TEXT NOT NULL,
      mime_type      TEXT NOT NULL,
      size_bytes     INTEGER NOT NULL,
      data           BYTEA NOT NULL
    );

    CREATE TABLE IF NOT EXISTS candidate_sessions (
      token_hash     TEXT PRIMARY KEY,
      application_id TEXT NOT NULL REFERENCES applications(id) ON DELETE CASCADE,
      created_at     TIMESTAMPTZ NOT NULL DEFAULT now()
    );
    CREATE INDEX IF NOT EXISTS candidate_sessions_app_idx ON candidate_sessions (application_id);

    -- v2: job / internship programme and HR approvals for documents and joining
    ALTER TABLE applications ADD COLUMN IF NOT EXISTS program TEXT NOT NULL DEFAULT 'Job';
    ALTER TABLE applications ADD COLUMN IF NOT EXISTS internship_duration TEXT NOT NULL DEFAULT '';
    ALTER TABLE applications ADD COLUMN IF NOT EXISTS approvals JSONB NOT NULL DEFAULT '{}'::jsonb;

    -- v3: personal data encrypted at rest; keyed hashes to match mobile / email without plain text
    ALTER TABLE applications ADD COLUMN IF NOT EXISTS mobile_hash TEXT;
    ALTER TABLE applications ADD COLUMN IF NOT EXISTS email_hash TEXT;
    CREATE INDEX IF NOT EXISTS applications_mobile_hash_idx ON applications (mobile_hash);
    CREATE INDEX IF NOT EXISTS applications_email_hash_idx ON applications (email_hash);
    DROP INDEX IF EXISTS applications_email_idx;
  `);
  await encryptLegacyRows();
}

/** Personal fields stored encrypted. */
export const ENCRYPTED_FIELDS = ['full_name', 'mobile', 'email', 'city', 'state', 'additional_info'];

export const contactHashes = (mobile, email) => ({
  mobileHash: blindIndex('mobile', mobile),
  emailHash: blindIndex('email', canonicalEmail(email)),
});

/** Encrypt rows saved before encryption existed (runs once per row, on boot). */
async function encryptLegacyRows() {
  const { rows } = await query(`SELECT id, ${ENCRYPTED_FIELDS.join(', ')} FROM applications WHERE mobile_hash IS NULL OR email_hash IS NULL OR mobile NOT LIKE 'enc1:%'`);
  for (const row of rows) {
    const plain = Object.fromEntries(ENCRYPTED_FIELDS.map((f) => [f, decryptText(row[f])]));
    const { mobileHash, emailHash } = contactHashes(plain.mobile, plain.email);
    await query(
      `UPDATE applications SET ${ENCRYPTED_FIELDS.map((f, i) => `${f} = $${i + 2}`).join(', ')}, mobile_hash = $${ENCRYPTED_FIELDS.length + 2}, email_hash = $${ENCRYPTED_FIELDS.length + 3} WHERE id = $1`,
      [row.id, ...ENCRYPTED_FIELDS.map((f) => encryptText(plain[f])), mobileHash, emailHash],
    );
  }
  const { rows: files } = await query('SELECT application_id, file_name, data FROM resumes');
  let n = 0;
  for (const f of files) {
    if (isEncryptedBytes(f.data) && f.file_name.startsWith('enc1:')) continue;
    await query('UPDATE resumes SET file_name = $2, data = $3 WHERE application_id = $1', [f.application_id, encryptText(decryptText(f.file_name)), encryptBytes(f.data)]);
    n++;
  }
  if (rows.length || n) console.log(`Encrypted ${rows.length} existing application(s) and ${n} resume(s).`);
}

export { decryptBytes, encryptBytes, encryptText };

const toISODate = (d) => {
  if (!d) return '';
  if (typeof d === 'string') return d.slice(0, 10);
  // pg returns DATE as a local-midnight Date; format without timezone shifts.
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

/** Row → the Application shape the frontend uses (src/types.ts). */
export function toApplication(row) {
  return {
    id: row.id,
    fullName: decryptText(row.full_name),
    mobile: decryptText(row.mobile),
    email: decryptText(row.email),
    city: decryptText(row.city),
    state: decryptText(row.state),
    preferredDate: toISODate(row.preferred_date),
    preferredTime: row.preferred_time,
    department: row.department,
    program: row.program ?? 'Job',
    internshipDuration: row.internship_duration ?? '',
    approvals: { documents: row.approvals?.documents ?? null, joining: row.approvals?.joining ?? null },
    additionalInfo: decryptText(row.additional_info),
    status: row.status,
    history: row.history ?? [],
    interview: row.interview ?? null,
    joiningDate: toISODate(row.joining_date),
    training: row.training,
    documents: row.documents,
    submittedAt: new Date(row.submitted_at).toISOString(),
    updatedAt: new Date(row.updated_at).toISOString(),
    resume: row.resume_name
      ? { name: decryptText(row.resume_name), size: row.resume_size, type: row.resume_mime }
      : null,
  };
}

export const APP_SELECT = `
  SELECT a.*, r.file_name AS resume_name, r.size_bytes AS resume_size, r.mime_type AS resume_mime
  FROM applications a LEFT JOIN resumes r ON r.application_id = a.id
`;

export async function getApplication(id, client = pool) {
  const { rows } = await client.query(`${APP_SELECT} WHERE a.id = $1`, [id]);
  return rows[0] ? toApplication(rows[0]) : null;
}
