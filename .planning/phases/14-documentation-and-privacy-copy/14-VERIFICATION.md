---
phase: 14-documentation-and-privacy-copy
verified: 2026-10-12T23:50:00Z
status: passed
score: 5/5 must-haves verified
covered_files:
  - .env.example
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
  - lib/ming-kb.test.ts
  - lib/ming-kb.ts
  - lib/stage-float.ts
  - scripts/tavus-pal.mjs
covered_digest: "v3:sha256:1bdeafbb9932f4ac260a1d5e53a673c1996177b6b4c3a22dbf24b14e97c47035"
behavior_unverified: 0
overrides_applied: 1
overrides:
  - must_have: "MEETINGS-SETUP.md documents the TAVUS_CONFERENCING_USERNAME reservation flow and the spectrumweb-ming invite identity as live setup steps"
    reason: "Phase 33 decision D-12 deliberately removed the meet PAL's @tavusinvite.com conferencing identity and all TAVUS_CONFERENCING* env (.env.example lines gone, script no longer accepts them). MEETINGS-SETUP.md now documents the removal with migration notes (next provisioning run PATCHes away any live conferencing layer; --check reports it as drift until then) instead of the reservation flow. Room-only supersession, not a regression."
    accepted_by: "Reverify14 (gsd-verifier)"
    accepted_at: "2026-10-12T23:50:00Z"
re_verification:
  previous_status: passed
  previous_score: 5/5
  gaps_closed: []
  gaps_remaining: []
  regressions: []
---

# Phase 14: Documentation and Privacy Copy Verification Report

**Phase Goal:** Everything an operator or visitor reads matches the enterprise PAL: the knowledge documents teach Ming the new tools, perception, memory, web search and connector rules; MEETINGS-SETUP.md and the runbook explain the capabilities, env switches, connector linking and the Meet limits; the confirmation email and the intro-call guide tell visitors honestly what Ming sees, remembers and sends.
**Verified:** 2026-10-12T23:50:00Z
**Status:** passed
**Re-verification:** Yes — staleness refresh at HEAD f6bf36c (branch gsd/v2.0-closeout). Previous report was `passed` 5/5 with no gaps at base 65ad200. The drift since is Phase 33 (D-03, D-11, D-12, D-15): MEETINGS-SETUP.md conferencing-identity removal, doc-09 in-video Overlays sentence, README 33→32 count, email-test roomUrl removal + ICS test. This run re-checked every truth those files touch; unchanged truths carried forward with prior evidence intact.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | Knowledge docs teach the current PAL: doc 09 documents the tools, capabilities (presentation + Magic Canvas Tavus-surface-only, web search scope, memory with correction), perception (screens, extra participants, consent) and connectors (confirm-before-write, never-delete); doc 08 carries the secrets / disagreement / external-write / wrong-memory / tool-failure edge cases; doc 00 carries the matching may-nots; README indexes every document | ✓ VERIFIED | Re-checked at HEAD: 13 distinct `swc_*` ids (incl. `swc_confirm_draft`, `swc_recall_hindsight`); "Tavus surface only" 2 hits; consent rules present; doc09:156 confirm-before-write + never-delete intact; `stays off` 0 hits in doc 09; Overlays sentence now "inside the video sit the whiteboard, the deck and the call agenda" per D-11. Doc 08: 4 new H2s + exactly 1 "Tool failure" H2. Doc 00: 0 stale phrases, same-email + chapter-deck may-nots present. README: "Documents (32)", indexes 00-31; self-count change per D-15 (see note) |
| 2 | MEETINGS-SETUP.md has model/perception, capabilities + `TAVUS_SKILLS_OFF`, `TAVUS_SLIDES_TRIGGER`, `TAVUS_MEMORY`, `TAVUS_CONNECTORS` + connector-add with the Linear `save_issue` example, pronunciation dictionary, `x-site-key` auth, and honest room-only venue limits; both runbooks carry the `swc-ming` / `spectrumweb-ming` create sequence, connector linking and the five live tests | ✓ VERIFIED (1 override: D-12) | Re-checked at HEAD: all seven tokens hit (SKILLS_OFF 4, SLIDES_TRIGGER 3, MEMORY 3, CONNECTORS 4, connector-add 2, pronunciation 3, x-site-key 2; Linear `--connector-add` example at :122-126). The only `stay(s) off` hits are SMS-provisioning prose ("Texts stay off until a human completes these steps", :232; "future texts stay off", doc09:77) — unrelated to the memory/search/canvas prohibition. Conferencing-username reservation flow removed → D-12 override above. Runbooks untouched since phase 14: all six tokens hit in both files (spectrumweb-ming 14/11) |
| 3 | Email, guide and booking copy state the shared screen, same-email memory and in-call deck facts; no copy promises transcript-only; the rendered email test passes | ✓ VERIFIED | Re-checked at HEAD: all five honesty sentences 1:1 in `emails/MeetingConfirmed.tsx` and the guide; `lib/content.ts` booking hits intact; `transcript-only\|transcript only` 0 hits across all three. `npx vitest run lib/meeting-confirmed-email.test.ts` → 1 file, 10/10 pass (verifier-ran 2026-10-12; was 9/9 — D-03 added the ICS-attach test and dropped `roomUrl`, both passing). Email/guide/lib/content.ts byte-unchanged since phase 14 |
| 4 | Lint, tests, build and both dry runs pass | ✓ VERIFIED | Carried per assignment (read-only contract: no full suite, lint, build, or harness; targeted vitest allowed). Phase 33 final gate at this HEAD: tsc, lint, 1,153/1,153 tests, Convex type-check, next build, harness sweep 72/72 + resize 11/11 + keyboard 12/12 + cues 5/5 (`/tmp/phase33-final/*.log`). No product code in this phase's scope changed — drift is docs/prose/test-only |
| 5 | Visitor-facing copy describes the current room-only venue (no Meet promises) | ✓ VERIFIED | Re-checked at HEAD: MEETINGS-SETUP.md:55 "there is no Meet, Zoom or Teams fallback"; :8 "Booking creates no Google Calendar event or Meet link"; doc09:107 "The intro venue is the embedded room …, not Google Meet, Calendar, Zoom or Teams"; doc09:132 "never on Google Meet". Zero stale `under the video` / `beside the video` / `floating deck` / `brand chip` hits across MEETINGS-SETUP.md, doc 09, guide, email and booking copy |

**Score:** 5/5 truths verified (0 present, behavior-unverified)

### Drift detail (Phase 33 — all intentional supersessions or accuracy improvements, no regressions)

- **D-12 / MEETINGS-SETUP.md + `.env.example` + `scripts/tavus-pal.mjs`:** conferencing identity removed. `TAVUS_CONFERENCING`, `TAVUS_CONFERENCING_USERNAME`, `TAVUS_INVITE_ALLOWLIST` lines gone from `.env.example`; create command drops `TAVUS_CONFERENCING_USERNAME=spectrumweb-ming`; "Optional script variables" paragraph now leads with `TAVUS_LLM_MODEL`/`TAVUS_SKILLS_OFF`; `--check` compares "the absence of any conferencing identity"; error table drops the "PAL without a conferencing username" cause; voice-profile publication drops `TAVUS_CONFERENCING=off`. Recorded as the D-12 override (supersedes the phase-14-era reservation flow), not a gap.
- **D-11 / doc 09 + script Overlays sentence:** "the whiteboard, the deck and the call agenda" → "inside the video sit the whiteboard, the deck and the call agenda" (doc09) / "Inside your video the visitor sees a whiteboard …, a deck and a call agenda" (script voice prompt). In-video accuracy improvement; tool/capability content untouched.
- **D-15 / `docs/ming/README.md` + `lib/ming-kb.ts`:** README header "Documents (33)" → "(32)", "Thirty-three documents in all (00-31 plus this README)" → "Thirty-two documents in all (00-31)". The manifest filter (`ming-kb.ts:33`) excludes `readme.md` in any casing and the KB test pins "serves exactly the documents the operator README indexes, and never the README itself" (`ming-kb.test.ts:70`). README still indexes every content document, so the phase-14 "README lists every document" intent holds; the count wording reflects the deliberate KB exclusion, not a gap.
- **D-03 / `lib/meeting-confirmed-email.test.ts`:** `roomUrl` fixture removed from the visitor-email test (booking response no longer carries roomUrl/meetUrl); new "attaches the ICS invite to a scheduled booking" test added (ICS still attaches to scheduled bookings). 10/10 pass. The `confirmed` notify-kind removal touches `convex/meetings.ts` + notify route, not phase-14-owned copy — no phase-14 truth affected.

### Superseded wording (intent judged, not gaps — carried from previous verification)

- **"Eleven tools" → thirteen.** The SC/PLAN text quoting "eleven tools" is superseded by Phase 26 (added `swc_recall_hindsight`) and later work (added `swc_confirm_draft`). Doc 09 documents all 13 with exact script names; the intent (every tool documented) holds and is exceeded.
- **PLAN artifact `emails/MeetingConfirmed.test.tsx` → `lib/meeting-confirmed-email.test.ts`.** The test lives under the vitest include path as documented in the SUMMARY; the PLAN path never existed. Same coverage plus the D-03 ICS test.
- **Doc 08 "email one thing" framing vs doc 09's expanded send kinds.** Doc 08 (`:73`) still says "Ming can email one thing … the chapter deck … plus the draft card link" while doc 09 documents the newer `overview`/`card`/`plan-pdf`/SMS kinds. Defensive and harmless (deck-only is the narrowest true claim); no visitor copy affected.

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `docs/ming/09-tools-slides-and-voice.md` | Tools, capabilities, perception, connector rules matching the script | ✓ VERIFIED | Re-checked: 13 tools, capability/env/auth names match `scripts/tavus-pal.mjs`; consent + SMS opt-in rules current; Overlays sentence now in-video per D-11 |
| `docs/ming/08-speech-and-edge-cases.md` | Four new H2s + exactly one Tool-failure H2, deck email section | ✓ VERIFIED | Unchanged since previous verification (not in drift) |
| `docs/ming/00-ming-brief.md` | Matching may-dos / may-nots, no stale promises | ✓ VERIFIED | Unchanged since previous verification (not in drift) |
| `docs/ming/README.md` | Index of every document | ✓ VERIFIED | Re-checked: indexes 00-31; 33→32 count + self-exclusion per D-15, manifest + KB test agree |
| `MEETINGS-SETUP.md` | Model, perception, env switches, connectors, dictionary, auth, venue limits | ✓ VERIFIED | Re-checked: room-only framing current; conferencing-username flow removed per D-12 (override); SMS `stay(s) off` hits are provisioning prose, not capability prohibitions |
| `.planning/phases/05-verification/05-USER-SETUP.md` | Create sequence + connector linking + five live tests | ✓ VERIFIED | Unchanged since previous verification (not in drift); all six tokens hit |
| `.planning/tavus/mutation-plan.md` | Same create sequence + five live tests | ✓ VERIFIED | Unchanged since previous verification (not in drift); all six tokens hit |
| `emails/MeetingConfirmed.tsx` | Five honesty sentences, room-correct venue | ✓ VERIFIED | Unchanged since previous verification (not in drift) |
| `content/guides/ai-hosted-intro-call.md` | Five honesty facts, room-correct venue | ✓ VERIFIED | Unchanged since previous verification (not in drift) |
| `lib/content.ts` | Booking copy honesty facts, room-correct venue | ✓ VERIFIED | Unchanged since previous verification (not in drift) |
| `lib/meeting-confirmed-email.test.ts` | Render test asserting honesty copy | ✓ VERIFIED | 10/10 pass (verifier-ran 2026-10-12); D-03 ICS test added, roomUrl dropped |
| `lib/ming-kb.ts` | KB manifest ground truth for the D-15 exclusion (newly covered) | ✓ VERIFIED | `:33` excludes readme.md in any casing; manifest/test/README agree |
| `scripts/tavus-pal.mjs` | Key-link target: tool/capability/env names docs cite | ✓ VERIFIED | Re-checked: names docs cite intact; conferencing logic removed per D-12, Overlays sentence in-video per D-11 |
| `components/draft/MingRoom.tsx` | Position ground truth for in-video prose | ✓ VERIFIED | Unchanged since previous verification (not in drift) |
| `lib/stage-float.ts` | Geometry ground truth for in-video prose | ✓ VERIFIED | Unchanged since previous verification (not in drift) |
| `.env.example` | Env ground truth for the D-12 removal (newly covered) | ✓ VERIFIED | TAVUS_CONFERENCING* lines gone per D-12; remaining phase-14-cited flags intact |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `docs/ming/09-tools-slides-and-voice.md` | `scripts/tavus-pal.mjs` | Tool / capability / env / auth names match exactly | ✓ WIRED | Re-checked; drift touched only overlay prose + conferencing removal, not cited names |
| `emails/MeetingConfirmed.tsx` | `content/guides/ai-hosted-intro-call.md` | Same five honesty sentences + same venue | ✓ WIRED | Unchanged; facts match 1:1, both room-only |
| `.planning/tavus/mutation-plan.md` | `.planning/phases/05-verification/05-USER-SETUP.md` | Same create sequence, tag, usernames, connector linking, env flags | ✓ WIRED | Unchanged since previous verification (not in drift) |
| Docs say-lines | `convex/lib/draft.ts` | Quoted tool say-lines equal SAY constants | ✓ WIRED | Unchanged since previous verification; neither side in drift |
| README index | `lib/ming-kb.ts` manifest | Manifest serves exactly the README-indexed slugs, never README | ✓ WIRED | Pinned by `lib/ming-kb.test.ts:70` ("serves exactly the documents the operator README indexes, and never the README itself") |
| Drifted setup prose (venue + removal notes) | `scripts/tavus-pal.mjs` + `.env.example` | No conferencing identity / env in code or example env | ✓ WIRED | Script no longer reads TAVUS_CONFERENCING*; .env.example lines gone; setup prose matches |

### Data-Flow Trace (Level 4)

Not applicable — documentation and copy strings only; no runtime data flows added or changed by this phase. The drift is prose/test-only.

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Email render test (incl. D-03 ICS test) | `npx vitest run lib/meeting-confirmed-email.test.ts` | 1 file, 10/10 pass | ✓ PASS (verifier-ran 2026-10-12) |
| KB manifest excludes README | `grep -n "readme" lib/ming-kb.ts` + KB test pin | `:33` filter excludes readme.md; test asserts never-listed | ✓ PASS (static) |

### Probe Execution

No phase-declared or conventional probes apply to this documentation phase. Skipped.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| DOC-05 | 14-01 | Knowledge docs teach the enterprise PAL (09, 08, 00, README) | ✓ SATISFIED | Truth 1 |
| DOC-06 | 14-01 | MEETINGS-SETUP.md enterprise sections | ✓ SATISFIED | Truth 2 (setup half; D-12 override for conferencing flow) |
| DOC-07 | 14-01 | Runbook + mutation plan create sequence, connector linking, live tests | ✓ SATISFIED | Truth 2 (runbook half) |
| DOC-08 | 14-01 | Visitor honesty copy; no transcript-only | ✓ SATISFIED | Truths 3 + 5 |
| DOC-09 | 14-01 | Lint, tests, build, both dry runs pass | ✓ SATISFIED (carried) | Truth 4 |

Note: `.planning/REQUIREMENTS.md` labels these DOC-05..DOC-09 (Complete); the PLAN `requirements` field uses the same IDs with a different description split (DOC-06 covers 08/00/README there). Coverage holds under either split.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| — | — | `TBD`/`FIXME`/`XXX` in phase-touched files | None | No hits |
| — | — | `TODO`/`HACK`/`PLACEHOLDER` in phase-touched files | None | No hits |
| — | — | Stale venue promises in Phase-14-owned copy | None remaining | Zero hits for under/beside-the-video, floating deck, brand chip; no Meet-venue promises |

**Noted observations (not gaps, carried):** (1) `content/blog/introducing-spectrum-web-co.md` still mentions Google Meet — a dated historical launch post, Phase-11-owned. (2) `.planning/tavus/mutation-plan.md:113` retains the "one live Google Meet call" cutover step and the `spectrumweb-ming` invite-identity create flow for an already-completed cutover — operator history, not visitor-facing copy; MEETINGS-SETUP.md (the live doc) carries the D-12 removal notes.

### Human Verification Required

None. Every criterion is statically verifiable at code level; nothing in this phase requires a live Tavus call, real email/SMS, real device, or provisioned PAL. Live-call behaviours remain owned by Phase 15.

### Gaps Summary

No gaps. The Phase 33 drift in phase-14-covered files is four intentional supersessions/accuracy improvements (D-03 ICS test + roomUrl removal, D-11 in-video Overlays sentence, D-12 conferencing-identity removal with override, D-15 README KB exclusion), each verified against code at HEAD; privacy/disclosure copy is byte-intact and the email suite passes 10/10. Status is `passed`.

---

_Verified: 2026-10-12T23:50:00Z_
_Verifier: Claude (gsd-verifier)_
