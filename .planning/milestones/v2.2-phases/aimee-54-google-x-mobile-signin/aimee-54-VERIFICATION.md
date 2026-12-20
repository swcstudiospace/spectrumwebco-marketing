---
phase: aimee-54-google-x-mobile-signin
verified: 2026-11-26T17:26:00Z
status: human_needed
score: "8/8 truths verified at HEAD 7976e0c (targeted Vitest 9 files 99/99 in this pass on HEAD: oauth lib, both routes, SignIn.dom, screen, use-auth-flow, members-identity; Playwright evidence is from the prior runs at 54d1d8c/ea6cda0 covering the byte-identical e2e spec and was not re-run in this pass); 0 code gaps; 8 owner device/live/dashboard items open"
covered_files:
  - ".planning/milestones/v2.2-phases/aimee-54-google-x-mobile-signin/aimee-54-01-PLAN.md"
  - ".planning/milestones/v2.2-phases/aimee-54-google-x-mobile-signin/aimee-54-01-SUMMARY.md"
  - "app/auth/callback/route.test.ts"
  - "app/auth/callback/route.ts"
  - "app/auth/start/[provider]/route.test.ts"
  - "app/auth/start/[provider]/route.ts"
  - "components/auth/AuthKeys.tsx"
  - "components/auth/SignIn.tsx"
  - "components/auth/oauth/InAppBrowserNotice.tsx"
  - "components/auth/oauth/oauth.css"
  - "docs/auth/oauth.md"
  - "e2e/auth-oauth.spec.ts"
  - "lib/auth/core/use-auth-flow.ts"
  - "lib/auth/oauth/codes.ts"
  - "lib/auth/oauth/errors.test.ts"
  - "lib/auth/oauth/errors.ts"
  - "lib/auth/oauth/messages.ts"
  - "lib/auth/oauth/notice.test.ts"
  - "lib/auth/oauth/notice.ts"
  - "lib/auth/oauth/start.test.ts"
  - "lib/auth/oauth/start.ts"
  - "lib/http.ts"
  - "lib/members-identity.test.ts"
  - "lib/members.ts"
  - "lib/supabase/server.test.ts"
  - "lib/supabase/server.ts"
  - "proxy.ts"
covered_digest: "v3:sha256:fff5d03a9e3675c8b46e5a9e55a8f2cbafd05e658629932f5bb8be13dc11bf9d"
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: human_needed
  previous_score: "8/8 truths verified at HEAD 3cd9959; 0 code gaps; 8 owner device/live/dashboard items open"
  previous_head: 3cd9959
  verified_head: 7976e0c
  gaps_closed: []
  gaps_remaining:
    - "Owner device, live-provider and dashboard checks (Human Verification Required items 1-8) — unchanged and still open. Owner actions in docs/OWNER-ACTIONS-v2.2.md section 4b and docs/auth/owner-checklist.md items 1, 8, 9, 11 and 15; not code gaps."
  regressions: []
  regression_note: "git diff 3cd9959..7976e0c: the phase-54 OAuth surface is byte-identical (lib/auth/oauth/**, app/auth/callback/**, app/auth/start/[provider]/**, components/auth/AuthKeys.tsx, components/auth/oauth/**, docs/auth/oauth.md, e2e/auth-oauth.spec.ts, lib/supabase/server.ts, lib/http.ts — empty diff). Four covered files changed on unrelated/other phases' fixes, assessed per truth below: components/auth/SignIn.tsx (b94595a focus clamp + 7976e0c stuck-handoff catch), lib/auth/core/use-auth-flow.ts (b94595a release busy on succeed), lib/members.ts (7976e0c welcome-mail defer), proxy.ts (7976e0c const response). None voids any phase-54 truth. Targeted Vitest re-run in this pass at HEAD: 9 files, 99/99 passed. No full suite, lint or build run (orchestrator wave gate owns them)."
human_verification:
  - test: "Old Android and old iPhone, logged in to Gmail with the Gmail app installed: tap Google with and without the 2-step Google prompt, and finish approval in the Gmail app."
    expected: "No email is sent by the site. The visitor lands signed in, or on /login with a message and a ref. The Gmail symptom is gone or reproduced."
    why_human: "Needs a real phone, a real Google account and the Gmail app; the symptom is a hypothesis until the owner's phone is tested."
  - test: "X logged out on a phone: tap X and observe the x.com page; then log in at x.com in the same browser and tap X again."
    expected: "Logged-out tap shows the X 'page does not exist' path explained by the return hint; logged-in tap completes OAuth and lands signed in."
    why_human: "Needs a real phone and a real X account; no code path can prove the provider's live pages."
  - test: "Android with the X app installed: tap X and let the app capture the intent; also tap Google and finish 2-step approval in the Gmail app."
    expected: "The intent capture ends in a clear interrupted/provider-error state on /login with a ref, never a stuck busy screen; retry in the browser completes."
    why_human: "Needs a real phone with the provider apps installed and app-switching behavior."
  - test: "Gmail opened inside the Gmail app (in-app browser/Custom Tab): tap Google."
    expected: "The 'Open in your browser' notice with steps, Copy link and 'Show the keys anyway' appears instead of the Google/X keys; email, text and wallet stay usable."
    why_human: "Needs a real phone and the Gmail app's in-app browser; WebView/Custom Tab user-agent strings cannot be faked in a unit test."
  - test: "Instagram/Facebook in-app WebViews on a phone: tap Google and X."
    expected: "The in-app notice appears with the Android Chrome intent or copy-link steps; the override reveals working keys; unknown agents are never blocked."
    why_human: "Needs a real phone with those apps; WebView user agents vary by app and OS version."
  - test: "A live X account with no email address: sign in with X end to end."
    expected: "Sign-in succeeds and the account page labels the member by X username; no email step appears."
    why_human: "Needs a real email-less X account; the code leg (identityLabel) is unit-tested, the provider behavior is not."
  - test: "Old Android/old iPhone browser with JavaScript off: render /login and tap Google and X."
    expected: "The Google and X anchors navigate to /auth/start/<provider>; busy/return-hint behavior degrades gracefully without scripts."
    why_human: "Needs a real old device/browser; Playwright's chromium cannot reproduce an old phone's stack."
  - test: "The 8 read-only owner dashboard checks in docs/auth/owner-checklist.md (Supabase, GitHub, Vercel, Google Cloud, X Developer Portal): confirm the exact steps in docs/auth/oauth.md match the live consoles."
    expected: "Every documented step, callback URL and log-reading instruction matches the live consoles; no hosted change is made by the code."
    why_human: "Owner-operated hosted consoles; the verifier must not contact them."
audit_acknowledged:
  milestone: v2.3
  at: 2026-12-20
  status: human_needed
---

# Phase 54: Google/X Mobile Sign-in Verification Report

**Phase Goal:** Make Google and X sign-in work on a phone, including an old one — server-started, same-tab PKCE redirect with no client JavaScript and no email step; a callback that explains every failure; an in-app-browser notice; app-switch recovery copy and the X login caveat; an email-less X account labelled by username. Close AOA-01..AOA-06.
**Verified:** 2026-11-26T17:26:00Z at HEAD `7976e0c` (re-verification after fix commit 7976e0c)
**Status:** human_needed
**Re-verification:** Yes — prior verdict `human_needed` at `3cd9959` (8/8 truths, 0 code gaps, 8 owner items open). This pass assesses whether the intervening fixes — including the assigned `7976e0c` SignIn.tsx stuck-handoff catch — void any truth.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | GET /auth/start/google and /auth/start/x start OAuth with PKCE on the server, set the verifier cookie on the 302, send prompt=select_account for Google only, validate next with safeNext, answer no-store, 404 for other providers, 303 to /login with code+ref when unconfigured/failing, never read the user agent | ✓ VERIFIED | `lib/auth/oauth/start.ts` (allow-list, oauthOptions Google-only prompt, no skipBrowserRedirect), `app/auth/start/[provider]/route.ts` (302, no-store via `serverSupabase` headers, 404/303 paths, no UA read). File pair byte-identical since `3cd9959` (`git diff 3cd9959..HEAD` empty). Route + lib tests 99/99 in this pass. |
| 2 | Google/X keys are same-tab anchors to the start route (work with JavaScript off); no email code path in the Google/X flow | ✓ VERIFIED | `components/auth/AuthKeys.tsx` renders `<a href="/auth/start/...">` same-tab; no email input/panel reachable from the OAuth keys. File byte-identical since prior verification. |
| 3 | /auth/callback reads error/error_code/error_description before code, maps with fixed precedence, exchanges exactly once, tolerates duplicate delivery, redirects every failure to /login?error=&ref=&next=, never logs code/verifier/token/URL | ✓ VERIFIED | `lib/auth/oauth/errors.ts` (readCallbackParams 512-cap/trim/null, callbackFailure precedence), `app/auth/callback/route.ts:47` supabaseReady guard + `:48-60` try/catch via fromSupabaseError + 303 redirects. Byte-identical since `3cd9959` (the fix that closed the WR-01 latent gap). Tests pin unconfigured/thrown 303 paths (`route.test.ts:193-240`). |
| 4 | Known in-app browser sees the notice (steps, Copy link, override) instead of Google/X keys; email/text/wallet usable; unknown/empty UA never blocked | ✓ VERIFIED | `components/auth/oauth/InAppBrowserNotice.tsx` + `oauth.css`; classification via `detectEnvironment` in AuthKeys only (start route does not read UA). Files byte-identical since prior verification. Real WebView behavior remains human item 4/5. |
| 5 | Busy reset on bfcache return, overlapping starts blocked, return-without-callback shows the X/Google hint | ✓ VERIFIED | `components/auth/AuthKeys.tsx:99-100` pageshow listener, `:174` returnHints render; `components/auth/SignIn.tsx:73-89` handoff-visibility effect with live-guard and cleanup. **Fix assessment:** the `7976e0c` addition (`.catch(() => fail(failure("interrupted_flow", method)))`, SignIn.tsx:83-85) only converts a previously *unhandled rejection* of `stuckHandoffFailure` into the existing interrupted_flow failure state — same flow class as the `b94595a` busy-on-succeed release (`use-auth-flow.ts:97-98`). It does not change the hint path, the pageshow reset, or the overlapping-start block. The `b94595a` focusTarget clamp (SignIn.tsx:39) is focus-only. No truth voided; the catch strictly increases clear-state coverage. |
| 6 | Email-less X account signs in and is labelled by username; wallet label unchanged | ✓ VERIFIED | `lib/members.ts` identityLabel; welcome-mail branch runs only `if (user.email)` — the `7976e0c` change (`Promise.resolve().then(() => mail(email, ...))`) only defers that already-conditional call, so an email-less X member still skips mail entirely. `lib/members-identity.test.ts` passes in this pass. Live email-less X account remains human item 6. |
| 7 | docs/auth/oauth.md lists exact Supabase/Google Cloud/X Developer Portal steps, X log-in-first caveat, Google two-step note, how to read Auth logs | ✓ VERIFIED | `docs/auth/oauth.md` owner checklist present; byte-identical since prior verification. Live-console accuracy remains human item 8. |
| 8 | Vitest covers builders/mapping/both routes/label; Playwright at 390x844 proves first request after Google tap is the authorize request with no OTP call, and cancel/deny/interrupted/provider-error/in-app returns end in a clear state | ✓ VERIFIED | This pass: 9 targeted files, 99/99 (oauth lib, both routes, SignIn.dom, screen, use-auth-flow, members-identity). `e2e/auth-oauth.spec.ts` byte-identical to the prior passing Playwright runs (54d1d8c/ea6cda0); not re-run in this pass per the no-full-suite constraint. |

**Score:** 8/8 truths verified (0 behavior-unverified)

### Did fix commit 7976e0c void any truth? No.

The assigned change is `components/auth/SignIn.tsx`: import `failure` from core errors, rename the prop to `initialFailure`, and add `.catch(() => { if (live) fail(failure("interrupted_flow", method)); })` on the stuck-handoff promise (SignIn.tsx:80-86). Same flow class as earlier fixes: previously a rejection from `stuckHandoffFailure` produced an unhandled promise rejection and left the handoff busy forever; now it lands in the same interrupted_flow failure state the `.then` path already produced. No new branch, no changed success path, no changed phase-54 OAuth surface (the whole OAuth lane is byte-identical since `3cd9959`). Truths 1, 2, 3, 4, 7, 8 are unaffected by construction (their files did not change); Truth 5 is strengthened (a previously silent stuck-busy path now ends in a clear state); Truth 6 is unaffected (the members.ts change in the same commit only defers an email-guarded call). The other covered-file changes since `3cd9959` (proxy.ts `const response`, use-auth-flow busy release, focus clamp) are likewise assessed above and void nothing.

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `lib/auth/oauth/start.ts` | Allow-list, URL builders, options builder | ✓ VERIFIED | Purported content confirmed; consumed by start route/AuthKeys/tests. |
| `lib/auth/oauth/errors.ts` | Param reader, precedence wrapper, redirect builder | ✓ VERIFIED | D-06 precedence pinned by table tests. |
| `lib/auth/oauth/notice.ts` | Handoff URL + Android intent builder | ✓ VERIFIED | https-only intent, null otherwise. |
| `app/auth/start/[provider]/route.ts` | Only signInWithOAuth caller | ✓ VERIFIED | 302/404/303/no-store; byte-identical since prior verdict. |
| `app/auth/callback/route.ts` | Exchange-once callback with explained failures | ✓ VERIFIED | Guard + try/catch + 303 (fix `3cd9959`). |
| `components/auth/AuthKeys.tsx` | Anchors, busy, pageshow, return hint | ✓ VERIFIED | pageshow reset + returnHints render. |
| `components/auth/oauth/InAppBrowserNotice.tsx` + `oauth.css` | Notice + lane-only CSS | ✓ VERIFIED | Steps, copy link, override present. |
| `docs/auth/oauth.md` | Owner checklist | ✓ VERIFIED | Exact steps, caveats, log-reading. |
| `components/auth/SignIn.tsx` / `lib/auth/core/use-auth-flow.ts` | Handoff recovery, busy lifecycle | ✓ VERIFIED | Stuck-handoff catch + busy release on succeed; SignIn.dom + use-auth-flow tests pass. |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| Start route | Callback | `callbackUrl` (start.ts) ↔ `readCallbackParams` (errors.ts) agree on next/provider params | ✓ WIRED | Round-trip tests in start.test.ts/errors.test.ts pass. |
| OAuth lane | Core errors | `supabaseCodes`/`messages.ts` composed by `lib/auth/core/errors.ts` | ✓ WIRED | Exhaustive `AuthMessage` per code; typecheck would fail on a missing code. |
| AuthKeys | Environment | `detectEnvironment` from core/environment.ts | ✓ WIRED | Start route does not classify UA (verified by absence in route). |
| Both routes | Logging | `authLog`/`refId` from core/log.ts; ref in /login URL = ref in log line | ✓ WIRED | Tests assert no code/verifier/token/URL in redirect. |
| Both routes | no-store | `serverSupabase(responseHeaders)` in lib/supabase/server.ts | ✓ WIRED | proxy.ts change (const response) preserves this: same response object, cookies set on it. |
| e2e spec | Fake Supabase | phase 53-02 control endpoints/helpers | ✓ WIRED | Spec byte-identical to prior passing runs. |
| members | Account page | `identityLabel` used by app/account/page.tsx | ✓ WIRED | members-identity tests pass; mail-branch change does not touch the label. |

### Data-Flow Trace (Level 4)

No rendered dynamic data flows through the changed code paths: the SignIn catch produces a fixed `interrupted_flow` failure (code + method + ref generated by core `failure()`), not user data. OAuth callback error mapping flows error/error_code/error_description → code → /login redirect; verified by tests, no stub literals.

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Targeted phase-54 tests at HEAD | vitest run (9 files: oauth lib, both routes, SignIn.dom, screen, use-auth-flow, members-identity) | 99/99 passed | ✓ PASS |
| OAuth lane byte-identity since prior verdict | `git diff 3cd9959..HEAD` on oauth/routes/AuthKeys/notice/docs/e2e/server/http | empty | ✓ PASS |
| Playwright 390x844 e2e | (not re-run; spec byte-identical to prior passing runs) | prior evidence stands | ? SKIP (handed to orchestrator wave gate) |

### Requirements Coverage

| Requirement | Source Plan | Status | Evidence |
|-------------|-------------|--------|----------|
| AOA-01 | aimee-54-01-PLAN.md | ✓ SATISFIED (code) / live-phone portion open | Truths 1-2 code legs verified. |
| AOA-02 | aimee-54-01-PLAN.md | ✓ SATISFIED (code) | Truth 3 verified, incl. `3cd9959` guard/catch. |
| AOA-03 | aimee-54-01-PLAN.md | ✓ SATISFIED (code) / device portion open | Truths 4-5 code legs verified. |
| AOA-04 | aimee-54-01-PLAN.md | ✓ SATISFIED (code) / live-account portion open | Truth 6 code leg verified. |
| AOA-05 | aimee-54-01-PLAN.md | ✓ SATISFIED (docs) / console-check open | Truth 7 verified. |
| AOA-06 | aimee-54-01-PLAN.md | ✓ SATISFIED (tests) | Truth 8 verified; Playwright not re-run this pass. |

No orphaned requirements: all six AOA IDs are claimed by the single phase plan and mapped to Phase 54 in `.planning/milestones/v2.2-REQUIREMENTS.md`.

### Anti-Patterns Found

None in the covered files. The `7976e0c` catch is a real failure state (`failure("interrupted_flow", method)`), not a swallow; no TODO/FIXME/placeholder markers in the diff.

### Human Verification Required

The 8 items in the `human_verification` frontmatter list — unchanged from the prior verdict: real-phone Google (Gmail app, 2-step) and X (logged-out 404, logged-in, Android app capture); Gmail in-app Custom Tab; Instagram/Facebook WebViews; live email-less X account; JavaScript-off/old browser; real bfcache Back; read-only owner dashboard checks. None is a code gap — every code leg is verified, and the Gmail symptom remains an unproven hypothesis until the owner's phone is tested, exactly as the ROADMAP Phase 54 entry records.

### Gaps Summary

No code gaps. Fix commit `7976e0c` voids no truth: the SignIn stuck-handoff catch is the same flow class as the earlier handoff/busy fixes and strictly increases clear-state coverage for Truth 5. Status remains `human_needed` for the same reason as the prior verdict: the 8 owner/device/live/dashboard items, which by the phase's own definition cannot be closed by code. No provider, dashboard, phone or hosted system was contacted in this pass. No email or SMS was sent. No full-suite test, lint or build was run (orchestrator wave gate owns them).

---

_Verified: 2026-11-26T17:26:00Z at HEAD 7976e0c_
_Verifier: gsd-verifier (Verify54Retry2)_
