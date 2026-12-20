---
phase: aimee-57-auth-integration-identity-docs
verified: 2026-11-26T17:22:12Z
status: human_needed
score: "10/12 truths verified at HEAD 7976e0c (T1-T10 on code plus targeted vitest 85/85 run by this verifier at HEAD); T11 UNCERTAIN at HEAD (CI-parity gate not re-run after fix commit 7976e0c, full suites forbidden by assignment); T12 present and wired, behaviour unverified (live keepalive, owner). No truth fails on code"
covered_files:
  - ".env.example"
  - ".planning/milestones/v2.2-phases/aimee-57-auth-integration-identity-docs/aimee-57-01-PLAN.md"
  - ".planning/milestones/v2.2-phases/aimee-57-auth-integration-identity-docs/aimee-57-01-SUMMARY.md"
  - ".planning/milestones/v2.2-phases/aimee-57-auth-integration-identity-docs/aimee-57-02-PLAN.md"
  - ".planning/milestones/v2.2-phases/aimee-57-auth-integration-identity-docs/aimee-57-02-SUMMARY.md"
  - "AUTH-SETUP.md"
  - "README.md"
  - "app/api/auth/recovery/route.test.ts"
  - "app/api/auth/recovery/route.ts"
  - "app/auth/member/route.test.ts"
  - "app/auth/member/route.ts"
  - "app/auth/signout/route.test.ts"
  - "app/auth/signout/route.ts"
  - "app/globals.css"
  - "app/login/page.tsx"
  - "components/auth/AuthKeys.tsx"
  - "components/auth/AuthStatus.tsx"
  - "components/auth/SignIn.tsx"
  - "components/auth/auth.css"
  - "components/auth/oauth/InAppBrowserNotice.tsx"
  - "components/auth/phone/PhonePanel.tsx"
  - "components/auth/wallet/WalletPicker.tsx"
  - "docs/auth/README.md"
  - "docs/auth/architecture.md"
  - "docs/auth/bundle-size.md"
  - "docs/auth/convex.md"
  - "docs/auth/mobile-troubleshooting.md"
  - "docs/auth/oauth.md"
  - "docs/auth/owner-checklist.md"
  - "docs/auth/sms-decision.md"
  - "docs/auth/sms.md"
  - "docs/auth/wallets.md"
  - "e2e/auth-extensions.spec.ts"
  - "e2e/auth-oauth.spec.ts"
  - "e2e/auth-phone.spec.ts"
  - "e2e/auth-sweep.spec.ts"
  - "e2e/login.spec.ts"
  - "e2e/support/fake-supabase.mjs"
  - "lib/auth/core/rate-limit.ts"
  - "lib/auth/core/record-member.test.ts"
  - "lib/auth/core/record-member.ts"
  - "lib/auth/core/use-auth-flow.ts"
  - "lib/auth/docs.test.ts"
  - "lib/auth/doctor.test.ts"
  - "lib/auth/doctor.ts"
  - "lib/auth/screen.ts"
  - "lib/content.ts"
  - "lib/env-example.test.ts"
  - "lib/http.test.ts"
  - "lib/http.ts"
  - "lib/members.test.ts"
  - "lib/members.ts"
  - "lib/repos.ts"
  - "lib/rigs/meta.ts"
  - "lib/supabase/proxy.test.ts"
  - "proxy.ts"
  - "scripts/auth-bundle-size.mjs"
  - "scripts/auth-doctor.mjs"
  - "scripts/backfill-members.mjs"
covered_digest: "v3:sha256:5a276f8f47cf9f7d910c393485d28e9d52d2e95f29b00d88d677472073b90f4b"
behavior_unverified: 3
overrides_applied: 0
re_verification:
  previous_status: human_needed
  previous_score: "10/12 at c476797 (2026-11-26T17:15:00Z)"
  previous_covered_digest: "v3:sha256:5b6496b29ed5118114fad5131392c8776afde97587582960c54ff945dbbd5086"
  previous_head: c476797
  head: 7976e0c
  gaps_closed: []
  gaps_remaining:
    - "T11 (AID-07): CI-parity gate evidenced at bb70a9a but not re-run at HEAD 7976e0c (fix commit 7976e0c touches covered files after c476797; full suites forbidden to this verifier by assignment) — UNCERTAIN"
    - "T12 keepalive (behavior item 3): POST /auth/member send-before-navigation survival on a deployed site, owner"
    - "Behavior item 1: hosted concurrent-callback race for exactly-one-row (unit fake + sweep identity block only)"
    - "Behavior item 2: recovery PKCE and service-role timing on a deployed site"
  regressions: []
behavior_unverified_items:
  - truth: "ensureMember creates exactly one site_profiles row per user under concurrent callbacks on the hosted database"
    test: "Run two concurrent callbacks on the deployed site; count rows for the user"
    expected: "Exactly one row; welcome mail sent only from the creating call"
    why_human: "Unit fake and sweep identity block prove the code path, not the hosted uniqueness under real concurrent callbacks"
  - truth: "Recovery flow completes with correct PKCE exchange and service-role timing on the deployed site"
    test: "Run email recovery end to end on the deployed site"
    expected: "Code exchange succeeds and session is set without stale tokens"
    why_human: "Route tests mock the client; deployed PKCE and service-role timing need a live project"
  - truth: "POST /auth/member writes the member row before the browser leaves the sign-in screen"
    test: "Sign in on the deployed site and navigate away immediately; check the row exists"
    expected: "Row survives the navigation (keepalive fetch commits before unload)"
    why_human: "Keepalive survival across real navigation needs a deployed site; vitest uses a fake"
human_verification:
  - test: "Owner signs off AID-07 after the wave gate comes back green at HEAD 7976e0c"
    expected: "Sign-off recorded"
    why_human: "Sign-off is an owner decision; no verifier can close it"
  - test: "Owner decides on the T11 flake at e2e/auth-phone.spec.ts:109-110: accept the classification or require a clean full run"
    expected: "Decision recorded with rationale"
    why_human: "Flake acceptance is an owner decision; every auth-phone test passed in the 2026-11-18 full run at bb70a9a is evidence, not acceptance"
  - test: "Owner decides on the G5 marker list: walletConnectionFailure vs the narrowed forbid list"
    expected: "One of: accept narrowed list, rename the identifier, or require the literal word — recorded"
    why_human: "PLAN 57-01 words the check as reown,walletconnect; the documented passing list is library markers only, because bare walletconnect matches the app identifier walletConnectionFailure"
  - test: "Device matrix: run the login screen on the owner device list"
    expected: "All cells pass or are listed as gaps"
    why_human: "Devices cannot be verified from the workstation"
  - test: "Live doctor run against the hosted Supabase project"
    expected: "One PASS/WARN/FAIL line per check with names only; exit code matches severity"
    why_human: "Needs live credentials and the hosted project"
  - test: "Backfill: run scripts/backfill-members.mjs against the hosted database"
    expected: "Missing rows created; existing rows untouched; report matches expectations"
    why_human: "Needs the hosted database and operator credentials"
  - test: "T12 live keepalive: POST /auth/member survival across real navigation on the deployed site"
    expected: "Member row exists after immediate navigation away from the sign-in screen"
    why_human: "Keepalive behaviour needs a deployed site and a real browser"
audit_acknowledged:
  milestone: v2.3
  at: 2026-12-20
  status: human_needed
---

# Phase 57: Auth Integration, Identity and Documentation — Verification Report

**Phase Goal:** One coherent login screen across all methods with idempotent member creation, documented Convex compatibility, a read-only auth doctor, rewritten setup documentation and a cross-method regression sweep
**Verified:** 2026-11-26T17:22:12Z
**Status:** human_needed
**Re-verification:** Yes — after fix commit 7976e0c (WR-01..WR-05)

## Read-only verification

No full `npm test` / lint / build / e2e run was performed (forbidden; orchestrator wave gates own them). Evidence is the current tree at HEAD 7976e0c, `git diff` from the previous verified HEAD c476797, focused `grep`/`sed` reads, and one targeted vitest invocation run by this verifier:

`npx vitest run lib/env-example.test.ts lib/auth/docs.test.ts lib/members.test.ts lib/auth/doctor.test.ts lib/auth/core/record-member.test.ts app/auth/signout/route.test.ts app/auth/member/route.test.ts lib/supabase/proxy.test.ts --testTimeout=120000` → **8 files, 85 tests, all passed** (1.58s, Node v24.22.3). SUMMARY.md claims were not used as evidence; every truth below cites a file:line in the current tree.

## HEAD drift since c476797 (fix commit 7976e0c)

`git show 7976e0c --stat`: 9 files, +76/−14. All changes strengthen T1-adjacent, T3, T7 and T9/T10 wiring; none weakens any truth:

- `components/auth/SignIn.tsx` WR-01 — the stuck-handoff `visibilitychange` handler now has `.catch(() => { if (live) fail(failure("interrupted_flow", method)); })` at `:85`, and the prop is renamed to `initialFailure` (`:41`) so the `failure` factory import is no longer shadowed. Directly supports T1 "never left busy after a lost handoff": a rejection in `stuckHandoffFailure` now surfaces an interrupted-flow failure instead of being swallowed. No change to key order, live region or focus clamp.
- `lib/auth/doctor.ts` + `scripts/auth-doctor.mjs` WR-02 — `internal_error` added to the closed reason union (`lib/auth/doctor.ts:45`); the thin CLI wraps `runDoctor` in try/catch and on throw prints `FAIL config.env internal_error` with exit 2 (`scripts/auth-doctor.mjs:43-50`), never the error text. Strengthens T7 read-only/names-only semantics; covered by the new test at `lib/auth/doctor.test.ts:310-313`.
- `lib/members.ts` WR-03 — welcome mail now via `Promise.resolve().then(() => mail(email, name || undefined)).catch(() => false)` at `:80`, so a synchronously-throwing mailer takes the same logged-failure path as an async rejection instead of escaping as the outer profile miss. Strengthens T3 "never throws"; covered by the new test in `lib/members.test.ts` (sync-throw case, green in the 85/85 run).
- `lib/auth/docs.test.ts` WR-04 — the env-name guard now also scans destructured reads (`const { FOO } = process.env`) via the regex at `:60-62`, so the guard cannot be bypassed by renaming the read shape. Strengthens T9/T10 guard coverage; green in the 85/85 run.
- `proxy.ts` WR-05 — `let response` → `const response` at `:9` and the `setAll` branch no longer reassigns `response = NextResponse.next({ request })`. Every cookie of one `setAll` now lands on the single response object with the no-store headers applied once; covered by the new multi-cookie test in `lib/supabase/proxy.test.ts` (green in the 85/85 run).
- Test-only additions accompany each fix (`lib/auth/doctor.test.ts`, `lib/members.test.ts`, `lib/supabase/proxy.test.ts`, `lib/auth/docs.test.ts`), so the behaviour changes are pinned.

Because 7976e0c touches covered files after c476797, history cannot extend the bb70a9a CI-parity evidence to HEAD — T11 stays honestly UNCERTAIN (see below).

## Must-Haves (from PLAN frontmatter + T12 member route; AID-01..07)

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| T1 | One coherent login surface: key order Google/X/Email/Phone/Wallet; one live region; focus to failed method's primary action; Support details with ref id, PII-free; `?wallet=1` opens wallet panel; never busy after lost handoff (AID-01) | ✓ VERIFIED | `components/auth/SignIn.tsx:21` `KEY_ORDER = ["google","x","email","phone","wallet"]`; `:31-37` clamped focus fallback; `:85` new `.catch` → `failure("interrupted_flow", method)` (WR-01) — a lost handoff now surfaces instead of being left busy; `components/auth/AuthStatus.tsx:102` is the sole `role="status" aria-live="polite"` region (1 match in `AuthStatus.tsx`, 0 in `app/login/page.tsx`); `lib/auth/core/use-auth-flow.ts:97-100` busy release on succeed; sweep/login e2e evidence at bb70a9a unchanged in kind (no full re-run permitted) |
| T2 | 44px controls, 16px inputs, reduced motion, no sideways scroll at 320px, safe-area rules (AID-01) | ✓ VERIFIED | `components/auth/auth.css` unchanged since bb70a9a (not in the 7976e0c diff); prior sweep evidence at 320x640/390x844 stands; 7976e0c touches no CSS; no contradictory code at HEAD |
| T3 | `ensureMember` idempotent: one `site_profiles` row per user, welcome mail once, never throws, labelled member per method (AID-02) | ✓ VERIFIED | `lib/members.ts:10` `displayName`, `:45` `identityLabel`, `:63` `ensureMember`; `:77-80` captures `user.email` in a const and mails via `Promise.resolve().then(...)` (WR-03) so sync throws take the logged-failure path; targeted vitest at HEAD: `lib/members.test.ts` including the new sync-throw test passed within 85/85. Hosted race remains behavior item 1 |
| T4 | Sign-out keeps behaviour (303 to origin) with `Cache-Control: no-store`, proven by route test (D-11) | ✓ VERIFIED | `app/auth/signout/route.ts:18` 303 with `Cache-Control: no-store`; targeted vitest at HEAD: `app/auth/signout/route.test.ts` passed within 85/85 |
| T5 | Login JS measured before/after by one method, recorded, no wallet-connection library in first load (AID-01) | ✓ VERIFIED | `docs/auth/bundle-size.md:43` re-measure at `ea6cda0`: 13 scripts, 232,534 B gzip vs 280,600 B budget; `:45` forbidden markers absent; `:22` records the exact `--forbid` list. **G5 marker list stays an open owner decision**: PLAN words the check as `reown,walletconnect` while the documented list is library markers only (`docs/auth/bundle-size.md:27`); bare `walletconnect` still matches the app identifier `walletConnectionFailure` (`lib/auth/screen.ts:22-23`, dynamic import at `:22`). Library-marker check passes; literal-word acceptance is the owner's, never waived here |
| T6 | Sweep passes every method/state at 1440x900, 390x844, 320x640 against fake Supabase; hermetic; one profile per user (AID-06 matrix) | ✓ VERIFIED | `e2e/auth-sweep.spec.ts` and `e2e/support/fake-supabase.mjs` unchanged by 7976e0c (not in the diff); previously green 82/82 (sweep + login) at ea6cda0. Not re-run (full suite forbidden); zero regression surface from the fix commit (no e2e or fake changes) |
| T7 | Doctor read-only, `PASS\|WARN\|FAIL <id> <reason>`, names only, exit 0/1/2, full check coverage (AID-04) | ✓ VERIFIED | `lib/auth/doctor.ts:45` closed reason union now including `internal_error`; `scripts/auth-doctor.mjs:43-50` maps a runner throw to fixed `FAIL config.env internal_error` with exit 2 (never error text); targeted vitest at HEAD: `lib/auth/doctor.test.ts:310` new test passed within 85/85. Live run remains an owner item |
| T8 | Convex compatibility documented; no Convex function reads identity; no Convex file changed (AID-03) | ✓ VERIFIED | `docs/auth/convex.md` (66 lines) unchanged since bb70a9a; `convex/auth.config.ts` still absent; no `convex/` path in the 7976e0c diff |
| T9 | AUTH-SETUP.md and `docs/auth/*` + README auth section match reality; links resolve; docs secret-free (AID-05) | ✓ VERIFIED | Targeted vitest at HEAD: `lib/auth/docs.test.ts` passed within 85/85, now with the destructured-env scan at `:60-62` (WR-04) — the guard is strictly stronger than at c476797 |
| T10 | `.env.example` lists every variable the auth code reads, no values (AID-05) | ✓ VERIFIED | `.env.example` unchanged by 7976e0c; targeted vitest at HEAD: `lib/env-example.test.ts` passed within 85/85 and the WR-04 destructured scan is green, so no undeclared destructured name exists in the scanned sources |
| T11 | Full Playwright + tsc + lint + vitest + keyless build + CI-parity pass (AID-06/AID-07) | ? UNCERTAIN | Gate evidence at bb70a9a does not cover HEAD: fix commit 7976e0c touches 9 covered files. This verifier was forbidden full suites; the targeted subset at HEAD is green (85/85) but is not the gate. Needs the orchestrator wave gate or owner clean run. **T11 flake at `e2e/auth-phone.spec.ts:109-110`** (the disabled-Soon-key tap test, `test("the key is a disabled Soon key while the provider is off and opens nothing")` at `:109`) remains an owner decision to accept or require a clean run — recorded here, never waived |
| T12 | `POST /auth/member` writes the member row before the browser leaves the sign-in screen | ⚠️ PRESENT_BEHAVIOR_UNVERIFIED | `app/auth/member/route.ts:13` `POST`, `:19` `await ensureMember(supabase, data.user)`; `lib/auth/core/record-member.ts:11` `fetch("/auth/member", { method: "POST", credentials: "same-origin", cache: "no-store", keepalive: true, ... })`; targeted vitest at HEAD: `app/auth/member/route.test.ts` + `lib/auth/core/record-member.test.ts` passed within 85/85; sweep identity block previously green. Keepalive survival across real navigation on a deployed site is untested — behavior item 3, owner |

**Score:** 10/12 verified (T1-T10). T11 UNCERTAIN (not counted), T12 ⚠️ PRESENT_BEHAVIOR_UNVERIFIED (not counted; 3 behavior items remain open).

### Deferred Items

None — no later phase in the milestone claims these gaps.

### Advisory (New Scope, Unevidenced)

None — this re-verification introduces no new-scope findings. The 7976e0c fix commit was assessed against the prior truth set (re-analysis of the same witnesses); no held-out re-analysis was possible.

## Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `lib/members.ts` | `displayName`, `identityLabel`, race-safe `ensureMember` | ✓ VERIFIED | `:10`, `:45`, `:63`; WR-03 `:77-80`; sync-throw test green |
| `components/auth/AuthStatus.tsx` + `auth.css` | Sole live region; safe-area, sizing, reduced-motion rules | ✓ VERIFIED | Sole `role="status"` at `AuthStatus.tsx:102`; CSS unchanged |
| `components/auth/SignIn.tsx` + `app/login/page.tsx` | Final lane wiring | ✓ VERIFIED | Key order `:21`, clamped focus `:31-37`, WR-01 `.catch` `:85` |
| `scripts/auth-bundle-size.mjs` + `docs/auth/bundle-size.md` | Measurement tool and recorded result | ✓ VERIFIED | `:43-45`; G5 owner decision kept open |
| `e2e/auth-sweep.spec.ts` + fake | Cross-method matrix | ✓ VERIFIED | Unchanged by 7976e0c; prior green stands |
| `lib/auth/doctor.ts` + `scripts/auth-doctor.mjs` | Read-only doctor | ✓ VERIFIED | `internal_error` union `:45`; CLI exit-2 wrapper `:43-50` |
| `lib/auth/docs.test.ts` | Docs/env/secret guard | ✓ VERIFIED | Green at HEAD incl. WR-04 destructured scan `:60-62` |
| `AUTH-SETUP.md`, `docs/auth/*`, README, `.env.example` | Rewritten setup docs | ✓ VERIFIED | Guard green at HEAD (85/85) |
| `e2e/auth-extensions.spec.ts` | Desktop extension regression | ✓ VERIFIED | Unchanged by 7976e0c; prior green stands |
| `app/auth/member/route.ts` + `lib/auth/core/record-member.ts` | Member write with keepalive | ✓ VERIFIED (present+wired) | `:13`/`:19` and `:11`; behaviour item 3 open |
| `scripts/backfill-members.mjs` | Operator backfill behind item 17 | ✓ VERIFIED | Present; live backfill is an owner item |
| `proxy.ts` + `lib/supabase/proxy.test.ts` | Single-response session refresh (WR-05) | ✓ VERIFIED | `const response` `proxy.ts:9`; multi-cookie test green |

## Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `components/auth/SignIn.tsx` | `useAuthFlow` / `AuthFailure` (lib/auth/core) | `useAuthFlow(initialFailure)` at `:45`; failure ref lands in `AuthStatus` and `/login?error=` | WIRED | WR-01 rename is behaviour-neutral; `.catch` at `:85` uses the `failure` factory import |
| `app/auth/callback`, `app/auth/confirm`, `app/account` | `lib/members.ts:ensureMember` | Direct call | WIRED | Unchanged by 7976e0c; WR-03 only hardens the mail step |
| `scripts/auth-doctor.mjs` | `lib/auth/doctor.ts` | `runDoctor`/`exitCode`/`renderResults` via tsImport; try/catch maps throws to exit 2 | WIRED | WR-02 adds the catch without changing the success path |
| `lib/auth/docs.test.ts` | `.env.example` + sources | Dot-pattern + destructured-env scans vs declared names | WIRED | WR-04 scan at `:60-62` strictly widens the net; green |
| `proxy.ts` | Supabase SSR client | `createServerClient` with cookie adapter; one `const response` carries all `setAll` cookies | WIRED | WR-05 removes the reassignment; multi-cookie test green |
| E2E specs | `e2e/support/fake-supabase.mjs` | Control endpoints | WIRED | Untouched by 7976e0c |

## Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| `components/auth/SignIn.tsx` | `flow` failure + `status.ref` | `useAuthFlow(initialFailure)`; ref rendered by `AuthStatus.tsx:102` | Yes | ✓ FLOWING |
| `lib/members.ts` | `ensureMember` return | `site_profiles` read/insert via Supabase client | Yes | ✓ FLOWING |
| `scripts/auth-doctor.mjs` | `results` lines | `runDoctor` checks against hosted Supabase + env names | Yes (live run is owner item) | ✓ FLOWING (code) |

## Behavioral Spot-Checks (run by this verifier, at HEAD 7976e0c)

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Env/docs/members/doctor/record-member/signout/member-route/proxy tests | `npx vitest run lib/env-example.test.ts lib/auth/docs.test.ts lib/members.test.ts lib/auth/doctor.test.ts lib/auth/core/record-member.test.ts app/auth/signout/route.test.ts app/auth/member/route.test.ts lib/supabase/proxy.test.ts --testTimeout=120000` | 8 files, 85 tests, all passed (1.58s, Node v24.22.3) | ✓ PASS |
| Full Playwright / tsc / lint / keyless build at HEAD | — | Not run (full suites forbidden by assignment) | ? SKIP → human item (T11) |

## Owner Gaps Kept (never fabricated)

1. **AID-07 sign-off** — open; the owner signs off after the gate. No verifier can close it.
2. **T11 flake at `e2e/auth-phone.spec.ts:109-110`** — the disabled-Soon-key tap test at `:109`. Every auth-phone test passed in the 2026-11-18 full run at bb70a9a; that is evidence, not acceptance. Owner decides: accept the flake classification or require a clean full run.
3. **G5 marker list** — PLAN 57-01 words the forbid check as `reown,walletconnect`; the documented and passing list is library markers only (`docs/auth/bundle-size.md:22,27`), because bare `walletconnect` matches the app identifier `walletConnectionFailure` (`lib/auth/screen.ts:22-23`). Owner decides: accept the narrowed list, rename the identifier, or require the literal word.
4. **Device matrix, live doctor run, backfill, T12 live keepalive** — all need the owner's devices, hosted project and credentials.

## Gaps Summary

No truth fails on code at HEAD 7976e0c. The WR-01..WR-05 fix commit strengthens T1 (rejected handoffs now surface as interrupted-flow instead of being swallowed), T3 (sync-throwing mailer takes the logged-failure path), T7 (runner throws map to a fixed `internal_error` + exit 2, never error text), T9/T10 (destructured env reads can no longer bypass the guard), and the proxy single-response wiring — each pinned by a new test, all 85/85 green in this verifier's targeted run. The phase is not `passed` for two honest reasons: the CI-parity gate (T11/AID-07) was evidenced at bb70a9a but never re-run at HEAD 7976e0c and this verifier was forbidden to run it, so T11 is UNCERTAIN; and T12's live keepalive plus the three behaviour items need the owner's deployed site, devices, dashboards and credentials. `status: human_needed` is therefore the only truthful verdict; promoting it to `passed` would require the wave gate to come back green at HEAD and the owner to close the AID-07 sign-off, the `:109` flake decision, and the G5 marker decision.

---

_Verified: 2026-11-26T17:22:12Z_
_Verifier: Claude (gsd-verifier)_
