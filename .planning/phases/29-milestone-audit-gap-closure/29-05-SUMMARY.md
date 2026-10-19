---
phase: 29-milestone-audit-gap-closure
plan: 29-05
subsystem: api
tags: [convex, draft-card, recap-email, build-plan-pdf, byte-parity, vitest]

# Dependency graph
requires:
  - phase: 29-milestone-audit-gap-closure
    provides: D-09 exact checklist copy from 29-CONTEXT.md
provides:
  - setPlan plan-switch clearing (D-06) with plan-change and same-plan tests
  - Owner recap confirmation plus catalogue-titled chosen shape (D-08 recap side)
  - plan.pdf byte-equal to the emailed PDF via shared cardUrl (D-08 PDF side)
  - CONFIRMED_MARKER Your pick: and verbatim D-09 checklist sentences (D-09 PDF side)
  - chooseShape/compare-shapes hazard verdict for the threat register
affects: [29-06-room-scene-and-checklist, verify-work, milestone-closeout]

# Actuals (#2632) — pairs with the plan's `estimate` to calibrate future estimates.
# Same estimateTokens scale (chars/4 over the realized diff), never a harness token count.
actuals:
  tokens: 5200
  tasks: 3
  commits: 3

# Tech tracking
tech-stack:
  added: []
  patterns: [destructure-free key deletion on Convex nested-object patch, served-versus-emailed byte parity via fetch stub plus route mock]

key-files:
  created: []
  modified: [convex/draft.ts, convex/draft.test.ts, lib/recap.ts, lib/recap.test.ts, emails/MeetingRecap.tsx, lib/build-plan-pdf.tsx, lib/build-plan-pdf.test.ts, app/meeting/[token]/plan.pdf/route.ts, app/meeting/[token]/plan.pdf/route.test.ts]

key-decisions:
  - "D-06: setPlan drops shapeChoice and confirmed on planId change, keeps plan-agnostic beats"
  - "D-08: recap shows You confirmed plus catalogue-titled Chosen shape; marker reads Your pick:; plan.pdf bytes equal mailed bytes"
  - "D-09: PDF checklist sentences use the exact topics-noted copy"

patterns-established:
  - "Plan-bound draft fields are cleared in setPlan with the scene planId binding as second line of defence"
  - "Byte parity is proven by mailing the fixture card through the fetch stub and comparing served bytes"

requirements-completed: [GAP-05, GAP-06]

# Coverage metadata (#1602) — one entry per shipped deliverable. Drives DETERMINISTIC UAT routing in verify-work.
coverage:
  - id: D1
    description: "Plan switch clears shapeChoice and confirmed while beats survive; same-plan setPlan keeps them"
    requirement: "GAP-05"
    verification:
      - kind: unit
        ref: "convex/draft.test.ts#drops shapeChoice and confirmed on a plan switch while beats survive"
        status: pass
      - kind: unit
        ref: "convex/draft.test.ts#keeps shapeChoice and confirmed on a same-plan setPlan"
        status: pass
    human_judgment: false
  - id: D2
    description: "Owner recap shows You confirmed text and the catalogue-titled chosen shape"
    requirement: "GAP-06"
    verification:
      - kind: unit
        ref: "lib/recap.test.ts#renders You confirmed and Chosen shape only when present"
        status: pass
    human_judgment: false
  - id: D3
    description: "PDF marker reads Your pick: and checklist lines match D-09 verbatim within the two-page budget"
    requirement: "GAP-06"
    verification:
      - kind: unit
        ref: "lib/build-plan-pdf.test.ts#sceneChecklistLine attendee wording"
        status: pass
      - kind: unit
        ref: "lib/build-plan-pdf.test.ts#scene PDF page budget"
        status: pass
    human_judgment: false
  - id: D4
    description: "Served plan.pdf bytes equal the mailed attachment bytes for the same draft"
    requirement: "GAP-05"
    verification:
      - kind: integration
        ref: "app/meeting/[token]/plan.pdf/route.test.ts#serves bytes equal to the emailed PDF for the same draft"
        status: pass
    human_judgment: false

# Metrics
duration: 14min
completed: 2026-10-12
status: complete
---

# Phase 29 Plan 05: Draft Switch Clearing, Recap Fields, PDF Parity Summary

**Plan-bound draft fields clear on a plan switch, the owner recap shows the confirmation and chosen shape, the token PDF is byte-equal to the emailed PDF, and the marker plus checklist copy match D-08/D-09 exactly.**

## Performance

- **Duration:** 14 min
- **Started:** 2026-10-12T05:28:00Z
- **Completed:** 2026-10-12T05:42:00Z
- **Tasks:** 3
- **Files modified:** 9

## Accomplishments

- `setPlan` drops `shapeChoice` and `confirmed` when the stored `planId` changes, keeping goal, constraints, candidate architecture, first slice, seen-on-screen, open question and preferences; same-plan `setPlan` keeps everything (D-06, T-29-18).
- `cardFrom` carries `confirmed` plus a `chosenShape` catalogue title derived through `shapeSpoken` of the stored planId and choice; the recap email guard chain and Details rows render "You confirmed" and "Chosen shape" (D-08 recap side, mirroring `LiveCompanionDraft` labels).
- `CONFIRMED_MARKER` reads `Your pick:` (render site fixed so no double colon) and the three `sceneChecklistLine` sentences match D-09 verbatim; the five-plan plus stress two-page guard still passes (D-08/D-09 PDF side).
- `plan.pdf` passes the mailer's `cardUrl` (origin plus `cardPath(token)`) into both the scene and fallback renders; a served-versus-emailed byte-equality test proves parity (D-08 PDF side, T-29-19).
- Verified `chooseShape` plus the `compare-shapes` route: `chooseShape` writes `planId` and `shapeChoice` atomically so the shape always matches the stored plan; no change needed (verdict below).

## Task Commits

Each task was committed atomically:

1. **Task 1: Tracer: plan switch clears the marker end to end** - `6aa13a5` (fix)
2. **Task 2: Owner recap fields, marker, and checklist sentences** - `61e668d` (fix)
3. **Task 3: plan.pdf cardUrl parity plus closing verification** - `e606e56` (fix)

**Plan metadata:** `docs(29-05)` summary commit follows below.

## Files Created/Modified

- `convex/draft.ts` - plan-change branch in `setPlan` deleting `shapeChoice`/`confirmed`
- `convex/draft.test.ts` - plan-change and same-plan pinning tests
- `lib/recap.ts` - `confirmed` plus `shapeSpoken`-derived `chosenShape` in `cardFrom`
- `lib/recap.test.ts` - props, presence/absence render, and unknown plan/choice tests
- `emails/MeetingRecap.tsx` - card type fields, extended visibility guard, two Details rows
- `lib/build-plan-pdf.tsx` - `Your pick:` marker, verbatim D-09 checklist sentences
- `lib/build-plan-pdf.test.ts` - marker and wording assertions updated
- `app/meeting/[token]/plan.pdf/route.ts` - shared `cardUrl` into scene and fallback renders
- `app/meeting/[token]/plan.pdf/route.test.ts` - served-versus-emailed byte-parity case
- `lib/mailers.tsx` - listed in the plan but needed no change: it already passes `cardUrl` and `checklistProgress` into both render branches

## Decisions Made

- D-06: clear exactly `shapeChoice` and `confirmed` on a plan switch; `openQuestion` stays per 29-CONTEXT.md (it overrides the audit's suggestion to drop it). Deletion via a copied object with `delete` on the two keys, since a Convex patch on the nested draft object replaces it.
- D-08: the card field holds the catalogue title only (`Room intake`); the email supplies the `Chosen shape` label, matching the existing label-in-email/value-in-card pattern. `shapeSpoken` returning null for an unknown plan or choice yields no label rather than a fallback string.
- D-08: kept the `CONFIRMED_MARKER` constant name (the plan's must-have artifact cites it) and changed its value to `Your pick:`, removing the literal colon at the render site.
- D-09: hard-coded `8` in the three sentences to match the CONTEXT copy verbatim instead of interpolating `checklist.total`.
- chooseShape/compare-shapes verdict: no hazard to fix. `chooseShape` patches `{ planId, shapeChoice }` in one write so the stored shape always belongs to the stored plan; the `compare-shapes` route funnels every choice through `draft:chooseShape` with the validated plan. A stale `confirmed` can only survive a direct `chooseShape` to a new plan without a preceding `setPlan`, and there the scene's `samePlan` binding plus the new-plan `setPlan` clearing (the tool path calls `swc_lookup_build_plan` first) stand behind it, exactly the two-layer defence T-29-18 describes.
- `lib/ming-build-plan-scene.ts` left unchanged: its planId binding still guards the PDF as the second line of defence.

## Exact D-09 copy for plan 29-06 (shared contract)

PDF sentences now in `sceneChecklistLine` (`lib/build-plan-pdf.tsx`), verbatim from decision 9:

- Partial: `Your draft card has notes on N of 8 discovery topics. Still to cover with Ove: <question>`
- All: `Your draft card has notes on all 8 discovery topics.`
- None: `Your draft card has no discovery notes yet. To start with: <question>`

Marker: `Your pick:`. Scene-model contract unchanged: `checklistProgress` and `DISCOVERY_CHECKLIST` exports untouched, `buildPlanScene(planId, draft)` signature and `samePlan` gating untouched, so the room fallback beats wiring in 29-06 builds on the identical model. No new files, no new env names, no new dependencies.

## Deviations from Plan

None - plan executed exactly as written, with two noted adaptations inside the plan's own scope:

- `lib/mailers.tsx` required no edit (already passes `cardUrl` and `checklistProgress` to both renders); recorded above rather than touched gratuitously.
- `Meeting["draft"]` in `lib/meetings.ts` has no `confirmed` field, so `cardFrom` reads it through a local `DraftWithConfirmation` extension with a comment flagging the follow-up (see Cross-plan needs). No sibling file was touched.

## Issues Encountered

- Mid-wave `tsc` failures located only in `app/api/sms/inbound/route.test.ts` (plan 29-02, sibling actively editing): waited two minutes and re-ran; the re-run is clean repo-wide with zero errors. Recorded under Sibling-owned failures.

## Cross-plan needs

1. **`Meeting["draft"]` should gain `confirmed?: string` in `lib/meetings.ts`** (owned by plans 29-01 and 29-03). The Convex draft already stores the field and `lib/recap.ts` reads it through a local `DraftWithConfirmation` extension; folding the field into the shared type lets the cast and its comment be removed. No behaviour change.
2. None further. `convex/meetings.ts` (`buildPlanForToken` returns `siteUrl`, consumed read-only) and `lib/discovery-checklist.ts` (`checklistProgress`, consumed read-only) needed no changes.

## Sibling-owned failures

- `npx tsc --noEmit --incremental false` at 05:39 UTC reported three syntax errors, all in `app/api/sms/inbound/route.test.ts` (plan 29-02's file, sibling mid-edit). No file of this plan was implicated. Waited two minutes and re-ran once: clean, zero errors repo-wide. No action needed.

## Verification

- Targeted: `convex/draft.test.ts`, `lib/recap.test.ts`, `lib/build-plan-pdf.test.ts`, `lib/ming-build-plan-scene.test.ts`, `app/meeting/[token]/plan.pdf/route.test.ts`, `lib/mail-build-plan-pdf.test.ts` — 6 files, 95 tests, all pass.
- `npx tsc --noEmit --incremental false` — zero errors (after the sibling-owned transient above).
- `npm run lint` — 0 errors (4 pre-existing warnings in the untracked `convex/_generated/` directory, untouched).
- Full `npm test` — 72 files, 994 tests, all pass.
- `npx esbuild convex/draft.ts --bundle --platform=browser --outfile=/dev/null` — clean, no `Could not resolve` outside `./_generated`.
- `node scripts/tavus-pal.mjs --dry-run` token checks not applicable: this plan touches no prompt or tool enum.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Plan 29-06 can rely on the exact D-09 sentences above and the unchanged scene model (`buildPlanScene` contract, `checklistProgress`/`DISCOVERY_CHECKLIST` exports).
- The room fallback beats wiring itself lives in 29-06 per the plan's key link.
- No blockers. No `TODO`, `FIXME`, or stub introduced; every new string is BANNED-guarded through the existing `buildScenePdfLines`/`draftBeats` paths (marker pushed at `build-plan-pdf.tsx:118`, checklist line at `:121`).

---
*Phase: 29-milestone-audit-gap-closure*
*Completed: 2026-10-12*
