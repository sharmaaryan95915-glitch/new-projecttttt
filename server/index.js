import express from 'express';
import multer from 'multer';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { existsSync } from 'node:fs';
import { APP_SELECT, contactHashes, decryptBytes, encryptBytes, encryptText, getApplication, migrate, pool, query, toApplication } from './db.js';
import { decryptText } from './crypto.js';
import { notifyNewApplication } from './notify.js';
import { checkResume, DOCUMENT_IDS, LESSON_IDS, normaliseMobile, onboarding, stageAccess, validateApplication } from './rules.js';
import {
  bearer,
  createAdminToken,
  createLoginGuard,
  generateReferenceId,
  randomToken,
  rateLimit,
  safeEqual,
  sha256,
  verifyAdminToken,
} from './security.js';

const PORT = Number(process.env.PORT) || 3000;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || '';
const TRAINING_CODE = process.env.TRAINING_ACCESS_CODE || 'TRAIN-2026';
const DOCUMENTS_CODE = process.env.DOCUMENTS_ACCESS_CODE || 'DOCS-2026';
const ALLOWED_ORIGINS = (process.env.ALLOWED_ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean);
const PUBLIC_URL = process.env.PUBLIC_URL || '';
const MAX_PER_CONTACT = Math.max(1, Number(process.env.APPLICATIONS_PER_CONTACT) || 2);

if (!ADMIN_PASSWORD) console.warn('ADMIN_PASSWORD is not set — the Recruitment Admin console is disabled until it is.');

const app = express();
app.set('trust proxy', 1);
app.disable('x-powered-by');

app.use((req, res, next) => {
  res.set({
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'X-Frame-Options': 'SAMEORIGIN',
    'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=()',
    'Cross-Origin-Opener-Policy': 'same-origin',
  });
  next();
});

// CORS for the API, so a separately hosted frontend (e.g. a Render static site) can call it.
app.use('/api', (req, res, next) => {
  const origin = req.get('origin');
  if (origin && ALLOWED_ORIGINS.includes(origin)) {
    res.set({
      'Access-Control-Allow-Origin': origin,
      'Access-Control-Allow-Headers': 'Authorization, Content-Type',
      'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE, OPTIONS',
      'Access-Control-Max-Age': '600',
      Vary: 'Origin',
    });
  }
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  res.set('Cache-Control', 'no-store');
  next();
});

app.use('/api', express.json({ limit: '100kb' }));

// Overall API limit per IP, plus a tighter one for the admin console.
app.use('/api', rateLimit({ key: 'api', windowMs: 60_000, max: 240 }));
app.use('/api/admin', rateLimit({ key: 'admin-api', windowMs: 5 * 60_000, max: 300 }));

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024, files: 1, fields: 20 } });

// Wrap async handlers so errors reach the error middleware.
const h = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

const historyEntry = (status, note) => ({ status, at: new Date().toISOString(), ...(note ? { note: String(note).slice(0, 500) } : {}) });

async function issueCandidateToken(applicationId, client = pool) {
  const token = randomToken();
  await client.query('INSERT INTO candidate_sessions (token_hash, application_id) VALUES ($1, $2)', [sha256(token), applicationId]);
  return token;
}

// ---------- Public ----------

app.get('/api/health', h(async (_req, res) => {
  await query('SELECT 1');
  res.json({ ok: true });
}));

app.get('/api/config', (_req, res) => {
  res.json({ emailAlerts: Boolean(process.env.RESEND_API_KEY && process.env.NOTIFY_EMAIL), adminEnabled: Boolean(ADMIN_PASSWORD) });
});

app.post(
  '/api/applications',
  rateLimit({ key: 'apply', windowMs: 60 * 60_000, max: 20 }),
  (req, res, next) =>
    upload.single('resume')(req, res, (err) => {
      if (err?.code === 'LIMIT_FILE_SIZE') return res.status(400).json({ error: 'Resume must be 5 MB or smaller.', fields: { resume: 'File is larger than 5 MB.' } });
      if (err) return next(err);
      next();
    }),
  h(async (req, res) => {
    const { value, errors } = validateApplication(req.body);
    const resumeError = checkResume(req.file);
    if (errors || resumeError) {
      return res.status(400).json({ error: 'Please correct the highlighted fields.', fields: { ...errors, ...(resumeError ? { resume: resumeError } : {}) } });
    }
    if (req.body.consent !== 'true') return res.status(400).json({ error: 'Please confirm the declaration.', fields: { consent: 'Please confirm the declaration to continue.' } });

    const { mobileHash, emailHash } = contactHashes(value.mobile, value.email);
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      // Serialise submissions for the same mobile / email so the limit can't be raced.
      await client.query('SELECT pg_advisory_xact_lock(hashtext($1))', [mobileHash]);
      await client.query('SELECT pg_advisory_xact_lock(hashtext($1))', [emailHash]);
      const { rows: [used] } = await client.query(
        'SELECT count(*) FILTER (WHERE mobile_hash = $1)::int AS mobile, count(*) FILTER (WHERE email_hash = $2)::int AS email FROM applications',
        [mobileHash, emailHash],
      );
      if (used.mobile >= MAX_PER_CONTACT || used.email >= MAX_PER_CONTACT) {
        await client.query('ROLLBACK');
        const fields = {};
        if (used.mobile >= MAX_PER_CONTACT) fields.mobile = `This mobile number has already been used for ${MAX_PER_CONTACT} applications.`;
        if (used.email >= MAX_PER_CONTACT) fields.email = `This email address has already been used for ${MAX_PER_CONTACT} applications.`;
        return res.status(409).json({
          error: `Only ${MAX_PER_CONTACT} applications are allowed per mobile number and per email address. Use "My Application" to track an existing application.`,
          fields,
        });
      }
      let id = generateReferenceId();
      for (let i = 0; i < 5; i++) {
        const { rowCount } = await client.query('SELECT 1 FROM applications WHERE id = $1', [id]);
        if (!rowCount) break;
        id = generateReferenceId();
      }
      const history = [historyEntry('Application Received', 'Application submitted from the candidate portal.')];
      await client.query(
        `INSERT INTO applications (id, full_name, mobile, email, city, state, preferred_date, preferred_time, department, additional_info, history, program, internship_duration, mobile_hash, email_hash)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)`,
        [
          id,
          encryptText(value.fullName),
          encryptText(value.mobile),
          encryptText(value.email),
          encryptText(value.city),
          encryptText(value.state),
          value.preferredDate,
          value.preferredTime,
          value.department,
          encryptText(value.additionalInfo),
          JSON.stringify(history),
          value.program,
          value.internshipDuration,
          mobileHash,
          emailHash,
        ],
      );
      const isPdf = req.file.originalname.toLowerCase().endsWith('.pdf');
      await client.query(
        'INSERT INTO resumes (application_id, file_name, mime_type, size_bytes, data) VALUES ($1,$2,$3,$4,$5)',
        [
          id,
          encryptText(path.basename(req.file.originalname).slice(0, 200)),
          isPdf ? 'application/pdf' : 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
          req.file.size,
          encryptBytes(req.file.buffer),
        ],
      );
      const token = await issueCandidateToken(id, client);
      await client.query('COMMIT');
      const application = await getApplication(id);
      res.status(201).json({ application, token });
      notifyNewApplication(application, PUBLIC_URL ? `${PUBLIC_URL}/#admin` : '');
    } catch (err) {
      await client.query('ROLLBACK').catch(() => {});
      throw err;
    } finally {
      client.release();
    }
  }),
);

app.post(
  '/api/applications/lookup',
  rateLimit({ key: 'lookup', windowMs: 15 * 60_000, max: 20 }),
  h(async (req, res) => {
    const ref = String(req.body?.reference ?? '').trim().toUpperCase();
    const contact = String(req.body?.contact ?? '').trim().toLowerCase();
    if (!ref || !contact) return res.status(400).json({ error: 'Enter your reference ID and email or mobile number.' });
    const { mobileHash, emailHash } = contactHashes(normaliseMobile(contact), contact);
    const { rows } = await query(`${APP_SELECT} WHERE a.id = $1 AND (a.email_hash = $2 OR a.mobile_hash = $3)`, [ref, emailHash, mobileHash]);
    if (!rows[0]) return res.status(404).json({ error: 'No application matches these details. Check your reference ID and contact details.' });
    const token = await issueCandidateToken(rows[0].id);
    res.json({ application: toApplication(rows[0]), token });
  }),
);

// ---------- Candidate (token issued at submit / lookup) ----------

const candidate = h(async (req, res, next) => {
  const token = bearer(req);
  if (!token) return res.status(401).json({ error: 'Not signed in.' });
  const { rows } = await query('SELECT application_id FROM candidate_sessions WHERE token_hash = $1', [sha256(token)]);
  if (!rows[0]) return res.status(401).json({ error: 'Your session has expired. Track your application again.' });
  req.applicationId = rows[0].application_id;
  next();
});

app.get('/api/me', candidate, h(async (req, res) => {
  res.json({ application: await getApplication(req.applicationId) });
}));

app.post('/api/me/logout', candidate, h(async (req, res) => {
  await query('DELETE FROM candidate_sessions WHERE token_hash = $1', [sha256(bearer(req))]);
  res.json({ ok: true });
}));

app.get('/api/me/resume', candidate, h(async (req, res) => sendResume(req.applicationId, res)));

app.post('/api/me/training/unlock', candidate, rateLimit({ key: 'code', windowMs: 15 * 60_000, max: 15 }), h(async (req, res) => {
  const app_ = await getApplication(req.applicationId);
  if (!stageAccess(app_).interviewApproved) return res.status(403).json({ error: 'Training is available only after interview approval.' });
  if (!safeEqual(req.body?.code ?? '', TRAINING_CODE, { caseInsensitive: true })) return res.status(400).json({ error: 'Incorrect training access code. Please check and try again.' });
  await query(`UPDATE applications SET training = jsonb_set(training, '{unlocked}', 'true'), updated_at = now() WHERE id = $1`, [req.applicationId]);
  res.json({ application: await getApplication(req.applicationId) });
}));

app.post('/api/me/training/lessons/:lessonId', candidate, h(async (req, res) => {
  const { lessonId } = req.params;
  if (!LESSON_IDS.includes(lessonId)) return res.status(404).json({ error: 'Unknown lesson.' });
  const app_ = await getApplication(req.applicationId);
  if (!stageAccess(app_).trainingUnlocked) return res.status(403).json({ error: 'Training is locked.' });
  const set = new Set(app_.training.completedLessons);
  if (req.body?.completed) set.add(lessonId);
  else set.delete(lessonId);
  const completedLessons = LESSON_IDS.filter((id) => set.has(id));
  const done = completedLessons.length === LESSON_IDS.length;
  const training = { ...app_.training, completedLessons, completedAt: done ? app_.training.completedAt ?? new Date().toISOString() : undefined };
  await query('UPDATE applications SET training = $2, updated_at = now() WHERE id = $1', [req.applicationId, JSON.stringify(training)]);
  res.json({ application: await getApplication(req.applicationId) });
}));

app.post('/api/me/documents/unlock', candidate, rateLimit({ key: 'code', windowMs: 15 * 60_000, max: 15 }), h(async (req, res) => {
  const app_ = await getApplication(req.applicationId);
  const access = stageAccess(app_);
  if (!access.trainingComplete) return res.status(403).json({ error: 'Complete your training to access documents.' });
  if (!access.documentsApproved) return res.status(403).json({ error: 'Document access has not been approved by the hiring team yet.' });
  if (!safeEqual(req.body?.code ?? '', DOCUMENTS_CODE, { caseInsensitive: true })) return res.status(400).json({ error: 'Incorrect document access code. Please check and try again.' });
  await query(`UPDATE applications SET documents = jsonb_set(documents, '{unlocked}', 'true'), updated_at = now() WHERE id = $1`, [req.applicationId]);
  res.json({ application: await getApplication(req.applicationId) });
}));

app.post('/api/me/documents/:docId/sign', candidate, h(async (req, res) => {
  const { docId } = req.params;
  if (!DOCUMENT_IDS.includes(docId)) return res.status(404).json({ error: 'Unknown document.' });
  const app_ = await getApplication(req.applicationId);
  if (!stageAccess(app_).documentsUnlocked) return res.status(403).json({ error: 'Documents are locked.' });
  if (app_.documents.signatures[docId]) return res.json({ application: app_ });
  const clean = (s) => String(s ?? '').trim().replace(/\s+/g, ' ');
  const name = clean(req.body?.name);
  if (!req.body?.accepted) return res.status(400).json({ error: 'Please confirm that you have read and accept this document.' });
  if (name.toLowerCase() !== clean(app_.fullName).toLowerCase()) {
    return res.status(400).json({ error: `Signature must match your full legal name as submitted: "${app_.fullName}".` });
  }
  if (docId === onboarding.joiningLetterId && DOCUMENT_IDS.some((id) => id !== docId && !app_.documents.signatures[id])) {
    return res.status(400).json({ error: 'Sign all other documents before the Joining Letter.' });
  }
  const signature = { signedName: name, signedAt: new Date().toISOString(), ip: req.ip };
  await query(`UPDATE applications SET documents = jsonb_set(documents, ARRAY['signatures', $2::text], $3::jsonb), updated_at = now() WHERE id = $1`, [
    req.applicationId,
    docId,
    JSON.stringify(signature),
  ]);
  res.json({ application: await getApplication(req.applicationId) });
}));

// ---------- Admin ----------

const loginGuard = createLoginGuard({ windowMs: 15 * 60_000, max: 5, globalMax: 50 });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

app.post('/api/admin/login', rateLimit({ key: 'admin-login', windowMs: 15 * 60_000, max: 20 }), h(async (req, res) => {
  if (!ADMIN_PASSWORD) return res.status(503).json({ error: 'Admin access is not configured on the server (ADMIN_PASSWORD).' });
  const wait = loginGuard.blockedFor(req.ip);
  if (wait) {
    res.set('Retry-After', String(wait));
    return res.status(429).json({ error: `Too many failed sign-in attempts. Admin sign-in is locked — try again in ${Math.ceil(wait / 60)} minute(s).` });
  }
  if (!safeEqual(String(req.body?.password ?? ''), ADMIN_PASSWORD)) {
    loginGuard.fail(req.ip);
    console.warn(`Failed admin sign-in from ${req.ip}`);
    await sleep(800); // slow down guessing
    return res.status(401).json({ error: 'Incorrect admin password.' });
  }
  loginGuard.success(req.ip);
  console.log(`Admin signed in from ${req.ip}`);
  res.json({ token: createAdminToken() });
}));

const admin = (req, res, next) => {
  if (!verifyAdminToken(bearer(req))) return res.status(401).json({ error: 'Your admin session has expired. Please sign in again.' });
  next();
};

app.get('/api/admin/applications', admin, h(async (_req, res) => {
  const { rows } = await query(`${APP_SELECT} ORDER BY a.submitted_at DESC LIMIT 2000`);
  res.json({ applications: rows.map(toApplication) });
}));

app.get('/api/admin/applications.csv', admin, h(async (_req, res) => {
  const { rows } = await query(`${APP_SELECT} ORDER BY a.submitted_at DESC`);
  const cols = ['id', 'program', 'internshipDuration', 'fullName', 'mobile', 'email', 'city', 'state', 'department', 'preferredDate', 'preferredTime', 'status', 'documentsApproved', 'joiningApproved', 'submittedAt', 'additionalInfo'];
  const cell = (v) => {
    let s = String(v ?? '');
    if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`; // avoid spreadsheet formula injection
    return `"${s.replace(/"/g, '""')}"`;
  };
  const csv = [cols.join(','), ...rows.map(toApplication).map((a) => ({ ...a, documentsApproved: a.approvals.documents ? 'Yes' : 'No', joiningApproved: a.approvals.joining ? 'Yes' : 'No' })).map((a) => cols.map((c) => cell(a[c])).join(','))].join('\r\n');
  res.set({ 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="payandserve-applications.csv"' });
  res.send('﻿' + csv);
}));

app.get('/api/admin/applications/:id/resume', admin, h(async (req, res) => sendResume(req.params.id, res)));

app.patch('/api/admin/applications/:id', admin, h(async (req, res) => {
  const current = await getApplication(req.params.id);
  if (!current) return res.status(404).json({ error: 'Application not found.' });
  const { status, note, interview, joiningDate, approvals } = req.body ?? {};
  const sets = [];
  const params = [req.params.id];
  let history = current.history;

  if (status !== undefined) {
    if (!onboarding.statuses.includes(status)) return res.status(400).json({ error: 'Invalid status.' });
    if (status !== current.status || note) {
      history = [...history, historyEntry(status, note)];
      params.push(status);
      sets.push(`status = $${params.length}`);
    }
  }
  if (interview !== undefined) {
    if (interview !== null) {
      const ok = /^\d{4}-\d{2}-\d{2}$/.test(interview.date ?? '') && onboarding.interviewTimeSlots.includes(interview.time) && ['In-person', 'Video call', 'Phone call'].includes(interview.mode);
      if (!ok) return res.status(400).json({ error: 'Interview needs a valid date, time and mode.' });
    }
    params.push(
      interview === null
        ? null
        : JSON.stringify({ date: interview.date, time: interview.time, mode: interview.mode, instructions: String(interview.instructions ?? '').slice(0, 1000) }),
    );
    sets.push(`interview = $${params.length}`);
  }
  if (approvals !== undefined) {
    if (typeof approvals !== 'object' || approvals === null) return res.status(400).json({ error: 'Invalid approvals.' });
    const next = { ...current.approvals };
    const LABEL = { documents: 'Document access', joining: 'Joining' };
    for (const key of ['documents', 'joining']) {
      if (approvals[key] === undefined) continue;
      if (typeof approvals[key] !== 'boolean') return res.status(400).json({ error: 'Invalid approvals.' });
      if (approvals[key] === !!current.approvals[key]) continue;
      next[key] = approvals[key] ? { approvedAt: new Date().toISOString() } : null;
      history = [...history, historyEntry(status ?? current.status, `${LABEL[key]} ${approvals[key] ? 'approved' : 'approval withdrawn'} by the hiring team.`)];
    }
    params.push(JSON.stringify(next));
    sets.push(`approvals = $${params.length}`);
  }
  if (history !== current.history) {
    params.push(JSON.stringify(history));
    sets.push(`history = $${params.length}`);
  }
  if (joiningDate !== undefined) {
    if (joiningDate && !/^\d{4}-\d{2}-\d{2}$/.test(joiningDate)) return res.status(400).json({ error: 'Invalid joining date.' });
    params.push(joiningDate || null);
    sets.push(`joining_date = $${params.length}`);
  }
  if (sets.length) await query(`UPDATE applications SET ${sets.join(', ')}, updated_at = now() WHERE id = $1`, params);
  res.json({ application: await getApplication(req.params.id) });
}));

app.delete('/api/admin/applications/:id', admin, h(async (req, res) => {
  const { rowCount } = await query('DELETE FROM applications WHERE id = $1', [req.params.id]);
  if (!rowCount) return res.status(404).json({ error: 'Application not found.' });
  res.json({ ok: true });
}));

async function sendResume(id, res) {
  const { rows } = await query('SELECT file_name, mime_type, data FROM resumes WHERE application_id = $1', [id]);
  if (!rows[0]) return res.status(404).json({ error: 'Resume not found.' });
  res.set({
    'Content-Type': rows[0].mime_type,
    'Content-Disposition': `inline; filename="${decryptText(rows[0].file_name).replace(/["\\\r\n]/g, '_')}"`,
    'Cache-Control': 'private, no-store',
  });
  res.send(decryptBytes(rows[0].data));
}

app.use('/api', (_req, res) => res.status(404).json({ error: 'Not found.' }));

// ---------- Frontend ----------
const dist = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'dist');
if (existsSync(dist)) {
  app.use(express.static(dist, { maxAge: '1h', setHeaders: (res, file) => {
    if (file.includes(`${path.sep}assets${path.sep}`)) res.set('Cache-Control', 'public, max-age=31536000, immutable');
  } }));
  app.get(/.*/, (_req, res) => res.sendFile(path.join(dist, 'index.html')));
}

// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: 'Something went wrong on our side. Please try again.' });
});

await migrate();
app.listen(PORT, () => console.log(`Pay&Serve portal listening on :${PORT}`));
