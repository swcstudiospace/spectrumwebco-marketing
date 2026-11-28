# Phase 56 Review Disposition

Refresh against HEAD `c476797` (2026-11-26). Source of findings:
`aimee-56-REVIEW.md` (this refresh; 0 Critical, 1 Warning, 3 Info) plus the
carried owner decisions from `aimee-56-SECURITY.md` and the prior review.

## Disposition rows

| Finding | Severity | Disposition | Owner / evidence |
|---|---|---|---|
| WR-01 verifyOtp omits captchaToken | Warning | Open — document-or-fix before CAPTCHA enablement | Latent while CAPTCHA off (owner decision, SEC-02); owner action required before enabling project CAPTCHA. Fix: pass the code-step token on verify + gate Verify on token; or record in `docs/auth/sms.md` that enabling CAPTCHA needs this change first. |
| IN-01 Turnstile theme "light" on dark panel | Info | Open (cosmetic) | Fix at enablement: `theme: "dark"` in `TurnstileWidget.tsx`. No shipped impact while no site key is set. |
| IN-02 remount restore drops throttle/clock | Info | Accepted, known deferred | CONTEXT deferred item (tab discard / sessionStorage not decided). Server rate limits still bind; name it in `docs/auth/sms.md` for completeness. No code change in scope. |
| IN-03 hook "Missing one-time code" wording | Info | Accepted (copy) | Only surfaced to logs/direct callers (GoTrue maps 400→500 for the visitor). Optional reword. |
| SEC-02 CAPTCHA gates UI only, not email/wallet | Carried (medium) | Owner decision, docs corrected | `docs/auth/owner-checklist.md` item 6 ("do not enable it yet"), `docs/auth/sms.md` CAPTCHA section (corrected in `da4e80c`). Code change explicitly deferred by owner. |
| SEC-10 / SEC-11 (hook replay window, accepted risks) | Carried (low) | Accepted, documented | `aimee-56-SECURITY.md` Accepted risks table; replay needs TLS compromise and resends the same code. |
| COR-05, COR-02, MOB-10, MOB-13 (prior review findings) | Carried (minor) | Fixed | `59e3001`, `5b4fa93`, `13e9397` per prior REVIEW. |
| VERIFICATION W3 (SUMMARY stated `^\d{4,10}$`) | Carried | Fixed | `aimee-56-01-SUMMARY.md:94,151` now states the shipped exactly-six check (`route.ts` `OTP_SHAPE` from `SMS_OTP_LENGTH = 6`, pinned in `route.test.ts`). |
| Human/device verification items (H-1..H-5, truths 2/5) | Carried | Open — owner/device | Per `aimee-56-VERIFICATION.md`: real-handset delivery, autofill/WebOTP, Turnstile with a site key, hosted GoTrue/hook behaviour. No provider wired; recorded gaps, never waived. |

## Notes

- No Critical findings. Prior-review and security-review dispositions above are
  re-affirmed at HEAD, not re-litigated.
- Nothing in this refresh was edited in source; review is read-only. Gates and
  the full suite remain with the orchestrator.
