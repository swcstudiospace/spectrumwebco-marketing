---
phase: aimee-44-just-ming-drop-the-repeated-si-host-phrasing
reviewed: 2026-11-26T00:00:00Z
depth: standard
files_reviewed: 27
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
  - lib/llms.ts
  - lib/ming-plan-flows.ts
  - lib/rigs/meta.ts
  - lib/rigs/states/booth.ts
  - scripts/render-emails.tsx
  - scripts/tavus-pal.mjs
findings:
  critical: 0
  warning: 0
  info: 2
  total: 2
status: issues_found
---

# Phase 44: Code Review Report

**Reviewed:** 2026-11-26 (HEAD `220ce92`)
**Depth:** standard
**Files Reviewed:** 27 (26 SUMMARY key-files across plans 01–05 + `lib/llms.ts`, changed by the 2026-11-19 D-14 soften commit `1c5da69` and squarely in the assignment's D-14 scope line)
**Status:** issues_found (2 info items only; no blockers). Supersedes the stale 2026-10-14 review; its single `IN-01` is fixed at HEAD (verified below).

## Summary

Re-verified all phase-44 wording changes at HEAD against the plans, summaries, and `aimee-44-CONTEXT.md` (D-02 keep-list, D-04 inventory, D-14). WORD-01/02 wording is exactly as planned: every Group A–E after-text is present, the residual-phrase guard returns hits only on kept surfaces, and every D-02 disclaimer is byte-exact. The 2026-11-19 soften decision (owner, landed in #265) supersedes D-14's original "keep share previews" default: share previews/titles now name Ming while disclosures stay exact — verified line by line below. Two post-phase commits touch scope (`1c5da69` soften, `122628a` PAL pagination/check hardening); neither reintroduces a restated SI-host phrase (guard re-run after both). No critical or warning defects found. Verification status itself is **stale** per `gsd-tools` (4 moved files: `app/api/meetings/route.ts`, `components/booking/BookingFlow.tsx`, `docs/ming/README.md`, `scripts/tavus-pal.mjs`); three of the four diff empty against `1c5da69` and the fourth's later changes touch none of the phase-44 lines — so the staleness is digest drift, not wording drift. WORD-03 live state and live greeting grade remain owner items (not defects; not passed).

## Correctness (traced at HEAD)

- **Group A** — `lib/content.ts:210` "nothing said on an intro call", `:230` "${AGENT} joins on time … ${AGENT} never quotes", `:1244` "${AGENT} takes the call, and Ove follows up personally"; `components/booking/BookingFlow.tsx:343` "Hosted by {AGENT}. She joins…"; `app/book/page.tsx:15` `${AGENT} · Embedded video room` with the `host` key intact (cross-checked `lib/rigs/states/booth.ts:39,46` `labels: ["host"]`); `lib/rigs/meta.ts:37` spec chip `[AGENT, …]`; `lib/rigs/states/booth.ts:41` `` `Meet ${AGENT}` ``; `lib/ming-plan-flows.ts:13` `${AGENT} meets the visitor…` with the step label `"3. SI video meeting"` kept per D-02/D-11 (the only covered-file residual, see variant sweep). `lib/content.ts:1264` `booking.host.title` is the `` `${AGENT}` `` template literal; the eyebrow `"Your host"` is generic host copy, not SI-host phrasing.
- **Group B** — `emails/MeetingConfirmed.tsx:54` Host value `AGENT`, `:60` "hosted by {AGENT} in the embedded video room"; `emails/MeetingInvite.tsx:26,32,39,44` Ming-only; `emails/MeetingNotification.tsx:58` "{AGENT} joins the video room on her own"; `app/api/meetings/route.ts:147` "Hosted by ${AGENT} in the embedded video room"; `scripts/render-emails.tsx:83` "I'm Ming. What are you hoping to build?". Surrounding grammar intact in every hunk.
- **Group C** — guide body `:13` "Our intro calls are hosted by Ming Chen…"; blog `:28` "Intro calls are hosted by Ming" and `:178` "Ming joins on time…"; `README.md:188` "with Ming as the Tavus PAL." All Ming-only, no SI-host restatement.
- **Group D** — `convex/lib/tavus.ts:102` role line "You are the Solutions Architect for this call. Introduce yourself as just ${AGENT}…" and the `greeting()` opening "I'm ${AGENT}. I started at ${BRAND}…"; `scripts/tavus-pal.mjs:191` identity paragraph "the Solutions Architect who hosts intro calls for ${BRAND} … in the embedded video room on this site"; `scripts/tavus-pal.mjs:240` if-asked hard rule byte-exact. The `122628a` PAL diff (pagination, `TAVUS_API_BASE`, `--check` incomplete signalling) touches no phase-44 line; `git diff 1c5da69 HEAD -- app/api/meetings/route.ts components/booking/BookingFlow.tsx docs/ming/README.md` is empty, so the verifier's "moved files" are digest drift only.
- **Group E** — `docs/ming/00-ming-brief.md:5` "the Solutions Architect who hosts intro calls" with the "Ming is an SI video host built on Tavus." sentence deleted; `:1` H1 and `:9`/`:64` if-asked answers kept per D-02/D-03; `docs/ming/06-faq-and-objections.md:45` "Ming joins on time", `:77` "the conversation is transcribed so Ove can follow up" (stale `IN-01` doubled "call … call" is fixed at HEAD); `docs/ming/13`–`17` line-13 greetings all "Ming: Hi, I'm Ming. I'm here on behalf of Ove Govender…"; `docs/ming/26-meeting-invites.md:17` "names the topic, Ming, the embedded video room"; `docs/ming/README.md:5` "the Solutions Architect on Tavus".
- **Tests (D-06)** — `convex/meetings.test.ts` carries no re-pinned wording (`git grep -n "SI Solutions Architect for this call"` = 0; remaining `SI` hits at `:180,184,188,189` are env-var names `SITE_…`/`HINDSIGHT_…`). Behaviour pins retained (`:222` "this call is transcribed").
- **AGENT imports are safe** — `convex/lib/site.ts` is 5 lines of string constants (`BRAND`/`FOUNDER`/`FOUNDER_ROLE`/`AGENT`/`AGENT_SURNAME`), read in full. New `lib/llms.ts:1` import (`../convex/lib/site`, matching `lib/content.ts:1` style) is the same constants-only direction as the existing `@/convex/lib/site` imports; no `convex/` file imports `lib/`, so no cycle and no server/client boundary break. `app/llms.txt/route.ts` delegates to `llmsIndex()` in `lib/llms.ts`, so the new constant flows to the live `/llms.txt` surface without further wiring.

## D-14 scope line (assignment requirement)

D-14 originally kept share previews/metadata that reach people with no disclaimer in view (`booking.seo.description`, guide frontmatter, `app/llms.txt/route.ts`) and flagged them. The owner chose "soften" on 2026-11-19 and #265 (`1c5da69`) implemented it. Verified at HEAD:

- **Share previews/titles name Ming** — `lib/content.ts:1259` `` `Book an intro call … ${AGENT}, our Solutions Architect, takes the brief …` ``; `content/guides/ai-hosted-intro-call.md:2` title "…with Ming", `:3` description "…with Ming, how she works…", `:7` `seo_title` "…with Ming"; `lib/llms.ts:35` "…hosted by ${AGENT}, our Solutions Architect (an SI video agent powered by Tavus)…".
- **Disclosures stay exact** — consent `lib/content.ts:1296` "hosted by an SI video agent (powered by Tavus)" unchanged; PAL `scripts/tavus-pal.mjs:360–362` `disclosure_type: "always"` + `verbal_disclosure` + `visual_disclosure` unchanged; guide `:19` disclosure paragraph unchanged ("She's an SI (Super Intelligence) host, not a person"); pre-join notice `components/draft/MingRoom.tsx:1896` unchanged; `lib/legal.ts` untouched; name tags `{AGENT} · SI Solutions Architect` present at `components/draft/MingRoom.tsx:1596,1601,1735` and `components/draft/CallVisuals.tsx:93` (templated, so a literal "Ming ·" grep misses them — verified individually).
- `lib/llms.ts:35`'s retained parenthetical "(an SI video agent powered by Tavus)" is the deliberate disclosure remnant on a no-disclaimer surface, matching the consent line's own phrasing; see IN-01.

## Variant sweep (missed restatements: NONE)

Whole-tree residual guard at HEAD (`git grep -n -i -E "SI host|SI video host|SI Solutions Architect host|SI-hosted|SI Solutions Architect powered|SI \(Super Intelligence\) host" -- . ':!.planning'`) returns only kept surfaces: `MingRoom.tsx:1896` (pre-join), guide `:19` (disclosure), `lib/legal.ts:72,90,109,233,235,266`, `lib/voice-agent.ts:54` (if-asked), `scripts/tavus-pal.mjs:314` (hotwords), `:361–362` (disclosures), `docs/ming/05:48` + `18:152` (if-asked), `docs/OWNER-ACTIONS-v2.2.md:111,124`. A covered-files-only sweep of the same family returns a single hit: the kept step label `lib/ming-plan-flows.ts:13` ("3. SI video meeting"). Kept-per-D-03 items that the guard does not match (brief H1, `00-ming-brief.md:9,64` if-asked lines, member-studio badge) are intentional stack/title copy, not visitor-facing host claims.

## Info

### IN-01: `lib/llms.ts` keeps "an SI video agent powered by Tavus" beside the new Ming name

**File:** `lib/llms.ts:35`
**Issue:** The 2026-11-19 soften renamed the llms.txt booking line to "hosted by ${AGENT}, our Solutions Architect" but left the parenthetical "(an SI video agent powered by Tavus)" intact. This is consistent with D-14 (share-preview surfaces are the ones where the SI nature stays visible) and matches the consent line's own wording, so it is not a missed restatement — but it is the only visitor-adjacent line where "Ming" and an "SI … agent" claim co-exist, and a future reader doing a WORD-01 sweep by eye may misread it.
**Fix:** No code change required. Optional: add a trailing comment referencing D-14 so the hybrid reads as deliberate (e.g. `// D-14: share-preview line names Ming; SI disclosure kept`).

### IN-02: Verification status is stale although wording is current

**File:** `.planning/milestones/v2.2-phases/aimee-44-just-ming-drop-the-repeated-si-host-phrasing/aimee-44-VERIFICATION.md` (digest)
**Issue:** `node /root/.agents/gsd-core/bin/gsd-tools.cjs query verification.status "<phase_dir>"` reports `stale`, naming `app/api/meetings/route.ts`, `components/booking/BookingFlow.tsx`, `docs/ming/README.md`, `scripts/tavus-pal.mjs` as moved. This review confirmed the drift is digest-only (empty diffs vs `1c5da69` for three files; pagination-only diff for the PAL script), i.e. the verifier's digest predates later commits that never touched phase-44 lines. Nothing here blocks reliance on the wording, but a stale VERIFICATION status can mislead downstream gates.
**Fix:** Re-run the phase verification gates at HEAD (execute-phase resume) to regenerate `VERIFICATION.md` and its digest; do not edit the report by hand.

---

_Reviewed: 2026-11-26 (HEAD 220ce92)_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
