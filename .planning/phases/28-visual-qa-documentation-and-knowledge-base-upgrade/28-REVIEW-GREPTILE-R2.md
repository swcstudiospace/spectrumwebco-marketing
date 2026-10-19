# Greptile Round-2 Review: at-most-once SMS claims + call-anchored plan-text window

**Scope:** `git diff 4f76235..HEAD` — commits `d2f0f38` (at-most-once claims), `1ec559e` (call-anchored window), `618e20f` (docs).
**Files in diff:** `convex/sms.ts`, `convex/schema.ts`, `convex/meetings.ts`, `convex/sms.test.ts`, `convex/meetings.test.ts`, `lib/meetings.ts`, `app/api/tavus/tools/send-resource/route.ts`, `docs/ming/26-meeting-invites.md`, `MEETINGS-SETUP.md`.
**Touched code also re-read:** `app/api/meetings/route.ts` (booking invite key), `app/api/meetings/notify/route.ts` (plan-sms gate), `convex/draft.ts` (`contactForResource` id shape), `convex/lib/sms.ts` (shared budget).
**Method:** read-only. No edits, no build/tests/lint (per assignment).

**Verdict:** the two P1 fixes are correct and do what they claim. No BLOCKER, no HIGH. Three MEDIUMs below are what a fresh Greptile round is most likely to flag next. All mandatory verification checks pass (see § Verified clean).

---

## BLOCKER — no findings

No incorrect behavior, security vulnerability, or data-loss risk was found in this diff. Specifically: the `claimedAt` schema removal is prod-safe (§1), the sweep key/index match the send paths (§2), the terminal skip cannot suppress a legitimate first email-driven send beyond the deliberate at-most-once trade-off (§4), and attempts accounting is correct (§6).

## HIGH — no findings

Nothing in this diff risks a duplicate text, a lost email, or an unbounded retry. The loose `buildPlanPdfError` gate (§M-1) cannot fire today because only `"sent_unconfirmed"` is ever written (single writer verified), so it stays MEDIUM, not HIGH.

## MEDIUM

### M-1: Plan-text gate accepts ANY `buildPlanPdfError`, not just the landed-mail record

**Files:** `convex/meetings.ts:727`, `app/api/meetings/notify/route.ts:43`
**Issue:** Both the sweep loop and the `plan-sms` notify route treat any truthy `buildPlanPdfError` as "email landed, text is earned":

```ts
// convex/meetings.ts:727
if ((!m.buildPlanPdfSentAt && !m.buildPlanPdfError) || m.planSmsSentAt) continue;
// app/api/meetings/notify/route.ts:43
if (!meeting.buildPlanPdfSentAt && !meeting.buildPlanPdfError) return Response.json({ ok: true });
```

The comments at `convex/meetings.ts:716-718` and `route.ts:40-42` both state the error is `"sent_unconfirmed"` which "is only ever written after the mail landed" — true today (verified: the only writers are `lib/meetings.ts:185` with no error and `lib/meetings.ts:200` with `error: "sent_unconfirmed"`, via `releaseBuildPlanPdf`). But the schema types the field as free-form `v.optional(v.string())` (`convex/schema.ts:107`) and `releaseBuildPlanPdf` (`convex/meetings.ts:632-644`) accepts any string. If any future writer records a different error (validation failure, banned content, mail rejection), the sweep and the route would text a `/plan.pdf` link for an email that never went out — and the plan PDF route 404s without a sent email context the visitor expects. Greptile flags exactly this class of comment/code drift (gate wider than the documented invariant).
**Fix:** pin the gate to the documented value in both places:

```ts
// convex/meetings.ts:727
const emailLanded = Boolean(m.buildPlanPdfSentAt) || m.buildPlanPdfError === "sent_unconfirmed";
if (!emailLanded || m.planSmsSentAt) continue;
```

```ts
// app/api/meetings/notify/route.ts:43
if (!meeting.buildPlanPdfSentAt && meeting.buildPlanPdfError !== "sent_unconfirmed")
  return Response.json({ ok: true });
```

### M-2: Anchor fix has no direct regression test for the reported shape (SentAt fresh + booking stale)

**File:** `convex/meetings.test.ts:736-770` ("sweep anchors the plan-text window on the call, never the booking")
**Issue:** The reported P1 was "early bookings lost their retries": booking created days ahead, email sent after the call, old anchor `buildPlanPdfSentAt ?? createdAt` expired the window from booking creation. The new `fresh` case discriminates old-vs-new code only through the `endsAt` fallback (`buildPlanPdfError: "sent_unconfirmed"`, no `buildPlanPdfSentAt`, `createdAt` 5d stale, `endsAt` 1h ago). The primary real-world path — `buildPlanPdfSentAt` fresh with `createdAt` stale — is untested: the `stale` case has `SentAt` 3d old (skipped under both old and new code), and no case has `SentAt` recent with `createdAt` beyond the window. A regression that reverts only the first anchor term (e.g. `buildPlanPdfSentAt ?? m.createdAt ?? m.endsAt`, or reorders to prefer `createdAt`) would pass the whole suite while reintroducing the exact reported bug for every normally-sent email.
**Fix:** add the missing discriminating case to the same test:

```ts
// Booked five days ago, email sent an hour ago: the full window still applies.
const freshSent = await complete("anchor-fresh-sent@example.com", {
  createdAt: Date.now() - 5 * 24 * 3_600_000,
  startsAt: Date.now() - 90 * 60_000,
  endsAt: Date.now() - 60 * 60_000,
  buildPlanPdfSentAt: Date.now() - 60 * 60_000,
});
// ...
expect(notifyBodies()).toContainEqual({ id: freshSent, kind: "plan-sms" });
```

(Under the old `?? m.createdAt` anchor this case schedules nothing, so the test fails without the fix — the required fix-sensitivity.)

### M-3: Terminal skip for a stuck plan-claim is permanently silent

**File:** `convex/meetings.ts:730-737`
**Issue:** When the sweep finds any `smsInvites` row for `${m._id}:plan-pdf` it `continue`s: no attempt burned, no retry ever again — the key is blocked for good by design. That is the only sweep outcome that is both permanent and unobservable: every other hold (quiet hours, ineligibility, dueAt, age, attempts) either retries on a later sweep or is a bounded expiry, while this one silently gives up on a text the visitor was promised ("your Build Plan link after the call"). There is no log, no metric, no `lastError`-style marker distinguishing "text went out, marker lost" (benign) from "provider failed and the release write was lost" (text never sent, visitor gets email-only with no operator signal). Greptile's next round is likely to flag silent permanent suppression; at minimum an operator cannot tell the two apart without hand-querying `smsInvites`.
**Fix:** log the terminal hold with the existing no-PII convention (`{hop, id}`, never the number — `convex/meetings.ts` already uses `console.*`, 3 existing hits):

```ts
if (planClaim) {
  // At-most-once terminal hold: the key can never send again. Log id only.
  console.warn("meeting plan sms terminally held", { hop: "plan-sms", id: m._id });
  continue;
}
```

---

## INFO

### I-1: `buildPlanPdfClaimedAt` middle anchor term is unreachable (harmless defensive fallback)

**File:** `convex/meetings.ts:752` — `m.buildPlanPdfSentAt ?? m.buildPlanPdfClaimedAt ?? m.endsAt`.
`markBuildPlanPdfSent` leaves `buildPlanPdfClaimedAt` set, but then the first term (`SentAt`) always wins; `releaseBuildPlanPdf` with `error: "sent_unconfirmed"` clears `claimedAt` in the same patch that sets the error, so the error path always falls through to `endsAt`; and a live claim (only `claimedAt` set) never reaches the anchor because the `:727` gate requires `SentAt` or `Error`. The middle term can only fire for a hypothetical future writer that sets `Error` without clearing the claim. Harmless — leave it, but do not extend the chain further; if touched again, prefer `SentAt ?? endsAt` plus a comment.

### I-2: Duplicate ignores phone change (pre-existing, unchanged by this diff)

**File:** `convex/sms.ts:96`. A re-claim with a different `phone` for the same `meetingId` returns `duplicate: true` without updating the stored number. Same behavior as the old code for confirmed rows; only the stale-unconfirmed path changed. Edge case only (number edited between booking and retry); no action.

### I-3: Schema-removal caveat is prod-only (dev/preview backends may carry lease rows)

§1 verifies production safety. Non-prod Convex backends (branch `convex dev` / preview deployments run from this branch after `920a634`) could hold `claimedAt` rows; pushing the new schema there may require clearing `smsInvites` in that environment first. No code change; operational note only.

---

## Verified clean (explicit per-category statements)

1. **Schema removal of `claimedAt` is safe for production.** `920a634` (lease commit) is NOT an ancestor of `origin/main` (`git merge-base --is-ancestor 920a634 origin/main` → false); neither is `4f76235`. Both exist only on `swarm/MFB1010-footer-navigation` (+ its `origin` remote). The lease field therefore never shipped to the deployment that tracks `main`, so no stored production `smsInvites` document can carry `claimedAt` and Convex schema validation cannot fail on the removal. Also verified: zero remaining references to `CLAIM_LEASE_MS`/`claimedAt` on `smsInvites` anywhere in `convex/ lib/ app/ docs/ MEETINGS-SETUP.md`.
2. **`by_meeting` index use and key shape match on all three paths.** Sweep (`convex/meetings.ts:733-735`) queries index `by_meeting` with `meetingId == \`${m._id}:plan-pdf\``; post-email send (`lib/meetings.ts:264`) claims `\`${m._id}:plan-pdf\``; in-call send (`send-resource/route.ts:213`) claims `\`${meeting.id}:plan-pdf\`` where `meeting.id` is `meeting._id` verbatim (`convex/draft.ts:138`, `contactForResource`). Booking invites use the bare meeting id (`app/api/meetings/route.ts:89`), a disjoint namespace — no collision with the `:plan-pdf` suffix. Table, index, and string shape are identical everywhere.
3. **Every window/anchor in the sweep loop is call-anchored.** The only age check on the plan-text path is `:752`, anchored on `buildPlanPdfSentAt ?? buildPlanPdfClaimedAt ?? endsAt` — email send, email claim, or call end; `createdAt`/booking time no longer appears. The remaining time checks are schedule mechanics, not windows: `planSmsDueAt` (own retry schedule), `RECAP_LEASE_MS` hold on a live email claim, quiet-hours hold. The `completed` query window (`startsAt >= now - 2d`) is consistent with the 2d `PLAN_SMS_MAX_AGE_MS` for 30-minute intro slots (`endsAt ≈ startsAt`).
4. **Terminal-skip cannot suppress a legitimate first send beyond the deliberate trade-off.** The sweep skip only suppresses *scheduling*; the first post-email attempt (`lib/meetings.ts:207`, direct `sendPlanLinkText`) and the in-call path are unaffected by sweep state. A stuck row suppresses them only if a prior claim for the same key never settled — i.e. the provider may already have the text (the P1 being fixed). The false-negative direction (provider failed + release write lost → text never sent, key blocked) is real but inherent to at-most-once with no provider-side receipt check, and is documented in the `convex/sms.ts:83-87`, `lib/meetings.ts:299-302`, and sweep comments. The new `convex/meetings.test.ts` stuck-claim test pins the intended behavior (no schedule, no attempt burned).
5. **`sent_unconfirmed` path earns the text without resending the email.** Sweep `:727` admits `Error`-set rows to the text loop while the attendee-email loop (`:704`) skips any `Error`-set row — landed mail never resends. `notify/route.ts:43` mirrors the admission. `releaseBuildPlanPdf` clears the claim while recording the error (`:638-642`), so the ambiguity record is stable. Only softening is M-1 (gate should name the value).
6. **Attempts accounting is correct.** Terminal skip, ineligibility, quiet hours, over-age, and not-due holds all `continue` before the `planSmsAttempts+1` / `planSmsDueAt` patch (`:753-759`); an attempt is burned exactly when a `plan-sms` notify is scheduled. Direct post-email sends burn no attempt (first attempt free, bounded by the 6-attempt sweep cap thereafter). Tests assert `planSmsAttempts` stays `undefined` on terminal (`:≈701`), stale-anchor (`:≈768`), and quiet-hours holds.
7. **Tests are fix-sensitive for both P1s.** `sms.test.ts` "never resends on a stale unconfirmed claim" advances 60min past the claim — under the old 10-min lease the second claim would return `duplicate: false` and fail. Sweep stuck-claim test schedules nothing without the `:733-737` check. Anchor `fresh` case (endsAt fallback) fails under the old `?? m.createdAt` anchor. Gap only: M-2 (SentAt-fresh variant missing).
8. **Docs carry no stale lease language.** `docs/ming/26-meeting-invites.md` and `MEETINGS-SETUP.md` diffs are comment reflows only; neither describes an SMS reclaim lease (the remaining "10 minutes"/"lease" mentions are the owner-recap email wait, room windows, and recap/voice/PDF-claim leases — all still accurate). In-code comments updated in all three send paths (`convex/sms.ts:78-87`, `lib/meetings.ts:299-302`, `send-resource/route.ts:231-232`). `.planning/` docs mentioning the lease are historical phase artifacts, explicitly out of scope.
