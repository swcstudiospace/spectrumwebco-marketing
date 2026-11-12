---
phase: aimee-37-voice-consent-payload-and-pre-provisioning-gate
plan: 1
subsystem: voice-consent
tags: [tavus, tool-delivery, voice-followup, drift-check, vitest, docs]
requires: []
provides:
  - render-to-route proof that the authored consent template delivers native true through the voice route
  - tools.<name>.types drift row comparing declared parameter types in scripts/tavus-pal.mjs --check
  - corrected FIX-01 wording in REQUIREMENTS.md, ROADMAP.md and MEETINGS-SETUP.md
affects: [aimee-37-02 pre-provisioning gate shares MEETINGS-SETUP.md, phase 38 PROV-05 --check runs rely on the types row shape]
actuals:
  tokens: 16000
  tasks: 3
  commits: 0
tech-stack:
  added: []
  patterns: [test-local exact-placeholder renderer, AST-evaluated authored tool fixture, declared name:type pair drift comparison, unknown-never-drift]
key-files:
  created: []
  modified: [app/api/tavus/tools/voice-followup/route.test.ts, lib/tavus-drift.ts, lib/tavus-drift.test.ts, .planning/REQUIREMENTS.md, .planning/ROADMAP.md, MEETINGS-SETUP.md]
key-decisions:
  - "An extra live property without a string type makes the types row unknown per the D-08 literal reading, while missing and extra names stay on the parameters row so one rename drifts once"
  - "The types row compares only authored names the live payload carries, leaving missing and extra names to the parameters row"
  - "MEETINGS-SETUP.md check sentence extended minimally with the declared parameter types, keeping the existing unknown-never-drift style"
requirements-completed: [FIX-01]
coverage:
  - id: T1
    description: "Authored body_template rendered by the documented exact-placeholder rule reaches voice:startVoice on native true and is refused with reason consent on rendered string, missing and false consent"
    requirement: "FIX-01"
    verification:
      - kind: unit
        ref: "npx vitest run app/api/tavus/tools/voice-followup/route.test.ts (shared authoredVoiceTool helper, test-local renderer, one accept case and five refusal cases, pinning assertions unchanged)"
        status: not-run
    human_judgment: false
  - id: T2
    description: "Sixth tools.<name>.types drift row flags a live re-typing, reports untyped live properties unknown, and stays ok for parameterless tools"
    requirement: "FIX-01"
    verification:
      - kind: unit
        ref: "npx vitest run lib/tavus-drift.test.ts (types entries in FIELDS and the unknown list, re-type drift, untyped unknown, rename-once, parameterless ok)"
        status: not-run
    human_judgment: false
  - id: T3
    description: "FIX-01 parentheticals corrected in REQUIREMENTS.md and ROADMAP.md; MEETINGS-SETUP.md names declared parameter types and documents the exact-placeholder rule with the tool-delivery link"
    requirement: "FIX-01"
    verification:
      - kind: script-scan
        ref: "grep -F 'Tavus renders as the argument' .planning/REQUIREMENTS.md .planning/ROADMAP.md; grep -F 'llm-tool-delivery' MEETINGS-SETUP.md"
        status: not-run
    human_judgment: false
duration: 60min
completed: 2026-10-13
status: complete
---

# Phase 37 Plan 01: Voice Consent Payload Proof and Types Gate Summary

FIX-01 is proven at code level without touching the payload: the authored `consent: "{consent}"`
template renders to native `true` through the documented Tavus exact-placeholder rule, the route
forwards that and refuses everything else, `--check` now notices a live re-typing of a parameter,
and the planning wording matches the template. `scripts/tavus-pal.mjs`, the voice route,
`readToolBody` and `convex/voice.ts` are unchanged per D-04 and D-05.

## Changes

- `app/api/tavus/tools/voice-followup/route.test.ts`: lifted the inline AST evaluation into a
  describe-local `authoredVoiceTool()` helper shared by the pinning test and the new cases;
  added a test-local `renderTemplate` implementing the documented rule (exact placeholder keeps
  the native value, embedded placeholder becomes `String(value)`, non-strings pass through,
  `dropMissing` controls verbatim versus dropped output); one accept case posts the rendered
  native-`true` body and asserts `voice:startVoice` plus the `voiceReady` reply; five refusal
  cases (`"true"`, `false`, `"yes"`, missing-verbatim, missing-dropped) assert reason `consent`
  with no `convexCall`. No import added; pinning assertions byte-identical.
- `lib/tavus-drift.ts`: sixth per-tool row `tools.<name>.types` after `required`, built only from
  the existing `compare`/`unknown`/`set`/`show`/`isStringList` helpers plus a new `declaredType`
  narrowing reader (no new compare helper). Compares sorted `name:type` pairs for authored
  properties with a string type (boolean and array alike) restricted to authored names the live
  payload carries; unknown when live properties are unreadable or any live property lacks a
  string type; ok `(none)`/`(none)` when neither side declares a typed parameter. Comparison
  comments updated (declared types named, six rows).
- `lib/tavus-drift.test.ts`: `types` entries added after each `.required` in `FIELDS` and in the
  missing-field unknown list (so `liveTools: null` yields unknown types rows); new cases for
  re-type drift, untyped-property unknown with `hasDrift` false, rename drifting only the
  parameters row, and a parameterless `swc_readback`-shaped tool staying ok.
- `.planning/REQUIREMENTS.md:19`, `.planning/ROADMAP.md:137`: FIX-01 parentheticals replaced
  with the D-07 correction (template carries `consent` only as the exact placeholder, which
  Tavus renders as the argument's native boolean).
- `MEETINGS-SETUP.md`: per-tool check sentence extended with the declared parameter types;
  voice paragraph states the documented exact-placeholder rule with the tool-delivery docs URL
  and a pointer to the new render-to-route cases; the live-delivery-unproven statement kept.

## Deviations from Plan

None in scope. Two in-execution repairs, both verified by raw re-reads:

1. A gap-insert with invalid syntax left a literal `PUT 133.<133:` line in `lib/tavus-drift.ts`;
   removed immediately, helper placement verified intact.
2. A spacing edit duplicated one `it(` line in `lib/tavus-drift.test.ts` and left a 3-space
   indent on another; duplicate removed, indent fixed, both regions verified intact.

Decision (within D-08 discretion, planner gotcha 2): an extra live property without a string
type makes the row unknown, per the D-08 literal "a live property"; missing/extra names stay
exclusively on the parameters row, pinned by the rename test.

## Verification

Per the executor contract no gates were run here; the orchestrator runs them. Plan verify
commands for the orchestrator:

- `npx vitest run app/api/tavus/tools/voice-followup/route.test.ts`
- `npx vitest run lib/tavus-drift.test.ts`
- `grep -F 'Tavus renders as the argument' .planning/REQUIREMENTS.md .planning/ROADMAP.md`
- `grep -F 'llm-tool-delivery' MEETINGS-SETUP.md`

Phase 34 `TAVUS_CHAPTER_DOCUMENTS` drift row and phase 36 SMS notes in MEETINGS-SETUP.md were
not touched; the types row sits beside the existing rows in the same style. Only the plan's
six files plus this summary were edited.
