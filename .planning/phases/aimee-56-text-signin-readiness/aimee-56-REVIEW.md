---
phase: aimee-56-text-signin-readiness
reviewed: 2026-10-28T00:00:00Z
depth: deep
files_reviewed: 14
files_reviewed_list:
  - lib/auth/sms/phone.ts
  - lib/auth/sms/otp.ts
  - lib/auth/sms/errors.ts
  - lib/auth/sms/codes.ts
  - lib/auth/sms/messages.ts
  - lib/auth/sms/captcha.ts
  - lib/sms.ts
  - app/api/auth/sms-hook/route.ts
  - components/auth/phone/PhonePanel.tsx
  - components/auth/phone/OtpField.tsx
  - components/auth/phone/TurnstileWidget.tsx
  - components/auth/phone/phone.css
  - e2e/auth-phone.spec.ts
  - docs/auth/sms-decision.md
findings:
  critical: 0
  warning: 0
  info: 0
  total: 0
status: resolved
---

# Phase 56: Code Review Report

**Reviewed:** 2026-10-28
**Depth:** deep
**Files Reviewed:** 14 (plus `docs/auth/sms.md`)
**Status:** resolved, with owner decisions open

## Summary

Three read-only reviews covered the whole branch `feat/auth-mobile-login` (base `914669a`, HEAD `da4e80c` for the mobile review): a security review (`/tmp/swc-auth/review-security.md`, SEC-xx), a correctness and regression review (`/tmp/swc-auth/review-correctness.md`, COR-xx) and a mobile, old-phone and accessibility review (`/tmp/swc-auth/review-mobile.md`, MOB-xx). Mapped by file path, 10 of their findings touch this phase's files or its "Soon" key. None is critical. The counts in the frontmatter are the standard severity buckets (0 critical, 0 warning, 0 info) for defects **still open in code**; the findings below are all fixed, documented or owner decisions. The correctness review states that the SMS hook keeps the signature check before parsing, caps the body before verification, and that `normalizePhone` agrees with `auMobile` for `61412345678`, the form GoTrue sends.

No reviewer drove text sign-in: the fake Supabase keeps Phone off, so the key reads "Soon" and the mobile review read the code only (review-mobile.md, "Not covered"). No review verified delivery to a handset.

## Findings that touch phase 56

| Id | Source | Severity | Disposition |
|---|---|---|---|
| SEC-02 | security | medium | Owner decision. Docs fixed in `da4e80c`; code change not done |
| SEC-10 | security | low-medium | Accepted, documented; owner decision (checklist item 16) |
| SEC-11 | security | low, [UNVERIFIED] | Accepted; comment added in `0c870d0` |
| SEC-03 (hook part) | security | low | Fixed in `da4e80c` |
| SEC-07 (Turnstile part) | security | low | Fixed in `0c870d0` (privacy list) |
| COR-05 | correctness | minor | Fixed in `59e3001` |
| COR-02 (side effect) | correctness | minor | Fixed in `5b4fa93` |
| MOB-10 | mobile | low | Fixed in `59e3001` |
| MOB-13 ("Soon" chip) | mobile | low | Fixed in `13e9397` |
| MOB-02 (dead keys) | mobile | high (overall) | Fixed in `13e9397` for the text key's explanation |

### SEC-02 (security review, medium): CAPTCHA is not wired for email or wallet, and gates only the UI for text today

**Evidence:** only `components/auth/phone/PhonePanel.tsx` sends `captchaToken` (line 160 at the time of the review; the `signInWithOtp({ phone, options })` call is still in that file). `EmailPanel.tsx`, `lib/auth/wallet/evm.ts` and `lib/auth/wallet/solana.ts` send none. With CAPTCHA off in Supabase, a caller who posts to `/auth/v1/otp` with the public publishable key never meets the Turnstile widget. With CAPTCHA on, GoTrue would demand a token on email and wallet sign-in and on every other app on the shared project that sends none. The checklist as first written recommended CAPTCHA "for text and wallet abuse".
**Disposition: owner decision; docs corrected, code not changed.**
- Corrected in `da4e80c`: `docs/auth/owner-checklist.md` item 6 ("do not enable it yet"), `AUTH-SETUP.md`, `docs/auth/sms.md` (new section "CAPTCHA and abuse today"), `docs/auth/sms-decision.md` (owner step 8, cost drivers, risks). They now say the Turnstile widget is a UI check only today and that the real controls are the Australia-only hook check, the Supabase rate limits and provider-side geo permissions and spend alerts.
- Not done: sending a token from the email panel and both wallet grants. It is a tracked follow-up, not built, and it is the prerequisite for ever enabling CAPTCHA. The decision is project-wide on a project shared with other apps.
- No test pins the CAPTCHA wording (`lib/auth/docs.test.ts` checks env names and secret-shaped strings, not this guidance).
**Verdict:** the documentation no longer recommends a switch that would break sign-in; the residual is an owner decision.

### SEC-10 (security review, low-medium): abuse posture once the Phone provider is on

**Evidence (`sms-hook/route.ts:59-62` in the review, now lines 69-73):** the Australia-only check runs inside the hook, after GoTrue has created the unconfirmed phone user and spent its rate limit. Residual risks listed by the review: (a) a direct caller can create foreign-number users and burn the shared 30 per hour budget with no text leaving; (b) an attacker can exhaust `rate_limit_sms_sent` (30 an hour) and the existing `rate_limit_email_sent` (2 an hour) and deny sign-in to every app on the project; (c) one text per number per minute to any Australian mobile is harassment capacity bounded only by (b). Cost ceiling about 30 messages an hour. Present: signature check with a 5 minute window, AU check, OTP shape, provider timeout, masked logs, fail-closed when `SEND_SMS_HOOK_SECRET` is unset.
**Disposition: accepted as documented residual; the owner decides before switching Phone on.**
- `docs/auth/architecture.md` "Known limitations and accepted risks" records (a) to (c); `owner-checklist.md` item 16 is the decision ("Blocks: item 4's switch-on, if the owner does not accept the residual risk"); `sms-decision.md` cost drivers no longer say the hook "removes international pumping" without the (a) caveat (`da4e80c`).
- Controls offered, none built in code: lower `rate_limit_sms_sent` to about 10 an hour (checklist item 5), provider geo permissions on Australia and a usage trigger (Twilio has no hard spend cap; Mobile Message is prepaid), per-number and per-IP caps in the hook (deferred: needs a store and a design the owner has not asked for; `metadata.ip_address` on hosted Supabase is unconfirmed).
- Not pinned by a test: the residual is a property of the Supabase hook order, not of our code.
**Verdict:** not fixable in this repository; honest documentation plus an owner gate. While the Phone provider is off (live read, 2026-10-28) the exposure does not exist.

### SEC-11 (security review, low, [UNVERIFIED]): Twilio idempotency header name

**Evidence:** `lib/sms.ts` sends `idempotency-key`. The reviewer recalled Twilio's header as `I-Twilio-Idempotency-Token`.
**Disposition: accepted; the reviewer's premise was checked and is the other way round.** The hardening implementer found Twilio documents no idempotency request header for `POST /Messages` (the Messages resource page has none; error 20500 says sending an SMS "is not idempotent"), and that `I-Twilio-Idempotency-Token` is a header Twilio sends on webhooks, not one it reads. So Twilio almost certainly ignores `idempotency-key`. That is an inference from the absence of documentation; no live request was sent.
- Change: a why-comment in `lib/sms.ts` (found by `git blame` in `0c870d0`) says not to rely on the header to stop a duplicate. The header and its tests (`lib/sms.test.ts`, the hook route test asserting the key is `metadata.uuid`) are unchanged.
- Residual: a re-delivered hook could send a second text. GoTrue does not retry on its own (it retries only on 429 or 503 with a non-empty `retry-after`, which this hook never returns), so exposure is small. A provider that honours the header (Mobile Message supports one) would dedupe once its adapter exists.

### SEC-03 (security review, low): hooks buffer the whole body before checking its size (hook part)

**Evidence:** the hook read `request.text()` before verifying the signature; a chunked request with no `content-length` could make the function buffer up to the platform limit.
**Disposition: fixed in `da4e80c`.** `readBoundedText` (`lib/auth/core/body.ts`) rejects an oversize declared length without touching the stream, otherwise reads through the stream reader and cancels past the limit; the hook allows 32 KiB and answers 413 before signature verification (`route.ts:41-45`). It keeps the BOM so the signature check sees the bytes that were sent.
**Pinned by:** `lib/auth/core/body.test.ts` (exactly at the limit, one byte over, chunked with no length, empty, no body, split UTF-8, bytes versus characters) and two blocks in `app/api/auth/sms-hook/route.test.ts`: "verifies the signature over the exact body at the limit and refuses one byte more with 413 before verifying" and "refuses a chunked oversize body that declares no length".
**Verdict:** closed. The 32 KiB limit rests on an inference (a realistic hook payload is a few KB; no real payload was captured), so a payload above it would return 413.

### SEC-07 (security review, low): the privacy policy did not name the new third parties (Turnstile part)

**Evidence:** `challenges.cloudflare.com` is contacted when the phone panel opens with a site key set; the privacy policy did not name Cloudflare Turnstile.
**Disposition: fixed in `0c870d0`.** The "Who we share it with" list in `lib/legal.ts` names Cloudflare Turnstile ("checks that a visitor isn't a bot before a text code is sent, when that check is switched on"). `owner-checklist.md` item 14 asks the owner to review the wording. No test (`lib/legal` has none).

### COR-05 (correctness review, minor): Edit number keeps `codeSent`

**Evidence:** `codeSent` lived in `SignIn` and only went true; `editNumber()` reset the panel's reducer but not the parent, so after Edit number, a different number, close and reopen, the panel showed "Code sent to +61 4** *** 678" for a number nothing had been sent to, and `restore` cleared attempts and the cooldown. Live impact nil while Phone is dark.
**Disposition: fixed in `59e3001`.** `PhonePanel` takes a required `onEditNumber`, called right after `apply({ type: "edit_number" })`; `SignIn` passes `() => setCodeSent(false)`.
**Pinned by:** `e2e/auth-phone.spec.ts`, "closing and reopening the key after Edit number shows the number step, not a code nobody sent" (field visible, no `#auth-code`, still one `/auth/v1/otp` request). **Not run** by its implementer (the lane report says written against the existing specs); I found no recorded Playwright run of it.
**Left as is, per the review:** closing and reopening the key still resets the five-attempt counter. That counter is client UX only; the server limit is Supabase's per-IP `/verify` limit, and `otp.ts` documents it.

### COR-02 (correctness review, minor): expired email links showed the SMS "That code has expired" (side effect on this phase's table)

**Evidence:** `otp_expired` was found only in the sms lane's `supabaseCodes`, so a Supabase-verify link that failed with `otp_expired` and no provider showed "That code has expired. Ask for a new one." with "Send a new code".
**Disposition: fixed in `5b4fa93`**, in other lanes' files plus one effect here: `otp_expired` is now in two tables (oauth `callback_invalid`, sms `otp_expired`), so it is `unexpected` when no method is given and callers must pass a method. The text panel always passes `phone`, so its behaviour is unchanged.
**Pinned by:** `lib/auth/core/errors.test.ts` (the `otp_expired` mapping per method and the ambiguous case; the old test that used `otp_expired` with method `wallet` now uses `sms_send_failed`), `lib/auth/oauth/errors.test.ts` (two rows) and `app/auth/callback/route.test.ts` ("expired email link, no provider").

### MOB-10 (mobile review, low): focus never moves into a panel or onto the code field

**Evidence:** after tapping the key the field was not focused; sending a code swapped one `<form>` for another so the focused submit button unmounted and focus dropped to the body, so no keyboard and no "From Messages" suggestion until the field was tapped.
**Disposition: fixed in `59e3001`.** One `useLayoutEffect` in `PhonePanel` keyed on the code step focuses `#auth-code` in the code step and `#auth-phone` otherwise; it also covers reopening the key and returning from Edit number. A layout effect from a discrete click runs in the tap's task, which iOS needs to raise the keyboard.
**Pinned by:** `toBeFocused()` on `#auth-phone` after opening and on `#auth-code` once the code step appears, in "sends an E.164 number, shows it masked and verifies a pasted code". **Not verified:** that iOS actually raises the keyboard (needs a real phone); the new assertions were not run by their implementer.

### MOB-13 and MOB-02 (mobile review): the "Soon" chip and unexplained dead keys

Not findings against phase 56 code, but they decide how honest the dark state looks to a visitor (D-01 makes the "Soon" chip and the `sms_unavailable` message the whole explanation).
- **MOB-13:** the "Soon" chip measured 2.16:1 (muted at 0.5 opacity on the faded key). Fixed in `13e9397`: only the key's frame, emblem and label fade, the chip keeps full colour (5.98:1 per the implementer's table).
- **MOB-02:** with scripts not running, three keys were dead with no explanation. Fixed in `13e9397`: a server-rendered line under the keys (`scriptsPendingNotice` in `lib/auth/screen.ts`) lists only what is switched on. The extended `lib/auth/screen.test.ts` and the new `e2e/auth-degraded.spec.ts` cover it (as listed in the commit; I did not open their cases). The implementer's proof was with all chunks aborted. The disabled Phone key itself still has no accessible description of why it is off (deferred, D-01).

### COR-06 (correctness review, nit): dead exports

`AuthMethods.captcha` (and `relay`) were computed and tested with no consumer. Fixed in `5b4fa93`: removed from `AuthMethods`, the computation and `MethodsEnv.turnstileSiteKey`. The phone panel never used them: `TurnstileWidget.tsx` reads `process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY` itself, the form the build can inline. `README.md` and a stale comment in `relay.ts` were corrected in `59e3001`.

### Weak e2e assertions (correctness review, maintainability list, item 6): not done

`e2e/auth-phone.spec.ts:203,234,242` (at review time) use `toHaveText(authMessages.X.text)`, importing the text the UI renders from, so wrong copy could not fail them; they test routing. **Not changed**: the reviewer noted the same pattern across the specs and the implementers removed only two other weak assertions in `59e3001`. The wording is covered by unit tests that assert codes and actions, not by e2e.

## Design note: wrong versus expired code

GoTrue answers a wrong and an expired code alike (`403`, `otp_expired`), so no layer can tell them apart from the server's answer. The panel therefore tells them apart with its own clock only: `otp_expired` ("That code has expired. Ask for a new one.") when the 300 s have run out, otherwise `otp_invalid` ("That code didn’t match, or it has expired. Check the digits, or ask for a new code."), which is true for both. Both count as an attempt; a network failure counts as none; after five the field locks until a new code is sent (a UX limit; the server limit is per IP). After a remount the send time is unknown, so no countdown shows and the code can still be tried. Pinned by `lib/auth/sms/errors.test.ts` ("tells a wrong code from an expired one with the client clock"), `otp.test.ts` (lock at the attempt limit, no attempt for a non-judgement) and the e2e "five wrong codes lock the field and a new code unlocks it".

## Self-review notes from the implementers

- **56-01 (lane report):** the hook's code check was kept at 4 to 10 digits by orchestrator override; the `otp_expired` / `otp_invalid` split is an inference engineered around GoTrue's single answer; `validation_failed` stays in the sms table because the core lookup would fall to the wallet lane; `phone_provider_disabled` was added to the sms table so it beats `not_configured`. Not verifiable by the lane: delivery to a real Australian handset, Turnstile on an old phone browser [INFERENCE], WebOTP.
- **Hardening (security fixes):** the 32 KiB hook body limit rests on an inference (no real payload captured); real Vercel `after()` timing was untested (recovery route, not this hook). The Twilio-ignores-the-header claim is an inference from missing documentation.
- **Correctness fixes (`fix-c1`):** no Playwright was run; the `otp_expired` ambiguity without a method is real and documented.
- **Follow-ups (`fix-d`):** the new e2e assertions were written but not run; the iOS keyboard effect of focusing inside the tap needs a real phone.
- **Performance pass:** `auth-phone.spec.ts` 13 of 14 in that run, the failure a `.veil` overlay blocking a tap before any Supabase call, called unrelated to the change.
- **Final e2e record:** `aimee-56-VERIFICATION.md`; the figures above are the implementers' at the time and no e2e totals are claimed here.

## Verified clean (from the reviews, no finding)

- **Signature and order (security check 4):** `lib/webhook.ts` is Standard Webhooks HMAC-SHA256 over `id.timestamp.body` with `timingSafeEqual` after a length check, a `^\d{1,12}$` timestamp within plus or minus 300 s, several secrets and signatures supported, and a missing secret returns `no_secret` (fail closed); the signed bytes are the text later parsed. A captured signed request is accepted again for five minutes and would resend the same code; the review accepted it (needs a TLS compromise). No replay cache.
- **Enumeration:** phone and email both use `signInWithOtp` with create-user true, so there is no exists or not-exists difference; messages come from fixed tables. Logs carry `maskPhone` output, never the code or the user id.
- **Turnstile loader (check 7):** constant script URL, no SRI (Cloudflare does not allow pinning), loaded only after the phone panel opens with a site key, 10 s timeout, cleanup on failure. No CSP exists in `next.config.ts` (headers: `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`).
- **Client storage (check 8):** a phone number, code or signature cannot pass the `auth.flow.v1` schema; nothing phone-related is stored.
- **Secrets (check 9):** the secret-shape scan found only documented test vectors; `docs.test.ts` enforces it going forward.
- **Correctness table (review-correctness.md, handler-by-handler):** `app/api/auth/sms-hook/route.ts` moved from `auMobile` / `smsConfig` / `webhook-id` / `console.error` to `normalizePhone` AU, `authSmsConfig`, `metadata.uuid` and `authLog`, and `lib/sms.ts` from always-`+digits` / 4.5 s to `+` only for all-digit senders with a timeout parameter. The table lists both as intended changes and names `lib/sms.test.ts` for the second.

## Not verified by any review

Delivery to a handset; Turnstile on the owner's old phone; one-time-code autofill and WebOTP on a real device; that hosted GoTrue exposes `metadata.uuid` and keeps the "after N seconds" wording; that 3500 ms fits a cold start inside the 5 s hook budget; the live state of Vercel and Supabase after 2026-10-28.

---

_Reviewed: 2026-10-28_
_Reviewers: read-only security, correctness and mobile reviewers over the whole branch_
_Depth: deep_
