---
phase: 22-meeting-link-contract-and-build-plan-scene-model
verified: 2026-10-11T22:10:00Z
status: passed
score: 5/5 must-haves verified
covered_files:
  - .planning/phases/22-meeting-link-contract-and-build-plan-scene-model/22-01-PLAN.md
  - .planning/phases/22-meeting-link-contract-and-build-plan-scene-model/22-01-SUMMARY.md
  - .planning/phases/22-meeting-link-contract-and-build-plan-scene-model/22-02-PLAN.md
  - .planning/phases/22-meeting-link-contract-and-build-plan-scene-model/22-02-SUMMARY.md
  - app/api/meetings/route.ts
  - app/api/tavus/tools/send-resource/route.test.ts
  - convex/draft.test.ts
  - convex/draft.ts
  - convex/lib/draft.ts
  - convex/schema.ts
  - lib/build-plan-pdf.test.ts
  - lib/discovery-checklist.test.ts
  - lib/discovery-checklist.ts
  - lib/discovery-prompts.ts
  - lib/ming-build-plan-scene.test.ts
  - lib/ming-build-plan-scene.ts
  - lib/recap.test.ts
  - lib/resource-email.test.ts
  - lib/sms.test.ts
covered_digest: "v3:sha256:6f70b5a77b6819d31b9454933ffda5728fb51ddf4ce5bd27a9038472300dbced"
behavior_unverified: 0
overrides_applied: 0
---

# Phase 22: Meeting Link Contract and Build Plan Scene Model Verification Report

**Phase Goal:** Every attendee link is `https://<site>/meeting/<cardToken>` (booking response, confirmation and invite emails, resource and card-link emails, SMS, ICS, PDF), the plural `/meetings/<token>` keeps working, and a single typed, BANNED-guarded Build Plan scene model plus discovery checklist exists for the room, the PDF and the recap to consume.
**Verified:** 2026-10-11T22:10:00Z
**Status:** passed
**Re-verification:** No — initial verification

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
| --- | --- | ------ | -------- |
| 1 | `cardPath()` returns `/meeting/<token>`; booking, notify, send-resource, mailers, SMS and ICS build links through it; `/meetings/<token>` still renders; robots keeps both disallowed; every test asserting `/meetings/` card links is updated | ✓ VERIFIED | `convex/lib/draft.ts:107-109` returns `` `/meeting/${token}` ``. All three `cardPath` importers build through it: `app/api/meetings/route.ts:185`, `app/api/meetings/notify/route.ts:31`, `send-resource/route.ts:50-53` (`cardUrlFor`). Booking route spreads `...(cardUrl ? { url: cardUrl } : {})` into `icsInvite` (`route.ts:206`), so ICS URL/LOCATION carry the singular link, absent exactly when no cardUrl — matching the plan's edge case. `app/meeting/[token]/page.tsx:1` stays a pure re-export of `../../meetings/[token]/page`; `app/robots.ts:6` disallows both `/meetings/` and `/meeting/`. Grep over the five updated test files for `/meetings/${` or `/meetings/<` card-link assertions: zero matches (remaining `/meetings/` hits are `/api/meetings/...` route paths, not card links). |
| 2 | `lib/ming-build-plan-scene.ts` exports a typed model derived from BUILD_PLANS, PLAN_FLOWS and the draft card (nodes, edges, patterns, two alternatives with chosen marker, open questions, confirmations); every string passes BANNED; the pure builder is the only source the room and PDF read | ✓ VERIFIED | All seven contract exports present with the exact plan-specified names and shapes (`SceneNode`, `SceneEdge`, `SceneAlternative`, `BuildPlanScene`, `buildPlanScene`, `isBuildPlanSceneBlocked`). Builder: unknown planId → null via `lookupPlan`; flow keyed by `PlanId` (a plan without a flow fails the type check); nodes are the four PLAN_FLOWS steps (`<planId>-n<index>`); edges chain consecutively; alternatives carry `chosen` from `draft.shapeChoice` via `isShapeChoice` (exactly one marker for a/b, none otherwise); confirmations split `draft.confirmed` on `". "`; every assembled string BANNED-checked with `null` on any trip (including content smuggled past `cleanBeat` by direct call); never throws. Imports only `ming-plans`, `ming-plan-flows`, `BANNED`/`isShapeChoice`/`DraftCard` — no AI SDK, Tavus or Convex server code. `lib/ming-build-plan-scene.test.ts`: 10 tests (catalogue coverage all five ids, unknown→null, chosen markers, confirmation split, smuggling refusal via goal and via confirmed, empty-beat skip, catalogue-only scene, blocked-detector, catalogue-wide BANNED sweep) — all pass. |
| 3 | `lib/discovery-checklist.ts` holds the eight-question product checklist and the 22/8 minute split from docs/ming/28, with a pure progress function; DISCOVERY_PROMPTS stays consistent | ✓ VERIFIED | `DISCOVERY_CHECKLIST` has 8 items `q1`..`q8` in the docs/ming/28 product-build order (outcome, users, current state, data/integrations, constraints, first release, timing, owners); `DISCOVERY_MINUTES = { total: 30, questions: 22, wrap: 8 } as const` pins the split (22+8=30); pure `checklistProgress(draft?)` over the fixed beat mapping (goal→q1, constraints→q2+q5, observedOnScreen→q3, candidateArchitecture→q4, firstSlice→q6, preferredTimes→q7, preferredContact→q8, openQuestion marks nothing), whitespace-only beats unanswered, no I/O/Date/AI. docs/ming/28 itself names this file as the coded order. `lib/discovery-prompts.ts` change is one trailing comment line only (`git show c4634c6`); `DISCOVERY_PROMPTS` wording byte-identical. Consistency pin test passes (explicit paraphrase pairs for q2/q5 where the deck paraphrases, exact phrases elsewhere, deck-side absence check for timing — the plan-spec literal-substring pin would have failed on correct code; the implemented pin still fails on drift either side). `lib/discovery-checklist.test.ts`: 8 tests incl. order, split sum, empty/full/whitespace/contact-only progress, consistency, BANNED-free — all pass. |
| 4 | Convex draft gains optional `confirmed` and `checklistProgress` fields (schema, PUBLIC_KEYS, publicCard, readbackSay) with cleanBeat on every write and tests; no price, date, effort or team size can be stored | ✓ VERIFIED | `convex/schema.ts:90-91` draft object gains both optional strings; `DraftCard` gains both (`convex/lib/draft.ts:46-47`); `PUBLIC_KEYS` gains both, now 15 (`convex/draft.ts:44-45`); `publicCard` copies via the PUBLIC_KEYS loop so both are exposed; `readbackSay` appends `You confirmed <line>` and the verbatim snapshot line before READBACK_TAIL; `buildPlanPdfLines` collects both into the guarded set. `confirmCard`/`noteChecklist` follow the `observeScreen` shape (secret guard, byConversation lookup, `missing` / `blocked` / `empty` reasons) and store via `cleanBeat(text, TEXT_MAX)` + `mergeDraft` (other keys preserved). No `BEATS` entry added — `BEATS` is still exactly the five capture-beat names (`convex/lib/draft.ts:3`), so the `swc_capture_beat` tool allowlist is untouched. `convex/draft.test.ts` covers store/expose for both, four BANNED-class refusals (`$50 fixed price`, `2026-11-01`, `two engineers`, `per week` → `blocked` with prior draft intact), empty refusal, missing conversation, and key preservation. |
| 5 | npm test, lint and build pass for the changed surface | ✓ VERIFIED | Targeted run `lib/ming-build-plan-scene.test.ts + lib/discovery-checklist.test.ts + convex/draft.test.ts`: 3 files, 33 tests, all pass (this verification's own run). Plan summaries record full-suite green at each commit (52 files/673 tests after 22-01; 54 files/691 after 22-02). `npm run lint`: 0 errors; 4 warnings, all pre-existing unused eslint-disable directives in `convex/_generated/` (untracked, untouched per assignment rules), none in plan-scoped files. `npm run build` not run here per assignment rules — the orchestrator runs it. |

**Score:** 5/5 truths verified (0 present-behavior-unverified)

### Required Artifacts

| Artifact | Expected | Status | Details |
| -------- | --------- | ------ | ------- |
| `convex/lib/draft.ts` | Singular cardPath; confirmed/checklistProgress on DraftCard, readbackSay, buildPlanPdfLines | ✓ VERIFIED | Exists, substantive, wired (3 importers + readback/PDF consumers) |
| `convex/schema.ts` | Draft object with both optional string fields | ✓ VERIFIED | Lines 90-91; mutation field names match exactly |
| `convex/draft.ts` | PUBLIC_KEYS + confirmCard/noteChecklist + publicCard exposure | ✓ VERIFIED | 15 keys; both mutations cleanBeat-guarded; publicCard loop covers them |
| `convex/draft.test.ts` | New-field, refusal, preservation tests | ✓ VERIFIED | Passes in this verification's own run |
| `app/api/meetings/route.ts` | ICS `url: cardUrl` pass | ✓ VERIFIED | Line 206; literal `url: cardUrl` text present for the orchestrator grep; absent-when-no-cardUrl edge preserved |
| Five link-assertion test files | Singular assertions | ✓ VERIFIED | Zero stale plural card-path assertions; route-path `/api/meetings/` hits correctly untouched |
| `lib/ming-build-plan-scene.ts` | Typed scene + pure BANNED-guarded builder | ✓ VERIFIED | New; exact contract exports; 10-test suite green |
| `lib/discovery-checklist.ts` | Eight questions, 22/8 split, pure progress | ✓ VERIFIED | New; 8-test suite green |
| `lib/discovery-prompts.ts` | Wording unchanged (comment only) | ✓ VERIFIED | One comment line added; prompts byte-identical |

### Key Link Verification

| From | To | Via | Status | Details |
| ---- | --- | --- | ------ | ------- |
| `app/api/meetings/route.ts` | `convex/lib/draft.ts` | cardUrl built only through cardPath; ICS description and url field carry it | ✓ WIRED | Line 185 + 205-206 |
| `app/api/meetings/notify/route.ts` | `convex/lib/draft.ts` | cardUrl through cardPath for mailMeetingLink | ✓ WIRED | Line 31 |
| `app/api/tavus/tools/send-resource/route.ts` | `convex/lib/draft.ts` | cardUrlFor through cardPath for resource/card emails and SMS | ✓ WIRED | Lines 50-53, 91, 139, 154, 187-195 |
| `convex/draft.ts` | `convex/schema.ts` | Mutation field names match schema draft object | ✓ WIRED | `confirmed`, `checklistProgress` in both |
| `convex/draft.test.ts` | `convex/draft.ts` | Seeded meeting exercises both mutations, BANNED refusal, publicCard keys | ✓ WIRED | Passes |
| `lib/ming-build-plan-scene.ts` | `lib/ming-plans.ts` | Plan fields looked up by id; unknown → null | ✓ WIRED | `lookupPlan` gate |
| `lib/ming-build-plan-scene.ts` | `lib/ming-plan-flows.ts` | PLAN_FLOWS steps become nodes/edges, keyed by PlanId | ✓ WIRED | Missing flow fails the type check |
| `lib/ming-build-plan-scene.ts` | `convex/lib/draft.ts` | Reads only DraftCard type, BANNED, TEXT_MAX/isShapeChoice | ✓ WIRED | No server/AI imports |
| `lib/discovery-checklist.ts` | `docs/ming/28-question-checklist.md` | Order and 22/8 split match the document | ✓ WIRED | Doc names the file as the coded order; test pins it |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
| -------- | ------------- | ------ | ------------------ | ------ |
| `lib/ming-build-plan-scene.ts` | nodes/edges/patterns/alternatives | BUILD_PLANS + PLAN_FLOWS + cleanBeat-guarded draft beats | ✓ FLOWING | No free text from any AI model; BANNED re-checked at build |
| `lib/discovery-checklist.ts` | answered/next/done | DraftCard beats via fixed mapping | ✓ FLOWING | Pure function, no external source to disconnect |
| cardUrl surfaces | cardUrl | cardPath(token) + 32-hex gate | ✓ FLOWING | Single builder, no divergent literal |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
| -------- | ------- | ------ | ------ |
| Scene + checklist + draft suites | `npm test -- lib/ming-build-plan-scene.test.ts lib/discovery-checklist.test.ts convex/draft.test.ts` | 3 files, 33 tests, all pass | ✓ PASS |
| Lint on changed surface | `npm run lint` | 0 errors; 4 pre-existing `_generated` warnings | ✓ PASS |
| Stale plural card assertions | grep `/meetings/${` across the five test files | No matches | ✓ PASS |
| Build | — | Not run here per assignment rules; orchestrator runs it | ? SKIP |

### Probe Execution

No phase-declared or conventional probes apply (not a migration/tooling phase). None run.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
| ----------- | ---------- | ----------- | ------ | -------- |
| URL-01 | 22-01 | Singular `/meeting/<token>` link contract across all surfaces | ✓ SATISFIED | Truth 1 |
| URL-02 | 22-01 | Plural page keeps rendering; robots keeps both disallowed | ✓ SATISFIED | Truth 1 (re-export + robots) |
| MODEL-03 | 22-01 | Convex confirmation/checklist-progress fields, cleanBeat-guarded | ✓ SATISFIED | Truth 4 |
| MODEL-01 | 22-02 | Typed BANNED-guarded scene model, pure builder | ✓ SATISFIED | Truth 2 |
| MODEL-02 | 22-02 | Eight-question checklist, 22/8 split, pure progress, prompts consistent | ✓ SATISFIED | Truth 3 |

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
| ---- | ---- | ------- | -------- | ------ |
| — | — | None | — | No TODO/FIXME/XXX/placeholder/stub/empty-handler patterns in plan-scoped files; no `console.log`-only handlers; no new network endpoints or auth paths (both new lib modules are pure functions) |

### Human Verification Required

None. Every success criterion is code-verifiable and was verified against the merged tree. The phase explicitly forbids live Tavus calls, sends and deployments, so no live-state gate belongs to it. (Consumer wiring — room whiteboard in Phase 23, PDF + delivery in Phase 24 — is out of scope here by design.)

### Gaps Summary

No gaps. The singular link contract is cut over through the single `cardPath` builder on every surface with the plural page and robots intact; the Convex draft stores and exposes the two new BANNED-guarded lines without touching the tool allowlist; the scene model and checklist exist as the typed, BANNED-guarded contracts Phases 23–26 consume; targeted tests and lint pass for the changed surface.

---
_Verified: 2026-10-11T22:10:00Z_
_Verifier: Claude (gsd-verifier)_
