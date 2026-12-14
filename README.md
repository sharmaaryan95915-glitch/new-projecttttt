# Pay&Serve — Recruitment & Employee Onboarding Portal

**A Unique Service Platform.** · A brand of Prabhay Servico Infotech Solutions Private Limited.

A frontend-only prototype of the complete candidate journey:

> Application → Interview Approval → Training Access Code → Training Videos → Training Completion → Document Access Code → Digital Document Signing → Joining Letter → Final Joining

Built with **React + TypeScript + Tailwind CSS** (Vite). No backend, no database: all data is stored in the browser's `localStorage`.

## Run it

```bash
npm install
npm run dev        # local development at http://localhost:5173
npm run build      # production build in dist/
npm run preview    # serve the production build
```

The output in `dist/` is a static site that works on any static host (it uses hash routing, so no server rewrites are needed).

## Configure (everything lives in `src/config/portal.ts`)

| What | Where | Placeholder value |
| --- | --- | --- |
| Training access code | `ACCESS_CODES.training` | `TRAIN-2026` |
| Document access code | `ACCESS_CODES.documents` | `DOCS-2026` |
| Recruitment Admin passcode | `ACCESS_CODES.admin` | `ADMIN-2026` |
| Hero / interview background videos | `BACKGROUND_VIDEOS` | empty → navy fallback |
| Training videos | `TRAINING_LESSONS[].videoUrl` / `videoFile` | empty → "Video coming soon" |
| Onboarding document files (PDF) | `ONBOARDING_DOCUMENTS[].fileUrl` | empty → placeholder page |
| Departments, states, time slots | `DEPARTMENTS`, `INDIAN_STATES`, `INTERVIEW_TIME_SLOTS` | — |

**Background videos:** put files in `public/videos/` and set e.g. `hero: { src: '/videos/hero.mp4', poster: '/videos/hero.jpg' }`. They always play autoplay, muted, looped and `playsInline`, with a dark overlay. If a video is missing or fails, the poster or navy backdrop is shown instead.

**Training videos:** `videoFile` takes a path in `public/` (e.g. `/videos/training/lesson-1.mp4`). `videoUrl` takes a direct MP4/WebM link or a YouTube/Vimeo URL, which is embedded automatically.

**Documents:** the Joining Letter (`id: 'joining-letter'`) is always listed last, and it can be signed only after every other document has been signed.

## Try the full flow

1. **Schedule Interview** → submit the form → note your reference ID.
2. **Admin** (header) → passcode `ADMIN-2026` → **Review** your application → *Interview decision* → **Approve interview**.
3. **Training** → code `TRAIN-2026` → mark every lesson as completed.
4. **Documents** → code `DOCS-2026` → view each document and use **Accept & Sign**, typing your full name exactly as submitted.
5. **Joining** unlocks after the Joining Letter is signed.

Admin → **Load demo data** adds sample candidates (e.g. track `PS-DEMO-C3` with `priya.nair@example.com`). **Reset all data** clears everything.

## Project structure

```
src/
  config/portal.ts        all editable settings (codes, videos, lessons, documents)
  types.ts                Application model and statuses
  context/PortalContext   app state and every action (submit, approve, unlock, sign…)
  lib/
    api.ts                data access layer (localStorage today, swap for real API calls)
    progress.ts           stage-gating rules (single source of truth)
    validation.ts         form, mobile, email and resume validation
    router.ts             tiny hash router
  components/             reusable UI (Button, Field, Modal, BackgroundVideo, AccessCodeGate…)
  pages/                  Home, Schedule, Application, Training, Documents, Joining, Admin
```

## Important: prototype limitations

- Applications are **not** sent to Pay&Serve HR. They stay only in the browser that submitted them.
- Admin approvals are **not** shared across devices or browsers. Use the same browser to see their effect. Tabs in that browser stay in sync.
- Access codes and the admin passcode are checked in the browser and are **not secure**.
- Typed-name electronic signatures are **not legally verified**.

To move to production, replace `src/lib/api.ts` with authenticated calls to a backend, verify access codes on the server, store resumes in secure file storage and use a proper e-signature provider. The UI talks only to `PortalContext`, so pages do not need to change.
