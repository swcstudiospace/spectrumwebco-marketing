---
phase: aimee-36-booking-link-privacy-and-sms-double-opt-in
reviewed: 2026-10-13T05:00:00Z
depth: deep
files_reviewed: 27
files_reviewed_list:
  - convex/lib/sms.ts
  - convex/meetings.test.ts
  - convex/meetings.ts
  - convex/schema.ts
  - convex/sms.test.ts
  - convex/sms.ts
  - MEETINGS-SETUP.md
  - docs/ming/00-ming-brief.md
  - docs/ming/09-tools-slides-and-voice.md
  - docs/ming/26-meeting-invites.md
  - docs/ming/27-call-visuals.md
  - docs/ming/README.md
  - app/api/meetings/notify/route.test.ts
  - app/api/meetings/notify/route.ts
  - app/api/meetings/route.test.ts
  - app/api/meetings/route.ts
  - app/api/sms/inbound/route.test.ts
  - app/api/sms/inbound/route.ts
  - app/api/tavus/tools/send-resource/route.test.ts
  - app/api/tavus/tools/send-resource/route.ts
  - convex/lib/draft.ts
  - lib/content.ts
  - lib/meetings-attendee.test.ts
  - lib/meetings-optin.test.ts
  - lib/meetings.ts
  - lib/sms.test.ts
  - lib/sms.ts
findings:
  critical: 0
  warning: 2
  info: 3
  total: 5
status: issues_found
---

# Phase 36: Code Review Report

**Reviewed:** 2026-10-13
**Depth:** deep
**Files Reviewed:** 27 (phase diffs `893fef9^..893fef9`, `666f7b4^..666f7b4`, `3a3ffa4^..3a3ffa4`; the three `aimee-36-*-SUMMARY.md` planning files in the commits are excluded as non-source)
**Status:** issues_found (0 CRITICAL, 2 WARNING, 3 INFO)

**Scope:** the SMS double-opt-in state machine and booking-link privacy end to end — `convex/sms.ts` (`requestOptin`/`confirmOptin`/`markOptinSent`/`releaseOptin`/`recordStop`), the shared predicate and window helpers in `convex/lib/sms.ts`, the five gated send paths (`sendOptinText`/`sendInviteText`/`sendPlanLinkText` in `lib/meetings.ts`, the sweep leg in `convex/meetings.ts`, the in-call `sms-plan` gate in `send-resource/route.ts`), the booking route repeat branch, the inbound YES/STOP route, the copy rows (`smsOptinText`, hint, `SAY.smsConsent`), both doc surfaces, and the five test suites — read in full with cross-module call-chain tracing (`requestOptin` ↔ notify ↔ `sendOptinText` ↔ `markOptinSent` ↔ inbound ↔ `confirmOptin` ↔ `sendInviteText`) and greps for `recordConsent` remnants, log PII, stale hint text, and quoted-copy drift.

## Summary

Reviewed against the eight assignment dimensions. Verified clean (no findings) in six:

**Consent gate.** Every link-text path goes through `smsAllowed` (confirmed number + kind earned + not stopped): `sendInviteText` (`lib/meetings.ts:499`), `sendPlanLinkText` (`lib/meetings.ts:281`), the sweep pre-check (`convex/meetings.ts:885`, with the send re-checking), and the in-call gate (`send-resource/route.ts:176`, stopped-first ordering kept). An unconfirmed number can only ever receive the link-free `sendOptinText`. All sends read the meeting's stored phone (`getMeeting` re-read inside each send); the repeat branch in `convex/meetings.ts:225-237` never overwrites `phone` (only `smsOptIn` flips, and only on a same-number match), so a repeat caller cannot divert texts. `recordConsent` has zero remaining references in code or docs (grepped `app`, `convex`, `lib`, `components`, `scripts`, docs).

**STOP wins.** Inbound checks STOP before YES (`route.ts:85-86`, `yes = !stop && …`). `recordStop` sets `stopped` unconditionally, and `requestOptin`/`confirmOptin`/`markOptinSent`/`releaseOptin` all early-return on `stopped` with no writes, so a later booking never clears STOP and a post-STOP YES is ignored (covered in `convex/sms.test.ts:310-318`).

**Opt-in lifecycle.** YES counts only with `optinSentAt` inside 24 h (`convex/sms.ts:120`), only after HMAC verification (side-effect-free until line 86, Convex touched only at line 92), and only with `original_custom_ref === "swc-optin"`. Repeat YES is a no-op write-free return (covered `convex/sms.test.ts:328-362`); each pending meeting is scheduled exactly once under the meeting-id invite claim. Claim keys are `optin:<id>:<due>` (`lib/meetings.ts:422`); the 24 h outstanding window, 3-per-30-days cap, 3-pending cap, quiet-hours scheduling (`nextSmsWindow`) plus send-time re-checks all hold. YES-vs-YES and YES-vs-STOP races serialize inside single Convex mutations with the clearing write (`pendingMeetings = []`) atomic with the scheduling, so both orders converge on stopped-or-confirmed-once.

**Inbound route.** Signature over exact raw bytes precedes parsing and every Convex call; Convex failure answers empty 503 (`route.ts:98-101`) for provider retry; the timestamp window is numeric-only `±300 s` with the Date-only fake-timer flake fix in place (`route.test.ts:57-58,86`); every log line carries at most `{ hop, id }` / `{ hop: "convex" }` — no number, message, or error body (grepped all `console` calls in the touched routes and `lib/meetings.ts`).

**Copy.** Both `smsOptinText` variants (`lib/sms.ts:92`), the D-14 hint (`lib/content.ts:1161`, curly apostrophe), and `SAY.smsConsent` (`convex/lib/draft.ts:111`, straight apostrophe) match the UI-SPEC rows; `{optout}` suffix present on all three texts; lengths/GSM-7/one-segment budgets asserted on the expanded form in tests; `BANNED` pins present; no price/date/effort/team-size language; brand is Spectrum Web Co / Ove throughout.

**Docs.** MEETINGS-SETUP.md and `docs/ming/{09,26}` quote the hint and both confirmation variants byte-for-byte (grepped `reply YES to get` across code, tests, and docs — all instances agree); the stale `recordConsent`/`Two texts at most` strings have zero hits outside `.planning/`.

**Tests.** Behavioural throughout (fetch-stub sends, convex-test scheduling, signed-webhook round trips); no source-text scans; the future-timestamp flake uses `toFake: ["Date"]` with ±300/±301 edges; exact-equality assertions appear only on locked copy rows, which the UI-SPEC contract requires.

The 5 findings below are 2 WARNING and 3 INFO — no ship-blocking defect was found.

## Warnings

### WR-01: Repeat-booking reply shape is a booking-existence oracle (FIX-07 residual)

**File:** `app/api/meetings/route.ts:170`
**Issue:** The link itself is withheld correctly (the test at `route.test.ts:145-161` proves no token or `/meeting/` path), but the three reply shapes are mutually distinguishable: fresh `{ ok, status, cardUrl, when, message }`, repeat `{ ok, status, when, message: pending }`, honeypot `{ ok, message: pending }`. A programmatic caller probing an email learns a full bit: `cardUrl` absent + `status`/`when` present means a booking exists for that request. The practical vector is "Start now": `convex/meetings.ts:222` matches on email alone against any active now-meeting, so an email-only probe (no slot guess needed) distinguishes "victim has an active call" from "no active call" (the latter creating a fresh booking as a side effect). Scheduled probes need an exact `startsAt`, but slots are public inventory, so enumeration is cheap. The UI-SPEC claim that a guesser "sees nothing beyond the card the honeypot path also shows" holds for the rendered card only, not the JSON body.
**Fix:** Return the honeypot-identical body on repeats — no `status`, no `when`:
```ts
if (result.existing) return reply({ ok: true, message: booking.states.pending });
```
Client-safe: the no-card branch (`BookingFlow.tsx:174-193`) keys entirely on empty `cardUrl` and never reads `result.status`; `result.when` renders only when `cardUrl` is present (line 177). The emailed link (sent to the booking's own matched address) is unaffected.

### WR-02: Provider `blocked` on the plan-text paths never records STOP (D-11 gap)

**File:** `lib/meetings.ts:313-316`, `app/api/tavus/tools/send-resource/route.ts:226`
**Issue:** CONTEXT D-11 requires "a provider `blocked` result on **any** consent text records STOP". The phase implements it for the opt-in and invite sends (`lib/meetings.ts:457-464,530-532`, covered by `meetings-optin.test.ts:198,287`), but both plan-text paths discard the flag: `sendPlanLinkText` collapses the result to `ok = (await sendSms(…)).ok`, and the in-call `sendSmsKind` does `sent = (…).ok`. A `blocked` plan text therefore releases its claim (retryable) instead of recording the opt-out: the sweep keeps scheduling attempts against a dead number until `planSmsAttempts` exhausts, the in-call path keeps trying, and no STOP row ever records what the provider already knows. The phase SUMMARY (02, line 79-82) documents this as intentional scoping ("`sendPlanLinkText` swaps to the shared predicate"), but D-11 as locked says "any consent text".
**Fix:** Capture the full result on both paths and record STOP on `blocked`, mirroring the invite path:
```ts
const result = await sendSms(to, text, config, smsIdempotencyKey("plan-pdf", m.tavusConversationId ?? m._id)).catch(() => null);
// … release claim on failure …
if (result && !result.ok && result.blocked) {
  await convexCall("mutation", "sms:recordStop", { secret, phone: to }).catch(() => undefined);
}
```
and the same for `sendSmsKind` via `loadTool("mutation", "sms:recordStop", …)`. Add one test per path posting `results: [{ status: "blocked" }]` and expecting the `recordStop` call.

## Info

### IN-01: YES landing between provider-accept and `markOptinSent` is silently dropped

**File:** `convex/sms.ts:120`, `lib/meetings.ts:466-472`
**Issue:** `confirmOptin` requires `optinSentAt` to be set, but `optinSentAt` is written by `markOptinSent` one Convex round trip *after* the provider accepts the confirmation text. A YES arriving in that millisecond-scale window (text accepted, mark not yet written) hits `optinSentAt === undefined`, returns `{ ok: true, confirmed: false }` with a 200 ack — so the provider never retries — and the visitor gets no link until they reply YES a second time. Self-healing (the next YES confirms) and vanishingly narrow, but it is the one YES-drop in the lifecycle with no redelivery.
**Fix (optional):** Narrow the window by folding the mark into the send path's existing claim confirm (write `optinSentAt` alongside `confirmInviteSms` in one site-side `Promise.all`), or accept the race and note it in MEETINGS-SETUP.md as "if the link never arrives after YES, reply YES once more". No test can deterministically cover a cross-process ms window; do not add a timer-based one.

### IN-02: `sendOptinText` budget refusal holds the number without releasing the due time

**File:** `lib/meetings.ts:421`
**Issue:** The quiet-hours, missing-config, and alphanumeric-sender refusals all call `sms:releaseOptin` so the number is not held 24 h by a text that never went out — but the `smsFitsBudget` refusal on the line above returns bare. Unreachable with today's fixed copy (both variants are pinned to one segment on the expanded form in `meetings-optin.test.ts:303-310`), so this is consistency-only: a future copy edit that busts the budget would silently wedge the number until `due + TTL` instead of freeing it for the next booking.
**Fix:** One-line alignment with the refusals below it:
```ts
if (!smsFitsBudget(expandOptOutToken(text), 1)) {
  await convexCall("mutation", "sms:releaseOptin", { secret, phone: to }).catch(() => undefined);
  return;
}
```

### IN-03: A YES without `original_custom_ref` is ignored with no recovery until TTL expiry

**File:** `app/api/sms/inbound/route.ts:86`
**Issue:** Per D-08, a genuine YES lacking the `swc-optin` ref is acked-200 and ignored (correct against cross-message confusion, covered in `route.test.ts`). But the outstanding-request window then blocks any re-request for ~24 h after `due` (`convex/sms.ts:97-99` returns `pending`), while every further YES is equally ignored — the visitor is stuck until `due + TTL` passes and a fresh ticked booking re-requests. The provider documents the ref field, so this should never trigger in practice; when it does, nothing tells the operator why YESes are arriving but no link is going out (the inbound log line carries no ref either, by design).
**Fix (optional):** Document the recovery ("reply YES again after a day, or re-book once the window lapses") in MEETINGS-SETUP.md's webhook section. Do not loosen the ref check — the confusion it prevents is worse than the stuck window.

---

_Reviewed: 2026-10-13_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: deep_
_Scope: phase-36 diffs `893fef9`, `666f7b4`, `3a3ffa4` (each `<c>^..<c>`, inter-phase commits excluded)_
