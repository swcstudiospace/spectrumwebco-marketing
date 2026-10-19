# Phase 29 — Review and audit disposition

Ledger of what happened to every finding from the code review (`29-REVIEW.md`, depth standard, 39 files) and from the security audit (`29-SECURITY.md`). Fix details and test names are in `29-REVIEW-FIX.md`.

| ID | Severity | Source | Disposition | Commit | Note |
|----|----------|--------|-------------|--------|------|
| CR-01 | BLOCKER | review | fixed | 39393b6 | Webhook HMAC runs over the received bytes (not decoded text) and folds hex case |
| WR-01 | WARNING | review | fixed | 39393b6 | Streaming bounded read; a missing or lying content-length cannot force a large allocation |
| WR-02 | WARNING | review | fixed | 68f834e | Punctuated STOP replies ("STOP!", "Stop.", "END!!") count as opt-out |
| IN-01 | INFO | review | fixed | 4cbd452 | Plain case-insensitive regex assertions replace the string-building dodge |
| IN-02 | INFO | review | fixed | 277749b | Mock-echo token assertions removed; real token wiring proven |
| IN-03 | INFO | review | fixed | 41d17bc | Dead `sms:card` ledger marker renamed |
| IN-04 | INFO | review | fixed | 4171dfc | Checklist sentences count from the passed total, byte-identical for 8 |
| IN-05 | INFO | review | declined | | Speculative: `sent_unconfirmed` is the only `buildPlanPdfError` value ever written |
| IN-06 | INFO | review | fixed | bb11c37 | Venue guard also scans the launch blog post |
| IN-07 | INFO | review | fixed | 308374d | Consent-lookup transport failure is logged (no number), still fail-closed |
| T-29-18 | high | audit | fixed | b3da1fc | `chooseShape` shares the plan-switch rule with `setPlan`; a stale confirmation can no longer survive a plan change |
| U-2 | MEDIUM | audit | fixed | c9af55e | Repeat-booking opt-in patch needs the request phone to match the stored phone |
| T-29-25, T-29-26 | high, medium | audit | closed | 1273c49 to 5b3bbad | Open only because plan 29-07 had not landed when the first audit ran |
| T-29-27 | low | audit | fixed | 644b059 | Three knowledge-base lines no longer offer a text of the card, overview or deck link |
| U-1 | HIGH (design, predates phase 29) | audit | escalated | | SMS consent is not verified by double opt-in; owner decision; recorded as tech debt in the v2.1 audit |
| U-2b | MEDIUM (predates phase 29) | audit | tech debt | | Repeat booking with a known email and exact slot still returns the card token |
| U-4 | LOW | audit | declined | | No local deadline on the webhook's Convex call; the mutation is idempotent and the provider retries |
