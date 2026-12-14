# Pay&Serve — Recruitment & Employee Onboarding Portal

**A Unique Service Platform.** · A brand of Prabhay Servico Infotech Solutions Private Limited.

The complete candidate journey, backed by a PostgreSQL database:

> Application → Interview Approval → Training Access Code → Training Videos → Training Completion → Document Access Code → Digital Document Signing → Joining Letter → Final Joining

- **Frontend:** React 19 + TypeScript + Tailwind CSS v4 (Vite), Magic UI components (Motion), hero light effects (eclipse horizon, light beams, cursor glow, spotlight, scroll-rising preview), 3D globe with three.js / React Three Fiber, and a Day / Night theme switch (remembered per device).
- **Backend:** Node.js + Express 5 (`server/`), PostgreSQL (`pg`). Resumes are stored in the database.
- Every application submitted on the site is saved in the database and appears in **Admin** (header → Admin), where you can review, approve, download resumes and export everything as CSV. Optional email alerts are sent for each new application.

## Run locally

You need Node 20+ and a PostgreSQL database.

```bash
npm install
npm run build
DATABASE_URL=postgres://user:pass@localhost:5432/payandserve ADMIN_PASSWORD=choose-a-password SESSION_SECRET=long-random-string DATA_ENCRYPTION_KEY=another-long-random-string npm start
# → http://localhost:3000
```

For frontend development with hot reload, run the server as above on port 3000 and `npm run dev` in another terminal (Vite proxies `/api` to it).

Tables are created automatically on first start (`server/db.js`).

## Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | yes | PostgreSQL connection string |
| `ADMIN_PASSWORD` | yes | Password for the Recruitment Admin console |
| `SESSION_SECRET` | yes | Long random string used to sign admin sessions |
| `DATA_ENCRYPTION_KEY` | yes | Long random string that encrypts candidates' personal data and resumes (AES-256-GCM). **Back it up and never change it** — data encrypted with a lost key cannot be read |
| `APPLICATIONS_PER_CONTACT` | no | Most applications allowed per mobile number and per email address (default `2`) |
| `TRAINING_ACCESS_CODE` | no | Training access code (default `TRAIN-2026`) |
| `DOCUMENTS_ACCESS_CODE` | no | Document access code (default `DOCS-2026`) |
| `PUBLIC_URL` | no | Public site URL, used for the link in email alerts |
| `ALLOWED_ORIGINS` | no | Comma-separated origins allowed to call the API from another domain (e.g. a separate static frontend) |
| `RESEND_API_KEY`, `NOTIFY_EMAIL` | no | Email alert for every new application, sent through [Resend](https://resend.com) to `NOTIFY_EMAIL` |
| `NOTIFY_FROM` | no | Sender address for alerts (a domain verified in Resend) |
| `VITE_API_URL` | build-time, no | Only when the frontend is hosted separately from the API: the API's base URL |

All codes and the admin password are checked on the server, never in the browser.

## Security

- **Encryption at rest:** name, mobile, email, city, state, notes, resume file name and resume file are stored encrypted (AES-256-GCM, `DATA_ENCRYPTION_KEY`). Mobile and email are matched through keyed hashes (HMAC-SHA256), so they are never stored in plain text. Older rows are encrypted automatically on the next start.
- **Spam limit:** at most `APPLICATIONS_PER_CONTACT` (default 2) applications per mobile number and per email address. `+91`/leading-zero numbers, `+tags` and Gmail dots count as the same contact. Deleting an application in Admin frees its slot.
- **Rate limits:** admin sign-in locks an IP for 15 minutes after 5 wrong passwords (all sign-ins lock after 50 failures from any IPs), failed attempts are slowed and logged; admin API 300 requests / 5 min per IP; all API 240 requests / min per IP; applications 20 / hour per IP; access codes 15 tries / 15 min.

## SEO

`shared/seo.json` holds page titles, descriptions, keywords and the site URL. The build (`seo-plugin.mjs`) generates real, crawlable pages at `/`, `/internships/`, `/apply/` and `/track-application/` with Open Graph and schema.org data, plus `sitemap.xml` and `robots.txt`. Optional build variables: `SITE_URL` (custom domain), `GOOGLE_SITE_VERIFICATION`, `BING_SITE_VERIFICATION`.

To get indexed: add the site in [Google Search Console](https://search.google.com/search-console) (and Bing Webmaster Tools), verify it with the meta-tag value via `GOOGLE_SITE_VERIFICATION` on the static site, then submit `sitemap.xml`.

## Deploy on Render

1. Create a **PostgreSQL** database.
2. Create a **Web Service** from this repository: build `npm ci && npm run build`, start `npm start`.
3. Set `DATABASE_URL` (the database's internal URL), `ADMIN_PASSWORD`, `SESSION_SECRET`, `DATA_ENCRYPTION_KEY` and, optionally, the other variables above.

The web service serves both the API and the website.

## Configure content (`shared/onboarding.json`, `src/config/portal.ts`)

| What | Where |
| --- | --- |
| Training lessons and videos | `shared/onboarding.json` → `lessons[].videoUrl` / `videoFile` |
| Onboarding documents (PDF links) | `shared/onboarding.json` → `documents[].fileUrl` |
| Departments, statuses, interview time slots | `shared/onboarding.json` |
| Hero / interview background videos | `src/config/portal.ts` → `BACKGROUND_VIDEOS` |
| Internship durations | `shared/onboarding.json` → `internshipDurations` |
| Internship photos (office, team, mentor, certificate) | put images in `public/internships/` and set `src/config/portal.ts` → `INTERNSHIP_IMAGES[...].src` (empty = built-in illustration) |

`shared/onboarding.json` is read by both the website and the server, so the rules stay in one place. The Joining Letter is always the last document and can be signed only after every other document.

## Try the full flow

1. **Schedule Interview** (or **Internships → Apply for Internship**) → choose Job or Internship → submit the form → note your reference ID.
2. **Admin** → your `ADMIN_PASSWORD` → **Review** the application → **Approve interview**.
3. **Training** → training access code → mark every lesson as completed.
4. **Admin → Review → Access approvals** → **Approve** document access for that application ID.
5. **Documents** → document access code → **Accept & Sign** each document, typing your full name as submitted.
6. **Admin → Review → Access approvals** → **Approve** joining. **Joining** opens once the Joining Letter is signed and joining is approved.

Approvals can be given in advance or withdrawn at any time; the server enforces them, not just the page.

## Project structure

```
server/                 Express API (index.js), database (db.js), rules, security, email alerts
shared/onboarding.json  lessons, documents, departments, statuses (used by client and server)
src/
  context/PortalContext all app state and actions, calling the API
  lib/api.ts            typed API client
  components/magicui/   Magic UI components (MIT)
  components/effects/   hero light effects (Eclipse, LightBeams, CursorGlow, SpotlightCone, LogoEmblem, ScrollRise)
  components/three/     3D globe (lazy-loaded)
  lib/theme.ts          Day / Night theme
  pages/                Home, Schedule, Application, Training, Documents, Joining, Admin
```

## Notes

- Typed-name e-signatures record the name, time and IP address. They are not a certified e-signature service.
- Free Render PostgreSQL databases expire after a limited period; upgrade the plan to keep data long term.

Magic UI components are © Magic UI, MIT licence (see `src/components/magicui/README.md`).
