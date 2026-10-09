---
phase: 14-documentation-and-privacy-copy
verified: 2026-10-09T00:00:00Z
status: passed
score: 4/4 must-haves verified
---

# Phase 14: Documentation and Privacy Copy Verification Report

**Phase Goal:** Everything an operator or visitor reads matches the enterprise PAL: the knowledge documents teach Ming the new tools, perception, memory, web search and connector rules; MEETINGS-SETUP.md and the runbook explain the capabilities, env switches, connector linking and the Meet limits; the confirmation email and the intro-call guide tell visitors honestly what Ming sees, remembers and sends.
**Verified:** 2026-10-09
**Status:** passed
**Re-verification:** No — initial verification

All four plan must_haves (covering ROADMAP.md Phase 14 success criteria 1–4, DOC-05..DOC-09) verify against the working tree. Gate results below are cited from the orchestrator per assignment (tsc 0 errors, eslint 0 problems, vitest 32 files / 334 tests pass including `lib/meeting-confirmed-email.test.ts`, next build ok, both script dry runs exit 0, `git grep -n -i aimee -- ':!.planning'` returns only the `aimeecodes` line and the one MEETINGS-SETUP.md retirement note); the verifier ran no gates itself except the allowed `node --check` and the two dry runs, which both exit 0.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | `docs/ming/09-tools-slides-and-voice.md` documents all eleven tools, the capabilities (presentation and Magic Canvas on a Tavus surface only, web search scope, memory with correction), perception (screens, extra participants, consent) and connectors (confirm before writing, never delete); `docs/ming/08-speech-and-edge-cases.md` adds edge cases for a screen share that shows secrets, several participants disagreeing, a request to write to an external system, a memory the visitor says is wrong, and a tool failure; `docs/ming/00-ming-brief.md` lists the matching may-nots; `docs/ming/README.md` lists every document | ✓ VERIFIED | Doc 09 names all 11 `swc_*` ids (3–4 hits each, `grep -o` count), states `presentation` "on a Tavus surface only, never on Google Meet" and `magic_canvas` "never compiled for audio-only, chat or `meeting_url` (Meet, Zoom, Teams)", web-search scope (current facts + visitor's business, sourced aloud), memory (same-email hashed tag, correction replaces the note), perception consent (Raven-1, limited emotion recognition, awareness queries, no-winner rule), connectors ("says exactly what she is about to do and waits for yes … never deletes anything"); every tool/env/capability name cross-checked against `scripts/tavus-pal.mjs` (10 `swc_*` tools + `swc_intro_call_recap` in `convex/lib/recap.ts:3`, 4 `KNOWN_SKILLS`, 8 new guardrails at script `:485-513`, `x-site-key` header auth) — no doc name missing from the script; doc 08 holds the 4 exact new H2s (`grep -c` → 4) plus exactly one `## Tool failure` (`grep -c` → 1), each new H2 with a quoted say line; doc 08 email section sends only the chapter deck + card link via `swc_send_resource`; doc 00 has no "starts fresh" / "does not search the public web" (grep exit 1) and its may-nots cover scoped web search, deck-only email, same-email memory with correction, screen secrets, no-winner, confirmed-writes-only/never-delete, never-invent-tool-results; README lists all 21 docs, `swc-ming` tag, no `aimee` (grep exit 1) |
| 2 | MEETINGS-SETUP.md has sections for the model and perception layers, capabilities and `TAVUS_SKILLS_OFF`, `TAVUS_SLIDES_TRIGGER`, `TAVUS_MEMORY`, `TAVUS_CONNECTORS` and `--connector-add` with a Linear example (team Spectrum Web Co, `save_issue` scoped), the pronunciation dictionary, header tool auth, and what works in Google Meet versus a Tavus room; `05-USER-SETUP.md` and `mutation-plan.md` carry the new create sequence (tag `swc-ming`, username `spectrumweb-ming`, connector linking, env flags) and the live tests for perception, memory and the presentation attempt in Meet | ✓ VERIFIED | MEETINGS-SETUP.md: model/perception section (`tavus-gpt-5.6-terra` via `TAVUS_LLM_MODEL`, Raven-1 limited emotion recognition, 3 visual + 2 audio + 3 analysis queries, visual tool prompt firing `swc_screen_observed` never on credentials), capabilities + `TAVUS_SKILLS_OFF` (voice never attaches presentation/magic_canvas), `TAVUS_SLIDES_TRIGGER` (default `on_demand`), `TAVUS_MEMORY` (default on, `off` omits `participant_tags`, hashed `swc-` tags — matches `convex/lib/tavus.ts:120,160`), `TAVUS_CONNECTORS` + `--connector-add Linear https://mcp.linear.app/mcp --auth oauth2` with `authorize_url` OAuth for the Spectrum Web Co team scoped to `save_issue` only + re-run + `--check`, dictionary ("Spectrum Web Co terms", ten alias rules), `x-site-key` header auth, Meet-vs-Tavus section (canvas never compiles for Meet, presentation on Meet undocumented → live test, "I don't have slides up on this Meet…", never promise slides/canvas in Meet); all seven setup tokens hit (grep 16 lines), no "stays off"/"stay off" (exit 1); both runbook files carry tag `swc-ming`, usernames `spectrumweb-ming` / `spectrumweb-ming-voice`, `/ming/kb` manifest, 27 documents, `--connector-add` + `authorize_url` + `TAVUS_CONNECTORS` + re-run + `--check`, env-flag defaults (token grep 19 and 18 lines, all six tokens present in each); both carry all five live tests — screen share (with secrets variant), deck by email (with duplicate refusal), follow-up preference, second call with same email (plus correction), "show me the slides" presentation attempt with result recorded (05-USER-SETUP.md:143-150, mutation-plan.md:117) |
| 3 | `emails/MeetingConfirmed.tsx`, `content/guides/ai-hosted-intro-call.md` and `lib/content.ts` booking copy say that Ming can see a shared screen, keeps notes between calls with the same email and can email a deck during the call; no copy still promises transcript-only; the rendered email test passes | ✓ VERIFIED | Email "How the call works" panel carries all five sentences verbatim (shared screen / same-email notes / business web lookup / in-call chapter deck / "Video is not recorded; the transcript goes to Ove at Spectrum Web Co"); guide "How the call works" carries the same five facts; `lib/content.ts:1120` body + `:1124-1126` points carry shared screen, same-email notes, in-call deck (web lookup lives in the body sentence); `transcript-only|transcript only` grep across email + guide + lib/content.ts + docs 00/08/09 → nothing (exit 1); quoted doc say-lines match `convex/lib/draft.ts` SAY constants exactly (`resourceSent`, `resourceDuplicate`, `resourceFailed`, `preferenceNoted`, `screenKind` at `:66-70`); test `lib/meeting-confirmed-email.test.ts` renders both `scheduled` and `now` modes, asserts all five facts + the Ove line, asserts no `transcript-only` (cited green in the orchestrator's 32-file / 334-test run) |
| 4 | `npm run lint`, `npm test` and `npm run build` pass; both dry runs exit 0 | ✓ VERIFIED | Cited from the orchestrator per assignment: tsc 0 errors, eslint 0 problems, vitest 32 files / 334 tests pass (incl. `lib/meeting-confirmed-email.test.ts`), next build ok; verifier-ran allowed checks: `node --check scripts/tavus-pal.mjs` OK, `SITE_URL=https://www.spectrumweb.co node scripts/tavus-pal.mjs --dry-run --skip-documents` exit 0 (~4,910 tokens, 11 tools incl. `swc_send_resource` / `swc_followup_preference` / `swc_screen_observed`, `swc-ming` tag, `spectrumweb-ming` username, capabilities/connectors/dictionary blocks) and with `--outbound` exit 0 (~4,972 tokens, presentation + magic_canvas detached) |

**Score:** 4/4 truths verified (0 present, behavior-unverified)

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `docs/ming/09-tools-slides-and-voice.md` | Eleven tools, capabilities, perception, connector rules | ✓ VERIFIED | All 11 names, Tavus-surface-only presentation/canvas, search scope, memory-with-correction, consent, confirm-before-write/never-delete; no "stays off" |
| `docs/ming/08-speech-and-edge-cases.md` | Five edge-case H2s (4 new + extended Tool failure) | ✓ VERIFIED | 4 exact new H2s with quoted say lines, exactly one Tool failure H2, deck-only email section |
| `docs/ming/00-ming-brief.md` | Matching may-dos / may-nots | ✓ VERIFIED | No stale promises; may-nots mirror the new capabilities and prohibitions |
| `docs/ming/README.md` | Index of every document | ✓ VERIFIED | 21 docs listed, `swc-ming` tag, no `aimee` |
| `MEETINGS-SETUP.md` | Model, perception, capabilities, env switches, connectors, dictionary, header auth, Meet-vs-Tavus | ✓ VERIFIED | All seven tokens, Linear `save_issue` example, no stale model/guardrail counts, knowledge-first intro |
| `.planning/phases/05-verification/05-USER-SETUP.md` | Enterprise create sequence + connector linking + five live tests | ✓ VERIFIED | All six tokens, all five live tests as ordered bullets |
| `.planning/tavus/mutation-plan.md` | Same create sequence + five live tests | ✓ VERIFIED | All six tokens; 5b lists all five tests in order |
| `emails/MeetingConfirmed.tsx` | Five honesty sentences | ✓ VERIFIED | PanelText carries all five, one per source line |
| `content/guides/ai-hosted-intro-call.md` | Same five facts | ✓ VERIFIED | "How the call works" paragraph; "What she won't do" needed no change |
| `lib/content.ts` | Booking copy honesty facts | ✓ VERIFIED | Body sentence + three points (`:1120-1126`) |
| `lib/meeting-confirmed-email.test.ts` | Render test asserting honesty copy | ✓ VERIFIED | Both modes, five facts + Ove line, no `transcript-only` (cited green) |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `docs/ming/09-tools-slides-and-voice.md` | `scripts/tavus-pal.mjs` | Tool / capability / env / auth names match the script exactly | ✓ WIRED | All 11 `swc_*` names, 4 `KNOWN_SKILLS`, `TAVUS_SKILLS_OFF` / `TAVUS_SLIDES_TRIGGER`, `x-site-key` header, 8 new guardrail behaviours all present in the script; no doc name absent from the script |
| `emails/MeetingConfirmed.tsx` | `content/guides/ai-hosted-intro-call.md` | Same five honesty sentences | ✓ WIRED | Both carry shared screen, same-email notes, business web lookup, in-call deck, video-not-recorded/transcript-to-Ove |
| `.planning/tavus/mutation-plan.md` | `.planning/phases/05-verification/05-USER-SETUP.md` | Same create sequence, tag, usernames, connector linking, env flags | ✓ WIRED | Tag `swc-ming`, `spectrumweb-ming` / `-voice`, `/ming/kb`, 27 docs, `--connector-add` + `authorize_url` + `TAVUS_CONNECTORS` (`save_issue`) + re-run + `--check`, env defaults — all in both |
| Docs say-lines | `convex/lib/draft.ts` | Quoted tool say-lines equal the SAY constants | ✓ WIRED | Deck sent / duplicate-refusal / send-failed / preference-noted / screen-kind lines match `SAY` at `:66-70` verbatim |

### Data-Flow Trace (Level 4)

Not applicable — this phase writes documentation and copy strings only; no runtime data flows were added or changed. The honesty copy traces to its sources by construction: email panel → `AGENT` from `convex/lib/site.ts`; guide + `lib/content.ts` static strings; doc tool sections → script names verified in Key Links above.

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| tsc / eslint / vitest / next build | orchestrator gates | tsc 0, eslint 0, 32 files / 334 tests (incl. new email test), build ok (cited, not re-run per assignment) | ✓ PASS (cited) |
| Script syntax | `node --check scripts/tavus-pal.mjs` | OK (verifier-ran, allowed) | ✓ PASS |
| Meet dry run | `SITE_URL=https://www.spectrumweb.co node scripts/tavus-pal.mjs --dry-run --skip-documents` | exit 0, ~4,910 tokens, 11 tools, `swc-ming`, `spectrumweb-ming` (verifier-ran, allowed) | ✓ PASS |
| Voice dry run | same + `--outbound` | exit 0, ~4,972 tokens, presentation/magic_canvas detached (verifier-ran, allowed) | ✓ PASS |

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| DOC-05 | 14-01 | Knowledge docs teach the enterprise PAL (09, 08, 00, README) | ✓ SATISFIED | Truth 1 above |
| DOC-06 | 14-01 | MEETINGS-SETUP.md enterprise sections (model, perception, capabilities, env, connectors, dictionary, auth, Meet limits) | ✓ SATISFIED | Truth 2 above (setup half) |
| DOC-07 | 14-01 | Runbook + mutation plan create sequence, connector linking, live tests | ✓ SATISFIED | Truth 2 above (runbook half) |
| DOC-08 | 14-01 | Visitor honesty copy in email, guide, booking copy; no transcript-only | ✓ SATISFIED | Truth 3 above |
| DOC-09 | 14-01 | Lint, tests, build, both dry runs pass | ✓ SATISFIED | Truth 4 above (cited + verifier-ran dry runs) |

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| `docs/ming/09-tools-slides-and-voice.md` | 5 | "The eight meeting tools are …" enumerates nine names (`swc_compare_shapes` double-counted: once in the meeting-tools list, once in the lookup pair) | ℹ️ Info | None on behaviour — the distinct total is still exactly eleven (8 + lookup + recap with the shared id), every name exists in the script, and the dry run prints eleven tools. Suggest dropping `swc_compare_shapes` from the meeting-tools enumeration since the next clause assigns it to the lookup pair. Not a gap: no contract flag category covers it. |
| — | — | `TBD`/`FIXME`/`XXX`/`TODO`/`PLACEHOLDER`/stub returns in phase-touched files | None | No hits; no hardcoded empty render data; no console.log-only handlers |

**Explicit non-findings** (contract flag categories checked and clear): no tool/env/guardrail/capability name in the docs is absent from `scripts/tavus-pal.mjs` or `convex/lib/draft.ts`/`recap.ts`; no claim anywhere that Magic Canvas or slides work inside Google Meet (every presentation/canvas statement is Tavus-surface-only with the Meet fallback line); no leftover transcript-only, "starts fresh", or "does not search the public web" promise (all greps exit 1); no stale `-2` username suffix — the only `-2` mentions are the conditional taken-username error path documented identically in the script (`tavus-pal.mjs:787-796`), the runbook and the setup guide, which is intended behaviour, not a stale value; both runbooks carry all five live tests.

### Human Verification Required

None. The remaining live-call behaviour (perception on a real screen, deck email delivery, memory on a second call, the Meet presentation attempt) is owned by Phase 15's live provisioning and cutover, which this phase's runbook already scripts as ordered checkboxes — not a Phase 14 criterion.

### Gaps Summary

No gaps. All four ROADMAP success criteria (four plan must_haves, DOC-05..DOC-09) hold in the working tree with file-read and grep evidence gathered by the verifier, gate results cited from the orchestrator, and the two allowed dry runs re-executed green by the verifier. One info-level wording note (the "eight vs nine" enumeration) is recorded above and needs no closure plan. Status is `passed`; Phase 15 may proceed.

---

_Verified: 2026-10-09_
_Verifier: Claude (gsd-verifier)_
