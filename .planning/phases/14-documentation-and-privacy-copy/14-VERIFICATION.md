---
phase: 14-documentation-and-privacy-copy
verified: 2026-10-12T20:52:25Z
status: passed
score: 5/5 must-haves verified
covered_files:
  - .planning/phases/05-verification/05-USER-SETUP.md
  - .planning/phases/14-documentation-and-privacy-copy/14-01-PLAN.md
  - .planning/phases/14-documentation-and-privacy-copy/14-01-SUMMARY.md
  - .planning/tavus/mutation-plan.md
  - MEETINGS-SETUP.md
  - components/draft/MingRoom.tsx
  - content/guides/ai-hosted-intro-call.md
  - docs/ming/00-ming-brief.md
  - docs/ming/08-speech-and-edge-cases.md
  - docs/ming/09-tools-slides-and-voice.md
  - docs/ming/README.md
  - emails/MeetingConfirmed.tsx
  - lib/content.ts
  - lib/meeting-confirmed-email.test.ts
  - lib/stage-float.ts
  - scripts/tavus-pal.mjs
covered_digest: "v3:sha256:b7f48817edb39970225dc8082a454b8e05b81d28b29fe069a7af471755068f81"
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: passed
  previous_score: 5/5
  gaps_closed: []
  gaps_remaining: []
  regressions: []
---

# Phase 14: Documentation and Privacy Copy Verification Report

**Phase Goal:** Everything an operator or visitor reads matches the enterprise PAL: the knowledge documents teach Ming the new tools, perception, memory, web search and connector rules; MEETINGS-SETUP.md and the runbook explain the capabilities, env switches, connector linking and the Meet limits; the confirmation email and the intro-call guide tell visitors honestly what Ming sees, remembers and sends.
**Verified:** 2026-10-12T20:52:25Z
**Status:** passed
**Re-verification:** Yes — staleness refresh at main HEAD 65ad200. Previous report was `passed` 5/5 with no gaps; the only drift since was Phase 31 (PR #28) rewording MEETINGS-SETUP.md (8 lines) and docs/ming/09-tools-slides-and-voice.md (4 lines) to describe the room's in-video positions. This run re-checked every truth those files touch; unchanged truths carried forward with prior evidence intact.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | Knowledge docs teach the current PAL: doc 09 documents the tools, capabilities (presentation + Magic Canvas Tavus-surface-only, web search scope, memory with correction), perception (screens, extra participants, consent) and connectors (confirm-before-write, never-delete); doc 08 carries the secrets / disagreement / external-write / wrong-memory / tool-failure edge cases; doc 00 carries the matching may-nots; README indexes every document | ✓ VERIFIED | Unchanged since previous verification except the two doc-09 lines re-checked below: 13 `swc_*` ids, "Tavus surface only", consent + SMS opt-in rules all still present; doc 08 four H2s + Tool-failure H2, doc 00 may-nots, README index untouched by the drift (`git diff 0789789 HEAD` touches only the Overlays paragraph and the Resource-board paragraph of doc 09) |
| 2 | MEETINGS-SETUP.md has model/perception, capabilities + `TAVUS_SKILLS_OFF`, `TAVUS_SLIDES_TRIGGER`, `TAVUS_MEMORY`, `TAVUS_CONNECTORS` + connector-add with the Linear `save_issue` example, pronunciation dictionary, `x-site-key` auth, and honest room-only venue limits; both runbooks carry the `swc-ming` / `spectrumweb-ming` create sequence, connector linking and the five live tests | ✓ VERIFIED | Re-checked at HEAD: all seven env/capability tokens still hit; venue paragraph now reads "Overlays render on the video with Ming centered: an identity plate in the top corner …, the agenda, chapters, transcript, notes and About panels in the left column, the deck, plan shapes, board and whiteboard in the right column, and the caption with the call bar in the bottom strip" — matches `components/draft/MingRoom.tsx` (`LEFT_TABS` agenda/chapters/transcript/about in the left column; presenting collapses columns with Ming in picture-in-picture) and `lib/stage-float.ts` (central 40% face band, side zones outside it, bottom strip never above the face-safe line, identity plate). Drift diff is exactly the 8 MEETINGS-SETUP.md lines, all position-accuracy improvements |
| 3 | Email, guide and booking copy state the shared screen, same-email memory and in-call deck facts; no copy promises transcript-only; the rendered email test passes | ✓ VERIFIED | Re-checked at HEAD: `emails/MeetingConfirmed.tsx:72-73` shared-screen + same-email sentences intact; guide `:20-21` intact; `transcript-only\|transcript only` 0 hits in guide + email + `lib/content.ts`; `npx vitest run lib/meeting-confirmed-email.test.ts` → 1 file, 9/9 pass (verifier-ran 2026-10-12). None of these files drifted |
| 4 | Lint, tests, build and both dry runs pass | ✓ VERIFIED | Carried per assignment (read-only contract: no full suite, lint, build, or QA harness). No product code in this phase's scope changed — drift is docs-only prose (2 files, 12 lines) |
| 5 | Visitor-facing copy describes the current room-only venue (no Meet promises) | ✓ VERIFIED | Re-checked at HEAD: exact-phrase grep for `under the video` / `beside the video` across MEETINGS-SETUP.md, doc 09, guide, email and booking copy returns zero hits; "floating deck" and "brand chip" wording gone from both drifted files; guide `:13` "in the interactive video room on this site" and `:17` video-room link intact; `grep -i 'google meet\|meet link\|meet room'` on guide + email + booking copy returns nothing. The one "under the" hit ("stuck under the header", QA step 2) is the new in-video wording, not a stale venue promise |

**Score:** 5/5 truths verified (0 present, behavior-unverified)

### Drift detail (Phase 31, PR #28 — all accuracy improvements, no regressions)

- **MEETINGS-SETUP.md "room is the venue" paragraph:** "Overlays render in the room (Ming centered, orbit panels around her). A branded frame sits on the video … floating deck at the top right and the brand chip over the video, each clear of the middle 40% face band … a too-narrow stage puts the deck under the video" → "Overlays render on the video with Ming centered: an identity plate in the top corner …, [left column panels], [right column deck/board], caption with call bar in the bottom strip … both columns clear of the middle …". Verified against `MingRoom.tsx` (left-column tabs, PiP presenting, identity plate, caption slot) and `lib/stage-float.ts` (40% face band, column clearance proof `left column right edge <= 0.3W - 12`, bottom strip below face-safe line). Every named zone exists in code.
- **MEETINGS-SETUP.md human QA script steps 2–3:** "stage stays pinned with the call bar and one-line agenda" → "stage stays stuck under the header with the call bar reachable; … agenda sheet reads over the lower video"; "deck and brand chip sit over the video clear of Ming's face" → "left column and right column sit on the video clear of the middle band, with the caption in the bottom strip". Steps now testable against the shipped layout (stuck stage, tab sheets, column/caption zones); step order and remaining steps unchanged.
- **MEETINGS-SETUP.md visual QA harness paragraph:** geometry checks updated from "floating deck and brand frame clear of the middle 40% face band, pinned stage" to "every zone rect inside the stage rect … face band clear above the bottom strip with the presenting exemptions; sheets below the face line and never over the picture-in-picture; stuck stage holds the call bar; 44px targets; glass contrast ratios". Matches the phase-31 layout contract.
- **Doc 09 Overlays paragraph:** "the whiteboard, the floating deck and the call agenda" → "the whiteboard, the deck and the call agenda". Token counts (4,989/4,979) and budget guidance unchanged.
- **Doc 09 Resource board paragraph:** "resource board beside the video" → "resource board in the right column … both as frosted-glass surfaces on the video … On a narrow stage the panels open from the tab row in a sheet over the lower video, and while a chapter fills the video Ming stays visible in picture-in-picture". Matches `MingRoom.tsx` presenting/PiP behavior and the `stageLayout` columns/tabs modes.

### Superseded wording (intent judged, not gaps — carried)

- **"Eleven tools" → thirteen.** The SC/PLAN text quoting "eleven tools" is superseded by Phase 26 (added `swc_recall_hindsight`) and later work (added `swc_confirm_draft`). Doc 09 documents all 13 with exact script names; the intent (every tool documented) holds and is exceeded. No override entry needed — later-phase supersession recorded here.
- **PLAN artifact `emails/MeetingConfirmed.test.tsx` → `lib/meeting-confirmed-email.test.ts`.** The test lives under the vitest include path as documented in the SUMMARY; the PLAN path never existed. Same coverage (renders both modes, asserts all five facts plus the Ove line, asserts no transcript-only). Recorded here, not a gap.
- **Doc 08 "email one thing" framing vs doc 09's expanded send kinds.** Doc 08 (`:73`) still says "Ming can email one thing … the chapter deck … plus the draft card link" while doc 09 documents the newer `overview`/`card`/`plan-pdf`/SMS kinds. Defensive and harmless (deck-only is the narrowest true claim); no visitor copy affected. Recorded, not a gap.

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `docs/ming/09-tools-slides-and-voice.md` | Tools, capabilities, perception, connector rules matching the script | ✓ VERIFIED | Re-checked: 13 tools, capability/env/auth names match `scripts/tavus-pal.mjs`; consent + SMS opt-in rules current; drifted paragraphs now describe in-video columns/sheets/PiP |
| `docs/ming/08-speech-and-edge-cases.md` | Four new H2s + exactly one Tool-failure H2, deck email section | ✓ VERIFIED | Unchanged since previous verification (not in drift) |
| `docs/ming/00-ming-brief.md` | Matching may-dos / may-nots, no stale promises | ✓ VERIFIED | Unchanged since previous verification (not in drift) |
| `docs/ming/README.md` | Index of every document | ✓ VERIFIED | Unchanged since previous verification (not in drift) |
| `MEETINGS-SETUP.md` | Model, perception, env switches, connectors, dictionary, auth, venue limits | ✓ VERIFIED | Re-checked: room-only framing current; venue + QA + harness paragraphs now match the shipped in-video layout |
| `.planning/phases/05-verification/05-USER-SETUP.md` | Create sequence + connector linking + five live tests | ✓ VERIFIED | Unchanged since previous verification (not in drift) |
| `.planning/tavus/mutation-plan.md` | Same create sequence + five live tests | ✓ VERIFIED | Unchanged since previous verification (not in drift) |
| `emails/MeetingConfirmed.tsx` | Five honesty sentences, room-correct venue | ✓ VERIFIED | Re-checked: honesty sentences intact, 0 transcript-only hits |
| `content/guides/ai-hosted-intro-call.md` | Five honesty facts, room-correct venue | ✓ VERIFIED | Re-checked: honesty facts intact, zero Meet-venue hits |
| `lib/content.ts` | Booking copy honesty facts, room-correct venue | ✓ VERIFIED | Unchanged since previous verification (not in drift) |
| `lib/meeting-confirmed-email.test.ts` | Render test asserting honesty copy | ✓ VERIFIED | 9/9 pass (verifier-ran 2026-10-12) |
| `scripts/tavus-pal.mjs` | Key-link target: tool/capability/env names docs cite | ✓ VERIFIED | Unchanged since previous verification (not in drift) |
| `components/draft/MingRoom.tsx` | Position ground truth for the drifted prose (newly covered) | ✓ VERIFIED | Left-column tabs, PiP presenting, identity plate, caption slot confirm the documented positions |
| `lib/stage-float.ts` | Geometry ground truth for the drifted prose (newly covered) | ✓ VERIFIED | 40% face band, column clearance, bottom strip, identity/sheet minimums confirm the documented positions |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `docs/ming/09-tools-slides-and-voice.md` | `scripts/tavus-pal.mjs` | Tool / capability / env / auth names match exactly | ✓ WIRED | Unchanged since previous verification; drift touched only overlay/room prose, not names |
| `emails/MeetingConfirmed.tsx` | `content/guides/ai-hosted-intro-call.md` | Same five honesty sentences + same venue | ✓ WIRED | Re-checked: facts match 1:1; both room-only |
| `.planning/tavus/mutation-plan.md` | `.planning/phases/05-verification/05-USER-SETUP.md` | Same create sequence, tag, usernames, connector linking, env flags | ✓ WIRED | Unchanged since previous verification (not in drift) |
| Docs say-lines | `convex/lib/draft.ts` | Quoted tool say-lines equal SAY constants | ✓ WIRED | Unchanged since previous verification; neither side in drift |
| Drifted prose (venue + QA + board) | `components/draft/MingRoom.tsx` + `lib/stage-float.ts` | Named positions exist in code | ✓ WIRED | Left/right columns, bottom strip, middle band, PiP, identity plate, tab sheets all present in code (see evidence in Truth 2) |

### Data-Flow Trace (Level 4)

Not applicable — documentation and copy strings only; no runtime data flows added or changed by this phase. The drift is prose-only.

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Email render test | `npx vitest run lib/meeting-confirmed-email.test.ts` | 1 file, 9/9 pass | ✓ PASS (verifier-ran 2026-10-12) |

### Probe Execution

No phase-declared or conventional probes apply to this documentation phase. Skipped.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| DOC-05 | 14-01 | Knowledge docs teach the enterprise PAL (09, 08, 00, README) | ✓ SATISFIED | Truth 1 |
| DOC-06 | 14-01 | MEETINGS-SETUP.md enterprise sections | ✓ SATISFIED | Truth 2 (setup half) |
| DOC-07 | 14-01 | Runbook + mutation plan create sequence, connector linking, live tests | ✓ SATISFIED | Truth 2 (runbook half) |
| DOC-08 | 14-01 | Visitor honesty copy; no transcript-only | ✓ SATISFIED | Truths 3 + 5 |
| DOC-09 | 14-01 | Lint, tests, build, both dry runs pass | ✓ SATISFIED (carried) | Truth 4 |

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| — | — | `TBD`/`FIXME`/`XXX` in phase-touched files | None | No hits |
| — | — | Stale venue promises in Phase-14-owned copy | None remaining | Exact-phrase grep for "under the video" / "beside the video" returns zero; "floating deck" / "brand chip" gone from drifted files |

**Noted observations (not gaps, carried):** (1) `content/blog/introducing-spectrum-web-co.md` still mentions Google Meet — a dated historical launch post, Phase-11-owned; recorded, not a gap. (2) `.planning/tavus/mutation-plan.md:113` retains the "one live Google Meet call" cutover step for an already-completed cutover — operator history, not visitor-facing copy; recorded, not a gap.

### Human Verification Required

None. Every criterion is statically verifiable at code level; nothing in this phase requires a live Tavus call, real email/SMS, real device, or provisioned PAL. Live-call behaviours remain owned by Phase 15.

### Gaps Summary

No gaps. The Phase 31 drift (12 lines across MEETINGS-SETUP.md and doc 09) replaces stale out-of-video wording with positions verified against `MingRoom.tsx` and `lib/stage-float.ts` at HEAD; privacy/disclosure copy is byte-intact and the email suite passes 9/9. Status is `passed`.

---

_Verified: 2026-10-12T20:52:25Z_
_Verifier: Claude (gsd-verifier)_
