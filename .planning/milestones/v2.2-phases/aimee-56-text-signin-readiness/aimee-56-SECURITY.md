---
phase: aimee-56-text-signin-readiness
status: SECURED
threats_open: 0
threats_open_non_blocking: 2
asvs_level: 1
block_on: high
audited: 2026-11-26
---

# Phase 56 Security Audit: Text sign-in readiness

**Verdict:** SECURED — all 12 PLAN threat mitigations (T-56-01 to T-56-12) verified present in code at HEAD `c476797` (2026-11-26 re-verification; audit-added T-56-13 to T-56-16 assessed below). No blocking open threat: the only OPEN items are two owner-gated, non-blocking decisions (T-56-02 residual, T-56-13), and while the Phone provider is off neither is exploitable (see "Current exposure").
**ASVS level:** 1 (`.planning/config.json`). **block_on:** high. **threats_open (blocking, severity ≥ high):** 0. **threats_open_non_blocking:** 2 (T-56-02 residual, T-56-13 — both owner decisions, below the blocking threshold as recorded; see "Externals recorded, not pursued").
**Scope:** the text sign-in trust boundary on branch `feat/auth-mobile-login`: `POST /api/auth/sms-hook`, `authSmsConfig` and `sendSms`, the Turnstile loader, the phone panel's handling of numbers and codes, and the SMS pumping posture. Files: `app/api/auth/sms-hook/route.ts`, `lib/sms.ts`, `lib/webhook.ts`, `lib/auth/core/{body,log}.ts`, `lib/auth/sms/{phone,otp,errors,captcha}.ts`, `components/auth/phone/*`, `docs/auth/{sms,sms-decision,owner-checklist}.md`.
**Method:** this document was written from the files above, the plan's threat register (T-56-01 to T-56-12 in `aimee-56-01-PLAN.md`), the three read-only reviews (`/tmp/swc-auth/review-security.md`, `review-correctness.md`, `review-mobile.md`) and the implementer reports. Re-verified 2026-11-26 at HEAD `c476797` by re-reading the scope files and grepping for each declared mitigation pattern; the fix commits `b94595a`, `3cd9959`, `75764c4`, `c476797` touch adjacent auth files and do not change this phase's scope or evidence. No build, test, server or hosted call was run for this refresh (the orchestrator runs wave gates). Evidence lines below were confirmed against the live files this run.

## Assets and entry points

| Asset | Where |
|---|---|
| The one-time code in flight (Supabase to hook to provider to handset) | hook request body `sms.otp` |
| The visitor's phone number | typed in the panel, held in `SignIn` state, sent to Supabase, received by the hook |
| Provider credentials and the hook secret (`TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `SEND_SMS_HOOK_SECRET`; names only) | Vercel Production env, server only |
| The SMS budget and Supabase's shared rate limits (`rate_limit_sms_sent` 30 an hour, project-wide; email 2 an hour) | Supabase project `xpfoidcvbwmpbwodjvqb`, shared with other apps |
| Member sign-in for every app on that project | Supabase Auth |

| Entry point | Caller |
|---|---|
| `POST /api/auth/sms-hook` | Supabase Auth (signed Standard Webhooks request), and anyone on the internet who can reach the URL |
| `signInWithOtp({ phone })` / `verifyOtp({ phone, token, type: "sms" })` on Supabase | any browser with the public publishable key (not only our panel) |
| `https://challenges.cloudflare.com/turnstile/v0/api.js` | loaded into the page when the panel is open and a site key is set |
| Vercel logs | operators |

## Current exposure (read this first)

Last live read, 2026-10-28, read-only (`owner-checklist.md`; it moves; checklist current at 2026-11-26 re-verification): `external_phone_enabled` **false**, `hook_send_sms_enabled` true, Vercel Production without `TWILIO_*` and `SEND_SMS_HOOK_SECRET`, CAPTCHA off, `NEXT_PUBLIC_TURNSTILE_SITE_KEY` unset. Consequences: GoTrue answers `phone_provider_disabled` to a phone `signInWithOtp` before any hook runs, so no hook call and no text can occur through Supabase; an unsigned request to the hook gets 401 because a missing secret is `no_secret` (`lib/webhook.ts:32`, `route.ts:47-51`); Turnstile loads nothing. The threats marked OPEN below describe what stays open **after** the owner switches Phone on.

## Threat register

Dispositions: CLOSED (mitigated and evidenced), ACCEPTED, OPEN (owner decision).

| Id | STRIDE | Component | Severity | Status | Mitigation and evidence | Residual risk and owner |
|---|---|---|---|---|---|---|
| T-56-01 | Spoofing | Send SMS hook | high | CLOSED | `verifyWebhook` runs first (`route.ts:47`): HMAC-SHA256 over `id.timestamp.body`, `timingSafeEqual` after a length check (`lib/webhook.ts:19-22`, `46`), timestamp `^\d{1,12}$` within `WEBHOOK_TOLERANCE_SECONDS` 300 (`webhook.ts:4`, `37-38`), missing secret returns `no_secret` (`webhook.ts:32`) so the hook fails closed; 401 and a `signature` log line (`route.ts:48-51`). Test: "rejects bad signatures without sending". | No replay cache: a captured signed request is accepted for 5 minutes and would resend the same code. Needs a TLS compromise; accepted in the security review. Accepted by: reviewer (security check 4). |
| T-56-02 | DoS / cost | SMS pumping and text-bombing | high | OPEN (owner decision; residual low-medium per SEC-10) | Country allow-list in the browser and the hook: `SMS_ALLOWED_COUNTRIES = ["AU"]` (`lib/auth/sms/phone.ts:12`), `normalizePhone` (`phone.ts:24-35`), applied at `route.ts:69-73`; code shape exactly `SMS_OTP_LENGTH` (six) digits, `^\d{6}$` built in `lib/auth/sms/otp.ts` (`route.ts:14`, `62-66`); signature first. Owner steps (names only): lower `rate_limit_sms_sent` to about 10 an hour, provider geo permissions on Australia, a usage trigger or spend alert, prepaid balance as a cap (`sms-decision.md` owner steps 6 and 7, `owner-checklist.md` items 5 and 16). Tests: "refuses the number %j without sending" (foreign, landline, empty, junk), "refuses the code shape %j without sending". | (a) The allow-list runs after GoTrue has created the unconfirmed phone user and spent its rate limit, so a direct caller with the public key can burn the shared 30 an hour with foreign numbers while no text leaves; (b) the same budget, and the 2 an hour email budget, can be exhausted to deny sign-in to every app on the project; (c) one text per minute per number to any Australian mobile is harassment capacity bounded only by (b). Cost ceiling about 30 texts an hour, 720 a day, about A$29 a day at 4 cents (quoted, unconverted). No per-number or per-IP cap exists (deferred: needs a store). Accepted by: the owner, before switching Phone on (checklist item 16). |
| T-56-03 | Info disclosure | Hook logs | high | CLOSED | One `authLog` line per outcome (`route.ts:27-37`); `note` is the step plus `maskPhone(e164)` ("+61 4** *** 678", `phone.ts:40-47`), never the code, full number or user id; every string passes `redact` (`lib/auth/core/log.ts:42-49`) and the note is cut to `NOTE_MAX` 48 (`log.ts:52`, `78`). Provider failure logs only a status (`route.ts:86`), not the provider's message. No `console.*` in the route (lane grep). Test: "logs one redacted line per outcome and never the code, the number or the user". | The redactor does not catch a bare 6-digit code or short numbers; no call site passes one (security review check 5). Accepted by: reviewer. |
| T-56-04 | Info disclosure | Phone number in the client | medium | CLOSED | The number lives in `SignIn` React state and the panel (`PhonePanel.tsx` props `phone`/`onPhone`), not in the URL, `auth.flow.v1` (strict schema: a phone cannot pass the shape, security check 8) or telemetry. The code step shows only `maskPhone` (`PhonePanel.tsx` "Code sent to"). The typed field itself shows the full number to the person typing it. | Losing the tab while the visitor reads the text means re-entering the number (a deferred UX item, chosen over storing it). |
| T-56-05 | Spoofing | Brand sender shows "Unverified" | medium | ACCEPTED | An unregistered alphanumeric sender is labelled, not blocked (ACMA register, second-hand); documented with a numeric fallback in `sms-decision.md`. | Owner registers the sender or uses a number. |
| T-56-06 | Tampering | Alphanumeric sender sent as `+Name` | medium | CLOSED | `fromNumber` adds `+` only to an all-digit sender (`lib/sms.ts:164-165`); `authSender` validates names (2 to 11 printable ASCII, not all digits, no leading or trailing space or underscore, not "unverified", `sms.ts:134-148`). Tests: "sends an alphanumeric sender as it is and a number with a plus", "tells numbers from names". | None found. |
| T-56-07 | Elevation | Meeting-text consent path using a name sender | medium | CLOSED | `smsConfig()` is unchanged and still requires an Australian mobile `TWILIO_FROM` (`lib/sms.ts:120-126`); the sign-in sender lives only in `authSmsConfig` (`sms.ts:152-160`); the hook never calls `smsConfig` (lane grep). Test: "leaves meeting texts refusing an alphanumeric sender". | None found. |
| T-56-08 | DoS / guessing | Brute-forcing the 6-digit code | medium | ACCEPTED | The server control is Supabase's per-IP `/verify` limit (30 per 5 minutes, from its rate-limit docs, per the context). The panel's five-attempt lock is UX only and says so (`lib/auth/sms/otp.ts:9-10`); closing and reopening the key resets it (COR-05 note). A wrong and an expired code are indistinguishable from the server (same `otp_expired`), so the response is not an oracle for the digits. | The limit is per IP, not per code or per number; a per-code attempt cap was not examined [INFERENCE: none assumed]. Accepted by: reviewer / owner; not re-measured. |
| T-56-09 | Tampering | Third-party Turnstile script | low | ACCEPTED | Constant URL (`lib/auth/sms/captcha.ts:2`), never copied; loaded only when the panel is open and a site key is set (`TurnstileWidget.tsx:7-9`, `28`, `59`); one load per window, 10 s timeout, cleanup and cache reset on failure (`captcha.ts:32-61`). No SRI (Cloudflare does not allow pinning). No CSP exists (`next.config.ts` sets `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`), so nothing to relax and nothing restricting the script (security check 7). Disclosed in the privacy list (`lib/legal.ts:270`, SEC-07, `0c870d0`). | Once enabled, a script from Cloudflare runs with the page's privileges. Dark today (no key). Whether it runs on the owner's old phone is unresearched. Accepted by: owner, when a site key is set. |
| T-56-10 | DoS | Hook timeout inside the 5 s budget | low | CLOSED with a hypothesis | Provider call aborted at `PROVIDER_TIMEOUT_MS` 3500 (`route.ts:11`, `84`; `sendSms` `AbortSignal.timeout`, `sms.ts:179`); a failure returns 502 and no OTP is stored, so the visitor retries. Test: "gives the provider call the 3500 ms budget and an abort signal". | That 3500 ms leaves room for a cold start is unmeasured. |
| T-56-11 | Info disclosure | Secrets in docs | medium | CLOSED | Names only; the lane's secret-shape check found none; `lib/auth/docs.test.ts` enforces secret-shaped strings going forward (security check 9). | None found. |
| T-56-12 | Repudiation | Hook outcomes without a reference | low | CLOSED | Every outcome carries a fresh `ref` and a status (`route.ts:27-37`, `refId()`); `docs/auth/sms.md` lists the steps and codes. | None. |
| T-56-13 | Spoofing / DoS | CAPTCHA that gates only the UI, and a project-wide switch (SEC-02; added by this audit, not in the plan) | medium | OPEN (owner decision) | The panel withholds submit until a token exists when a site key is set (`PhonePanel.tsx:150`, `259`) and passes it as `options.captchaToken` (`PhonePanel.tsx:160`); email and wallet grants send none. Docs corrected in `da4e80c`: CAPTCHA stays **off**, enable only after email and wallet send tokens and the other apps are checked (`owner-checklist.md` item 6, `sms.md` "CAPTCHA and abuse today", `sms-decision.md` owner step 8). | Today a direct call to Supabase's `/otp` never meets Turnstile; if CAPTCHA were switched on first, email and wallet sign-in and every other app sending no token would fail. The token follow-up is not built. Accepted by: owner (decision on enabling). |
| T-56-14 | DoS | Oversize hook body (SEC-03; added) | low | CLOSED | `readBoundedText(request, 32 KiB)` before signature verification, 413 and a `payload` log line (`route.ts:17`, `41-45`; `lib/auth/core/body.ts`). Tests: exactly 32 KiB accepted and 32 KiB + 1 refused 413 even when unsigned, a chunked oversize body with no length (`route.test.ts`), plus `body.test.ts`. | The 32 KiB figure rests on an inference about the payload size; a larger real payload would be refused. |
| T-56-15 | Tampering | Duplicate text on a re-delivered hook (SEC-11; added) | low | ACCEPTED | Key from `metadata.uuid` (`route.ts:81-84`), sent as `idempotency-key` (`lib/sms.ts:176`); Twilio documents no such request header and almost certainly ignores it (inference from the absence of documentation), noted in a comment at `sms.ts:173-175`. GoTrue retries only on 429 or 503 with `retry-after`, which this hook never returns. | A second text is possible on a re-delivery. A provider that honours the header (Mobile Message) would dedupe once an adapter exists. |
| T-56-16 | Info disclosure | User enumeration through the phone flow (added) | low | CLOSED | `signInWithOtp` creates the user when absent, so there is no exists or not-exists difference; messages come from fixed tables; the wrong and expired code share one server answer (security review check 4). | None found. |

## Security-review checklist (items that apply)

| # | Item | Result | Notes |
|---|---|---|---|
| 4 | SMS pumping and abuse | **FINDING** | SEC-02 (medium, open, owner), SEC-10 (low-medium, accepted, owner gate), SEC-11 (low, accepted). Signature check, allow-list enforcement in both places, enumeration and masked logs were walked and found sound. |
| 5 | Telemetry endpoint and redaction | FINDING (SEC-03) | The phone-hook part is closed (T-56-14); redaction gaps for bare short codes are noted in T-56-03. |
| 7 | Deep links, clipboard, sinks, Turnstile, CSP | CLEAN | The only `createElement("script")` in the auth code is the Turnstile loader; no HTML sink in the phone files; no CSP exists to affect. |
| 8 | Client storage | CLEAN | A phone number, code or signature cannot pass the `auth.flow.v1` schema. |
| 9 | Secrets exposure | CLEAN | The only `NEXT_PUBLIC_*` here is `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, public by design; names only in docs. |
| 10 | Authorization and linking | FINDING (SEC-05, docs corrected) | A phone member has no email identity and is never merged with an email member (`architecture.md` "Identity model"). |
| 11 | Third-party data flows | FINDING (SEC-07, fixed `0c870d0`) | `challenges.cloudflare.com` is contacted only after the panel opens with a site key; the provider (Twilio today) receives the number and the code by design. |

Items 1, 2, 3, 6, 12 of the review checklist concern other phases' routes, wallets and supply chain and are covered in their phases' files.

## Open (blocking: severity at or above block_on)

None.

## Open (non-blocking: below block_on, or owner-gated)

- **T-56-02 (residual SEC-10):** accept, or add controls (lower SMS limit, provider geo permissions, usage trigger, per-number and per-IP caps) before switching Phone on. Decision: owner, `owner-checklist.md` item 16.
- **T-56-13 (SEC-02):** keep CAPTCHA off until email and wallet sign-in send tokens and the other apps on the shared project are checked. Decision: owner, `owner-checklist.md` item 6.

## Externals recorded, not pursued (no live providers)

The following require a live provider or an owner toggle and were **never pursued** in this audit (no hosted write, no handset, no live switch):

| External | Status | Where recorded |
|---|---|---|
| SMS pumping / text-bombing controls (lower `rate_limit_sms_sent`, provider spend caps, per-number and per-IP caps) — T-56-02 residual | Owner decision, not pursued | `docs/auth/owner-checklist.md` item 16; the code-side controls (Australia-only allow-list, shape checks, signature-first) are verified below |
| Twilio (or successor) handset delivery — a real code to a real phone | Owner-run, not pursued | D-05 (no provider wired); verification `human_needed` (H-1 to H-5) |
| Turnstile enablement (site key live, script on a real device) — T-56-09, T-56-13 | Owner decision, not pursued (key unset, CAPTCHA off) | `docs/auth/owner-checklist.md` item 6 |
| Supabase Phone toggle (`external_phone_enabled`) and Vercel secrets | Owner-run, not pursued (toggle off) | `docs/auth/owner-checklist.md` items 3 to 5; "Current exposure" above |

## Accepted risks

| Id | Risk | Rationale | Who |
|---|---|---|---|
| T-56-01 residual | Hook signature replay within 5 minutes | Needs a captured signed request (TLS compromise); the replay only resends the same code | Security review |
| T-56-05 | "Unverified" label on an unregistered alphanumeric sender | Labelled by carriers, not blocked; numeric fallback offered | Owner |
| T-56-08 | Code guessing bounded only by Supabase's per-IP `/verify` limit and the 300 s lifetime | Inherent to SMS codes; the panel lock is UX only | Reviewer / owner |
| T-56-09 | Third-party script without SRI or CSP | Cloudflare forbids pinning; dark until a key is set | Owner, at enablement |
| T-56-15 | Possible duplicate text on a re-delivered hook | Twilio ignores the header; GoTrue does not retry on its own | Security review |

## What is NOT verified

- **Delivery** of a code to a real handset, and the sender name rendering, with any provider: none was wired and no phone was used.
- **Hosted behaviour:** that hosted GoTrue exposes `metadata.uuid`, keeps the "after N seconds" rate-limit wording, and refuses a phone request before calling the hook exactly as master does (the toggle requirement matches `AUTH-SETUP.md`, but hosted may lag master [INFERENCE]).
- **Live state:** the Vercel and Supabase settings are the 2026-10-28 read-only values; they move. No hosted write was made, and no unsigned call to the production hook was made for this document (the doctor check `sms.hook` proves deployment, not the secret).
- **The 3500 ms budget** against a cold start, and the 32 KiB body limit against a real payload.
- **Turnstile** on the owner's old phone, and its minimum browser support.
- **The tests cited** were not re-run by this document's author. The e2e assertions added in `59e3001` were not run by their implementer.
- **E2E totals:** none are claimed here; the final end-to-end record is `aimee-56-VERIFICATION.md`.
- **Per-code attempt limits** in GoTrue's verify path (T-56-08) and whether `metadata.ip_address` exists on hosted Supabase (needed for any per-IP cap).

## Unregistered flags

None. `aimee-56-01-SUMMARY.md` has no `## Threat Flags` section and no unmapped new attack surface was found this run.

**threats_open:** 0
