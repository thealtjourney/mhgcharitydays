# Charity Days Swap Shop — Prototype Build Brief

## What This Is

A **prototype**, not a production app. The goal is to prove the look, feel, and flows of a charity-day swap shop for Mereside Housing Group, so we can show it to the Executive Leadership Team and decide whether to invest in a proper build.

Optimise for:
- **Visually polished** — this will be demoed to senior leadership.
- **Easy to change** — if a flow looks wrong in the demo, we want to be able to reshape it in an afternoon.
- **Realistic data** — seeded with believable scenarios so the dashboards aren't empty boxes.

Do **not** optimise for:
- Production-grade security (beyond basic sanity).
- Scalability.
- Real authentication.
- Real email.
- Cloud deployment.

We will rebuild this properly once the concept is validated. Treat this as a high-fidelity interactive mockup that happens to have a real database behind it.

## Context

Mereside Housing Group is a UK social housing provider with ~2,200 staff. Every member of staff has **two charity days per year** — paid leave to be used for social good. They're heavily underutilised. The app lets staff list things they need help with (community projects, estate tidy-ups, furniture builds, gardening, litter picks, decorating, etc.) and lets colleagues offer their charity days to help.

**One charity day = 7 hours.** The headline metric across the app is *hours of social value contributed*. It lands better with ELT and tenants than "days".

## Users (All Dummy)

A simple "Sign in as…" dropdown on the landing page. No password. Pick a user from the seed list, you're signed in. A "Sign out" button returns you to the dropdown.

Seed users (~15 total, in `seed-users.json`), with:
- A realistic spread across 4 directorates (e.g. *Housing*, *Property Services*, *Customer Experience*, *Corporate Services*).
- A clear manager hierarchy — some users are managers, some are individual contributors, some are senior leaders.
- One user flagged as **Admin** for showing the admin views.
- Realistic UK names, plausible job titles (e.g. *Housing Officer*, *Caretaker*, *Data Analyst*, *Customer Service Advisor*, *ICT Project Coordinator*).

Roles, derived from the seed data:
- **Staff** — list, browse, offer, accept, withdraw, confirm, comment.
- **Line Manager** — same as Staff, plus approves their direct reports' offers. Anyone who appears as someone else's manager in the seed gets these capabilities automatically.
- **Admin** — moderate listings, manage categories, see full reporting, override approvals.

## Core User Stories

### Listing a request
A staff member creates a listing. Fields:
- Title
- Description
- Location (free text + optional postcode)
- Date(s)
- Number of helpers needed
- Duration (half day = 3.5 hours / full day = 7 hours)
- Category — *furniture build*, *gardening*, *litter pick*, *estate tidy*, *decorating*, *digital help*, *event support*, *other*
- Optional photo (single image, stored locally on disk)

Listing statuses: **Open**, **Filled**, **In Progress**, **Completed**, **Cancelled**.

### Browsing & offering
- Staff browse open listings with filters (category, date, location, helpers still needed).
- A staff member offers to help on a listing.
- The requester sees who's offered, accepts/declines.
- A helper can withdraw up to 48 hours before the date.
- When the date passes, both parties confirm it happened. Once confirmed, the hours are **counted**.

### Manager approval (in-app only — no email)
- When a requester accepts an offer, the helper's manager is notified **in-app**.
- The manager sees pending approvals on their dashboard with an Approve/Decline action.
- If no response in 5 working days, an in-app reminder appears. After 10 working days, the offer auto-approves and admin is notified.
- Both helper and requester see the offer's state on their dashboards (*Awaiting manager approval*, *Approved*, *Declined*).
- Admin can override approvals.

For the prototype, all approval interaction happens **inside the app**. Notifications appear in the in-app notifications panel. No emails are sent — not even simulated ones. The whole flow can be demonstrated by signing in as one user, doing an action, signing out, signing in as another user, and seeing what they see.

### Tracking & reporting

**Headline metric across the app: hours of social value contributed.**

**Personal dashboard** (every user):
- Hours used this year (out of 14 — two days × 7 hours).
- Hours pledged but not yet completed.
- Listings I've created (with their status).
- My contribution history.
- Pending approvals (if I'm a manager).

**Home page tile** (visible to all signed-in users):
- Hours of social value **committed** YTD (pledged but not completed).
- Hours of social value **delivered** YTD (both parties confirmed).
- Number of listings completed.
- Progress against potential — *"if every member of staff used both days: 30,800 hours available. We've delivered X hours (Y%)."*

**Admin dashboard**:
- Everything above.
- Breakdown by category (chart).
- Breakdown by directorate (chart).
- Heatmap of activity over the year.
- List of stalled approvals.
- CSV export.

### Notifications (in-app only)
A bell icon in the header with a count. Clicking it shows recent notifications. Triggers:
- Someone offered on your listing → requester
- Your offer was accepted/declined → helper
- Your direct report has an offer awaiting your approval → manager
- 48-hour reminder before the date → both parties
- Confirmation prompt after the date → both parties

Notifications are marked read when viewed. Persisted in the database so they survive across sessions.

## Visual Design

This is going in front of ELT. **Make it look good.** Specifically:

- Clean, modern, professional aesthetic. Not corporate-bland, not consumer-playful — somewhere thoughtful in the middle. Think how a well-designed internal tool at a values-driven organisation should feel.
- A clear sense of warmth and community — this app is *about* people helping people, and the design should reflect that.
- Use space well. Don't cram. Generous padding, clear hierarchy.
- Use colour purposefully. A single accent colour for actions, a secondary tone for status, neutrals for everything else.
- Charts and dashboards should look like something you'd see in a polished SaaS product, not a 2010-era admin panel.
- Photos on listings should feel inviting — round corners, soft shadows, treat them well.
- Mobile-responsive (staff will likely view on phones).
- Accessible (good contrast, keyboard navigable, semantic HTML).

Pick a sensible component library (Tailwind + something like shadcn/ui, or your equivalent recommendation). Don't reinvent UI primitives.

## Seed Data — Make It Demo-Ready

The app should look alive the moment you open it. Seed:

- **~15 users** across 4 directorates with a real manager hierarchy (3–4 managers each with 2–4 direct reports).
- **10–12 listings** in mixed states:
  - 3–4 **Open** (taking offers) — varied categories.
  - 2 **Filled** (helpers committed, awaiting the date).
  - 1 **In Progress** (it's the date today).
  - 3–4 **Completed** (both parties confirmed) — this populates the "hours delivered" dashboard from the first time it's opened.
  - 1 **Cancelled** (for completeness).
- **Stock photos** for the completed and in-progress listings — community gardening, litter picking, etc. (royalty-free; suggestion: Unsplash with attribution in seed comments).
- **Manager approvals** in mixed states — some pending, some approved, some declined.
- A handful of **notifications** already in the bell icon for the default-selected user, so the feature is immediately visible.
- **Dashboard numbers that look real** — not all zeros, not all maxed out. Something like *"127 hours delivered, 84 hours committed, 18% of potential"* — believable for a fictional partial year.

## Technical Approach

Keep it simple. This is a prototype.

- **Frontend**: React + TypeScript + Tailwind. Use a component library (shadcn/ui or similar).
- **Backend**: Node.js + TypeScript (Fastify or Express).
- **Database**: **SQLite**, file-based. No Docker, no Postgres, no server setup. Migrations or a simple init script — your call, but it should "just work".
- **File uploads**: local disk (`./uploads`).
- **Auth**: dummy. Session cookie containing the selected user's id. No password, no hashing, no tokens.
- **Startup**: `npm install && npm run dev` and it runs. One terminal, one command. Document it clearly.
- **Charts**: Recharts or Chart.js — whatever's cleanest.

Single repo, monorepo-light structure is fine (`/web` and `/api` folders, or a single Next.js / Remix app — Cowork's call).

## Deliverables

1. A working prototype that runs locally with one command, seeded with realistic demo data.
2. A short README:
   - How to run it.
   - The seed users and how to switch between them.
   - What's faked (auth, email/notifications, file storage) — so the next person isn't confused about what's "real" and what's prototype.
   - A "What's missing for production" section listing exactly what would need to change to make this real (Entra auth, Microsoft Graph email, Azure deployment, security hardening, etc.).
3. A short demo script — 5 minutes of "here's what to click to show ELT the key value", in the README or a separate `DEMO.md`.

## Scope Discipline

This is a prototype. Resist the urge to build for production.

- **No tests** beyond smoke-level sanity. We'll add proper testing in the production rebuild.
- **No CI/CD.** Local only.
- **No security hardening beyond basic input validation.** It's behind a dummy login and runs on a laptop.
- **No interface abstractions** for auth, email, storage. Write them straightforwardly. We'll abstract properly when we rebuild for Azure.
- **No accessibility audit beyond sensible defaults.** Semantic HTML and decent contrast are enough for the prototype.

If you find yourself building anything that feels like infrastructure — stop. This needs to look great and demo well, not be production-ready.

## What's Deferred (Production Rebuild)

Listed explicitly so we don't forget. None of this is built now:

- Microsoft Entra ID / SSO authentication.
- Microsoft Graph `sendMail` for email notifications.
- Microsoft Graph for resolving the line manager hierarchy.
- Azure deployment (App Service, Postgres, Key Vault, Blob Storage).
- Private networking (Private Endpoints, internal-only access).
- Bicep infrastructure-as-code.
- Production security: CSRF tokens, rate limiting, audit logging, file upload scanning, secrets management.
- GDPR tooling: data retention, subject access requests, anonymisation.
- Logging integration with Rapid7 InsightIDR.
- Integration with Cascade IRIS for charity day balance.
- CI/CD pipeline.
- Automated testing.

All of the above goes into the production rebuild brief once the prototype is approved.

## Decisions Already Made

1. **Prototype first**, production rebuild later. This brief is for the prototype only.
2. **All dummy data.** No real users, no real Entra, no real email.
3. **One day = 7 hours.** Headline metric is hours.
4. **Annual allowance is 14 hours (2 days) per user.**
5. **In-app notifications only** — no email of any kind in the prototype.
6. **Manager approval is part of the flow** and demoable in-app.
7. **Visual polish is a priority.** It's going in front of ELT.

## Open Questions

Pick sensible defaults and flag them in the README:

1. **Financial year vs. calendar year** for the 14-hour reset. Default: Mereside financial year (1 April).
2. **Year-end behaviour** — roll over or lose unused hours? Default: lose (encourages use).
3. **Number of helpers per listing** — cap at e.g. 10, or unlimited? Default: cap at 10 for sanity.

## Out of Scope

- Mobile native apps (responsive web is enough).
- Anything tenant-facing or public.
- Gamification, leaderboards, social feed.
- Photo galleries beyond one thumbnail per listing.
- Comments on listings (defer — keep the prototype tight).
