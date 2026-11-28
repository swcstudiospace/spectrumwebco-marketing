---
phase: aimee-54-google-x-mobile-signin
reviewed: 2026-11-26T00:00:00Z
depth: deep
files_reviewed: 22
files_reviewed_list:
  - app/auth/start/[provider]/route.ts
  - app/auth/start/[provider]/route.test.ts
  - app/auth/callback/route.ts
  - app/auth/callback/route.test.ts
  - lib/auth/oauth/start.ts
  - lib/auth/oauth/start.test.ts
  - lib/auth/oauth/errors.ts
  - lib/auth/oauth/errors.test.ts
  - lib/auth/oauth/notice.ts
  - lib/auth/oauth/notice.test.ts
  - lib/auth/oauth/codes.ts
  - lib/auth/oauth/messages.ts
  - lib/supabase/server.ts
  - lib/supabase/server.test.ts
  - lib/members.ts
  - lib/members-identity.test.ts
  - components/auth/AuthKeys.tsx
  - components/auth/oauth/InAppBrowserNotice.tsx
  - components/auth/oauth/oauth.css
  - e2e/auth-oauth.spec.ts
  - docs/auth/oauth.md
  - app/login/page.tsx
findings:
  critical: 0
  warning: 1
  info: 4
  total: 5
status: issues_found
---

# Phase 54: Code Review Report (refreshed at HEAD)

**Reviewed:** 2026-11-26
**Depth:** deep
**Files Reviewed:** 22
**Status:** issues_found (1 WARNING, 4 INFO; the three read-only reviews of 2026-10-28 are re-checked below, and their open owner/device items are carried forward in `aimee-54-REVIEW-DISPOSITION.md`)

## Summary

This refresh supersedes the stale 2026-10-28 review (which described a pre-HEAD snapshot). Phase 54 source files were confirmed unchanged in the working tree relative to HEAD `928ea76` (no phase-54 file appears in the uncommitted diff), so the review was performed against HEAD code as-is. Scope: the 22 phase-54 files listed above, read in full (errors, notice, start, both route handlers, the notice component, `AuthKeys`, `lib/members.ts`, `lib/supabase/server.ts`, `docs/auth/oauth.md`), with cross-file traces into `lib/auth/core/{errors,log,methods,environment,screen}.ts`, `lib/http.ts#origin/safeNext`, `lib/login-entry.ts#safeReturnPath`, `proxy.ts` and `app/login/page.tsx`.

The happy path and the security-critical lanes are sound and match the plan's must-haves: server-started same-tab PKCE start with `prompt=select_account` for Google only and no `skipBrowserRedirect` (`app/auth/start/[provider]/route.ts:34-46`, `lib/auth/oauth/start.ts:15-21`); the callback reads `error`/`error_code`/`error_description` before the code under one pinned precedence table and exchanges once (`lib/auth/oauth/errors.ts:40-57`, `app/auth/callback/route.ts:39-56`); the in-app warning is client-side advice with an override and never gates in the server (`lib/auth/oauth/notice.ts`, `components/auth/oauth/InAppBrowserNotice.tsx`, `components/auth/AuthKeys.tsx:98`); no email code path exists in the Google/X lane (start route is the only `signInWithOAuth` caller); an email-less X account sign-posts by handle (`lib/members.ts:45-51`). No critical finding was reproduced at HEAD.

One asymmetry between the two routes does not hold: the start route returns a clean `not_configured` redirect when Supabase is unconfigured and catches thrown errors, while the callback route does neither (WR-01). The remaining findings are quality/test gaps (IN-01..IN-04). The 2026-10-28 findings (COR-02/03/04, MOB-08, SEC-05/08/09/13) were re-checked against HEAD code: their fixed/documented/accepted verdicts still hold, and three of them remain open as owner/device items (see Disposition).

### Out-of-scope note

`components/auth/wallet/WalletList.tsx`, `WalletPicker.tsx`, `lib/auth/wallet/registry.ts`, their tests, and `docs/auth/README.md` show uncommitted changes in this working tree. Per the verification-refresh context they are claimed phase-55 code and are **not** reviewed here; no phase-54 finding depends on them.

## Warnings

### WR-01: Callback route lacks the start route's `not_configured` guard and thrown-error guard — an unconfigured deploy 500s instead of redirecting to `/login`

**File:** `app/auth/callback/route.ts:40-56`
**Issue:** The callback's `GET` calls `serverSupabase(sink)`, `exchangeCodeForSession`, `getUser()` and `ensureMember()` with no `supabaseReady` check and no `try/catch`. The start route handles the same three shapes explicitly — `if (!supabaseReady) return refuse(failure("not_configured", provider))` (`app/auth/start/[provider]/route.ts:33`) and `try { … } catch (thrown) { return refuse(await fromSupabaseError(thrown, …)) }` (lines 34-47, pinned by `route.test.ts` "when the client throws" → 303). The callback was given neither. When the Supabase environment variables are absent, `supabaseUrl`/`supabaseKey` are `""` (`lib/supabase/config.ts:1-3`), and `createServerClient("", "", …)` inside `serverSupabase` throws before any response is built, so the handler propagates a 500 instead of the plan's promised uniform `303 /login?error=not_configured&ref=…&next=…`. The same is true of any error thrown (not returned) by `exchangeCodeForSession`/`getUser` — the route's `fromSupabaseError` mapping only runs for returned errors (line 53). In production with variables set this is unreachable, but the plan's must-have states the callback "redirects every failure to `/login?error=<code>&ref=<id>&next=<next>`", and the start route already implements that contract for this exact failure shape. The two routes should be symmetric.
**Fix:**
```ts
import { supabaseReady } from "@/lib/supabase/config";
// …inside GET, after `refuse` is defined:
if (!supabaseReady) return refuse(failure("not_configured", method));
try {
  const supabase = await serverSupabase(sink);
  const { data, error } = await supabase.auth.exchangeCodeForSession(code);
  // …existing body…
} catch (thrown) {
  return refuse(await fromSupabaseError(thrown, { method }));
}
```

## Info

### IN-01: Email-less X handle is not stripped of control characters before display (display names are)

**File:** `lib/members.ts:45-51` (vs `profileName` at lines 16-18)
**Issue:** `identityLabel` returns `@<preferred_username|user_name>` after only `trim()` + leading-`@` removal + 40-char slice. `profileName`, used for the stored profile name, additionally collapses `\p{Cc}` runs to spaces before storing/mailing. The X handle comes from provider/user-editable metadata, so a handle containing a newline or other control character would render as a multi-line label (React still escapes markup, so this is cosmetic only — no injection). Stripping control characters for parity with `profileName` removes the inconsistency.
**Fix:** `const handle = [meta.preferred_username, meta.user_name].map((v) => (typeof v === "string" ? v.replace(/\p{Cc}/gu, " ").trim().replace(/^@/, "") : "")).find(Boolean);`

### IN-02: The callback failure table can surface a wallet-lane code onto an OAuth failure page

**File:** `lib/auth/oauth/errors.ts:46-55`
**Issue:** Rule 1 calls `fromSupabaseError({ code: errorCode }, { method: params.provider ?? "email" })`. `fromSupabaseError` falls through to the wallet table when the sync lanes cannot decide a code (see `lookup`/`loadWalletTable` in `lib/auth/core/errors.ts`). A wallet-only `error_code` arriving as a callback query parameter would therefore produce a wallet `AuthFailure` whose copy is not in the `/login` chunk (`describe` returns `undefined`, and the page must lazy-load `./catalog`). The code still renders correctly after the load; the cost is a non-wallet failure briefly missing its copy and the wallet chunk being fetched for a non-wallet reason. Theoretical — no wallet code is expected on this query string — but the lane pin could be enforced by checking the returned code against the oauth/common allow-list before adopting it.
**Fix:** After `fromSupabaseError`, adopt the specific code only if it is an OAuth/common code (e.g. `hasSyncCopy(specific.code)`), otherwise fall through to the existing rules.

### IN-03: No callback route test covers the unconfigured-environment or thrown-error path

**File:** `app/auth/callback/route.test.ts` (whole file)
**Issue:** The start-route tests pin the `!supabaseReady` → 303 `not_configured` path (`config.ready = false`) and the client-throws → 303 `unexpected` path, but the callback tests only ever mock resolved values (`mockResolvedValue`), so WR-01 has no failing test. A regression test calling the callback with `serverSupabase` rejecting (and, once fixed, with `supabaseReady` false) and asserting a 303 `/login?error=…&ref=…` redirect plus an `authLog` failure line would pin the fix.
**Fix:** Add two cases mirroring `app/auth/start/[provider]/route.test.ts`: `serverSupabase` rejects → 303 `/login?error=unexpected`, no code/token in the location; and (post-fix) unconfigured ready flag → 303 `/login?error=not_configured`.

### IN-04: A failed `signInWithOAuth` can still set the PKCE verifier cookie on the `/login` redirect

**File:** `app/auth/start/[provider]/route.ts:24-31`
**Issue:** `redirect()` copies every header in the `sink` onto the response, including on `refuse()` paths. If `signInWithOAuth` writes the verifier cookie (via `cookies().set`) and then returns an error, the 303 to `/login` carries that random verifier cookie. It is harmless — no session is created without a code exchange, and the cookie is a random value — but it is a cookie an orphaned flow owns and it slightly widens the response's cookie surface. Dropping the sink copy for failure redirects (or only copying on the 302 success path) would remove it.
**Fix:** Only apply `sink` headers when redirecting to `data.url` (302); let `refuse()` build its 303 without them.

---

_Reviewed: 2026-11-26_
_Reviewer: Claude (gsd-code-reviewer, refreshed at HEAD 928ea76)_
_Depth: deep_
