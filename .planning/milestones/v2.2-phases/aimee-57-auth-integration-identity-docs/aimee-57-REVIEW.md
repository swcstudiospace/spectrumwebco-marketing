---
phase: aimee-57-auth-integration-identity-docs
reviewed: 2026-11-26T00:00:00Z
depth: standard
files_reviewed: 22
files_reviewed_list:
  - lib/members.ts
  - lib/auth/screen.ts
  - lib/auth/doctor.ts
  - lib/auth/docs.test.ts
  - components/auth/SignIn.tsx
  - components/auth/AuthStatus.tsx
  - components/auth/AuthKeys.tsx
  - app/login/page.tsx
  - app/auth/signout/route.ts
  - app/api/auth/recovery/route.ts
  - app/api/auth/email-hook/route.ts
  - app/api/auth/sms-hook/route.ts
  - lib/auth/core/body.ts
  - lib/auth/core/rate-limit.ts
  - lib/auth/redirect-glob.ts
  - lib/auth/core/types.ts
  - proxy.ts
  - scripts/auth-doctor.mjs
  - scripts/auth-bundle-size.mjs
  - docs/auth/README.md
  - docs/auth/architecture.md
  - docs/auth/owner-checklist.md
findings:
  critical: 0
  warning: 5
  info: 3
  total: 8
status: issues_found
---

# Phase 57: Code Review Report

**Reviewed:** 2026-11-26 (HEAD `c476797`)
**Depth:** standard (per-file analysis with language-specific checks; cross-file only where plans name it)
**Files Reviewed:** 22
**Status:** issues_found (no BLOCKER — see note below)

## Summary

Review of phase 57 (Auth Integration, Identity and Documentation, AID-01..07) at HEAD against plans/summaries. Prior `aimee-57-REVIEW.md` (2026-10-28) is stale: it predates fix commits `b94595a`, `3cd9959`, `75764c4`, `c476797` and the later `ebcf534` recovery body bound still stands. This refresh re-checks the phase's own surface: `lib/members.ts`, `lib/auth/{screen,doctor}.ts`, `lib/auth/docs.test.ts`, `SignIn`/`AuthStatus`/`AuthKeys`, the sign-out and recovery routes, hooks (review-wave scope), `scripts/{auth-doctor,auth-bundle-size}.mjs`, docs.

No BLOCKER was provable at HEAD. The sign-out, recovery-redirect, limiter, and `ensureMember` paths verified correct under tracing (details in Disposition). Findings below are WARNING/INFO only; the missing device/dashboard evidence stays a `gaps_found`/`human_needed` matter of `aimee-57-VERIFICATION.md`, not a code defect, and is recorded in the disposition.

## Critical Issues

_None._

## Warnings

### WR-01: Stuck-handoff async has no rejection path

**File:** `components/auth/SignIn.tsx:79`
**Issue:** `void stuckHandoffFailure(...).then(...)` with no `.catch`. For `method === "wallet"`, `stuckHandoffFailure` dynamically imports `./core/catalog`; a failed chunk load rejects, producing an unhandled rejection and leaving the flow stuck in `handoff`. Sign-in is not blocked, but the timeout failure never reaches the user.
**Fix:** Add `.catch(() => fail(failure("interrupted_flow", method)))` or route through the same error path as the resolved value.

### WR-02: Doctor's request guard throws past the value-free contract

**File:** `lib/auth/doctor.ts:126-137`; `scripts/auth-doctor.mjs:45`
**Issue:** `assertAllowed` throws on violation; `runDoctor` and the CLI have no catch, so the process dies with a raw stack trace and exit 1 instead of exit 2 and a closed-union reason, contradicting the "never a value, exit 2 when it cannot run" contract.
**Fix:** Wrap `runDoctor` in CLI; on throw, print `FAIL  config.env  bad_payload`? No — use a dedicated fixed reason and `exit(2)`, never echoing the error message.

### WR-03: Custom mailer throwing synchronously misreports row creation

**File:** `lib/members.ts:70`
**Issue:** `await mail(user.email, name || undefined).catch(() => false)` — a synchronously-throwing mailer (a plain function that throws before returning a promise) escapes to the outer `catch`, returning `miss()` (`profile error`) for a row that was created, losing the `welcome mail` log distinction.
**Fix:** Wrap in `Promise.resolve().then(() => mail(...)).catch(() => false)` so sync and async throws take the same path.

### WR-04: Docs env guard is blind to destructured reads

**File:** `lib/auth/docs.test.ts:42`
**Issue:** Regex only matches `process.env.NAME` / `env.NAME`; `const { FOO } = process.env` in a scanned file would pass undeclared while the guard claims "every name the auth code reads is declared".
**Fix:** Add a destructuring pattern to the scan or assert no `process.env)` destructuring exists in scanned dirs.

### WR-05: Proxy `setAll` recreates the response per cookie (survives only by accident)

**File:** `proxy.ts:16-24`
**Issue:** `response = NextResponse.next({ request })` inside the per-cookie loop discards cookies set in earlier iterations of the same `setAll` call; it works only because the recreated response re-seeds from `request.cookies` which were just mutated. Fragile against Next re-seeding semantics; supabase-ssr's reference pattern creates the response once. [INFERENCE: not reproduced — single flush with exactly one cookie behaves correctly.]
**Fix:** Create the response once before the loop, mirroring the @supabase/ssr reference (single `NextResponse.next`, then set all cookies).

## Info

### IN-01: Bundle-size HTML scan is regex-fragile

**File:** `scripts/auth-bundle-size.mjs:49`
**Issue:** `/<(script|link)\b([^>]*)>/gi` breaks if an attribute value contains `>`. Dev tool only; totals are still valid for the current Next output.
**Fix:** Leave; note in the script header if anyone reuses it against foreign HTML.

### IN-02: Deprecated clipboard fallback

**File:** `components/auth/AuthStatus.tsx:52-53`
**Issue:** `document.execCommand("copy")` is deprecated but correctly feature-checked and only used as fallback. No change required.
**Fix:** None; recorded as accepted.

### IN-03: Verification evidence predates HEAD fixes

**File:** `.planning/milestones/v2.2-phases/aimee-57-auth-integration-identity-docs/aimee-57-VERIFICATION.md`
**Issue:** The 11/12 truths record and e2e totals predate `b94595a`, `3cd9959`, `75764c4`, `c476797`. The `human_needed` verdict stands, but the evidence does not cover HEAD's focus-clamp, callback-guard, wallet, and lint fixes.
**Fix:** Rerun the targeted matrix at HEAD and append results; does not change the `gaps_found`/`human_needed` restatement.

---

_Reviewed: 2026-11-26_
_Reviewer: gsd-code-reviewer_
_Depth: standard_
