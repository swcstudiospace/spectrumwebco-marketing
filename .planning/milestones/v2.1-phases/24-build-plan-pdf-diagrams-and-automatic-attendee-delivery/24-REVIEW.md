---
phase: 24-build-plan-pdf-diagrams-and-automatic-attendee-delivery
reviewed: 2026-10-11T00:00:00Z
depth: deep
files_reviewed: 16
files_reviewed_list:
  - app/meeting/[token]/plan.pdf/route.ts
  - app/meeting/[token]/plan.pdf/route.test.ts
  - app/api/meetings/notify/route.ts
  - app/api/tavus/webhook/route.ts
  - app/api/tavus/tools/send-resource/route.ts
  - app/api/meetings/route.ts
  - convex/meetings.ts
  - convex/schema.ts
  - convex/draft.ts
  - convex/lib/draft.ts
  - convex/sms.ts
  - lib/meetings.ts
  - lib/meetings-attendee.test.ts
  - lib/mailers.tsx
  - lib/build-plan-pdf.tsx
  - lib/ming-build-plan-scene.ts
  - lib/discovery-checklist.ts
  - lib/sms.ts
  - lib/call-scene-ai.ts
  - lib/call-scene.ts
  - app/api/meetings/genui/route.ts
findings:
  critical: 2
  warning: 4
  info: 3
  total: 9
status: issues_found
---

# Phase 24 (plus Phase 22 scope): Code Review Report

**Reviewed:** 2026-10-11
**Depth:** deep (cross-file call-chain tracing: webhook → sweep → notify → sendAttendeePdf → claim/confirm/release → mail/SMS provider)
**Files Reviewed:** 21
**Status:** issues_found

## Summary

Reviewed the Phase 22 link contract + scene model + checklist and the Phase 24 scene-driven PDF, `plan.pdf` route, and automatic attendee email/SMS delivery with claim-then-confirm. The claim-then-confirm primitives themselves (`claimBuildPlanPdf` / `mark` / `release`, SMS invite-claim reuse) are correctly shaped, the PDF route is correctly token-gated, and consent checks are present on all three SMS paths. Two Critical defects remain: (1) the attendee PDF has **no sweep retry** — any failure after the single webhook/notify attempt is permanent, so "automatic delivery" is actually at-most-once with silent loss; (2) the in-call `sms-plan` text and the automatic post-call plan text use **disjoint once-only markers**, so an attendee who receives the plan link in-call gets the identical link texted again post-call. Four Warnings cover claim-release and stale-snapshot races that widen the CR-01 loss window. Categories with no findings are stated explicitly at the end.

## Critical Issues

### CR-01: Attendee PDF has no sweep retry — one failed attempt loses the email permanently

**File:** `convex/meetings.ts:596-649` (sweep `completed` loop, `for (const m of completed)`); callers `app/api/tavus/webhook/route.ts:29-33`, `app/api/meetings/notify/route.ts:18-23`, sender `lib/meetings.ts:145-200`
**Issue:** The commit message promises "webhook and sweep retry", but the sweep's `completed` loop only drives the **owner recap** (`recapSentAt` / `recapDueAt` / `recapAttempts` / `recapClaimedAt`). Nothing in the sweep ever touches `buildPlanPdfClaimedAt` / `buildPlanPdfSentAt`. Consequences, each traced:
1. Webhook: `sendAttendeePdf` failure (mail `false`, throw, or `markBuildPlanPdfSent` throw) still returns `{ok:true}` to Tavus (correct for the owner), so Tavus never retries for the attendee's sake.
2. Notify `kind:recap` calls `sendAttendeePdf` once and returns the **owner** `{ok}`; an attendee failure is unrecorded anywhere except a log line.
3. Once `recapSentAt` is set, the sweep's `completed` loop `continue`s past that meeting (`if (!m.transcript || m.recapSentAt || ...) continue`), so even the recap-retry vehicle that could have re-driven `sendAttendeePdf` stops arriving. Owner-recap-done + attendee-failed = permanent silent loss.
4. There is no `buildPlanPdfAttempts` / `buildPlanPdfDueAt` counter, so retries would also be unbounded if naively re-driven via notify.
**Fix:** Add a bounded attendee leg to the sweep's `completed` loop (mirroring the recap leg) plus schema fields. Concrete shape:
```ts
// convex/schema.ts — meetings table
buildPlanPdfAttempts: v.optional(v.number()),
buildPlanPdfDueAt: v.optional(v.number()),
```
```ts
// convex/meetings.ts — inside sweep, after the recap leg over `completed`:
for (const m of completed) {
  if (!m.draft?.planId || m.buildPlanPdfSentAt) continue;
  if (!m.transcript?.length && !hasDraftBeat(m.draft)) continue;
  if ((m.buildPlanPdfAttempts ?? 0) >= MAX_RECAP_ATTEMPTS) continue;
  if ((m.buildPlanPdfClaimedAt ?? 0) > now - RECAP_LEASE_MS) continue;
  if (m.buildPlanPdfDueAt != null && m.buildPlanPdfDueAt > now) continue;
  await ctx.db.patch(m._id, {
    buildPlanPdfDueAt: now + RECAP_RETRY_MS,
    buildPlanPdfAttempts: (m.buildPlanPdfAttempts ?? 0) + 1,
  });
  await ctx.scheduler.runAfter(0, ref.notify, { id: m._id, kind: "recap" });
}
```
(`notify` `kind:recap` already calls `sendAttendeePdf` unconditionally, so no route change is needed; the email gate inside `sendAttendeePdf` still skips meetings with no email/plan/content.) On `markBuildPlanPdfSent` success, clear `buildPlanPdfDueAt`.

### CR-02: In-call `sms-plan` and automatic post-call plan text use disjoint once-only markers — same link texted twice

**File:** `lib/meetings.ts:206-260` (`sendPlanLinkText`) vs `app/api/tavus/tools/send-resource/route.ts:180-215` (`sendSmsKind`, `sms-plan`)
**Issue:** The in-call path marks once-only via `resourcesSent: ["sms:plan"]` (`markSent` → `draft:markResourceSent`). The post-call path marks once-only via `planSmsSentAt` + the `smsInvites` claim row under key `${meeting._id}:plan-pdf`. Neither path reads the other's marker: `sendPlanLinkText` never checks `resourcesSent` for `"sms:plan"`, and `sendSmsKind` never checks `planSmsSentAt` or the `:plan-pdf` claim row. Both send the identical copy (`smsPlanPdfText` of the same `${cardUrl}/plan.pdf`). Trace: attendee texts "sms-plan" in-call → `resourcesSent = ["sms:plan"]` (1 entry, under `SMS_MAX_PER_CALL = 2`) → call ends → webhook `sendAttendeePdf` → email sends → `sendPlanLinkText` sees `planSmsSentAt` unset, fresh claim key, budget 1 < 2 → **second identical text**. This violates the suite's own "never texts twice" invariant (`lib/meetings-attendee.test.ts`) and spends the per-call budget the in-call path is supposed to share.
**Fix:** Make the post-call path respect the in-call marker with a fresh read (also fixes WR-04):
```ts
async function sendPlanLinkText(meeting: Meeting): Promise<void> {
  try {
    const fresh = await getMeeting(meeting._id).catch(() => null);
    const m = fresh ?? meeting;
    if (m.planSmsSentAt) return;
    if ((m.resourcesSent ?? []).includes("sms:plan")) return; // sent in-call
    // ... rest unchanged, using m instead of meeting
```
And symmetrically, in `sendSmsKind` (`app/api/tavus/tools/send-resource/route.ts`), skip `sms-plan` when the meeting already carries `planSmsSentAt` (requires exposing it on the `Contact` projection) — or, more robustly, route both through the same `${meetingId}:plan-pdf` invite-claim key.

## Warnings

### WR-01: `markBuildPlanPdfSent` failure after a landed email forces a duplicate resend on next attempt

**File:** `lib/meetings.ts:175-195`
**Issue:** If `mailBuildPlanPdf` returned `true` but `markBuildPlanPdfSent` throws (transient Convex fault), the code returns `false` with the claim still held and `buildPlanPdfSentAt` unset. The next attempt (webhook repeat or, after CR-01's fix, sweep) claims again after lease expiry and **re-sends an already-delivered email**. The provider idempotency key (`swc-build-plan-${meeting._id}`) only saves this if Resend honors and retains the key; the application-level marker is the contract that matters.
**Fix:** Distinguish "mail failed" from "marker failed". On marker failure, keep the claim released but record the ambiguity so the sweep does not blindly resend:
```ts
try {
  await convexCall("mutation", "meetings:markBuildPlanPdfSent", { secret: serverSecret(), id: meeting._id });
} catch {
  await convexCall("mutation", "meetings:releaseBuildPlanPdf", {
    secret: serverSecret(), id: meeting._id, claimedAt: ownClaimedAt, // see WR-03
  }).catch(() => undefined);
  console.error("meeting build plan pdf marker failed after send", { hop: "build-plan-pdf", id: meeting._id });
  return true; // email landed; do not present as send-failure to retry loops
}
```

### WR-02: Live-claim loser exits before the SMS leg — holder failure then drops the link text too

**File:** `lib/meetings.ts:158-160` (`if (!claimed?.claimed && !claimed?.duplicate) return true;`)
**Issue:** When a racing holder owns a live claim, the loser returns `true` early, before `sendPlanLinkText`. The comment asserts the holder's send "owns the link text too" — true only if the holder succeeds. If the holder's mail then fails and releases, the loser has already exited and (per CR-01) nothing retries. The SMS is collateral damage of the email race.
**Fix:** No code change needed beyond CR-01's sweep leg (the sweep re-drives both email and SMS). If CR-01 is deferred, change the early return to fall through to `sendPlanLinkText(meeting)` — the SMS leg carries its own claim and sent marker, so running it concurrently is safe.

### WR-03: Failure release reads `claimedAt` from a fresh fetch that can itself fail — claim leaks until lease expiry

**File:** `lib/meetings.ts:178-184`; `convex/meetings.ts:552-570` (`claimBuildPlanPdf`)
**Issue:** `claimBuildPlanPdf` does not return the `claimedAt` lease it stamped, so the failure path re-reads it via `getMeeting`. If that read fails (`catch () => null`), `claimedAt` becomes `0`, the `releaseBuildPlanPdf` equality check (`meeting.buildPlanPdfClaimedAt === args.claimedAt`) can never match a real `Date.now()` lease, and the release is a silent no-op. The claim then blocks all retries for the full `RECAP_LEASE_MS` window — which, combined with CR-01, is effectively forever.
**Fix:** Return the lease from the claim and release exactly it:
```ts
// convex/meetings.ts claimBuildPlanPdf success path:
await ctx.db.patch(meeting._id, { buildPlanPdfClaimedAt: now });
return { claimed: true as const, duplicate: false as const, claimedAt: now };
```
```ts
// lib/meetings.ts failure path — no second read:
await convexCall("mutation", "meetings:releaseBuildPlanPdf", {
  secret: serverSecret(), id: meeting._id, claimedAt: claimed.claimedAt,
}).catch(() => undefined);
```

### WR-04: `sendPlanLinkText` budgets and gates on a stale meeting snapshot

**File:** `lib/meetings.ts:206-230`
**Issue:** `planSmsSentAt`, `phone`, and `resourcesSent` are read from the `meeting` object passed in — which in the notify path was fetched **before** `sendRecap` ran, and in the webhook path comes from the `tavusEvent` mutation response. A concurrent in-call `sms-card`/`sms-deck`/`sms-plan` send between that read and this check is invisible, so the per-call budget count can under-count (over-send) and an in-call `sms-plan` is missed (feeds CR-02).
**Fix:** Re-fetch at the top of `sendPlanLinkText` as shown in the CR-02 fix (`const fresh = await getMeeting(...)`), and use the fresh copy for `planSmsSentAt`, `phone`, and `resourcesSent`.

## Info

### IN-01: Node label rendered twice in the scene PDF (Svg box text plus nodeBox caption)

**File:** `lib/build-plan-pdf.tsx:PlanDiagram` (node map block)
**Issue:** Each node renders its label once as `Svg > Text` inside the `Rect` box and again as `nodeLabel` (`{node.label} ({node.role})`) in the caption box below. Harmless duplication that doubles the BANNED-guard surface for the same string and looks redundant on the page. Consider rendering only the caption, or keeping the box purely graphical.

### IN-02: Webhook/notify await the full attendee send before responding (latency, not correctness)

**File:** `app/api/tavus/webhook/route.ts:29-33`, `app/api/meetings/notify/route.ts:18-23`
**Issue:** The owner response waits on `sendAttendeePdf` (PDF render + Resend + up to 5 Convex round-trips + optional SMS provider call). This cannot corrupt the owner result (`sendAttendeePdf` never throws; owner `500`s come only from the owner send), but a slow mail provider can push the webhook past Tavus's timeout, causing duplicate webhook deliveries. The duplicates are safe (claim-then-confirm collapses them), so this is observability noise, not a bug. No change recommended; do not "fix" by fire-and-forgetting, which would trade safe retries for unobserved loss.

### IN-03: Pre-existing BANNED-name edge (`buildPlanPdfLines` includes `input.name`)

**File:** `convex/lib/draft.ts:buildPlanPdfLines` (pre-existing; scene path inherits via `buildScenePdfLines`, `lib/build-plan-pdf.tsx`)
**Issue:** The visitor's own name is part of the guarded lines, so a name containing a BANNED whole word (e.g. surname "Price", "Weeks", "Day") 404s the `plan.pdf` route and fails the attendee mail while the owner recap (which does not guard the name the same way) succeeds. Pre-existing behavior, not introduced by phases 22/24, and changing the guard has policy implications — flagged for awareness only, no fix proposed here.

## Explicit no-findings categories

- **Consent bypass: none.** All three SMS paths enforce stored opt-in: `sendPlanLinkText` (`lib/meetings.ts`) checks `consentFor` → `stopped` → `kinds.includes("plan")` → `smsQuietHours()` → per-call budget → 1-segment `smsFitsBudget`; in-call `sendSmsKind` checks the same consent record against the per-kind `smsKind` (`plan` for `sms-plan`, so booking opt-in granting `["invite","plan"]` is required and a saved STOP survives — re-booking without opt-in writes nothing); booking `recordSmsInviteConsent` grants `plan` only on explicit opt-in with a valid AU mobile. `STOP` always wins on every path.
- **PDF route token/auth: none.** `GET /meeting/[token]/plan.pdf` rejects non-`^[a-f0-9]{32}$` tokens before any I/O, `buildPlanForToken` re-validates the shape server-side, requires no secret by design (capability URL with 128-bit entropy), returns only `{name, planId, draft, siteUrl}` (no email/phone/transcript/recap/perception), and serves `noindex` + `no-store` with an `inline` disposition whose filename derives from the validated catalogue `planId`, not user input.
- **PDF content safety (BANNED): none.** Guard coverage was traced line-by-line: `buildScenePdfLines` covers name, brand, all node/edge text, patterns, alternatives + `Confirmed` marker, open questions, confirmations, draft lines, the checklist outcome line, every stored draft beat, and `cardUrl`; both renderers refuse with `{ok:false}` producing zero bytes on block; `buildPlanScene` returns `null` on blocked content and both callers (`mailBuildPlanPdf`, plan.pdf route) fall back to the equally guarded text renderer rather than bypassing; fixed strings (edge labels, checklist template, footer draft line, brand) contain no BANNED pattern. Stored beats are additionally cleaned at write time (`cleanBeat` in `confirmCard`/`noteChecklist`).
- **Schema/validator correctness: none.** New `meetings` fields (`buildPlanPdfClaimedAt/SentAt/Error`, `planSmsSentAt`) and draft-card fields (`confirmed`, `checklistProgress`) are all optional, so existing rows read cleanly; claim/mark/release mutations are `guard(args.secret)`-protected and use `normalizeId` with null-safe paths; `claimBuildPlanPdf` correctly short-circuits on `buildPlanPdfSentAt` (sticky duplicate) and live lease; `releaseBuildPlanPdf` only clears the exact lease it is handed.
- **Owner-recap blocking: none.** Verified both triggers: webhook returns owner `500` solely from the owner send and runs the attendee send only afterwards without touching the response; notify computes owner `{ok}` first and the attendee send cannot alter it. `sendAttendeePdf` never throws (all awaits are caught), so it cannot convert an owner success into a `500`.
- **AI free text reaching the screen: none.** `buildPlanScene` assembles only catalogue (`BUILD_PLANS`, `PLAN_FLOWS`) and stored-beat strings; `refineCallScene` constrains `pattern`/`node` to the scene-model allowlists (`z.never()` on empty) and `applyFocus`/`applyEmphasis` fall back to the input scene unless `sceneIsSafe(next)`; the genui route re-checks `sceneIsSafe(refined)`.
- **Import-time side effects (Tavus/email/SMS): none observed** in any file in scope.
- **Phase 22 link contract / checklist: none.** `cardPath` singular `/meeting/<token>` is consistent across booking ICS, notify, send-resource, and SMS paths; `DISCOVERY_CHECKLIST` copy is fixed and BANNED-clean (q7's "timing, in their words (never a commitment)" maps to the `preferredTimes` beat, which the BANNED regex — ISO dates only — does not trip on weekday words); `checklistProgress` correctly counts whitespace-only beats as unanswered and shares the `constraints` beat across q2/q5 by design.

---

_Reviewed: 2026-10-11_
_Reviewer: Claude (gsd-code-reviewer / Review2224)_
_Depth: deep_
