---
phase: 44-just-ming-drop-the-repeated-si-host-phrasing
verified: 2026-10-15T04:59:24Z
status: human_needed
score: 8/8 code truths verified; WORD-03 satisfied on 2026-10-14 (operator)
covered_files:
  - .planning/phases/aimee-44-just-ming-drop-the-repeated-si-host-phrasing/aimee-44-01-PLAN.md
  - .planning/phases/aimee-44-just-ming-drop-the-repeated-si-host-phrasing/aimee-44-01-SUMMARY.md
  - .planning/phases/aimee-44-just-ming-drop-the-repeated-si-host-phrasing/aimee-44-02-PLAN.md
  - .planning/phases/aimee-44-just-ming-drop-the-repeated-si-host-phrasing/aimee-44-02-SUMMARY.md
  - .planning/phases/aimee-44-just-ming-drop-the-repeated-si-host-phrasing/aimee-44-03-PLAN.md
  - .planning/phases/aimee-44-just-ming-drop-the-repeated-si-host-phrasing/aimee-44-03-SUMMARY.md
  - .planning/phases/aimee-44-just-ming-drop-the-repeated-si-host-phrasing/aimee-44-04-PLAN.md
  - .planning/phases/aimee-44-just-ming-drop-the-repeated-si-host-phrasing/aimee-44-04-SUMMARY.md
  - .planning/phases/aimee-44-just-ming-drop-the-repeated-si-host-phrasing/aimee-44-05-PLAN.md
  - .planning/phases/aimee-44-just-ming-drop-the-repeated-si-host-phrasing/aimee-44-05-SUMMARY.md
  - .planning/phases/aimee-44-just-ming-drop-the-repeated-si-host-phrasing/aimee-44-06-PLAN.md
  - .planning/phases/aimee-44-just-ming-drop-the-repeated-si-host-phrasing/aimee-44-06-SUMMARY.md
  - .planning/phases/aimee-44-just-ming-drop-the-repeated-si-host-phrasing/aimee-44-CONTEXT.md
  - components/draft/MingRoom.tsx
  - lib/content.ts
covered_digest: "v3:sha256:88d1b872714a81375a6c230b0e8a5762a7cec13300e7bba39c09bdc9700613e7"
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: human_needed
  previous_score: 8/8 code truths verified; WORD-03 satisfied on 2026-10-14 (operator)
  gaps_closed: []
  gaps_remaining: []
  regressions: []
human_verification:
  - test: "On a live intro call (phase 40 session), listen to Ming's opening: the Tavus spoken disclosure plays first, then her greeting"
    expected: "The spoken disclosure says she is an SI host and not a person (the transcription notice is in the on-screen disclosure and in her greeting); the greeting then opens 'I'm Ming' with no title, gives the transcription heads-up, and she says what she is again only if asked (without sounding evasive when asked)"
    why_human: "Ming's actual spoken behaviour on a live call cannot be verified by any agent; only the owner grading the phase 40 live session can hear whether the disclosure-before-greeting order lands and whether the per-call 'introduce yourself as just Ming' instruction sounds natural"
  - test: "Decide on the surfaces kept and flagged under D-14: the `/book` meta description (`lib/content.ts:1114`, still 'Our SI Solutions Architect host takes the brief') and the guide's frontmatter (`content/guides/ai-hosted-intro-call.md:2-3,7`, still 'SI-hosted'/'SI host')"
    expected: "Owner confirms keep (share previews and metadata reach people with no disclaimer in view) or asks for a follow-up edit"
    why_human: "Deliberate scope decision reserved to the owner in CONTEXT D-14; no agent can make it"
---

# Phase 44: Just Ming — Drop the Repeated SI Host Phrasing Verification Report

**Phase Goal:** Ming is just "Ming" everywhere except the disclaimers: the site, emails, calendar invite, per-call greeting, PAL prompt and knowledge base stop restating that she is an SI host, while every disclosure surface stays exactly as it is
**Verified:** 2026-10-15
**Status:** human_needed (all 8 code truths verified; WORD-03 satisfied by the 2026-10-14 re-provisioning. The floating build-plan board at HEAD 084577d plus the working-tree review fixes (emphasis 4s timer, Show-build-plan focus move, genui stale guard, distinct both-mode aria labels, dead-ternary removal) reintroduce no SI-host phrasing. The 2 remaining items need a human — the live-call grading owned by the phase 40 session and the D-14 kept-surfaces decision owned by the owner)
**Re-verification:** Yes — refresh after the floating build-plan board commit moved `components/draft/MingRoom.tsx`. Code truths re-checked on the working tree over HEAD 084577d; no product code edited by this verifier.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | Visitor-facing site/UI copy no longer restates the host claim | ✓ VERIFIED | Carried from 2026-10-14 verification (BookingFlow.tsx hint, book page label, rig meta/state, plan-flows desc, content.ts spots). Board commit touches none of these files (`git show 084577d --stat`: only `components/draft/MingRoom.tsx` product-side); residual guard below confirms zero hits in any edited visitor surface |
| 2 | Emails, calendar description and fixture no longer restate it | ✓ VERIFIED | Carried from 2026-10-14 verification. Board commit touches no email, route, or fixture file; residual guard confirms zero hits there |
| 3 | What Ming says: greeting opens "I'm Ming", per-call context says just-Ming, PAL identity paragraph trimmed, budgets hold | ✓ VERIFIED | Carried from 2026-10-14 verification (`convex/lib/tavus.ts`, `scripts/tavus-pal.mjs:172`). Board commit touches neither file; Tavus re-provisioning is out of scope for the board (ROADMAP phase 46: no re-provision) |
| 4 | Knowledge base says Ming; the 'if asked' answers and the 00 H1 are untouched | ✓ VERIFIED | Carried from 2026-10-14 verification. Residual guard still hits only `docs/ming/05-engagement-model-and-boundaries.md:48` and `docs/ming/18-how-to-probe-by-customer-type.md:152` (the locked if-asked answers) — no new KB hits |
| 5 | Every disclaimer is unchanged word for word; the room name tag is unchanged | ✓ VERIFIED | Re-checked on the working tree over HEAD 084577d: pre-join notice now at `components/draft/MingRoom.tsx:1836` (`{AGENT} is an SI (Super Intelligence) host, not a person. The call is transcribed …`, +6 from :1830 via the review-fix timer effect, wording byte-identical vs HEAD); name tag now at `:1536,:1541,:1675` (`{AGENT} · SI Solutions Architect`, wording identical); consent line `lib/content.ts:1151` byte-identical (`I understand the call is hosted by an SI video agent (powered by Tavus) and transcribed, and I agree to the Privacy Policy.`); `git diff 0df777d HEAD -- lib/content.ts` is empty (0 lines) |
| 6 | Tests: only the two wording-pinning assertions deleted, nothing re-pinned, no new wording test | ✓ VERIFIED | Carried from 2026-10-14 verification. Per assignment the orchestrator ran `npm test`: 87 files, 1422 tests, exit 0. This verifier ran no test command. This verifier ran no test command |
| 7 | No new dependency and no provider call or secret added | ✓ VERIFIED | Carried from 2026-10-14 verification. Board commit adds no dependency relevant to this phase's files; no secret or provider-call change in `MingRoom.tsx`/`content.ts` |
| 8 | Residual-phrase guard hits only kept files | ✓ VERIFIED | Re-run at HEAD 084577d: `git grep -n -i -E "SI host|SI video host|SI Solutions Architect host|SI-hosted|SI Solutions Architect powered|SI \(Super Intelligence\) host" -- . ':!.planning'` returns hits solely in: `lib/legal.ts` (disclaimers), `MingRoom.tsx:1836` (pre-join notice), `tavus-pal.mjs:295,342,343` (hotwords + both disclosures), `05:48` + `18:152` (if-asked answers), guide frontmatter `:2,3,7` + `:19` (kept/flagged per D-14), `lib/content.ts:1114` (flagged `booking.seo.description` per D-14). Zero hits in any edited visitor surface, email, greeting, prompt paragraph or KB greeting. Added-lines checks on the board commit (`git show 084577d -- components/draft/MingRoom.tsx | grep "^+" | grep -i -E <same pattern>`) and on the working-tree review fixes (`git diff HEAD -- components/draft/MingRoom.tsx components/draft/BuildPlanBoard.tsx lib/build-plan-board-ui.test.ts | grep "^+" | grep -i -E <same pattern>`) both return rc=1 (no added SI-host line) |

**Score:** 8/8 code truths verified (0 present, behavior-unverified)

### WORD-03 (operator step — satisfied 2026-10-14)

Unchanged from the 2026-10-14 verification: both PALs updated in place after PR #33 merged and production deployment `dpl_HGG3DaSSLzk3QmKoxvPRtRTQyrfF` was READY; meet `p3d4964b89c3` and voice `p59f24f7ac73` prompts carry the just-Ming wording under budget with disclosures unchanged; 38 documents ready; both `--check` commands exit 0. The board commit does not re-provision Tavus (out of scope by design). Recorded in `aimee-44-06-SUMMARY.md`.

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| Group A files (`lib/content.ts`, `BookingFlow.tsx`, `app/book/page.tsx`, `lib/rigs/meta.ts`, `lib/rigs/states/booth.ts`, `lib/ming-plan-flows.ts`) | D-04 after-text | ✓ VERIFIED | Truth 1; `lib/content.ts` diff since phase-44 merge is empty — board did not touch it |
| Group B files (3 emails, `app/api/meetings/route.ts`, `scripts/render-emails.tsx`) | D-04 after-text | ✓ VERIFIED | Truth 2; untouched by board commit |
| Group C files (guide body, blog, README) | D-04 after-text | ✓ VERIFIED | Carried; guide frontmatter keeps per D-14 confirmed present |
| `convex/lib/tavus.ts` greeting + `callContext` | "I'm Ming" + just-Ming role line | ✓ VERIFIED | Truth 3; untouched by board commit |
| `scripts/tavus-pal.mjs:172` identity paragraph | Descriptors removed, trailer kept | ✓ VERIFIED | Truth 3; untouched by board commit |
| `convex/meetings.test.ts` | 2 deletions, 0 additions | ✓ VERIFIED | Truth 6; orchestrator-reported suite green (87 files / 1422 tests) |
| Group E files (`00`, `06`, `13-17`, `26`, `README`) | D-04 after-text | ✓ VERIFIED | Truth 4 |
| D-02/D-03 kept files | byte-identical wording | ✓ VERIFIED | Truth 5; line numbers shifted in MingRoom.tsx only (±50 lines from board insertions), wording identical |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `app/book/page.tsx` label key `host` | `lib/rigs/states/booth.ts` label `"host"` | shared `labels: ["host"]` reference | WIRED | Carried; neither file touched by board commit |
| `AGENT` imports | `@/convex/lib/site` | existing imports | WIRED | Carried; board commit does not alter these imports |
| `callContext` role line | both channels | shared `callContext` | WIRED | Carried |
| `mailMeeting` consent gate | all visitor mail/calendar | `app/api/meetings/route.ts:40-43` | WIRED | Carried; consent line `lib/content.ts:1151` confirmed byte-identical |
| Edited KB docs | live calls | WORD-03 recrawl | WIRED | Carried; board adds no KB or PAL change |
| Floating board overlays | room stage | `useFloatingBoard` + `buildPlanScene` in `MingRoom.tsx` | WIRED (no copy impact) | Board renders catalogue plan lines beside Ming; added-lines grep proves it introduces no SI-host phrasing and it does not touch the pre-join notice, name tag, or consent paths |

### Data-Flow Trace (Level 4)

Not applicable beyond the consent-gate link above: this phase edits static copy strings, not data flows. The board commit adds stage overlays driven by catalogue plan data; none of those values flow into the locked disclaimer/name-tag/consent strings, whose literals were confirmed byte-identical above.

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Residual guard hits only kept files | `git grep -n -i -E <phase-44 pattern> -- . ':!.planning'` | Hits solely in D-02/D-03/D-14 files (list in Truth 8) | ✓ PASS |
| Review fixes add no SI-host line | `git diff HEAD -- MingRoom.tsx BuildPlanBoard.tsx build-plan-board-ui.test.ts | grep ^+ | grep -i -E <pattern>` | rc=1, no matches | ✓ PASS |
| Board adds no SI-host line | `git show 084577d -- components/draft/MingRoom.tsx \| grep "^+" \| grep -i -E <pattern>` | rc=1, no matches | ✓ PASS |
| Name tag unchanged | `grep -n "SI Solutions Architect" components/draft/MingRoom.tsx` | `:1536,:1541,:1675`, wording identical vs HEAD (`:1530,:1535,:1669`) | ✓ PASS |
| Consent line unchanged | `grep -n "I understand the call is hosted" lib/content.ts` + empty diff since phase-44 merge | `:1151`, byte-identical | ✓ PASS |
| Live spoken order/disclosure | — | Cannot be exercised without a live Tavus call | ? SKIP → human verification item 1 |

Per the assignment, `npm test` / `lint` / `build` / formatters were NOT run by this verifier; the orchestrator-reported evidence is 87 files / 1422 tests, exit 0.

### Probe Execution

No `scripts/*/tests/probe-*.sh` probes declared for this phase. The applicable checks (residual guard, added-lines grep, name-tag/consent reads) were run directly and recorded above.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| WORD-01 | plans 01-03, 05 | Visitor copy says "Ming"; disclaimers word for word; kept metadata flagged | ✓ SATISFIED | Truths 1, 2, 5, 8 re-checked on the working tree over HEAD 084577d; D-14 keeps confirmed present and carried as human verification item 2 |
| WORD-02 | plans 04-05 | Greeting/context/prompt/KB say Ming; person-answer untouched; budgets + gates | ✓ SATISFIED | Truths 3, 4, 6, 7 carried; board touches none of these files |
| WORD-03 | plan 06 (operator) | Re-provision both PALs + recrawl after merge/deploy; `--check` 0, docs ready | ✓ SATISFIED | Unchanged 2026-10-14 record; board explicitly does not re-provision |

### Anti-Patterns Found

None introduced by the board commit in this phase's scope. The board diff in `MingRoom.tsx` adds overlay state (`genuiNotice`), scene grounding, and panel slots; no `TODO`/`FIXME`/`XXX`/`HACK`, placeholder copy, or hardcoded host string on any added line (proven by the added-lines grep returning empty).

### Human Verification Required

### 1. Live-call wording grade (phase 40 session)

**Test:** On a live intro call, listen to Ming's opening: the Tavus spoken disclosure plays first, then her greeting
**Expected:** The spoken disclosure says she is an SI host and not a person, and the on-screen disclosure and her greeting say the call is transcribed; the greeting then opens "I'm Ming" with no title, gives the transcription heads-up, and she says what she is again only if asked (without sounding evasive when asked)
**Why human:** Ming's actual spoken behaviour on a live call cannot be verified by any agent; only the owner grading the phase 40 live session (after WORD-03, so the new prompt is live) can hear whether the disclosure-before-greeting order lands and whether the just-Ming instruction sounds natural

### 2. D-14 kept-surfaces decision

**Test:** Decide on the surfaces kept and flagged under D-14: the `/book` meta description (`lib/content.ts:1114`, still "Our SI Solutions Architect host takes the brief") and the guide's frontmatter (`content/guides/ai-hosted-intro-call.md:2-3,7`, still "SI-hosted"/"SI host")
**Expected:** Owner confirms keep (share previews and metadata reach people with no disclaimer in view) or asks for a follow-up edit
**Why human:** Deliberate scope decision reserved to the owner in CONTEXT D-14; no agent can make it

### Gaps Summary

No code gaps. All 8 code truths hold on the working tree over HEAD 084577d: the floating build-plan board plus the review fixes shift `MingRoom.tsx` line numbers but change none of the locked wording — the pre-join notice, the "Ming · SI Solutions Architect" name tag, and the booking consent line are byte-identical, and the board's added lines contain no SI-host phrasing. WORD-03 stands satisfied. The status reads `human_needed` solely for the two items above, both of which by design only a human (the owner) can close.

---
_Verified: 2026-10-15_
_Verifier: Claude (gsd-verifier)_
