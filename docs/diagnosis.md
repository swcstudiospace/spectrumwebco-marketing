# Diagnosis — Vercel outage + single-page glitch

Date: 2026-11-23. Evidence-first; no guesses. Spec n1 (SPE-37562) + n2.

## Vercel outage — root cause: DEPLOYMENT_DISABLED (payment/team), not code

- `curl -sI https://www.spectrumweb.co/` → HTTP 402, `x-vercel-error: DEPLOYMENT_DISABLED`, body "Payment required / DEPLOYMENT_DISABLED".
- Same 402 on direct `https://spectrum-web-5do0kifdk-swcstudiospace.vercel.app/`.
- `vercel ls` → deployments Ready (Production + Preview, 4-5 days ago, 1-2m builds, govantarctica-7870). Last Ready: dpl_Cieu6xQW6MLBBUtb6QTcBnhMeyTK (production) createdAt 1795070555805.
- `vercel inspect` on that ID → readyState READY, aliases include www.spectrumweb.co, framework nextjs, node 24.x, vercelConfig regions syd1 + cron /api/gmail/inbound */15.
- Interpretation: build succeeded historically; Vercel now refuses to serve ANY deployment (custom or vercel.app) with 402. Classic billing/pause disable. `vercel billing` not a CLI command — dashboard required. Consistent with STATE.md note "GitHub Actions does not start (account billing)".
- Local vs deployed: `npm run lint` clean, `scripts/build.mjs` runtime guard not yet re-run here (needs Node 24.22.1+ / Undici check). No evidence local build fails. Do not attribute outage to Next/Rstack code.
- Fix class: deployment config / billing (owner action), not site code.
- Next action (minimal): owner opens Vercel dashboard for team swcstudiospace / project spectrum-web-co → Billing → verify payment method / unpause; or transfer to healthy team. Agent must NOT attempt `vercel deploy --prod` on disabled project (wasteful + will fail same way). After re-enable, re-curl both URLs; expect 200.
- Blocker status: **Blocked on owner billing**; local build + preview remain source of truth per graceful degradation. Migration must not be declared done while production down without this documented.

## Single-page glitch — not reproduced; do not guess

- Owner report: one glitch on one page; local XPS 15 render cleaner / better resolution optimisation. No page, viewport, or symptom specified.
- This host (linux x64, DPR 1) cannot replicate XPS 15 DPR/scale. Existing audit harness (playwright.audit.config.ts) needs AUDIT_BASE_URL to a live deployment — currently 402, and preview URLs behind SSO (per STATE.md) → audit blocked until Vercel re-enabled.
- Candidates by recent change risk (phases 62/63 + CSS):
  - app/page.tsx + cyber.css: 3D stage (three.js), cube travel, min(DPR,2) sizing — DPR-dependent blur/glitch likely.
  - app/news + content-card.css: 3x3 windows, 70% max-width, phone 1-per-window — breakpoint mis-group at XPS width shows staggered/overflowing card.
  - app/meeting/[token]: glass tint 0.70 + backdrop-filter — performance/glitch on HiDPI.
  - app/tools + listing.css: product cards alignment at 1359px breakpoint.
- Reproduction plan (XPS 15, after Vercel unblocked): sweep every route from baseline inventory at 1440x900@1x, 1920x1080@1x, 2560x1440@1x, 390x844@3x using `npx playwright test -c playwright.audit.config.ts` with AUDIT_BASE_URL to preview/production; record page, viewport, browser state, 3x repeats. Alternative local: `PORT=3467 node node_modules/next/dist/bin/next dev` (per headless-chrome lesson, never `npx next dev -p`) + headless Chrome screenshots at XPS resolutions.
- Fix rule: fix only confirmed page + direct cause. No speculative CSS.
- Status: **Blocked** — unknown page/cause; sweep requires XPS + live URL.

## Risk note (full replacement)

User q1 chose full replacement. Vercel outage means no live URL to verify parity against for marketing surface. Rollback path must be retained (dirty-tree stash + tag) until Vercel live + XPS parity both pass. See docs/decision-log.md.
