---
phase: aimee-34-in-room-presentation-cues-and-speech-guard
plan: 3
subsystem: chapter-map-script-drift-docs
tags: [tavus, chapter-documents, drift-check, provisioning-script, convex-env, operator-docs, vitest]
requires: [aimee-34-01]
provides:
  - PalExpectation.chapterDocuments and PalLive.liveChapterDocuments with the chapter_documents drift row (ok/drift/unknown/skip)
  - Slug-id pairs from upsertPresentations and the skip-documents branch, with the TAVUS_CHAPTER_DOCUMENTS print beside Presentations
  - Meet-only --check expectation and live map derived from the single ready-docs list, no second list call
  - TAVUS_CHAPTER_DOCUMENTS blank in .env.example and carried by scripts/convex-env.mjs KEYS
  - MEETINGS-SETUP.md operator coverage (Tavus PAL section, Next block, Sydney cutover, production ids, slides note, joinRoom shape, Convex env list)
affects: [phase-38 PROV-05 check row, phase-38 PROV-06 Convex env list, aimee-34-04 harness]
actuals:
  tokens: 38000
  tasks: 3
  commits: 0
tech-stack:
  added: []
  patterns: [map-equality through the room parser, single-writer pair format, derive-ids-once from pairs, meet-only row via skip-on-both-absent]
key-files:
  created: []
  modified: [lib/tavus-drift.ts, lib/tavus-drift.test.ts, scripts/tavus-pal.mjs, scripts/convex-env.mjs, .env.example, MEETINGS-SETUP.md]
key-decisions:
  - "Outbound silence is structural: the script omits the expectation and passes a null live map for --outbound, and diffPal skips the row when both sides are absent, so the outbound check never prints a meaningless unknown row"
  - "The row compares as a map (parseChapterDocuments on the expected env string vs the live map), not as a string, so pair order never counts as drift"
  - "The live map is derived from the single ready-docs listTaggedDocuments call, keeping only ready docs whose document_name is a chapter, first occurrence winning for repeats"
  - "presentationIds is derived once from presentationPairs, so the attach config, capability length, merge, Presentations line and all five id consumers are untouched"
requirements-completed: [FIX-03]
coverage:
  - id: T1
    description: "Chapter documents drift row reports ok, drift, unknown with live value, unknown on unreadable live, and skip on both-absent"
    requirement: "FIX-03"
    verification:
      - kind: unit
        ref: "npx vitest run lib/tavus-drift.test.ts (all-ok and all-null updated for the new row in exact field order, plus five new row-state tests)"
        status: pending
    human_judgment: false
  - id: T2
    description: "Script emits slug-id pairs and the operator map line on meet provisioning, verifies the map on meet --check, stays silent on outbound/dry-run/check"
    requirement: "FIX-03"
    verification:
      - kind: unit
        ref: "npx vitest run lib/env-example.test.ts lib/tavus-pal-script.test.ts"
        status: pending
      - kind: command
        ref: "node scripts/tavus-pal.mjs --dry-run --skip-documents and --dry-run --skip-documents --outbound (exit 0, both system prompts at most 5000 tokens)"
        status: pending
    human_judgment: false
  - id: T3
    description: "Operator docs name TAVUS_CHAPTER_DOCUMENTS everywhere TAVUS_PAL_ID is explained, with the phase 38 handoff recorded"
    requirement: "FIX-03"
    verification:
      - kind: static
        ref: "grep -n TAVUS_CHAPTER_DOCUMENTS MEETINGS-SETUP.md (lines mentioning loyal-scorpion-703 present)"
        status: pending
    human_judgment: false
duration: 90min
completed: 2026-10-13
status: complete
---

# Phase 34 Plan 03: Script Map Output, Drift Row, Env Plumbing, and Docs Summary

**The provisioning script hands the operator the slug-to-id map it alone knows, --check verifies it against the live chapter documents on the meet profile only, and the docs tell the operator how to set it — all at code level, gates owned by the orchestrator.**

## Task 1: Tracer — chapter documents drift row end to end

- `lib/tavus-drift.ts`: imports `formatChapterDocuments` and `parseChapterDocuments` relatively from `../convex/lib/room` (the `lib/content.ts` style, safe for the script's `tsImport` loader since `convex/lib/room.ts` pulls `./draft`, which only carries a type import from `./recap`).
- `PalExpectation` gains optional `chapterDocuments` (the raw env string); `PalLive` gains nullable `liveChapterDocuments` (document_id to slug map).
- `chapterDocumentsRow` sits after the `documents` row in `diffPal`: unknown `(unset)` carrying the live map plus `not compared: TAVUS_CHAPTER_DOCUMENTS is not set` when the expectation is absent; unknown when the live map is null; otherwise map comparison of the parsed expected string against the live map, with the live side rendered through `formatChapterDocuments`. With neither side present the row is skipped, never unknown — this is the outbound shape, so the outbound check stays silent.
- `lib/tavus-drift.test.ts`: fixtures gain matching expectation/live values, `FIELDS` and the all-null unknown list gain `chapter_documents` in exact row order, and five new tests pin ok, order-insensitive map equality, drift, unknown-with-live-value, unknown-on-null-live, and skip-on-both-absent.

## Task 2: Script pairs, map print, check expectation, and env wiring

- `scripts/tavus-pal.mjs`: loads `../convex/lib/room.ts` and destructures `formatChapterDocuments`. `upsertPresentations` and the `--skip-documents` branch return `{ slug, id }` pairs (null ids drop out before pairing, with a string guard on the skip path); `presentationIds` is derived once via `pairs.map((pair) => pair.id)`, so the attach config, capability length, merge, `Presentations:` line and all five id consumers behave exactly as before. `document_ids` in the presentation config stays the same list of ids.
- Every meet-profile provisioning run prints `TAVUS_CHAPTER_DOCUMENTS=<value>` and `Next: npx convex env set --prod TAVUS_CHAPTER_DOCUMENTS <value>` beside `Presentations:`, outside the create-only block and gated on pairs present — never for outbound, dry-run (exits before `main`), or check (exits inside `checkDrift`).
- `checkDrift` reuses the single ready-docs `listTaggedDocuments` call for both `liveReadyDocumentNames` and the live chapter map (ready docs whose `document_name` is a chapter, first occurrence winning for repeats; null for outbound). The expectation follows the `defaultFaceId` shape: `...(env("TAVUS_CHAPTER_DOCUMENTS") && !outbound ? { chapterDocuments: ... } : {})`, keeping the exact `env("...")` literal the env-example scan reads.
- `scripts/convex-env.mjs` adds `TAVUS_CHAPTER_DOCUMENTS` to `KEYS` after `TAVUS_MEMORY`; `.env.example` gains a blank `TAVUS_CHAPTER_DOCUMENTS=` after `TAVUS_SLIDES_TRIGGER=`, which the blank-value rule requires.

## Task 3: Operator docs for the chapter map

- `MEETINGS-SETUP.md`: second `Next:` line in the create code block; `TAVUS_CHAPTER_DOCUMENTS` in the Convex-keep paragraph as the non-secret comma-separated map from the last provisioning run; the check paragraph gains the meet-only chapter documents row with the unknown-unless-exported rule (PROV-05 handoff); the Sydney cutover step gains the `--deployment loyal-scorpion-703` env-set line; production ids note the variable is unset pending phase 38; the knowledge-base section explains the printed map and its Sydney setting like `TAVUS_PAL_ID` with no-redeploy effect; the slides note gains the screen-track signal plus id-map sentence; the joinRoom paragraph gains the optional `chapterDocuments` field; the Convex env list gains the env-set line (PROV-06 handoff). No price, date, effort, team-size, client, or AI-brand wording added.

## Deviations

- **Outbound handling (plan offered two designs, first selected):** the script omits the expectation and passes a null live map for outbound, and `diffPal` skips the row when both sides are absent. The alternative (row-skipped-for-outbound inside `diffPal` via a profile flag) would have needed a signature change; the skip-on-both-absent keeps `diffPal` pure and profile-agnostic while keeping the meet env-absent case unknown with the live value per D-11.
- **Map comparison (threat T-34-08):** the row parses the expected string through `parseChapterDocuments` and compares maps key-order-insensitively rather than comparing the raw string against the rendered live map, so pair reorder never counts as drift. This additionally imports `parseChapterDocuments` alongside the plan-named `formatChapterDocuments`.
- **Edit-repair churn (no behaviour change):** three hashline range edits landed on shifted anchors (script loader duplication, `return pairs`/`return ids` overlap, swallowed `} catch (err) {`) and one test-list insert landed outside its array; each was repaired by re-reading the region raw and re-issuing, and the final full diff of all six files was re-reviewed hunk by hunk. No display ellipsis was written into any file.
- **No commits:** per the executor contract the orchestrator owns commits and gates; all work sits uncommitted in the six plan files. Sibling modifications in the tree (`components/draft/MingRoom.tsx`, `lib/room-events.ts`, `lib/room-events.test.ts`, `aimee-34-02-SUMMARY.md`) belong to the parallel plan-02 executor and were not touched.

- **Review fixes (WR-01):** `checkDrift` builds the live chapter map on `Object.create(null)` like `parseChapterDocuments`, so a `__proto__` document id stays an own entry instead of vanishing through the prototype setter. No new test: the builder is inline in `checkDrift` (unreachable from unit tests without a source-text scan, which test conventions forbid), and the drift side already reads own-properties only.

## Verify commands for the orchestrator

- `npx vitest run lib/tavus-drift.test.ts`
- `npx vitest run lib/env-example.test.ts lib/tavus-pal-script.test.ts`
- `node scripts/tavus-pal.mjs --dry-run --skip-documents`
- `node scripts/tavus-pal.mjs --dry-run --skip-documents --outbound`
- `grep -n "TAVUS_CHAPTER_DOCUMENTS" MEETINGS-SETUP.md`
- Gates owned by the orchestrator: `npx tsc --noEmit -p .`, lint, full suite, build.
