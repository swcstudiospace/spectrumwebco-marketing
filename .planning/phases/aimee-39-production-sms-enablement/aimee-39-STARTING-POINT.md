# Phase 39 starting point (read-only record)

**Recorded:** 2026-10-14 (UTC), before any owner step. Names and absent or present only. No value, phone number or email address appears here.

## Production deployment (read from Vercel)

- Deployment `dpl_9wpacmXaRcvtFKNgnz2yzaQ7oDhN`, target production, state READY, created 2026-10-14T06:30:45Z.
- Built from commit `f95d550` (Vercel `meta.githubCommitSha`): the v2.2 code phases 34-37.1 (`302895c`) plus the phase 43 removal of the desktop scroll snapping (PR #31). The earlier production deployment `dpl_36F3LJkttWAmAHyjJyAeCwF8SLkT` was built from `302895c`.

## Local checkout (the code under test, recorded separately)

- `git rev-parse HEAD` on `gsd/live-launch-ops-2`: `ef6e2b7`. Its difference from the production commit outside `.planning/` is `MEETINGS-SETUP.md` only (documentation), so no code differs from what production runs.

## Texting environment names in Vercel production (`vercel env ls production`, names only)

| Name | In the production list |
|------|------------------------|
| MOBILE_MESSAGE_API_USERNAME | absent |
| MOBILE_MESSAGE_API_PASSWORD | absent |
| MOBILE_MESSAGE_SENDER | absent |
| MOBILE_MESSAGE_WEBHOOK_SECRET | absent |

## Result

All four texting names are absent, as D-02 expected, which is why production texts are off today. The other names this phase and phase 40 depend on, for the record: `SITE_SERVER_SECRET`, `RESEND_API_KEY`, `RESEND_EMAIL_DOMAIN` and `NEXT_PUBLIC_CONVEX_URL` are present; `HINDSIGHT_API_URL` and `HINDSIGHT_API_KEY` are absent (a phase 40 prerequisite, not a phase 39 one). Nothing was changed: no source, config or env value.

Next, the owner steps in plan 01 tasks 2 and 3 (the dedicated number and the three credential names, then the inbound webhook and its signing secret), entered by the owner in the provider dashboard and in Vercel. The agent only re-checks names afterwards.
