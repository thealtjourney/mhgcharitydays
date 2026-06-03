# Charity Days Swap Shop — Prototype

A high-fidelity prototype of an internal app for **Mereside Housing Group**, where staff can list community projects that need a hand and offer their two annual charity days to colleagues' projects.

The headline metric across the app is **hours of social value contributed** (1 day = 7 hours; everyone gets 14 hours a year).

This is a prototype for ELT review — visually polished, realistic data, but absolutely not production-ready. See "What's faked" and "What's missing for production" below.

---

## How to run it

```sh
npm install
npm run dev
```

Then open <http://localhost:3000>.

> If the project was previously installed on a different OS (for example via a remote agent session), delete `node_modules` first so the native `better-sqlite3` binding is rebuilt for your machine: `rm -rf node_modules .next && npm install`.

The first `npm run dev` automatically seeds the SQLite database (`data.db`) via the `predev` script. To re-seed at any time:

```sh
npm run reset
```

The seed pins "today" to **22 May 2026** so dashboards always look the same in demos.

After install, you should see something like:

```
✓ seeded data.db
   { users: 16, listings: 12, offers: 33, approvals: 27, notifications: 8 }
   delivered=126h committed=84h
```

---

## Deploying a demo to Vercel

This prototype can be put online as a **shareable demo** (e.g. to send ELT a link instead of running it on a laptop). It is still a prototype — see the caveats below.

Push this repo to GitHub, then in Vercel: **Add New → Project → import the repo → Deploy**. No environment variables are needed; the defaults work.

How the demo handles data on Vercel (where the filesystem is read-only and serverless):

- At **build time**, `npm run build` runs the seed and writes a clean `seed/snapshot.db`.
- At **runtime**, the app copies that snapshot into the writable `/tmp` directory on each cold start and runs from there (`src/lib/paths.ts` / `src/lib/db.ts`).
- This means the deployed demo is **fully interactive** — you can offer, approve, confirm, upload — but **data resets** whenever Vercel spins up a fresh instance (after idle periods or new deploys). That's intentional and fine for a demo: every visit starts from the same realistic seeded state.

Photo uploads on Vercel also go to `/tmp` and are therefore ephemeral. The seeded listing photos are remote Unsplash URLs, so the gallery always looks populated regardless.

If you ever need a demo with **persistent** data (changes that stick), that's the point where you'd move to a hosted database — but for showing ELT the flows, the resettable demo above is the lighter option. A platform with a persistent disk (Render, Railway, Fly.io) would also run this repo essentially unchanged if you prefer not to use Vercel.

---

## Seed users and roles

Sixteen users across four directorates, with a real manager hierarchy.

**Suggested default sign-in: _Aisha Okafor_** — a typical staff member with offers, completed hours, and a few notifications already in the bell. Switch to David Whitcombe to demo the approval flow, and Jen Brookes for the admin dashboard.

| User                    | Job title                              | Directorate           | Reports to        | Role         |
|-------------------------|----------------------------------------|-----------------------|-------------------|--------------|
| Priya Sharma            | Director of Housing                    | Housing               | —                 | Line manager |
| David Whitcombe         | Head of Neighbourhoods                 | Housing               | Priya Sharma      | Line manager |
| **Aisha Okafor**        | Housing Officer                        | Housing               | David Whitcombe   | Staff        |
| Tom Hartley             | Housing Officer                        | Housing               | David Whitcombe   | Staff        |
| Marcus Bailey           | Director of Property Services          | Property Services     | —                 | Line manager |
| Julia Mendoza           | Repairs Team Leader                    | Property Services     | Marcus Bailey     | Line manager |
| Ben Carmichael          | Caretaker                              | Property Services     | Julia Mendoza     | Staff        |
| Sara Khaled             | Surveyor                               | Property Services     | Julia Mendoza     | Staff        |
| Olivia Greaves          | Head of Customer Experience            | Customer Experience   | —                 | Line manager |
| Raj Patel               | Customer Service Team Leader           | Customer Experience   | Olivia Greaves    | Line manager |
| Chloe Bennett           | Customer Service Advisor               | Customer Experience   | Raj Patel         | Staff        |
| Nadia Rahman            | Complaints Resolution Officer          | Customer Experience   | Raj Patel         | Staff        |
| Simon Quinn             | Director of Corporate Services         | Corporate Services    | —                 | Line manager |
| Lauren Fitzgerald       | ICT Project Coordinator                | Corporate Services    | Simon Quinn       | Staff        |
| Kemi Adeyemi            | Data Analyst                           | Corporate Services    | Simon Quinn       | Staff        |
| **Jen Brookes**         | People & Culture Partner (Admin)       | Corporate Services    | Simon Quinn       | **Admin**    |

"Line manager" is derived automatically — anyone who appears as someone else's manager has the approvals dashboard. "Admin" is a hard flag on Jen Brookes.

---

## What's faked

Anything not in this list is real (real SQL, real state machine, real working-day arithmetic). What's faked, deliberately:

- **Authentication.** No password, no token. A single `mereside_user` cookie holds the user id. The sign-in page is a `<select>` of all seed users — pick one, you're them.
- **Notifications.** In-app only. There's no email, not even simulated. The notification bell and `/notifications` page are the entire delivery channel.
- **Manager hierarchy.** Hard-coded in `seed/seed-users.json`, not resolved from Microsoft Graph.
- **File storage.** Listing photos upload to local disk at `./uploads` and are served by an in-app route. There's no virus scan, no CDN, no Blob Storage.
- **Auto-approval cron.** Runs on every server-render via `runAutoApprovals()`, not on a real schedule. It's throttled to 15s and is idempotent.
- **Financial year defaults.** Hard-coded to 1 April → 31 March, with hours **lost** at year-end (defaults from the brief).
- **Helpers cap.** Capped at 10 per listing (default from the brief).
- **"Today" in seed data.** Pinned to 2026-05-22 so dashboards always look the same.

---

## What's missing for production

Everything below is deliberately out of scope for this prototype, and goes into the production-rebuild brief once the concept is approved:

- **Microsoft Entra ID / SSO** for real authentication.
- **Microsoft Graph** for `sendMail` (email notifications) and resolving the line-manager hierarchy.
- **Azure deployment** — App Service, Azure Database for PostgreSQL, Key Vault for secrets, Blob Storage for uploads, Private Endpoints.
- **Bicep / IaC** for infrastructure.
- **Security hardening** — CSRF tokens, rate limiting, audit logging, file upload scanning, proper secrets management.
- **GDPR tooling** — data retention, subject access requests, anonymisation.
- **Logging** integration with Rapid7 InsightIDR.
- **Integration with Cascade IRIS** for the charity-day balance source of truth.
- **CI/CD pipeline** and **automated testing** at all levels.

The prototype runs as a one-command laptop app, or as a resettable public demo on Vercel (see "Deploying a demo to Vercel" above). It uses a dummy login with no real data, so a demo deployment is acceptable — but it should **not** be treated as a production system or loaded with any real personal data.

---

## Conventions and design choices

A few things worth knowing if you're picking this up:

- **Headline metric is hours**, not days. "One day = 7 hours" is everywhere. The annual potential (15,400 hours) comes from 2 days × 7 hours × 1,100 staff. Change these in `src/lib/constants.ts` and the whole app updates.
- **The offer state machine** lives in `src/lib/types.ts` (`OfferStatus`) and is applied in the API route handlers under `src/app/api/`. The states are: `pending_requester` → `awaiting_manager` → `approved` (or `auto_approved`) → `confirmed_helper` / `confirmed_requester` → `completed`. Terminal failure states: `declined_requester`, `declined_manager`, `withdrawn`.
- **Auto-approval runs on page render**, not via a scheduled job — see `src/lib/auto-approve.ts`. It's throttled, idempotent, and scans for two things: `>= 5 working days` pending → manager reminder notification (once), `>= 10 working days` pending → auto-approve and notify admin.
- **All DB access is server-side.** Server components hit `src/lib/queries.ts` directly; the API routes do mutations. Client components only call API routes via `fetch`.
- **Hours counted as "delivered"** are only offers in status `completed` (both sides confirmed). Hours counted as "committed" are `approved` / `auto_approved` / `confirmed_helper` / `confirmed_requester`.
- **Listing status transitions** are driven by side-effects in the API routes: when accepting makes the listing full → `Filled`; when all offers are completed and the date is past → `Completed`; when a helper withdraws from a Filled listing → back to `Open`.
- **Design tokens** live in `src/app/globals.css` and `tailwind.config.ts`. Two main accents: `warmth` (terracotta) for primary actions and `sage` (green) for positive states. `shadow-soft` on resting cards, `shadow-lift` on hovered/interactive ones.

---

## Project structure

```
src/
  app/
    api/             # POST/GET endpoints for mutations + the CSV export
    listings/        # browse, detail, new
    dashboard/       # personal dashboard
    approvals/       # line manager view
    admin/           # admin view with charts and heatmap
    notifications/   # full list, grouped by day
    sign-in/         # dummy "sign in as…" picker
    uploads/[file]/  # serves files from ./uploads
  components/        # AppHeader, ListingCard, NotificationBell, etc.
  components/ui/     # shadcn-style primitives (Button, Card, Select…)
  lib/               # db, auth, session, queries, time, notifications, auto-approve
seed/
  seed-users.json    # 16 seed users
  seed.ts            # creates data.db, inserts everything
uploads/             # listing photos (created on first upload)
data.db              # SQLite DB (recreated by `npm run seed`)
```

---

## See also

- [`DEMO.md`](./DEMO.md) — a 5-minute script for showing this to ELT.
- [`cowork-brief.md`](./cowork-brief.md) — the original brief.
