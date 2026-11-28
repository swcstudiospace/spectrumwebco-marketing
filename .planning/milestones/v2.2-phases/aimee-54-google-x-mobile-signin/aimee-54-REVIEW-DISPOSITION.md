---
phase: aimee-54-google-x-mobile-signin
reviewed: 2026-11-26T00:00:00Z
verdict: gaps_found
---

# Phase 54: Review Disposition

This disposition sits beside the refreshed `aimee-54-REVIEW.md` and rules on every finding in it, plus the carried-forward verdicts from the 2026-10-28 three-reviewer wave. Statuses are one of `passed | gaps_found | human_needed`; nothing below is waived or narrowed. The G1 wallet clause is superseded by phase 55 D-19 (shipped) and is not re-pinned here.

## Fresh findings (2026-11-26, at HEAD `928ea76`)

| Id | Severity | Status | Disposition |
| ---- | -------- | ------ | ----------- |
| WR-01 | WARNING | gaps_found | Code defect: `app/auth/callback/route.ts` has no `supabaseReady` → `not_configured` guard and no `try/catch` around `serverSupabase`/`exchangeCodeForSession`, unlike the start route (`app/auth/start/[provider]/route.ts:33-47`). An unconfigured deploy (or any thrown error) 500s instead of 303 → `/login?error=…&ref=…`. Fix: mirror the start route's guard + catch (see REVIEW fix snippet). Owner: phase-54 lane. |
| IN-01 | INFO | gaps_found | `lib/members.ts:45-51` — X handle not stripped of control characters (unlike `profileName`). Cosmetic only (React escapes). Fix in the same lanes-fix pass if touched. |
| IN-02 | INFO | gaps_found | `lib/auth/oauth/errors.ts:46-55` — a wallet-lane `error_code` could surface in an OAuth failure (lazy wallet copy load on `/login`). Theoretical; pin to sync/OAuth codes if hardened. |
| IN-03 | INFO | gaps_found | Test gap: no callback route test for unconfigured env or thrown errors — the gap that lets WR-01 survive (`mockResolvedValue` only). Add the two start-route-mirroring cases. |
| IN-04 | INFO | gaps_found | `app/auth/start/[provider]/route.ts:24-31` — `refuse()` copies the PKCE sink headers, so a failed start can set an orphan verifier cookie on the `/login` 303. Harmless but unnecessary; drop the sink copy on failure redirects. |

## Carried-forward verdicts (2026-10-28 wave, re-checked at HEAD)

| Id | Status | Disposition (re-confirmed at HEAD) |
| ---- | ------ | ---------------------------------- |
| COR-02 | passed | Closed in code (`5b4fa93`): email-link failure copy fixed. Code at HEAD still maps `confirm`/`otp_expired` correctly (`lib/auth/oauth/codes.ts`, `lib/auth/core/errors.ts`). No change. |
| COR-03 | human_needed | Open for owner: Vercel `NEXT_PUBLIC_SITE_URL` value must be confirmed as the canonical https origin. Docs describe it (`docs/auth/oauth.md` checklist); the value itself is owner-verifiable only. |
| COR-04 | passed | Closed in code (`5b4fa93`). No change. |
| MOB-08 | gaps_found | Closed in code (`13e9397`), still unverified on a device. The 8 device checks in `docs/auth/oauth.md` ("Device checks that remain") are unfilled — no phone result exists. |
| SEC-05 | human_needed | Docs closed (`da4e80c`); hosted check open: the live Supabase value of `external_x_email_optional` cannot be confirmed without dashboard access (read as `true` on 2026-10-28, unconfirmed since). |
| SEC-08 | passed | Accepted residual risk, documented. No change requested. |
| SEC-09 | passed | Accepted; pre-existing and outside this phase's routes. No change requested. |
| SEC-13 | passed | Closed in code (`da4e80c`). No change. |

## Owner / device / provider items (human_needed — recorded, never waived)

These are not code findings and were not tested by this review. They stay `human_needed` with the evidence that would close them:

1. **Real-phone Gmail/2-step flow** — the owner's "opens Gmail, we send emails and then it logs in" report. Root cause remains **not proven**: nothing in the Google path can open Gmail (only `signInWithOAuth` exists in the lane), and no phone has been tested. Closed by: running the old-Android/old-iPhone Gmail-app device rows in `docs/auth/oauth.md` and recording device/OS/browser/result/date.
2. **In-app browser notice on a phone** — notice, "Copy link", "Open in Chrome", override, and that email/text/wallet stay usable. Closed by: the Instagram/Facebook device row.
3. **X logged-out 404** — `x.com` authorize returning "page doesn't exist" while logged out; mitigated by the X return hint in code. Closed by: the X logged-out device row.
4. **X app capture on Android [INFERENCE]** — `assetlinks.json` claims `/*` for `com.twitter.android`; whether the authorize link hands off to the X app on a given phone is untested. Closed by: the X-app-installed device row.
5. **X pay-per-usage balance** — zero balance surfaces as `provider_error` at sign-in. Closed by: owner checking the X console credit balance.
6. **COR-03** — Vercel `NEXT_PUBLIC_SITE_URL` value (canonical origin). Closed by: owner confirming the Vercel value.
7. **SEC-05** — live `external_x_email_optional` = true. Closed by: owner re-reading Authentication → Providers → X in the Supabase dashboard.

Overall phase verdict: **gaps_found** — one code gap (WR-01, plus the test gap IN-03 that guards it), four info gaps, and seven human/device items above. The phase-54 implementation at HEAD is otherwise sound; nothing in this disposition narrows its scope.
