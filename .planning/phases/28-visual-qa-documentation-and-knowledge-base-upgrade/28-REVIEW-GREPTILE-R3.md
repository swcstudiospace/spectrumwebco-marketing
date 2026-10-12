# Greptile Round-3 Review — plan-SMS in-flight grace (PR #26)

**Scope:** `git diff 6cb1af4..HEAD` (commits `ab05aff` + `d5f29b8`) and the whole
plan-sms sweep leg it modifies (`convex/meetings.ts` sweep, `convex/sms.ts`,
`lib/meetings.ts` `sendPlanLinkText`, notify route, in-call `sms-plan` path).
Read-only review; no build/tests/lint run.
**Verdict:** 1 HIGH, 2 MEDIUM, 3 INFO. No BLOCKER. Fix HIGH + both MEDIUMs before push —
each is phrased as the comment Greptile would leave.

---

## BLOCKER — no findings

No security vulnerability, crash, data-loss, auth-bypass, or PII leak in the diff or
the leg. Specifically cleared: the terminal `console.warn` logs `{hop, id}` only, never
the number (`convex/meetings.ts:761`); the claim key is built from the meeting `_id`
(`convex/meetings.ts:748`, `lib/meetings.ts:264`), not from user input — no injection;
`guard(secret)` is present on all claim/confirm/release mutations; `by_meeting` index
covers every claim lookup. No hardcoded secrets, no `eval`, no unsanitized HTML.

---

## HIGH

### H-01: Confirmed claim with unset sent-marker sits in silent limbo forever — no backfill, wrong budget count

**File:** `convex/meetings.ts:750-753`

```ts
if (planClaim) {
  // A confirmed claim means the text went out: skip quietly, no log and
  // no marking — the sent marker already owns the rest.
  if (planClaim.sentAt !== undefined) continue;
```

The comment's second clause is false in exactly the case that matters. Both writers
confirm-then-mark as two separate fallible writes:

- `lib/meetings.ts:303-315` — `sms:confirmInviteSms` and `meetings:markPlanSmsSent`
  are sequential `convexCall`s, each with its own `.catch`. Confirm-ok / mark-failed
  (transient Convex error, or process death in the ms between them) leaves the claim
  **confirmed** with `planSmsSentAt` unset and `resourcesSent` missing `"sms:plan"`.
- `app/api/tavus/tools/send-resource/route.ts:233-249` — same shape in-call: confirm
  runs, then `markSent` (`draft:markResourceSent`) can fail and the visitor is even told
  `reason: "missing"` for a text that already went out.

From that moment on, no path ever repairs the markers: any future send reads duplicate
off the claim row and returns silently, so `planSmsSentAt` is never set. Consequences:

1. The sweep does the `smsInvites` lookup for this meeting **every minute forever**
   (never converges to the cheap `planSmsSentAt` early-skip at `convex/meetings.ts:739`).
2. `meetings.resourcesSent` permanently under-counts the per-call SMS budget by one, so
   two later in-call texts (`sms-card`, `sms-deck`) can push the call to **three texts**,
   breaking the booking-checkbox promise ("Two texts at most"). The ledger is the budget
   source of truth in three places (`convex/meetings.ts:765`, `lib/meetings.ts:257`,
   `send-resource/route.ts:189`) and all three read the hole.
3. The meeting reads as "plan text never sent" in the DB despite the text going out —
   the exact invisible-state class Greptile has flagged twice already in this leg.

Round 2 logged + marked this case terminal (loud but wrong — it *was* sent); round 3
over-corrected to silent + unmarked. The safe fix is silent + **backfilled**: a confirmed
plan-key claim proves provider success (both writers confirm only after `ok`), so
recording it can never cause a double text.

**Fix** (inside the confirmed branch — converges, then all later sweeps skip at line 739
with zero writes):

```ts
if (planClaim.sentAt !== undefined) {
  // Confirmed means the provider accepted the text on one of the two paths
  // sharing this key; repair either marker the settle writes may have lost so
  // the budget ledger stays truthful and later sweeps skip before the lookup.
  const ledger = m.resourcesSent ?? [];
  if (!m.planSmsSentAt || !ledger.includes("sms:plan")) {
    await ctx.db.patch(m._id, {
      planSmsSentAt: m.planSmsSentAt ?? planClaim.sentAt,
      resourcesSent: [...new Set([...ledger, "sms:plan"])],
    });
  }
  continue;
}
```

Add a test: insert confirmed claim with `planSmsSentAt` unset and `resourcesSent: []`,
sweep, expect `planSmsSentAt` set + `resourcesSent` contains `"sms:plan"` + no warn,
and a second sweep performs no write.

---

## MEDIUM

### M-01: Retry attempt is consumed at schedule time; a post-schedule duplicate/early-skip burns budget for a send that never happened

**Files:** `convex/meetings.ts:784-788` (consume), `lib/meetings.ts:241-281` (skip after consume)

The sweep increments `planSmsAttempts` when it *schedules* `plan-sms`, but the send
runs later (scheduler → HTTP → `sendPlanLinkText`), which re-checks everything and can
return without texting:

- the in-call `sms-plan` path claims the shared key in the gap (sweep lookup saw no
  claim, in-call wins the race) → `claim.duplicate` → silent return, `lib/meetings.ts:281`;
- consent revoked / STOP recorded / quiet hours entered / budget consumed / token
  invalidated during scheduler latency → silent early returns, `lib/meetings.ts:241-262`.

Each burns 1 of 6 attempts with nothing sent. Outcome is always safe (no double text),
but the accounting skew is real, and this is the exact "attempts accounting between the
scheduling pass and the send" interplay: a single in-call text landing in the race window
costs the automatic leg an attempt even though the text it represents *did* go out.

**Fix** — refund attempts only for sends that never happened, never resurrecting a
terminal leg (guard `attempts < MAX_RECAP_ATTEMPTS`):

```ts
// convex/meetings.ts
export const refundPlanSmsAttempt = mutation({
  args: { secret: v.string(), id: v.string() },
  handler: async (ctx, args) => {
    guard(args.secret);
    const id = ctx.db.normalizeId("meetings", args.id);
    const meeting = id ? await ctx.db.get(id) : null;
    const attempts = meeting?.planSmsAttempts ?? 0;
    if (meeting && attempts > 0 && attempts < MAX_RECAP_ATTEMPTS)
      await ctx.db.patch(meeting._id, { planSmsAttempts: attempts - 1 });
    return null;
  },
});
```

Call it from `sendPlanLinkText`'s non-sending exits only (duplicate claim, failed claim
transport/validation, pre-claim consent/quiet/budget/token skips) — **not** from the
post-provider failure path (a real provider attempt earns its attempt). Genuine
exhaustion (6 provider failures) sits at `MAX` and is untouched by the guard.

### M-02: Terminal warn + mark fires before the age-window and permanent-ineligibility gates, so dead legs get a "terminally held" operator signal

**File:** `convex/meetings.ts:744-763` vs gates at `765-783`

The claim block runs before the budget/consent/age/dueAt/quiet-hours/email-lease gates.
So a meeting whose 2-day window expired weeks ago, whose number STOPped, or that never
had `plan` consent still gets `console.warn("meeting plan sms terminally held")` +
`planSmsAttempts = MAX` the first sweep after its old unconfirmed claim ages out —
implying a live text was suppressed when no text was ever possible. The signal's whole
purpose is "a sendable text was permanently held"; firing it for already-unsendable legs
is noise that trains operators to ignore it.

**Fix** — keep the cheap early skips (confirmed/young) where they are, but evaluate the
stuck case after the shared gates, just before the schedule patch:

```ts
// where the claim is looked up:
const claimStuck =
  planClaim !== null &&
  planClaim.sentAt === undefined &&
  now - planClaim._creationTime >= PLAN_CLAIM_GRACE_MS;
if (planClaim && !claimStuck) continue; // confirmed → H-01 backfill; young → next pass
// ... existing budget / consent / age / dueAt / quiet-hours / email-lease gates ...
if (claimStuck) {
  console.warn("meeting plan sms terminally held", { hop: "plan-sms", id: m._id });
  await ctx.db.patch(m._id, { planSmsAttempts: MAX_RECAP_ATTEMPTS });
  continue;
}
```

Behavioral deltas are all in the honest direction: terminal marking is delayed (not lost)
when dueAt/quiet-hours hold, and legs that could never text (expired window, STOP, no
consent, budget used) skip silently instead of logging. Warn-once is preserved — after
marking, the attempts guard at line 743 skips before the lookup.

---

## INFO

### I-01: Three comments still describe the pre-grace contract ("treats that as terminal")

**Files:** `convex/sms.ts:85-87`, `app/api/tavus/tools/send-resource/route.ts:236-237`,
`lib/meetings.ts:299-302` (the "sweep treats that as terminal" tails).

Each is still true for *old* unconfirmed claims but no longer universal: young claims are
deferred and confirmed claims skip quietly (plus H-01 backfill). A reviewer diffing
comments against `convex/meetings.ts:750-763` will flag the drift; update each tail to
"…an old, still-unconfirmed claim is marked terminal after the 5-minute grace;
a confirmed claim is taken as sent."

### I-02: Tests hardcode the grace window instead of importing the constant

**File:** `convex/meetings.test.ts:772` (`vi.setSystemTime(Date.now() + 6 * 60_000)` with the
"past the grace" comment; 5-minute rule implied in the first test's zero-age insert).

If `PLAN_CLAIM_GRACE_MS` changes, both tests rot silently (6 min still passes for any
grace in (0, 6 min], and the young-claim test passes for any grace > 0). Import the
constant and derive the offsets (`GRACE + 60_000`, `GRACE - 60_000` for an explicit
just-inside-grace case, which is currently untested — the suite only covers age 0 and
age 6 min, never the boundary).

### I-03: Coverage gap — no test for M-02 ordering or H-01 backfill

Suggested: (1) old unconfirmed claim + expired 2-day window → silent skip, no warn, attempts
untouched; (2) old unconfirmed claim + STOPped number → same; (3) confirmed claim with
`planSmsSentAt` unset → backfilled per H-01, no warn. All three pin the fixes above.

---

## Explicitly cleared (no findings)

- **`_creationTime` units/clock:** system field in ms; sweep `now` is `Date.now()` in the
  same mutation — same server clock in prod, no skew possible. `convex-test` stamps
  `_creationTime` from `Date.now()` (`node_modules/convex-test/dist/index.js:103-107`),
  so `vi.setSystemTime` controls both sides; the new tests are deterministic with wide
  margins (age 0 vs 5 min; age 6 min vs 5 min; timer drains only advance age further into
  the same branch).
- **Grace sizing:** provider timeout is 4.5 s (`lib/sms.ts:117`), claim-to-settle is
  provider-call + one confirm write; 5 min ≈ 66× worst case. Sweep cron is 1 min
  (`convex/crons.ts:5-10`), matching the "few skipped passes / re-evaluated next pass"
  comments. A mid-send process freeze past 5 min is indistinguishable from sent-with-lost-
  confirm, and terminal is the safe direction under the at-most-once / "two texts at most"
  contract — accepted trade-off, correctly handled.
- **Crash-before-settle:** claim → provider is synchronous code with no await between
  claim resolution and `sendSms` (`lib/meetings.ts:264-284`); realistic crash points are
  during the provider await (maybe-sent) or confirm await (sent) — both correctly terminal
  after the grace. Release-failure-after-provider-failure needs two independent failures;
  documented at-most-once cost, no change requested.
- **Attempts-guard ordering:** exhausted check (`convex/meetings.ts:743`) precedes the claim
  lookup, so post-terminal sweeps skip before the lookup and the warn fires exactly once —
  both new tests pin this (second sweep asserts warn count unchanged).
- **Age-window anchors** (`buildPlanPdfSentAt ?? buildPlanPdfClaimedAt ?? endsAt`,
  `convex/meetings.ts:779`): email-send time, else claim time (covers `sent_unconfirmed`),
  else call end — booked-days-ahead meetings still get the full post-call window. Sound.
- **In-call vs automatic key sharing:** identical `${meetingId}:plan-pdf` key, table, and
  settle verbs on both paths; single shared `meetings.resourcesSent` ledger
  (`convex/draft.ts:150-159` patches the meeting doc the sweep reads). First-claimer-wins
  holds in both directions; the `phone` column is write-only metadata, never read. Sound.
- **Slow-notify double scheduling:** `planSmsDueAt` (+10 min) suppresses re-scheduling
  while a send is pending; a notify delayed past dueAt can cost at most one extra attempt
  (second send reads duplicate), converging without a double text. Pre-existing, bounded.
- **Schema/index:** `sentAt` optional (`convex/schema.ts:40-44`), `by_meeting` index serves
  all claim lookups, `.first()` on a transactionally-unique key. Sound.
- **Docs in this diff:** `MEETINGS-SETUP.md` ("skipped quietly when confirmed … younger
  than five minutes … only marked terminal when older and still unconfirmed") and
  `docs/ming/26-meeting-invites.md` ("confirmed … quietly sent … younger than five minutes
  … only an older unconfirmed claim as terminal") both match the code exactly.

---

_Reviewed: 2026-10-12_
_Reviewer: ReviewR3 (gsd-code-reviewer)_
_Scope: 6cb1af4..d5f29b8 — convex/meetings.ts, convex/meetings.test.ts, MEETINGS-SETUP.md, docs/ming/26-meeting-invites.md, plus full plan-sms leg_
