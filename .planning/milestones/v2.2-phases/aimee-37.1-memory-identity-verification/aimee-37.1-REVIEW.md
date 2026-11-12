---
phase: aimee-37.1-memory-identity-verification
reviewed: 2026-10-13T06:00:00Z
depth: deep
files_reviewed: 37
files_reviewed_list:
  - convex/draft.test.ts
  - convex/draft.ts
  - convex/lib/draft.test.ts
  - convex/lib/draft.ts
  - convex/lib/room.test.ts
  - convex/lib/room.ts
  - convex/lib/tavus.test.ts
  - convex/lib/tavus.ts
  - convex/meetings.test.ts
  - convex/meetings.ts
  - convex/memory.test.ts
  - convex/memory.ts
  - convex/room.ts
  - convex/schema.ts
  - convex/voice.ts
  - app/api/meetings/route.test.ts
  - app/api/meetings/route.ts
  - app/api/tavus/tools/send-resource/route.test.ts
  - app/layout.tsx
  - components/Telemetry.tsx
  - components/draft/LiveCompanionDraft.tsx
  - components/draft/MingRoom.tsx
  - lib/meeting-link.test.ts
  - lib/meeting-link.ts
  - lib/meetings-attendee.test.ts
  - lib/meetings-optin.test.ts
  - lib/meetings.ts
  - MEETINGS-SETUP.md
  - docs/ming/00-ming-brief.md
  - docs/ming/09-tools-slides-and-voice.md
  - docs/ming/21-privacy-memory-and-data.md
  - emails/MeetingConfirmed.tsx
  - emails/MeetingInvite.tsx
  - lib/content.ts
  - lib/meeting-confirmed-email.test.ts
  - lib/meeting-invite-email.test.ts
  - scripts/tavus-pal.mjs
findings:
  critical: 0
  warning: 0
  info: 3
  total: 3
status: issues_found
---

# Phase 37.1: Code Review Report

**Reviewed:** 2026-10-13
**Depth:** deep
**Files Reviewed:** 37 (phase diffs `20b0375^..20b0375`, `dfdf42b^..dfdf42b`, `bb160e5^..bb160e5`; the three `aimee-37.1-*-SUMMARY.md` planning files and `aimee-37.1-VALIDATION.md` in the commits are excluded as non-source)
**Status:** issues_found (0 CRITICAL, 0 WARNING, 3 INFO)

**Scope:** the memory-identity-verification end to end — the per-meeting `emailKey` mint and `emailVerifiedAt` mark (`convex/schema.ts`, `convex/meetings.ts` `create`/`book`/summon/cron), the `emailKeyMatches` constant-time compare (`convex/lib/room.ts`), the `claimRoom`/`joinRoom` new, rejoin, adopted and pending paths (`convex/room.ts`), the four fail-closed memory gates (room + consented-voice `participant_tags` in `convex/lib/tavus.ts` with `verified` plumbing through `convex/meetings.ts` summon and `convex/voice.ts`, the Hindsight writer in `convex/memory.ts`, recall in `convex/draft.ts` `visitorTag` via the recall-hindsight route), the 22-row link inventory (booking reply, visitor invite, ICS, owner notification/recap, SMS opt-in/invite/plan, in-call card/deck/overview/plan-PDF mails, attendee PDF + owner BCC, plan.pdf download), the fragment hand-off (`lib/meeting-link.ts`, `LiveCompanionDraft`, `MingRoom`, `Telemetry`), the D-11 copy sweep (booking page, both visitor emails, KB 00/09/21, PAL prompt + guardrail, MEETINGS-SETUP), and all new/updated suites — read in full with cross-module call-chain tracing (book → route → mailMeeting → inbox → fragment → takeEmailKey → joinRoom → claimRoom → verified → tags/writer/recall) and grep verification of every leak surface.

## Summary

Reviewed against the five assignment dimensions. Verified clean (no findings) in four, with three INFO-grade observations below — no ship-blocking defect was found.

**The threat is closed.** Traced an impersonator who books with a victim's email and joins from the booking reply's plain `cardUrl` through every path: fresh bookings mint a key the impersonator never receives (`book` returns `emailKey` only over the secret-guarded Convex boundary; `app/api/meetings/route.ts:109,120` uses it solely for the visitor mail while the reply keeps the plain `cardUrl`, and repeat bookings answer the honeypot with no link at all); the summon inside `book`, the scheduled summon and the cron sweep all read `emailVerifiedAt` fresh and pass `verified` into `startRoom`, so an impersonator's room is created untagged (`convex/meetings.ts:473`, sweep via the same `summonMeeting`); `claimRoom` marks only on a matching key on the new, rejoin and adopted paths, early/over/lease-pending outcomes return before any patch, wrong/malformed/missing keys produce byte-identical results with no mark (exact-equality assertions in `convex/meetings.test.ts:1704-1727`), and neither `JoinResult`, `roomInfo`, `publicCard`, `buildPlanForToken`, any error body (`errorText` formats only Tavus/lookup errors, which never see the key) nor any log line carries the key; the consented voice follow-up snapshots `verified` at claim and never marks (`convex/voice.ts:73`); the Hindsight writer (`convex/memory.ts:29`) and recall (`convex/draft.ts:235`) both fail closed, so an impersonator's call retains nothing under the victim's tag and recalls nothing (covered by `convex/memory.test.ts:375-412`, including the plant-while-victim-recalls case); both Tavus conversation creates are the only `participant_tags` sites and both gate on `verified !== true` (`convex/lib/tavus.ts:141,217`); the ICS description/url, every SMS text, the in-call card/deck/overview/plan-PDF mails (`cardUrlFor` builds only from `cardToken`), the attendee PDF mail plus owner BCC, the plan.pdf download route and the owner notification (no link at all) are all key-free, each pinned by a `not.toContain(KEY)` / `not.toContain("#k=")` assertion. `contactForResource` deliberately omits `emailKey` (`convex/draft.ts:149-164`), so even the secret-gated in-call route cannot re-key a mail. Legacy rows stay keyless and unverifiable forever, exactly per D-02.

**The owner's path works.** A keyed new-path join marks `emailVerifiedAt` before the single Tavus create, so the room carries tags (`convex/meetings.test.ts:1610-1623`); rejoin and adopted joins mark without a second create; the mark is idempotent (`emailVerifiedAt === undefined` guard on both patch sites, first timestamp pinned); `emailKeyMatches` shape-checks both sides through a non-global `/^[a-f0-9]{32}$/` (stateless, no `lastIndex` trap) before a fixed-32-iteration XOR accumulate — constant-time over the only inputs that reach the loop; malformed keys are dropped at `readEmailKey`, `emailKeyMatches` and `emailCardPath` alike, clear the fragment, and join exactly like no key.

**Client.** `readEmailKey`/`takeEmailKey`/`stripFragment` are pure and correct: first-`k`-wins, malformed-cleared, history touched only when `k` is present, `replaceState(null, "", pathname + search)` preserves path and query (Next router state is fragment-blind, so no desync). The Strict Mode double-mount is safe: the first effect captures and clears, the second finds an empty hash and the `??=` guard keeps the key (`LiveCompanionDraft.tsx:400-406`). The Join button renders only after `roomInfo` loads (`MingRoom.tsx:1703`), a Convex round trip that always lands after the mount effect, so no click can precede capture. The room effect keeps depending on `[token, lifecycle]` only, with the key flowing through `emailKeyRef`, and the sync effect's six deps are exhaustive (`MingRoom.tsx:837-840`). Error branches never touch the key: `openRoom`'s catch maps to `WHY.failed` with no key interpolation, and no error/retry path in either draft component reads or logs it. `Telemetry`'s `beforeSend` arrows are type-exact: both Vercel event unions require `url: string`, `stripFragment` instantiates the generic at the event type and returns it (same reference on the no-fragment fast path, which the contract allows), and the fragment is cut before any beacon leaves regardless of when the clear-effect runs — double protection for MEM-03. `app/layout.tsx` drops in `<Telemetry/>` with prop parity (both predecessors took no props).

**Copy.** Every D-11 string matches byte-for-byte in the diffs: booking body/points (`lib/content.ts:1121,1126`), both visitor emails (`MeetingConfirmed.tsx`, `MeetingInvite.tsx`), KB 21 scope/Outcome/Remembered plus the new guarded Boundary line, KB 09 memory paragraph, brief capability + guardrail bullets, and both PAL lines (`scripts/tavus-pal.mjs:274,575`, shared blocks, preflight 4,990/4,982 under budget per gate evidence). The final `same email` sweep returns zero outside `.planning/` and one test comment; the sole prose residual is the exempt `26-meeting-invites.md:31` link-delivery line, which is about where the room link lives, not memory. No new price/date/effort/team-size language, no BANNED content in any new line, brand is SI throughout (`SI video host`, `SI Solutions Architect`, `SI host`). `We’ve emailed your video room link to` stands untouched (`BookingFlow.tsx:180`), and MEETINGS-SETUP's new section (one-minute summon lead matches `LEAD_MS = 60_000`, four gates, legacy fail-closed, summon-tags consequence, Hindsight-graded CALL-07, Resend tracking off — and the send body in `lib/email.ts` carries no tracking params) is accurate against the code.

**Tests.** Behavioural throughout: real `convex-test` joins asserting tags/marks/results, fetch-stubbed Tavus/SMS bodies, rendered-email pins, pure-function fragment cases. The flipped assertions are the correct new contract (main browser-room test now joins keyed and expects tags + mark; `tavus.test.ts` defaults split into verified-tags / unverified-omits / memory-off-omits). No source-text scans; `not.toContain("emailKey")` asserts on serialized query *data*, not source.

The 3 findings below are all INFO — robustness notes with concrete fixes, none threat- or behaviour-bearing today.

## Info

### IN-01: Key capture is not re-run when the meeting token changes under a mounted page

**File:** `components/draft/LiveCompanionDraft.tsx:400-406`
**Issue:** The capture effect is `useEffect(..., [])` and `LiveCompanionDraft` is not keyed by token (the page renders `<LiveCompanionDraft token={token} .../>` with no `key`). If the component ever stays mounted across a client-side navigation from `/meeting/A` to `/meeting/B`, the effect does not re-run: B's key is never read (its `#k=` lingers in the address bar, bookmarkable) and A's key keeps being presented for B (fail-closed mismatch, so B joins unverified). Unreachable today — meeting links arrive from email as full page loads and nothing in-app links meeting-to-meeting — and fail-closed throughout, but the staleness is real if that navigation ever exists.
**Fix:** Key the subscriber per token, mirroring the existing `MingRoomOwner` precedent (`MingRoom.tsx:601`, `key={props.token}`):
```tsx
return <LiveSubscriber key={token} token={token} initialCard={initialCard} emailKey={readEmailKey} />;
```
A remount gives a fresh `emailKeyRef` and re-runs the `[]` effect, so the Strict Mode guard keeps working unchanged. (Do not instead add `token` to the effect deps with a plain assignment: the second Strict Mode pass would read an already-cleared hash as `null` and wipe the captured key.)

### IN-02: Uncertain-lookup failure marks verified on a pending outcome; the test name overclaims

**File:** `convex/room.ts:183-195`, `convex/meetings.test.ts:1678-1697`
**Issue:** On the adopted path the `emailVerifiedAt` patch lands in `claimRoom` (claimed branch), *before* `joinRoom` reconciles via `findRoom`. If that lookup throws, `joinRoom` returns `{ ok: false, reason: "pending" }` — with the mark already stored. The test `"never marks on early, over or pending joins even with the key"` covers only lease-pending (which returns before the patch) and not uncertain-lookup-pending, so the name overstates the invariant. Threat-neutral: the mark requires presenting the exact 32-hex key, i.e. genuine proof of email ownership, and the eventual post-lease join then correctly creates *with* tags — marking on proof rather than on success is defensible and arguably the intended semantic. But the unpinned branch should be pinned before someone "fixes" the mark placement and breaks tag-on-create.
**Fix:** Extend the pending test with the uncertain-lookup-failure case (hang Tavus, keyed claim, failing list, expect `pending` *with* `emailVerifiedAt` set), or narrow the test name to `"never marks on early, over or lease-pending joins"`. Do not move the mark after `saveRoom`: the claim-time patch is load-bearing for tags on the eventual create.

### IN-03: `emailCardPath` validates the key but not the token

**File:** `convex/lib/draft.ts:144-146`
**Issue:** `emailCardPath(token, emailKey)` falls back to plain for a missing/malformed key but interpolates `token` unchecked. The sole production caller (`app/api/meetings/route.ts:106,109`) pre-guards `cardToken` with the 32-hex test, so no bad link is built today — but the next caller inherits a latent footgun: an unvalidated token plus a valid key yields `/meeting/<garbage>#k=<real-key>`, mailing a live key on a dead link (availability wart; the key itself only ever goes to the booking address, so no leak).
**Fix:** Validate both sides, falling back to plain either way:
```ts
const TOKEN = /^[a-f0-9]{32}$/;
export function emailCardPath(token: string, emailKey: string | undefined) {
  if (!TOKEN.test(token)) return cardPath(token);
  return EMAIL_KEY.test(emailKey ?? "") ? `${cardPath(token)}#k=${emailKey}` : cardPath(token);
}
```
plus one case in `convex/lib/draft.test.ts` passing a malformed token with a valid key and expecting the plain path.

---

_Reviewed: 2026-10-13_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: deep_
_Scope: phase-37.1 diffs `20b0375`, `dfdf42b`, `bb160e5` (each `<c>^..<c>`, inter-phase commits excluded)_
