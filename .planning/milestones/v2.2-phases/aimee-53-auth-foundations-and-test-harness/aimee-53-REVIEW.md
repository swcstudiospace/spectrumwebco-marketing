---
phase: aimee-53-auth-foundations-and-test-harness
reviewed: 2026-11-26T00:00:00Z
depth: deep
files_reviewed: 34
files_reviewed_list:
  - lib/auth/core/catalog.ts
  - lib/auth/core/errors.ts
  - lib/auth/core/messages.ts
  - lib/auth/core/types.ts
  - lib/auth/core/environment.ts
  - lib/auth/core/pending.ts
  - lib/auth/core/log.ts
  - lib/auth/core/report.ts
  - lib/auth/core/methods.ts
  - lib/auth/core/body.ts
  - lib/auth/core/rate-limit.ts
  - lib/auth/core/flow.ts
  - lib/auth/core/login-failure.ts
  - lib/auth/core/use-auth-flow.ts
  - lib/auth/oauth/codes.ts
  - lib/auth/sms/codes.ts
  - lib/auth/wallet/codes.ts
  - app/api/auth/event/route.ts
  - components/auth/SignIn.tsx
  - components/auth/AuthKeys.tsx
  - components/auth/AuthStatus.tsx
  - components/auth/EmailPanel.tsx
  - components/auth/RecoveryPanel.tsx
  - components/auth/phone/PhonePanel.tsx
  - components/auth/wallet/WalletPanel.tsx
  - components/auth/oauth/InAppBrowserNotice.tsx
  - app/login/page.tsx
  - lib/auth/screen.ts
  - lib/auth/oauth/start.ts
  - lib/login-entry.ts
  - e2e/support/fake-supabase.mjs
  - e2e/support/login.ts
  - e2e/login.spec.ts
  - playwright.config.ts
findings:
  critical: 0
  warning: 2
  info: 6
  total: 8
status: issues_found
---

# Phase 53: Code Review Report (refreshed at HEAD)

**Reviewed:** 2026-11-26
**HEAD:** `928ea76` (phase-53 sources unchanged since verified head `ea6cda0`; the only covered-file diff in `ea6cda0..HEAD` is `package.json` — next 16.4.3→16.4.6, zod ^4.1.12→^4.6.6, plus an `audit:mobile` script — so every finding below was re-checked against the code as it stands at HEAD, not against the stale 2026-10-28 review)
**Depth:** deep (per-file reads plus cross-module call-chain tracing: `errors.ts` ↔ `catalog.ts` ↔ `login-failure.ts` ↔ `use-auth-flow.ts`/panels; `pending.ts` ↔ `safeReturnPath` ↔ all save/load call sites; fake harness ↔ spec ↔ `playwright.config.ts`)
**Files Reviewed:** 34
**Status:** issues_found (no Critical; 2 Warnings, 6 Info)

## Summary

This refresh supersedes the stale 2026-10-28 review. The prior findings (`SEC-03` chunked-body DoS, `COR-01` email-quota copy, `COR-02` `confirm` mapping, `COR-06` dead API surface, the `46e4b51` X-availability regression) were each re-opened at HEAD and are fixed in the code as it stands — see `aimee-53-REVIEW-DISPOSITION.md` for the re-verification evidence behind each prior row. Against AUF-01..06 the phase holds up: the error-code union is genuinely exhaustive (`Record<AuthErrorCode, AuthMessage>` in `catalog.ts:24` fails `tsc` on a missing code), the event endpoint keeps its three hardening properties (limiter before body, 1024-byte bound on the actual stream, strict schema with a header-derived `uaClass`), the pending record keeps secrets out by shape rather than by blocklist, and the hermetic harness still confines the suite to loopback. No Critical (security/data-loss/correctness-blocker) defect was found. The two Warnings are one provable arithmetic error in the focus-recovery helper and one permanently-locked screen on back/bfcache after a successful flow. The six Info items are robustness/documentation nits, two of them (`lib/auth/core/errors.ts` comment-vs-behavior drift and the `IN_APP` order-vs-comment mismatch) are contradictions inside the code's own comments. Process debts already recorded elsewhere (no mutation check, tests importing message text from the code under test, `SEC-15` gitignore hygiene) are carried into the disposition file, not duplicated as findings. The Wave-6 auth-pin files (`components/auth/wallet/WalletList.tsx`, `WalletPicker.tsx`, `lib/auth/wallet/registry.ts`, `docs/auth/README.md`) are additive and do not conflict with any phase-53 contract — `ExcludedWalletNotes` renders names plus plain-language reason strings with no anchors, and nothing in the phase-53 scope calls the new exports.

## Critical Issues

_None. Every security-sensitive path was re-traced — event-route input handling, log redaction, pending-record shape/TTL/`returnTo` guard, URL-failure parsing, availability probes — and no incorrect behavior, vulnerability, or data-loss risk at HEAD was substantiated._

## Warnings

### WR-01: `focusTarget` index math goes negative when fewer than five keys render — failure focus never lands

**File:** `components/auth/SignIn.tsx:31`
**Issue:** The fallback index is `keys[(KEY_ORDER as readonly string[]).indexOf(method) - (KEY_ORDER.length - keys.length)]`. `KEY_ORDER.length` is 5, but `keys.length` is only the number of keys the current settings enable. Whenever settings disable any method (e.g. only email+phone live, `keys.length = 2`), a failure for `email` (index 2) resolves to `keys[2 - (5 - 2)] = keys[-1]` = `undefined`, and the whole focus chain returns `null`. The live-region announcement still fires, so the failure is announced, but the documented behavior — "A failure moves focus to the failed method" (`SignIn.tsx:61`) — silently does not happen exactly when reduced settings are in force. With all five keys on, the offset is always 0 and the bug is invisible, which is why the baseline spec (phone off, four keys) does not catch the email/phone cases too: for `x` with 4 keys, `1 - (5 - 4) = 0` lands on the first key regardless of whether that is X's own key.
**Fix:** Stop deriving position from the global key order. The failed key is a sibling of the other keys in `.auth__keys`; find it by its own identity, e.g. give each key a stable marker (`data-auth-key={id}` rendered in `AuthKeys.tsx`) and query it directly:
```tsx
const target = root.querySelector<HTMLElement>(`[data-auth-key="${method}"]`)
  ?? root.querySelector<HTMLElement>(".auth__keys .auth-key");
```

### WR-02: `succeed()` never releases the flow — Back to `/login` from `/account` leaves a permanently inert screen

**File:** `lib/auth/core/use-auth-flow.ts:95-100` (and `lib/auth/core/flow.ts:21`: `isBusy` includes `"success"`)
**Issue:** `begin` sets `busyRef.current = true`, and every exit (`fail`, `settle`, `cancel`, `reset`) clears it — except `succeed`, which deliberately keeps the screen busy ("the page is about to navigate"). The reducer agrees: `isBusy` returns true for phase `success`. But nothing watches for the navigation *not* happening. After a successful wallet/sms sign-in the user lands on `/account`; pressing Back restores `/login` — under bfcache the React tree, `busyRef`, and the `success` phase all come back, so `busy` stays true, `begin` returns `false` forever, and all five keys are inert until a full reload. The `pageshow` recovery in `AuthKeys.tsx:80-97` clears the OAuth `starting` flag and the pending record but never touches the flow's busy state, so the two halves of the same recovery each undo half the lock. No error is shown to the user; the screen just does nothing.
**Fix:** On a bfcache restore, end the completed flow like a `reset`, or treat `pageshow` with `event.persisted` as a fresh visit for the flow as well:
```tsx
// in useAuthFlow (or via a new effect in SignIn, alongside the pageshow listener):
useEffect(() => {
  const onShow = (event: PageTransitionEvent) => {
    if (event.persisted) { busyRef.current = false; dispatch({ type: "reset" }); }
  };
  window.addEventListener("pageshow", onShow);
  return () => window.removeEventListener("pageshow", onShow);
}, []);
```

## Info

### IN-01: `lookup()` comment claims a code the common table answers "never waits" — the wallet lane always waits

**File:** `lib/auth/core/errors.ts:75-93`
**Issue:** The docstring on `lookup` says "a code the sync lanes or the common table answer never waits." For `method === "wallet"`, both sync checks are skipped (`lane !== "wallet"` guards at lines 83/86) and the function falls straight through to `if (!wallet) return NEEDS_WALLET` (line 90) — even for `over_request_rate_limit`, which `commonTable` maps without the wallet table. The async `fromSupabaseError` therefore loads the wallet chunk for wallet-lane failures that need nothing from it. Blast radius is small today (the wallet lane uses the synchronous `supabaseFailure` with the table already in hand), so this is a latency nit plus a comment that contradicts the code.
**Fix:** Check the common table before the wallet early-return for every lane (the common table is lane-agnostic), or correct the docstring to state the wallet lane always defers.

### IN-02: The lazy wallet-table load has no rejection handler on either async mapper

**File:** `lib/auth/core/errors.ts:155-161` (`fromSupabaseError`) and `:180-186` (`fromCallbackParams`)
**Issue:** Both return `loadWalletTable().then(...)` with no `.catch`. A chunk-load failure (offline after the initial page load, CDN 5xx) turns into a rejected promise that only callers with an `await` inside `try` survive. The two server callers (`app/auth/callback/route.ts:52`, `app/auth/start/[provider]/route.ts:40,44`) await without a `try`, so there a rejected import would escape the route handler. `describeLazy` (`use-auth-flow.ts:62-72`) does handle its rejection with the generic message; these two mappers should behave the same way.
**Fix:** `.then(wallet => mapSupabaseError(error, ctx, wallet), () => failure("unexpected", ctx.method))` on both async mappers — same fallback the client already uses.

### IN-03: A request-stream error during the bounded read escapes as an unmapped exception

**File:** `lib/auth/core/body.ts:8-35` (as used by `app/api/auth/event/route.ts:28-35`)
**Issue:** `readBoundedText` guards size but not read failures: if the body stream errors mid-read (client abort, connection reset), `reader.read()` throws, the `finally` releases the lock, and the rejection propagates out of the route handler. Next answers with a framework 500 and no body, instead of the endpoint's contract of 400/413/429/204. No input is reflected and no secret leaks — it is a robustness gap in an endpoint whose whole design is "well-formed answers only".
**Fix:** Catch inside `readBoundedText` and answer like a malformed body (the route already maps `!read.ok` to 413; a read failure path to 400 with the same no-body shape closes it).

### IN-04: `web3Live` treats any non-400 probe status as "provider off"

**File:** `lib/auth/core/methods.ts:66-77`
**Issue:** The probe returns `res.status === 400 && !WEB3_DISABLED.test(text)`. If GoTrue ever answers the junk-payload probe with 401/403/422 instead of 400 (or a proxy rewrites it), the wallet key reads disabled even though the provider is on — the mirror image of the X regression (`46e4b51`) that this file already fixed once. The code comment documents the 400 assumption, and the fake server honours it, so this is a fragility note, not a live bug.
**Fix:** Treat any 4xx whose error text does not match `WEB3_DISABLED` as live, and only a 2xx/5xx (or transport failure) as off:
```ts
if (res.status >= 400 && res.status < 500) return !WEB3_DISABLED.test(text);
return false;
```
…keeping the current behavior for the observed 400 case.

### IN-05: `validatePending` accepts `returnTo: ""`

**File:** `lib/auth/core/pending.ts:60-62`
**Issue:** `safeReturnPath(returnTo, "") !== returnTo` returns the fallback `""` for empty input, and `"" === ""` passes, so a hand-edited record with an empty `returnTo` is accepted as valid. `newPending` can never produce it (it substitutes `"/account"`), and an empty target resolves to the current origin in every navigation API, so nothing exploitable follows — but the spec's "returnTo must equal its own safeReturnPath" invariant quietly has an empty-string hole. One-character fix: reject `returnTo === ""` before the equality check.
**Fix:**
```ts
if (typeof returnTo !== "string" || returnTo === "" || safeReturnPath(returnTo, "") !== returnTo) return null;
```

### IN-06: `IN_APP` order contradicts its own comment — Threads is not checked first

**File:** `lib/auth/core/environment.ts:19-21`
**Issue:** The comment says "Messenger and Threads embed Facebook and Instagram tokens, so they are checked first." The array order is messenger, facebook, instagram, **threads** (4th). Any Threads UA that carries an `FBAN`/`FBAV`/`FB_IAB` or `Instagram` token — exactly the premise of the comment — is classified `facebook`/`instagram` before the `threads` pattern ever runs. Impact today is bounded: `InAppBrowserNotice` shows for every non-null `inApp` and its copy branches on `os` only, so the user-facing notice is unaffected; the damage is a wrong `uaClass` log label (`ios-instagram` for a Threads visit). The test corpus only pins the token-free `Barcelona` UA, so the suite cannot catch it.
**Fix:** Move `threads` (and keep `messenger`) ahead of `facebook`/`instagram` in `IN_APP`, and add one test with a Threads UA containing an `FBAN` token to pin the order.

---

_Reviewed: 2026-11-26_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: deep_
