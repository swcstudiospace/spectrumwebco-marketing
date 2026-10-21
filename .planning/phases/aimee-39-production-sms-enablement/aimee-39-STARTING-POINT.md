# Phase 39 starting point (read-only record)

**Recorded:** 2026-10-21 (UTC), before any owner step. Names and absent or present only. No value, phone number or email address appears here.

## Production deployment (read from Vercel)

- Deployment `dpl_F6DhA2kYBvLeDFy8dxzVLrFfNdsn`, target production, READY, aliased to `https://www.spectrumweb.co`.
- Built from commit `c57ed6a6bc9e0ba6e987c35f8f4c6f7fe752a85d` on `main` (Vercel `githubCommitSha`).
- That commit includes PR #67 (merge commit `5e00dd1c9b659568cb3a86513a8f588be92cc562`, merged 2026-10-20 11:55:46 UTC by SomeRandmGuyy).

## Local checkout (the code under test)

- Branch `fix/main-state-and-blocker-record`, based on `origin/main` at `d4a14bf` when recorded.

## Twilio texting environment names in Vercel production (`vercel env ls production`, names only)

| Name | In the production list (2026-10-21) |
|------|-------------------------------------|
| TWILIO_ACCOUNT_SID | absent |
| TWILIO_AUTH_TOKEN | absent |
| TWILIO_FROM | absent |

## Result

All three Twilio names are absent, as D-02 expected. Production SMS consent texts are off until the owner completes plan 01 tasks 2-3 and plan 02 redeploy and phone proof.

**Owner next (checkpoint):**

1. Dedicated Australian mobile on Twilio; set `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_FROM` in Vercel Production (Secret).
2. Twilio number Messaging webhook: `POST https://www.spectrumweb.co/api/sms/inbound` (no key in URL).
3. Redeploy production; reply **done** with the three env names only (no values).
