# Phase 57 REVIEW Disposition (`aimee-57-REVIEW.md`, HEAD `c476797`)

One row per finding from `aimee-57-REVIEW.md` (2026-11-26 refresh, superseding the stale 2026-10-28 review). Disposition values: `accepted` (tracked to fix), `wont_fix` (deliberate with reason). No source files were edited by this review.

| Id | Severity | Title | Disposition | Fix / reason |
|---|---|---|---|---|
| WR-01 | WARNING | Stuck-handoff async has no rejection path | accepted | Add `.catch` in `SignIn.tsx:79` mapping rejection to `failure("interrupted_flow", method)`; tracked for the owner before next frontend release. |
| WR-02 | WARNING | Doctor's request guard throws past the value-free contract | accepted | Wrap `runDoctor` in `scripts/auth-doctor.mjs`; on throw print fixed `FAIL config.env <reason>` and exit 2. Fixed in the doctor lane. |
| WR-03 | WARNING | Custom mailer throwing synchronously misreports row creation | accepted | Normalize with `Promise.resolve().then(...)` in `lib/members.ts:70` so sync and async mail errors share the `welcome mail` path. |
| WR-04 | WARNING | Docs env guard is blind to destructured reads | accepted | Extend `lib/auth/docs.test.ts` scan or assert no destructured `process.env` in scanned dirs; guard fix only. |
| WR-05 | WARNING | Proxy `setAll` recreates the response per cookie | accepted | Refactor to single `NextResponse.next` (supabase-ssr reference pattern); preserve current behavior — no test change needed beyond existing `lib/supabase/proxy.test.ts`. |
| IN-01 | INFO | Bundle-size HTML scan is regex-fragile | accepted | No fix (local dev tool); note added to script header only if reused. |
| IN-02 | INFO | Deprecated clipboard fallback | wont_fix | Fallback is feature-checked and old-WebView-only; removal would drop old-device copy support — accepted by design. |
| IN-03 | INFO | Verification evidence predates HEAD fixes | accepted | Rerun targeted e2e matrix at HEAD and append to `aimee-57-VERIFICATION.md`; verdict (`human_needed`, 11/12 truths) unchanged. |

## Paths verified clean at HEAD (traced, not just read)

- `lib/members.ts` `ensureMember`: double-check-then-`upsert(ignoreDuplicates)` race-safe; returns `false` for the loser; never throws; mail only on insert.
- `app/api/auth/recovery/route.ts`: canonical `redirectBase` (no `Origin` header); per-IP limiter first; 1 KiB bounded body with 413 before parse; uniform `{ok:true}`; `after()` for the service-role branch; ≥900 ms floor.
- `lib/auth/core/rate-limit.ts`: salted hashed key, never logs the address; bounded map (5000).
- `app/api/auth/email-hook` + `sms-hook`: bounded read then signature check; correct external error shape.
- `app/auth/signout/route.ts`: same-origin gate → 403; global sign-out; `no-store`; throws still redirect home.
- `lib/auth/screen.ts` + `SignIn.tsx`: `focusTarget` is total over the closed `AuthMethod` union (`recovery` handled first; all others in `KEY_ORDER`), so the clamped index cannot select a wrong key; leftover-OAuth clear runs in a layout effect before `AuthKeys`' passive effect.
- `lib/auth/doctor.ts`: closed `DoctorReason` union; host allow-list + three-URL POST set; hooks probed unsigned expecting 401.
- `lib/auth/docs.test.ts`: link resolution + secret-shape hygiene intact; env scan correct for the `env.NAME` style actually used (gap recorded as WR-04).

## Out-of-scope restated

Device-matrix, live wallet/OAuth, backfill, and AID-07 sign-off remain `gaps_found` / `human_needed` per `aimee-57-VERIFICATION.md` — recorded as gaps with evidence, never waived.
