---
phase: aimee-42-opt-out-quiet-hours-newsletter-and-verification-closeout
reviewed: 2026-11-26T00:00:00Z
depth: standard
files_reviewed: 15
files_reviewed_list:
  - convex/sms.ts
  - convex/lib/sms.ts
  - convex/meetings.ts
  - convex/voice.ts
  - lib/sms.ts
  - lib/meetings.ts
  - lib/newsletter.ts
  - lib/email.ts
  - app/account/page.tsx
  - app/api/sms/inbound/route.ts
  - app/api/meetings/notify/route.ts
  - app/api/newsletter/send/route.ts
  - lib/sms.test.ts
  - convex/sms.test.ts
  - app/api/newsletter/send/route.test.ts
findings:
  critical: 0
  warning: 4
  info: 2
  total: 6
status: issues_found
---

# Phase 42: Code Review Report

**Reviewed:** 2026-11-26 (at HEAD `7976e0c`)
**Depth:** standard
**Files Reviewed:** 15
**Status:** issues_found

## Narrative Findings (AI reviewer)

Scope: fresh review at HEAD `7976e0c` verifying whether the code evidences what
`aimee-42-SUMMARY.md` (Unit 3D local-leg refresh) claims. No diff payload was
supplied (harness+rows only, per assignment), so the review read the claimed
code paths directly: STOP write + fail-closed consent, Sydney quiet-hours
window and its scheduling/hold behaviour, post-call plan-text gating, and the
newsletter lookup-none / send-failure legs. Owner/live legs (real-phone STOP,
live quiet-hours silence, Supabase-gated newsletter send, nine-step QA,
fourteen `/gsd-verify-work` verdicts) are owner records — recorded in the
disposition, never forged here.

### Claims verified as code-true (no finding)

- **STOP sticky + fail-closed consent:** `convex/sms.ts:239-263` `recordStop`
  inserts `{stopped:true}` for unknown numbers and patches
  `{stopped:true, stoppedAt, updatedAt, optinCode: undefined}` for known rows
  (the patch clears the outstanding code, as the Summary states). Guarded by
  `guard(args.secret)`.
- **`smsAllowed` fails closed:** `convex/lib/sms.ts:86-94` returns false on
  null row, `stopped`, or missing numeric `confirmedAt`.
- **Plan text double-gated:** schedule-time `convex/meetings.ts:939`
  `smsAllowed(consent,"plan")` plus hour check, and delivery-time re-check in
  `lib/meetings.ts:316` (`smsAllowed`) + `lib/meetings.ts:322` (`smsQuietHours`
  → reschedule via `voice:schedulePlanSms`). A STOP arriving between schedule
  and notify is honoured because delivery re-queries consent fresh
  (`lib/meetings.ts:302-315`).
- **Quiet hold schedules nothing on missing tz data (Convex side):**
  `convex/lib/sms.ts:66-80` `nextSmsWindow` returns null; `requestOptin`
  (`convex/sms.ts:99-101`) and `enqueuePlanSms` (`convex/voice.ts:381-384`)
  both hold on null. `schedulePlanSms` returns `{ok:false, at:null}`.
- **EC-24 send failure never claims sent:** `app/api/newsletter/send/route.ts`
  returns `ok: failed.length === 0` with `sent`/`failed`/`total`/`failedEmails`;
  RPC failure → 503; `lib/email.ts:19-49` `sendEmail` catches render/fetch
  errors and returns `false`, so a single-recipient failure lands in
  `failed`, not a 500.
- **Quiet-hours test values:** `lib/sms.test.ts:223-227` — 2026-10-09T03:00Z
  is 14:00 Sydney (false), 12:00Z is 23:00 Sydney (true), 2026-10-08T20:30Z
  is 07:30 Sydney (true). Matches the Summary's parenthetical.

## Warnings

### WR-01: `confirmOptin` breaks the null→hold contract (schedules invite immediately)

**File:** `convex/sms.ts:195`
**Issue:** `const due = nextSmsWindow(now) ?? now;` — when `nextSmsWindow`
returns null (runtime without time-zone data), `confirmOptin` schedules the
`invite-sms` notify for *now* instead of holding. This directly contradicts
the contract documented at `convex/lib/sms.ts:66-70` ("Null when the runtime
has no time-zone data: callers hold and schedule nothing") and the Summary
claim "null → hold, schedule nothing". Every sibling caller honours it
(`requestOptin` `convex/sms.ts:99-101` returns `{action:"none"}`;
`enqueuePlanSms` `convex/voice.ts:381-384` returns `{ok:false}`). Only
`confirmOptin` does not. Reachable only if a runtime lacks `Australia/Sydney`
tz data, but the fallback defeats the exact defensive invariant the Summary
advertises, and can land an invite text inside quiet hours.
**Fix:**
```ts
const due = nextSmsWindow(now);
if (due === null) return { ok: true as const, confirmed: true as const };
```

### WR-02: `lib/sms.ts smsQuietHours` reimplements the hour parse without the null/`%24` handling

**File:** `lib/sms.ts:91-96`
**Issue:** The comment at `lib/sms.ts:31-33` says the single source of truth
lives in `convex/lib/sms.ts`, yet `smsQuietHours` reimplements Sydney-hour
parsing with `Number(Intl...format(now))` — no `try/catch`, no null case, no
`%24`. The Convex twin `sydneyHour` (`convex/lib/sms.ts:55-64`) returns null
on missing tz data and normalises `24 → 0`; the lib twin relies on callers'
outer `try/catch` to fail closed (true today in `sendPlanLinkText`,
`sendOptinText`, `sendInviteText`, all of which wrap the call) and relies on
luck if any future direct caller does not. Two parsers for one rule is a
drift risk: a change to one (e.g. DST edge) silently desynchronises the
delivery-time check from the schedule-time check.
**Fix:** Reuse the shared helper instead of re-parsing:
```ts
import { sydneyHour } from "@/convex/lib/sms";
export function smsQuietHours(now: Date = new Date()) {
  const hour = sydneyHour(now.getTime());
  return hour === null || hour >= SMS_QUIET_START_HOUR || hour < SMS_QUIET_END_HOUR;
}
```

### WR-03: `/account` conflates store-unavailable with unsubscribed; SUMMARY's EC-05 evidence does not test the page

**File:** `app/account/page.tsx:47-56`
**Issue:** `let newsletter: string = "none"` is the default, and the lookup
only runs `if (user.email && dbReady())`. When `dbReady()` is false the page
renders `account.newsletter.none` ("You're not subscribed.") for a user who
may well be subscribed — the *unavailable* state is only reached by an RPC
throw inside the `try`, not by the store being down. Additionally, the
Summary's EC-05 evidence (`app/api/account/newsletter/route.test.ts`
`status:"none"` case) exercises the POST unsubscribe path (lookup → none →
treated as unsubscribed), not the `/account` rendering branch; no page test
covers the none/unavailable rendering at all. The claim "EC-05 renders none
empty state" is code-true only for the happy-path RPC answer.
**Fix:**
```tsx
let newsletter: string = "unavailable";
if (user.email && dbReady()) {
  try {
    newsletter = (await lookup(user.email)).status;
  } catch {
    newsletter = "unavailable";
  }
}
```
and add a page render test for `none` vs `unavailable`.

### WR-04: Opt-in/invite quiet-hours drops lose the text instead of holding it

**File:** `lib/meetings.ts:447-453` (opt-in), `lib/meetings.ts:593` (invite)
**Issue:** `sendPlanLinkText` on quiet hours *holds*: it reschedules via
`voice:schedulePlanSms` (`lib/meetings.ts:322-328`) so the text goes out at
08:00. The sibling paths do not: `sendOptinText` on quiet hours calls
`releaseOptin` (`convex/sms.ts:230-238`), which clears `optinDueAt` — the
text is dropped, not held; `sendInviteText` on quiet hours just returns
(`lib/meetings.ts:593`). Nothing re-triggers either: `requestOptin` is only
called from the booking route (`app/api/meetings/route.ts:180`), and the
1-minute `meetings:sweep` cron (`convex/crons.ts`) does not rescan opt-in
dues. This contradicts the documented behaviour quoted in
`aimee-42-01-RESULT.md` §2 (MEETINGS-SETUP: "night bookings wait for 08:00
instead of being dropped") for the opt-in and invite kinds, and weakens the
SMS-05 claim "night bookings wait for 08:00" to plan texts only.
**Fix:** Mirror the plan path: on quiet hours, reschedule the notify at
`nextSmsWindow` (or leave `optinDueAt` in place and re-run `notify` at the
window) instead of releasing/clearing the due. At minimum, do not clear
`optinDueAt` in `releaseOptin` for the quiet-hours caller.

## Info

### IN-01: Unsubscribe token interpolated into URL without encoding

**File:** `app/api/newsletter/send/route.ts:107`
**Issue:** `` `${base}/newsletter/unsubscribe?token=${token}` `` — the token
comes from the `site_newsletter_recipients` RPC and is never
`encodeURIComponent`-ed. Same pattern in `lib/newsletter.ts:13,21`. Tokens
are presumably UUID/hex-shaped (cf. `isToken` `lib/newsletter.ts:33`), so
this is latent, but any token containing `&`, `=`, `#` or `+` silently
breaks the unsubscribe link for that recipient — the one link MAIL-04
requires to work.
**Fix:** `` `...?token=${encodeURIComponent(token)}` `` (all three sites).

### IN-02: Inbound `OptOutType` only matches `"STOP"`

**File:** `app/api/sms/inbound/route.ts:62`
**Issue:** `const stop = optOut === "STOP" || isStopMessage(body);` — Twilio
also emits `STOPALL` and `UNSUBSCRIBE` as `OptOutType`. Those are currently
caught only because Twilio echoes the word in `Body`, which `isStopMessage`
matches. An `OptOutType`-only event with an empty/non-word body would be
acked without `recordStop`. Low risk in practice (Twilio sends the body),
but the check should accept the documented set.
**Fix:** `const stop = ["STOP", "STOPALL", "UNSUBSCRIBE"].includes(optOut) || isStopMessage(body);`

---

_Reviewed: 2026-11-26_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
