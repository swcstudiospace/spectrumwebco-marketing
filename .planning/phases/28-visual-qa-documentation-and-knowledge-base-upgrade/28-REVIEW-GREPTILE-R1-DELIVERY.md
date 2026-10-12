# Greptile R1 Delivery/SMS Fixes — Adversarial Review

Scope: the post-`a882ccc` delivery/SMS fix commits (`6013d11`..`b4f547b`) against
`convex/meetings.ts` (sweep attendee-pdf leg + plan-sms path), `convex/schema.ts`,
`convex/draft.ts`, `convex/lib/draft.ts` (`SAY.smsPlanMissing`, `BANNED`),
`app/api/meetings/notify/route.ts`, `app/api/tavus/webhook/route.ts`,
`app/api/tavus/tools/send-resource/route.ts`, `app/api/meetings/route.ts`,
`lib/meetings.ts`, `lib/content.ts`. Read through `convex/sms.ts` claim
semantics and `lib/sms.ts` quiet-hours/budget as the fixed code's substrate.

## Verdict

No BLOCKER. One HIGH (claim-row leak with no expiry, newly load-bearing for the
shared `${meetingId}:plan-pdf` key), five MEDIUMs, three INFOs. The round-1 P1s
are genuinely fixed and pinned by tests — except where noted in M-06, the new
tests actually assert the fix (duplicate-vs-failure split, plan gate never
claiming, `attendee-pdf` isolation with zero `recap` schedules, quiet hold
consuming no attempt, `sms:plan` in the shared budget).

## BLOCKER — no findings

Explicitly: no double-send path survives (shared invite-claim key + both sent
markers + budget check on both sides), no SMS-consent bypass (stored `plan`
kind + STOP checked in both send paths), no invariant breach (no price/date/
effort/team-size in `SAY.smsPlanMissing`; model writes no free text; token
gated on `^[a-f0-9]{32}$` in both text paths; `cardUrlFor` returns `undefined`
on bad token so the in-call text degrades to `smsFailed`).

## HIGH

### H-01: Unconfirmed SMS-claim rows never expire — one failed confirm/release write permanently blocks the plan text

**Files:** `convex/sms.ts:83-95`, load-bearing for `lib/meetings.ts:261-265` and `app/api/tavus/tools/send-resource/route.ts` (~line 219)
**Issue:** `recordInviteSms` returns `duplicate: true` for ANY existing row,
including an unconfirmed claim (`sentAt` unset), with no age/lease check. The
new plan-text key (`${meetingId}:plan-pdf`, shared by the automatic and
in-call paths) therefore hard-blocks forever if: (a) the process dies between
`record` and `confirm`/`release`, or — more realistically — (b) the
`confirmInviteSms`/`releaseInviteSms` write fails transiently. Both call sites
swallow those failures with `.catch(() => undefined)` and log nothing, so the
sweep keeps scheduling `plan-sms`, every attempt hits `duplicate`, burns
`planSmsAttempts` to `MAX_RECAP_ATTEMPTS` with zero diagnostics, and the text
is silently abandoned. The pre-existing booking-invite key had this shape too,
but the fix set newly depends on it for the once-only guarantee, and the task
lens explicitly names claim/release leaks.
**Fix:**
```ts
// convex/sms.ts — stamp the claim, reclaim stale unconfirmed rows
const CLAIM_LEASE_MS = 10 * 60_000;
export const recordInviteSms = mutation({
  args: { secret: v.string(), meetingId: v.string(), phone: v.string() },
  handler: async (ctx, args) => {
    guard(args.secret);
    const found = await ctx.db.query("smsInvites").withIndex("by_meeting", (q) => q.eq("meetingId", args.meetingId)).first();
    if (found) {
      if (found.sentAt !== undefined) return { ok: true as const, duplicate: true as const };
      if ((found.claimedAt ?? 0) > Date.now() - CLAIM_LEASE_MS) return { ok: true as const, duplicate: true as const };
      await ctx.db.delete(found._id); // stale unconfirmed claim: reclaim
    }
    await ctx.db.insert("smsInvites", { meetingId: args.meetingId, phone: args.phone, claimedAt: Date.now() });
    return { ok: true as const, duplicate: false as const };
  },
});
```
plus schema `claimedAt: v.optional(v.number())`, and log confirm/release
failures instead of swallowing them (see M-01).

## MEDIUM

### M-01: Automatic path swallows claim failures silently — attempts burn with no diagnostic

**File:** `lib/meetings.ts:265` (`if (!claim?.ok || claim.duplicate) return;`)
**Issue:** Transport/exception failure of the claim call (`catch → null`) and a
genuine `duplicate` take the same silent branch. Contrast the provider-failure
branch two lines below, which logs `{hop:"plan-sms", id}`. The sweep already
consumed a `planSmsAttempts` to schedule this send, so repeated claim outages
exhaust the bounded retries with nothing in the logs distinguishing "Convex
down" from "already sent".
**Fix:**
```ts
if (!claim) { console.error("meeting plan sms claim failed", { hop: "plan-sms", id: meeting._id }); return; }
if (!claim.ok) { console.error("meeting plan sms claim rejected", { hop: "plan-sms", id: meeting._id }); return; }
if (claim.duplicate) return;
```

### M-02: Landed-but-unconfirmed email never gets its plan text via sweep or route

**Files:** `convex/meetings.ts:717`, `app/api/meetings/notify/route.ts:40`
**Issue:** Both the plan-sms sweep leg and the `plan-sms` route kind gate on
`buildPlanPdfSentAt` only. The WR-01 path (mail landed, marker write failed)
sets `buildPlanPdfError` and leaves `buildPlanPdfSentAt` unset — deliberately
excluded from the attendee leg (line 694, correct: never resend a delivered
email). The inline tail inside `sendAttendeePdf` covers the live webhook path,
but if that inline text attempt is skipped (quiet hours) or fails, the text is
stranded forever: the attendee leg skips on `buildPlanPdfError`, the plan-sms
leg skips on `!buildPlanPdfSentAt`, and the route early-returns `ok:true`
without texting. `buildPlanPdfError` is only ever written with
`error:"sent_unconfirmed"`, so it IS evidence the email landed.
**Fix:**
```ts
// convex/meetings.ts:717 — treat the ambiguity record as email-landed
if (!m.buildPlanPdfSentAt && !m.buildPlanPdfError) continue;
// app/api/meetings/notify/route.ts:40 — same
if (!meeting.buildPlanPdfSentAt && !(meeting as Meeting).buildPlanPdfError) return Response.json({ ok: true });
```
(Type already carries the field on the Convex doc; extend the `Meeting` type
in `lib/meetings.ts` if the route needs it.)

### M-03: Automatic text builds the PDF URL without the stored-plan gate the in-call path has

**File:** `lib/meetings.ts` (`sendPlanLinkText`, token check ~line 254)
**Issue:** The in-call `sms-plan` refuses before claiming when
`!isPlanId(meeting.draft?.planId)` (send-resource route:182). The automatic
path checks token shape, consent, budget and claim — but never `draft.planId`.
Today no code path clears `draft.planId` post-email, so this is latent, yet a
plan removed (or catalogue entry retired) after the email turns the automatic
text into a live link to a 404ing PDF route, with retries burning attempts on
it. `isPlanId` is already imported in `lib/meetings.ts`.
**Fix:**
```ts
if (!isPlanId(m.draft?.planId ?? "")) return;
```
placed with the other pre-claim skips (before the claim call).

### M-04: Owner-send failure returns 500 before the attendee PDF — attendee delivery coupled to owner success on the live path

**File:** `app/api/tavus/webhook/route.ts:22-30`
**Issue:** When `sendRecap` fails the handler returns 500 without running
`sendAttendeePdf`. Tavus redelivery then arrives inside `RECAP_LEASE_MS`, so
`tavusEvent` returns `recap:false` and the redelivery no-ops BOTH sends; only
the sweep (up to `RECAP_RETRY_MS` later) recovers the attendee PDF. If owner
attempts later exhaust, the attendee email's only remaining vehicle is its own
leg — which exists, so this is latency + coupling, not loss. Still, the two
recipients' fates should not share one early return.
**Fix:**
```ts
if (out?.recap && !out.duplicate) {
  const sent = await (out.channel === "voice" ? sendVoiceRecap : sendRecap)(out.meeting);
  if (!sent) console.error("tavus webhook failed", { hop: "mail", id: out.meeting._id, channel: out.channel });
  // fall through: attendee delivery is independent of the owner result
  if (!sent && out.channel !== "voice") return Response.json({ ok: false }, { status: 500 });
}
```
i.e. run the attendee leg before deciding the status, or at minimum attempt
it and preserve the 500 for the owner retry signal.

### M-05: Sweep consumes bounded attempts on permanent skips (STOP / no-consent / over-budget)

**File:** `convex/meetings.ts:717-728`
**Issue:** STOP, consent-kind and budget checks live only in the send path,
but `planSmsAttempts` is consumed at schedule time. A STOPped (or
never-`plan`-consented) number burns all `MAX_RECAP_ATTEMPTS` on sends that
could never go out; a same-meeting re-consent afterwards (possible: the
booking checkbox re-records consent on the existing meeting) finds the retry
budget exhausted. Quiet hours correctly hold without consuming an attempt;
permanent ineligibility should behave the same.
**Fix:** the sweep is an `internalMutation` and can read `smsConsents`
directly — normalize `m.phone` (extract a Convex-safe normalizer; do not
import server-only code) and `continue` without patching when the row is
missing/`stopped`/lacks `plan`. Budget cannot be checked without
`resourcesSent`, which IS on the meeting — add
`if ((m.resourcesSent ?? []).filter(e => e.startsWith("sms:")).length >= 2) continue;`
without consuming an attempt (mirrors `SMS_MAX_PER_CALL`; import the constant
via a shared Convex-safe module rather than hard-coding).

### M-06: Three automatic-path edges have no pinning test

**Files:** `lib/meetings-attendee.test.ts`, `convex/meetings.test.ts`
**Issue:** The new tests pin the in-call side well, but these automatic-side
behaviors are asserted nowhere and could regress silently: (a) `sendPlanLinkText`
skips without claiming when `resourcesSent` already holds two `sms:` entries;
(b) `sendPlanLinkText` releases the shared claim when the provider call fails
(`releaseInviteSms` called, marker unwritten, sweep reschedules); (c) the sweep
holds `plan-sms` while `buildPlanPdfClaimedAt` is inside the lease. (a) is the
automatic half of the P1#12 budget fix — currently only the in-call half is
pinned.
**Fix:** add the three cases mirroring the existing mocks (`meetings-attendee.test.ts`
already mocks claim/consent/fetch; assert `recordInviteSms` absent in (a),
`releaseInviteSms` present + `markPlanSmsSent` absent in (b); set
`buildPlanPdfClaimedAt: Date.now()` and assert no `plan-sms` body in (c)).

## INFO

### I-01: In-call plan gate sits after the quiet-hours check

**File:** `app/api/tavus/tools/send-resource/route.ts:180-183`
A `sms-plan` with no stored plan during quiet hours answers `smsQuiet`
("can't text just now") instead of the actionable `smsPlanMissing` ("pull up a
build plan first"), so Ming never learns the real blocker. Consider checking
the plan gate before quiet hours. No consent/budget impact either way.

### I-02: `smsQuietHours` fails open on unparseable hour; the new `sydneyHour` fails closed

**Files:** `lib/sms.ts:79-84` (pre-existing) vs `convex/meetings.ts:150-162` (new)
`Number(...)` on a non-numeric `Intl` result yields `NaN`, and
`NaN >= 20 || NaN < 8` is `false` — not quiet — while the sweep mirror maps
unparseable to `null` → hold. In practice ICU always returns a numeric hour
here, so this is alignment debt, not a live hole; flagging because the review
lens names quiet-hours edges. Optional fix: `Number.isFinite` guard in
`smsQuietHours` defaulting to quiet.

### I-03: SMS budget is enforced across two tables; the booking invite is invisible to `resourcesSent`

The per-call `SMS_MAX_PER_CALL` count reads `resourcesSent`, but the booking
invite text lives only in the `smsInvites` claim table. Prod-safe today —
booking grants exactly `["invite","plan"]` and nothing grants `card`/`deck`,
so the maximum is invite + plan = 2 and the `lib/content.ts:1160` hint ("Two
texts at most: your meeting link, and your Build Plan link after the call")
is accurate. Latent shape: if `card`/`deck` kinds ever become grantable, a
visitor could receive invite + card + deck = 3. If that ever changes, count
the invite in the budget (e.g. record `sms:invite` in `resourcesSent` at
booking-send time).

## Explicitly verified — no finding

- **Beat-only / no-transcript PDF:** the webhook gate (`out.recap`, which
requires transcript + analysis present) never fires for beat-only meetings by
design; the sweep attendee leg (`planId` + transcript-or-beat, line 694-695)
is the vehicle, with independent bounded retries. No forever-skip except
attempts-exhaustion (bounded by design) and M-02's text-only gap.
- **Two sweep loops due at once:** owner loop schedules `recap`, attendee leg
schedules `attendee-pdf` (never `recap`), plan-sms requires `buildPlanPdfSentAt`
so it cannot coincide with the first attendee schedule; owner+plan-sms overlap
collapses on the shared claim key. Pinned by the "never schedules two owner
sends" test.
- **Retry termination:** all three loops (recap / attendee-pdf / plan-sms) are
bounded by `MAX_RECAP_ATTEMPTS`, due-lease spacing and the 2-day age cap;
quiet hold consumes nothing.
- **Owner recap isolation:** `recap` handler byte-identical in behavior; new
kinds never reach it, its `recapDueAt`/claim untouched by attendee retries.
Pinned by notify route tests.
- **Consent hint accuracy:** `lib/content.ts:1160` matches the merged
`["invite","plan"]` grant and the two sends; `plan` scoped to the PDF link
text only in the `app/api/meetings/route.ts` comment.
- **No import-time side effects; no new dependency:** diff adds no imports
outside existing modules (`sendPlanLinkText` is same-module; `sydneyHour`
uses only `Intl`).
- **Voice channel:** webhook attendee leg gated on `channel === "meet"`;
voice keeps its one-shot recap path untouched.
