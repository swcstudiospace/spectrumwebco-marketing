---
phase: aimee-44-just-ming-drop-the-repeated-si-host-phrasing
reviewed: 2026-10-14T00:00:00Z
depth: standard
files_reviewed: 26
files_reviewed_list:
  - README.md
  - app/api/meetings/route.ts
  - app/book/page.tsx
  - components/booking/BookingFlow.tsx
  - content/blog/introducing-spectrum-web-co.md
  - content/guides/ai-hosted-intro-call.md
  - convex/lib/tavus.ts
  - convex/meetings.test.ts
  - docs/ming/00-ming-brief.md
  - docs/ming/06-faq-and-objections.md
  - docs/ming/13-mock-meeting-video-intake.md
  - docs/ming/14-mock-meeting-convex-and-supabase.md
  - docs/ming/15-mock-meeting-rag-assistant.md
  - docs/ming/16-mock-meeting-consented-voice.md
  - docs/ming/17-mock-meeting-member-dashboard.md
  - docs/ming/26-meeting-invites.md
  - docs/ming/README.md
  - emails/MeetingConfirmed.tsx
  - emails/MeetingInvite.tsx
  - emails/MeetingNotification.tsx
  - lib/content.ts
  - lib/ming-plan-flows.ts
  - lib/rigs/meta.ts
  - lib/rigs/states/booth.ts
  - scripts/render-emails.tsx
  - scripts/tavus-pal.mjs
findings:
  critical: 0
  warning: 0
  info: 1
  total: 1
status: issues_found
---

# Phase 44: Code Review Report

**Reviewed:** 2026-10-14
**Depth:** standard
**Files Reviewed:** 26
**Status:** issues_found (1 info nit only; no blockers)

## Summary

Reviewed the full `git diff HEAD -- . ':!.planning'` (26 files) against `aimee-44-CONTEXT.md` (D-02 keep-list, D-04 inventory). Every hunk matches its D-04 before/after row; every kept surface matches D-02/D-03/D-14. The new `AGENT` imports are safe (`convex/lib/site.ts` is 5 lines of string constants, read in full; no `convex/` module imports `lib/`, so no cycle and no server/client boundary break). Both dry-run prompts stay under budget and carry identical disclosure fields. The PAL edit is exactly one subtractive hunk. The only test change deletes two wording-pinning assertions with nothing re-pinned. Variant sweep finds zero missed restatements. One info-level copy nit below.

## Correctness (traced, not assumed)

- `AGENT` imports (`app/book/page.tsx:6`, `lib/ming-plan-flows.ts:1`, `lib/rigs/meta.ts:1`, `lib/rigs/states/booth.ts:1`): `convex/lib/site.ts` holds only `BRAND`/`FOUNDER`/`FOUNDER_ROLE`/`AGENT`/`AGENT_SURNAME` string constants — no Convex runtime import, so client components (`BookingFlow`, `EngineStage` via `rigMeta`, rig state via `lib/rigs/states/index.ts:21`) and server components alike can import it. No file under `convex/` imports `lib/ming-plan-flows`, `lib/rigs/meta`, `lib/rigs/states/booth` or `lib/content`, so the `@/convex/lib/site` direction never cycles back into Convex evaluation. `app/book/page.tsx:15` keeps the label key `host`, which `lib/rigs/states/booth.ts` still references via `labels: ["host"]`.
- `lib/content.ts`: `AGENT` was already imported (`lib/content.ts:1`); converting `booking.host.title` from a plain string to a `` `${AGENT} on the call. A human follow-up.` `` template literal (`lib/content.ts:1120`) is type-identical (`string`). All other converted strings were already template literals; the consent line (`lib/content.ts:1151` region) is byte-identical.
- Emails + calendar: `MeetingConfirmed.tsx:54,60`, `MeetingInvite.tsx:32,39`, `MeetingNotification.tsx:58`, `app/api/meetings/route.ts:128` — all removals are pure deletions of the `, our SI…` clause; surrounding grammar stays intact (verified by reading each hunk).

## Prompt behaviour (verified against both dry-runs)

- `convex/lib/tavus.ts:87` role line and `:105` greeting match D-04 exactly. The claim "the opening disclosure has already said what you are" holds for BOTH channels: `scripts/tavus-pal.mjs` builds one shared `authored` object, and both `--dry-run` outputs (meet and `--outbound`) emit identical `"disclosure_type": "always"`, `verbal_disclosure` ("…I'm Ming, the SI host…not a person.") and `visual_disclosure`. No contradiction: the per-call "say it again only if asked" is scoped to unprompted restatement, while the PAL hard rule (`tavus-pal.mjs:221`), `honest_ai_disclosure` guardrail (`:497`), hotwords (`:295`) and KB if-asked answers all still require the full SI disclosure when asked.
- `scripts/tavus-pal.mjs`: `git diff` shows exactly 1 insertion / 1 deletion at line 172 (removes "SI", "(Super Intelligence)", "SI"; "the Solutions Architect who hosts intro calls" and "embedded video room" remain per D-04). Nothing else moved.

## Tests

- `convex/meetings.test.ts`: only the two D-06 assertions deleted; grep confirms no remaining `SI Solutions Architect` / `SI host` / `SI video host` pin anywhere in `convex/meetings.test.ts`, `convex/lib/tavus.ts`, emails, `lib/`, `app/book`, `BookingFlow`, calendar route, or snapshots. Nothing re-pinned (remaining asserts use behaviour pins: "You are Ming", "two years", "this call is transcribed").

## Variant sweep (c) missed restatements: NONE

Every remaining `\bSI\b` / `Super Intelligence` hit near Ming/host/agent/assistant/architect/avatar/voice/powered/built-on falls in (a) kept per D-02/D-03/D-14 (`MingRoom.tsx:1482,1487,1616,1777`, `CallVisuals.tsx:93`, `legal.ts`, `tavus-pal.mjs:221,295,342,343,497`, `00-ming-brief.md:1,9,64`, `05:48`, `08:13`, `18:152`, `01:27`, `03`, `27:7`, `MemberStudio.tsx:19,417`, guide frontmatter + `:19`, `llms.txt/route.ts:51`, `lib/content.ts:1114` flagged SEO description, `notify/route.ts:76`, `call-visuals.test.ts:28`) or (b) product/industry copy (`SI coding agents`, `SI and Web3 software`, KanbanOS/SI agents) and internal ops prose (`MEETINGS-SETUP.md` describing "Ming's SI disclosure"). Zero (c) hits.

## Info

### IN-01: Doubled "call … call" after subject deletion

**File:** `docs/ming/06-faq-and-objections.md:77`
**Issue:** "On the call itself: the call is transcribed so Ove can follow up, …" — deleting the "Ming is an SI host," subject leaves the prepositional phrase and the main clause both anchored on "the call".
**Fix:** `On the call itself: it is transcribed so Ove can follow up, video is not recorded, and the transcript goes to Ove at Spectrum Web Co.` (KB-doc wording only; optional.)

---

_Reviewed: 2026-10-14_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
