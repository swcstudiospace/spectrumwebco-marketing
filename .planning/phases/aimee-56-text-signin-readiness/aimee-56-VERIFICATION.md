---
phase: aimee-56-text-signin-readiness
verified: 2026-11-04T22:13:04Z
status: human_needed
score: 7/7 truths code-verified at 6f96b72; human items remain on truths 2, 4 and 5 and on hosted and provider checks; G2 is a noted owner reconciliation of truth 3 wording (not a code gap)
covered_files:
  - .planning/phases/aimee-56-text-signin-readiness/aimee-56-01-PLAN.md
  - .planning/phases/aimee-56-text-signin-readiness/aimee-56-01-SUMMARY.md
  - app/api/auth/sms-hook/route.test.ts
  - app/api/auth/sms-hook/route.ts
  - components/auth/AuthKeys.tsx
  - components/auth/SignIn.tsx
  - components/auth/phone/OtpField.tsx
  - components/auth/phone/PhonePanel.tsx
  - components/auth/phone/TurnstileWidget.tsx
  - components/auth/phone/phone.css
  - docs/auth/sms-decision.md
  - docs/auth/sms.md
  - e2e/auth-phone.spec.ts
  - e2e/support/fake-supabase.mjs
  - lib/auth/core/body.test.ts
  - lib/auth/core/body.ts
  - lib/auth/core/log.ts
  - lib/auth/sms/captcha.test.ts
  - lib/auth/sms/captcha.ts
  - lib/auth/sms/codes.ts
  - lib/auth/sms/errors.test.ts
  - lib/auth/sms/errors.ts
  - lib/auth/sms/messages.ts
  - lib/auth/sms/otp.test.ts
  - lib/auth/sms/otp.ts
  - lib/auth/sms/phone.test.ts
  - lib/auth/sms/phone.ts
  - lib/sms.test.ts
  - lib/sms.ts
covered_digest: "v3:sha256:74a9c193982376767f9aab542f19412a9b8058cf37ad4abf2ebd2a02ccd46677"
behavior_unverified: 4
behavior_unverified_items:
  - truth: "Autofill and WebOTP on iOS Safari and Android Chrome, paste with spaces or a dash, numeric keypad, no-zoom focus, 320 px layout on the owner's older phone"
    test: "Real device, owner's phone: request a code, use keyboard autofill and WebOTP where offered, paste '482 915' and 'G-482915'"
    expected: "Single numeric field fills; spaced or dashed paste accepted; no zoom on focus; panel fits at 320 px"
    why_human: "Real browser and device behaviour. Code paths verified (otp.ts:16-17, OtpField.tsx:29-30, no maxLength on the code input); the device half is not"
  - truth: "Turnstile widget lifecycle with NEXT_PUBLIC_TURNSTILE_SITE_KEY set (render, token gating of Send and Resend, reset after each attempt, remove on unmount)"
    test: "Build with the site key set (owner-set build variable), open the Text panel at 320 px and 390 px, send, read the reset"
    expected: "Widget renders; a token enables Send and Resend; reset after each attempt; removed on unmount"
    why_human: "Needs a real Cloudflare site key and a real browser. The e2e build deliberately has no key, and no unit test mounts TurnstileWidget.tsx"
  - truth: "Hosted Supabase: Phone toggle state; hook payload carries metadata.uuid; 429 wording keeps 'after N seconds'; phone_provider_disabled while the toggle is off; the 3500 ms provider budget fits the 5 s hook allowance"
    test: "Dashboard read and one hook delivery on the hosted project, after the owner enables Phone"
    expected: "Payload and answers match lib/auth/sms/errors.ts and app/api/auth/sms-hook/route.ts"
    why_human: "Hosted GoTrue and hook behaviour and the dashboard are outside the evidence set. The fake Supabase scripts these answers"
  - truth: "Real text delivered to an Australian handset through the chosen provider (Twilio or Mobile Message) and sender"
    test: "Owner-run, after provider, sender and hook secret are live. Nothing was sent, called or paid for in this verification"
    expected: "Code arrives from the configured sender, is accepted once, and a wrong code shows otp_invalid"
    why_human: "Live carrier and provider behaviour. Provider choice is an owner decision (sms-decision.md, recommendation section)"
overrides_applied: 0
re_verification:
  previous_status: gaps_found
  previous_score: "6/7 truths code-verified at 6eaa6b3 (truth 6 gap G3)"
  previous_covered_digest: "v3:sha256:fff879b7be1cf172edff3b1118c2d02dbddde12b627282108f6e48a62ef87622"
  previous_head: 6eaa6b3
  head: 6f96b72
  gaps_closed:
    - "G3 (documentation, the operator page): docs/auth/sms.md:44 now states the exact six-digit rule built from SMS_OTP_LENGTH, matching route.ts:14 (`^\\d{6}$`). Changed in commit 6f96b72, which touches only docs/auth/sms.md and docs/auth/wallets.md."
  gaps_remaining:
    - "G2 (record reconciliation, noted owner item, not a code gap): must-have truth 3 says 'a distinct code and message' per Supabase phone failure; CONTEXT D-01 (aimee-56-CONTEXT.md:58) and codes.ts:17-19 map phone_provider_disabled, sms_send_failed and otp_disabled to one sms_unavailable message. Owner to reconcile the must-have to D-01 (recommended) or split the codes. No code change made here."
    - "Record residue (owner, documentation, not the operator page): the phase's own SUMMARY still records the superseded rule as current. aimee-56-01-SUMMARY.md:84 (ASM-04 row) reads `The code-shape check is /^\\d{4,10}$/`, and :92 reads `Hook code-shape check stays /^\\d{4,10}$/`. Both are false at 6f96b72 (route.ts:14 is six digits). Owner to correct both to the six-digit rule and note the reversal in commit fe84391. Grep of the whole tree finds no other 4-to-10 digit wording outside historical CONTEXT, REVIEW and VERIFICATION files."
    - "Human items unchanged: device autofill and WebOTP, Turnstile with a key, hosted Supabase and hook delivery, real handset delivery through the chosen provider."
  regressions: []
  regression_note: "No code changed between 6eaa6b3 and 6f96b72 (git diff --stat: docs/auth/sms.md and docs/auth/wallets.md only). The seven targeted vitest files pass at 6f96b72 (181 tests, exit 0, this run). The auth-phone e2e result (15 passed) is the orchestrator's run at 6eaa6b3 on identical code, cited, not re-run here. The covered digest changed only because docs/auth/sms.md changed: restoring the 6eaa6b3 copy of that one file in the worktree reproduces the previous digest fff879b7... exactly."
human_verification:
  - test: "Real text sign-in code to an Australian handset through the chosen provider and sender (Twilio or Mobile Message)"
    expected: "Code arrives from the configured sender, is accepted once, and a wrong code shows otp_invalid. Nothing was sent in this verification"
    why_human: "Live carrier and provider behaviour; provider and sender are an owner decision. Twilio and provider checks are human-only"
  - test: "WebOTP (feature-detected) and one-time-code autofill on iOS Safari and Android Chrome, on the owner's older phone, including paste with spaces or a dash, numeric keypad, no-zoom focus and the 320 px layout"
    expected: "Autofill fills the single numeric field; spaced or dashed paste accepted; no zoom on focus; panel fits at 320 px"
    why_human: "Real browser and device behaviour"
  - test: "Turnstile with NEXT_PUBLIC_TURNSTILE_SITE_KEY set, at 320 px and 390 px"
    expected: "Widget renders in the right mode, gates Send and Resend, resets after each attempt, removed on unmount"
    why_human: "Owner-set build variable and a real browser"
  - test: "Hosted Supabase configuration read and one hook delivery after the owner enables Phone"
    expected: "Phone provider OFF until the hook secret and sender are live; payload carries metadata.uuid; 429 wording keeps 'after N seconds'; phone_provider_disabled while off"
    why_human: "Dashboard state and hosted GoTrue and hook behaviour are outside the evidence set"
---

> Orchestrator note (2026-11-04). Truth 4 is not a new defect. Commit fe84391 tightens the send-SMS hook's code shape to exactly `SMS_OTP_LENGTH` digits (D-04). That reverses the 4 to 10 digit deviation that the earlier record accepted at `e958d1c` (the "Override applied" section of `56f988e:.planning/phases/aimee-56-text-signin-readiness/aimee-56-VERIFICATION.md`). The owner must choose which rule stands. Option A keeps six digits: other lengths are refused before any SMS is sent, and a dashboard length change stops sending until `SMS_OTP_LENGTH` changes with it. Option B restores the 4 to 10 digit deviation: a dashboard length change cannot stop the SMS itself, but the client caps codes at six (`normalizeCode`), so sign-in would still fail. Until the owner decides, the code follows D-04, the locked spec. G2 needs only a wording fix. Status stays `human_needed`.

> Owner decision (2026-11-04, ask answer): six digits per D-04. The send-SMS hook accepts only `SMS_OTP_LENGTH` digits (`fe84391`), which reverses the 4 to 10 deviation accepted at `e958d1c`. Code and `docs/auth/sms.md:44` already match. Still open for the record: `aimee-56-01-SUMMARY.md:84` and `:92` state the superseded 4 to 10 rule; correcting them is a separate record edit.

# Phase 56: Text Sign-in Readiness Verification Report

**Phase Goal:** "Text me a code" is a finished, dark, mobile-grade, abuse-aware feature, and the free-SMS and sender-name question is answered in a dated record. Nothing is bought and no second provider is wired. The Phone provider stays OFF in Supabase and the key reads Soon until the owner acts.

**Verified:** 2026-11-04T22:13:04Z
**Status:** human_needed
**Re-verification:** Yes. Supersedes the record at HEAD 6eaa6b3 (covered digest fff879b7...).

This record covers committed HEAD **6f96b72** (`6f96b728598384af43fc2fc81d1ab93d142aca01`) in the clean detached worktree `/tmp/swc-verify-56-f`. The owner's uncommitted working-tree edits (app/globals.css, app/news/news.css, lib/motion/reveal.ts, lib/motion/spine.ts) are excluded. Only committed content was read. Nothing was written into the owner repo.

## Verification scope

- **Digest:** `node /root/.agents/gsd-core/bin/gsd-tools.cjs query verification.fingerprint .planning/phases/aimee-56-text-signin-readiness <27 covered files>` run in the worktree at 6f96b72. Exit 0. Digest `v3:sha256:74a9c193982376767f9aab542f19412a9b8058cf37ad4abf2ebd2a02ccd46677`, copied verbatim.
- **Unit tests (run once by this verifier):** `npx vitest run lib/auth/sms lib/sms.test.ts app/api/auth/sms-hook lib/auth/core/body.test.ts --testTimeout=120000`, env from `/tmp/gates/env.sh`, `CONVEX_DEPLOY_KEY` unset. Exit 0. `Test Files 7 passed (7)`, `Tests 181 passed (181)`. Log: `/tmp/swc-verify-out3/56/vitest.log`.
- **Playwright (orchestrator run at 6eaa6b3, cited, not re-run):** `e2e/auth-phone.spec.ts`, `15 passed (1.1m)`, exit 0. Log: `/tmp/e2e-6ea-auth-phone.log`. Code identical at 6f96b72 (see regression note).
- **Read-only inspection at HEAD:** the files and line references below, and `git diff --stat 6eaa6b3 6f96b72`.
- **Digest sensitivity check:** in the worktree, `docs/auth/sms.md` was restored to its 6eaa6b3 blob and the fingerprint re-run; it returned `fff879b7...`, the previous digest. The file was then restored (`git checkout`).
- Not run, per the method: lint, typecheck, the full suite, the build, preflight, Playwright. Nothing was sent. No SMS, provider, Supabase, Vercel, Convex, Twilio or Turnstile endpoint was called. No hosted write was made.

## Evidence index

| Ref | Source | Result |
|---|---|---|
| E-VT | `/tmp/swc-verify-out3/56/vitest.log` (this run, 6f96b72) | exit 0; 7 files, 181 tests passed |
| E-E2E | `/tmp/e2e-6ea-auth-phone.log` (orchestrator, 6eaa6b3, identical code) | exit 0; 15 passed at 390x844 and 320x640 |
| E-FP | fingerprint command (this run) | exit 0; covered digest above |
| E-G3 | commit `6f96b72`, `docs/auth/sms.md:44` | six-digit sentence, read at HEAD |

## Goal achievement

### Observable truths

Re-derived at 6f96b72 from the files and lines below.

| # | Truth | Status | Evidence at 6f96b72 |
|---|---|---|---|
| 1 | One Australian normaliser shared by client and hook, typed allow-list, refuses foreign or malformed before any request, number shown masked (D-02, D-07) | ✓ VERIFIED | `lib/auth/sms/phone.ts:1` imports `auMobile`; `:6` AU matcher; `:24` `normalizePhone(input, allowed = SMS_ALLOWED_COUNTRIES)`; `:40` `maskPhone`. Client: `components/auth/phone/PhonePanel.tsx:22` import, `:145` normalises before any request (`target`). Hook: `app/api/auth/sms-hook/route.ts:5` import, `:70` `normalizePhone(..., SMS_ALLOWED_COUNTRIES)`, `:71-74` 400 with no send. Unit: `phone.test.ts` in E-VT. E2E: refusal cases in E-E2E (cases 12 and 13 "refuses +44 7700 900123", "refuses 02 9123 4567 before any request" pass) |
| 2 | Code step accepts pasted or autofilled code with spaces or dashes; numeric entry and one-time-code autofill; resend cooldown 60 s; expiry 300 s; five-attempt counter; WebOTP feature-detected only (D-07, D-08) | ✓ CODE VERIFIED; device items human | `lib/auth/sms/otp.ts:6` `SMS_OTP_LENGTH = 6`; `:7` expiry 300; `:8` resend 60; `:10` `SMS_MAX_ATTEMPTS = 5`; `:17` `normalizeCode` (NFKC, digits only, cut to 6); `:116` `canVerify` uses `SMS_OTP_LENGTH`. `components/auth/phone/OtpField.tsx:29` `inputMode="numeric"`, `:30` `autoComplete="one-time-code"`; no `maxLength` attribute on the code input. Unit: `otp.test.ts` in E-VT. E2E: "sends an E.164 number, shows it masked and verifies a pasted code" in E-E2E. Device half human (H-2) |
| 3 | Every Supabase phone failure maps to a code and message with an action; unconfigured key stays a disabled Soon key; runtime provider-disabled ends in `sms_unavailable` with an other-method action (D-01, D-09) | ✓ VERIFIED against D-01; wording conflict is G2 (noted owner item) | `lib/auth/sms/codes.ts:17-19` `phone_provider_disabled`, `otp_disabled`, `sms_send_failed` → `sms_unavailable`; `:20` `otp_expired`; `:21` `captcha_failed`; `:22` `validation_failed` → `invalid_phone`. `lib/auth/sms/errors.ts` maps rate limits to `rate_limited` with a parsed wait or 60 s, and verify-step `validation_failed` and bare 400, 401 or 403 to `otp_invalid` (errors.ts:27-32). E2E: case 9 "provider disabled" (scripted `phone_provider_disabled`) in E-E2E. The distinct-message wording is G2 |
| 4 | Codes sent from `AUTH_SMS_SENDER` (fallback `TWILIO_FROM`); `smsConfig()` refuses alphanumeric; hook verifies signature, **exactly six-digit** code shape and country allow-list; provider timeout 3500 ms; body bounded; `metadata.uuid` idempotency; one redacted line with masked number, never the code (D-03, D-04) | ✓ VERIFIED (code). Live-send half human | **Six-digit shape:** `app/api/auth/sms-hook/route.ts:14` `OTP_SHAPE = new RegExp(\`^\\d{${SMS_OTP_LENGTH}}$\`)`; check at `:62-66` refuses with 400 before any send. `route.test.ts:108-113` refuses `""`, `"123"`, `"12345678901"`, `"48291a"`, `"482 915"` without fetch; `:115-124` refuses `1234`, `48291`, `4829150`, `48291503`, `482915034`, `4829150345` with 400 and no fetch, and accepts `482915` (200, one fetch). **Sender:** `lib/sms.ts:148` `authSmsConfig`; `route.test.ts:80-85` selects `AUTH_SMS_SENDER` over `TWILIO_FROM`. `sendSms` at `lib/sms.ts:158`, `:160` only numeric senders take `+`; `:175` `AbortSignal.timeout(timeoutMs)`. `route.ts:12` `PROVIDER_TIMEOUT_MS = 3500`; `:85` passes it. **Idempotency:** `route.ts:83-84` uses `metadata.uuid`, not `webhook-id`; `route.test.ts:67` asserts the header, `:75-77` asserts absence. **Logging:** `route.ts:28-38` one `authLog` line per outcome, `note` holds step and masked number only; `console` spies in `route.test.ts:47`. Live delivery is human (H-4) |
| 5 | With `NEXT_PUBLIC_TURNSTILE_SITE_KEY` set, Turnstile loads lazily only when the phone panel opens; token goes as `options.captchaToken`; no key → nothing loads; no dependency added (D-10) | ✓ CODE VERIFIED; widget with a key is human | `components/auth/phone/TurnstileWidget.tsx:7` `SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? ""` (literal read, inlined at build); `:30` `loadTurnstile` only from the effect, so only when mounted (panel open). `lib/auth/sms/captcha.ts:2` `TURNSTILE_SCRIPT_URL` is the exact Cloudflare URL. `PhonePanel.tsx:153-160` passes `options: captchaToken ? { captchaToken } : undefined` to `signInWithOtp`. Widget lifecycle with a key is human (H-3) |
| 6 | `docs/auth/sms-decision.md` is a dated, sourced, honest record; `docs/auth/sms.md` is the operator page and matches the code that shipped (D-11, D-12; plan Task 9) | ✓ VERIFIED (closes G3) | `docs/auth/sms-decision.md:3` dated 2026-10-28, names its source and "Nothing was bought, signed up for or switched on". **Operator page, the G3 item:** `docs/auth/sms.md:44` now reads "The hook accepts only codes of exactly this length and refuses any other", built from `SMS_OTP_LENGTH` (otp.ts:6), matching `route.ts:14` (`^\d{6}$`) and D-04. Provider budget row at `sms.md:48` (3500 ms) matches `route.ts:12`. Whole-tree grep finds no 4-to-10 digit wording in any operator page. Residue in the phase SUMMARY is recorded under G3-R below |
| 7 | Vitest covers normalisation, code-entry state machine, error mapping, captcha loading, sender selection and the hook route; Playwright at 390x844 covers happy path, resend cooldown, rate limited, provider disabled against the fake Supabase (ASM-06) | ✓ VERIFIED | Vitest: E-VT, 7 files, 181 passed, exit 0 (`phone.test.ts`, `otp.test.ts`, `errors.test.ts`, `captcha.test.ts`, `lib/sms.test.ts`, `route.test.ts`, `body.test.ts`). Playwright: E-E2E, 15 passed, exit 0 (cited at 6eaa6b3; code identical). Viewports `e2e/auth-phone.spec.ts:67` 390x844 and `:68` 320x640 |

**Score:** 7 of 7 truths code-verified at 6f96b72. Truths 2, 4 and 5 carry device, live or key items for humans. Truth 3 carries the noted G2 wording item.

### Required artifacts

| Artifact | Status | Details |
|---|---|---|
| `lib/auth/sms/phone.ts` | ✓ VERIFIED | `:1`, `:6`, `:24`, `:40`; E-VT |
| `lib/auth/sms/otp.ts` | ✓ VERIFIED | `:6-10`, `:17`, `:116`; E-VT |
| `lib/auth/sms/errors.ts`, `codes.ts`, `messages.ts` | ✓ VERIFIED | `codes.ts:16-22`; `errors.ts:27-32`; E-VT |
| `lib/auth/sms/captcha.ts` | ✓ VERIFIED | `:2`; E-VT |
| `lib/sms.ts` | ✓ VERIFIED | `:148` `authSmsConfig`; `:158-160` `sendSms` From; `:116` `smsConfig` unchanged; E-VT |
| `app/api/auth/sms-hook/route.ts` | ✓ VERIFIED | `:12`, `:14`, `:28-38`, `:62-66`, `:70`, `:83-85`; E-VT |
| `components/auth/phone/PhonePanel.tsx`, `OtpField.tsx`, `TurnstileWidget.tsx`, `phone.css` | ✓ PRESENT (code read); device and key behaviour human | No component unit test; panel path covered by E-E2E |
| `e2e/auth-phone.spec.ts` | ✓ RUN at 6eaa6b3 on identical code | E-E2E, 15 passed |
| `docs/auth/sms-decision.md` | ✓ VERIFIED (read) | Truth 6 |
| `docs/auth/sms.md` | ✓ VERIFIED (G3 closed) | `:44` now the exact six-digit rule |

### Key link verification

| From | To | Via | Status |
|---|---|---|---|
| PhonePanel and sms-hook route | one normaliser | `PhonePanel.tsx:22`, `route.ts:5` import `lib/auth/sms/phone.ts` | ✓ WIRED |
| Hook code shape | `SMS_OTP_LENGTH` (6) | `route.ts:14` built from the constant | ✓ WIRED |
| `SMS_OTP_EXPIRY_SECONDS` | `SMS_CODE_MINUTES * 60` | `otp.test.ts` in E-VT | ✓ WIRED |
| `codes.ts` and `messages.ts` | core error composition | `messages.ts` `Record<SmsCode, AuthMessage>` | ✓ PRESENT (typecheck not run here) |
| `authLog` `note` field | masked number | `route.ts:36` | ✓ WIRED |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` literal | build-time inline | `TurnstileWidget.tsx:7` | ✓ WIRED (inline not built here) |
| Hook code-shape documentation | `sms.md:44` | six digits, exactly `SMS_OTP_LENGTH` | ✓ WIRED (G3 closed) |

## Gaps

### G3 (documentation): CLOSED at 6f96b72 for the operator page

`docs/auth/sms.md:44` said the hook checks 4 to 10 digits. Commit `6f96b72` replaces it with the exact-length rule, which matches `route.ts:14` and `route.test.ts:108-124`.

**G3-R (record residue, owner, not the operator page):** the phase's own SUMMARY still records the superseded rule as current, and was not changed by `6f96b72`:
- `aimee-56-01-SUMMARY.md:84` (ASM-04 row): "The code-shape check is `/^\d{4,10}$/`, not exactly 6 (deviation below)."
- `aimee-56-01-SUMMARY.md:92` (deviation bullet): "Hook code-shape check stays `/^\d{4,10}$/`."

Both are false at 6f96b72. Owner fix: correct both to the six-digit rule and note the reversal in `fe84391`. I have classed this as a record item rather than a truth 6 gap, because truth 6 names the operator page and that page now matches. The owner may elevate it if they want the SUMMARY held to the same standard.

### G2 (record reconciliation, noted owner item, not a code gap): truth 3 wording versus D-01

- The must-have says every Supabase phone failure maps to a **distinct** code and message. CONTEXT D-01 (`aimee-56-CONTEXT.md:58`) directs `phone_provider_disabled`, `sms_send_failed` and `otp_disabled` to one shared `sms_unavailable` message. `codes.ts:17-19` follows D-01.
- Per the owner, this stays a noted item. No code was changed for it.
- Owner or orchestrator to reconcile the must-have to D-01 (recommended, since the visitor sees one message with an action) or to split the codes and messages.

## Owner and human items (open, not claimed)

- **Owner decision, G2:** truth 3 wording versus D-01 (noted above).
- **Owner, G3-R:** correct `aimee-56-01-SUMMARY.md:84` and `:92` to the six-digit rule.
- **Owner:** choose the SMS provider and sender; register the sender; set Vercel names (`AUTH_SMS_SENDER`, provider credentials, `SEND_SMS_HOOK_SECRET`) (`docs/auth/sms-decision.md`, owner steps).
- **Owner:** keep the Supabase Phone provider OFF until the hook secret and sender are live (`sms-decision.md`, step 5 ordering). Dashboard state is not verified here.
- **Owner, residual, non-blocking:** T-56-02 (SMS pumping within the project-wide SMS limit) and T-56-13 (Supabase CAPTCHA is project-wide and stays off until email and wallet send tokens).
- **Human H-4 (provider, Twilio or Mobile Message):** real code to an Australian handset through the chosen provider and sender. Nothing was sent, called or paid for here.
- **Human H-2 (device):** autofill and WebOTP on iOS Safari and Android Chrome, the owner's older phone; paste with spaces or a dash; numeric keypad; no-zoom focus; 320 px layout.
- **Human H-3 (key):** Turnstile with `NEXT_PUBLIC_TURNSTILE_SITE_KEY` at 320 px and 390 px.
- **Human H-1 (hosted):** Supabase Phone toggle state, hook delivery with `metadata.uuid`, 429 wording, the 3500 ms budget inside the 5 s hook allowance. Unmeasured hypotheses (`aimee-56-01-SUMMARY.md`, "Unmeasured hypotheses").

## Unverified at 6f96b72

- Device behaviour (H-2), Turnstile with a site key (H-3), hosted Supabase and hook delivery (H-1), and real provider delivery (H-4).
- Lint, typecheck, the full suite and the build (excluded by the method).
- Playwright was not re-run at 6f96b72; the 15-pass result is the orchestrator's run at 6eaa6b3 on identical code.
- Prices and ACMA facts in `sms-decision.md` are quoted, not re-verified.
- The secret-pattern `rg` check from plan Task 9 was not re-run here.

## Gaps summary

**Closed:** G3 for the operator page (`docs/auth/sms.md:44` now matches the six-digit code). **Code-verified and passing:** truths 1 to 7 at 6f96b72.
**Record residue (owner):** G3-R, the phase SUMMARY lines 84 and 92 still state the 4-to-10 rule.
**Noted owner item:** G2, must-have truth 3 wording versus D-01. Not a code gap, no code change made.
**Open human items:** device behaviour, Turnstile with a key, hosted Supabase and hook delivery, real handset delivery through the chosen provider. None are marked passed.

---

_Verified: 2026-11-04T22:13:04Z_
_Verifier: R3-56 (gsd-verifier worker, read-only re-derivation at committed HEAD 6f96b72)_

> Orchestrator re-derivation (2026-11-04, not a verifier result). The gsd-verifier model returned 403 (client_attestation_denied), so the verifier could not run. At HEAD d2935ea, in a clean worktree: covered-file fingerprint `v3:sha256:9a1bdeeed51c632da6c442f64354a4d5bed25e123c9a2bb90c16a9f9db7c0b0e`. The covered_digest above (`74a9c193...`) predates changes since 6f96b72 to lib/sms.ts, lib/sms.test.ts, app/api/auth/sms-hook/route.test.ts, lib/auth/sms/captcha.test.ts and e2e/auth-phone.spec.ts. docs/auth/sms.md is unchanged since 6f96b72. The seven targeted test files: 7 files, 181 of 181 passed, exit 0. Line 44 of docs/auth/sms.md still reads 'The hook accepts only codes of exactly this length and refuses any other' (grep at d2935ea), and app/api/auth/sms-hook/route.ts:14 builds OTP_SHAPE from SMS_OTP_LENGTH. The owner's six-digit decision of 2026-11-04 is locked. The stale wording at aimee-56-01-SUMMARY.md lines 84 and 92 is unchanged, as recorded above. No status is changed by this note.
