# Phase 14 Plan 01: Documentation and Privacy Copy Summary

**Phase:** 14-documentation-and-privacy-copy
**Plan:** 01
**Status:** complete
**Date:** 2026-10-09

## One-liner

Knowledge docs, setup guide, runbook and mutation plan rewritten for the enterprise PAL (eleven tools, capabilities, perception, connectors), and visitor copy now honestly states what Ming sees, remembers and sends, with a render test on the confirmation email.

## Tasks completed

All five plan tasks executed. No commits made and no gates run, per contract (orchestrator owns lint, tests, build, dry runs and commits).

### Task 1: docs/ming/09 rewritten

- Names all eleven tools with exact script names: the eight meeting tools plus `swc_lookup_build_plan` and `swc_intro_call_recap`, with new sections for `swc_send_resource` (in-call chapter-deck email, duplicate refusal, failure line), `swc_followup_preference` (email/phone/video channel, windows, card follow-up row) and `swc_screen_observed` (vision origin, kind enum, credentials firing ban, pairing with visual awareness queries).
- Capabilities section: four attached by default, `TAVUS_SKILLS_OFF` detach semantics, voice profile never attaches presentation/magic_canvas, `TAVUS_SLIDES_TRIGGER` default `on_demand`.
- Presentation and Magic Canvas stated as Tavus-surface-only (video room, embed, widget), never Google Meet; canvas never compiled for audio-only, chat or `meeting_url`.
- Web search scope (current facts only, visitor's business to prepare, sourced aloud), memory with correction (same-email participant tags, hashed, stranger rule), perception consent (Raven-1, limited emotion recognition, awareness queries, second-person greeting, no-winner rule), connectors confirm-before-writing plus never-delete.
- No "stays off" for memory, internet_search or magic_canvas; all tool auth noted as the `x-site-key` header.

### Task 2: doc 08 edge cases, 00 brief rewrite, README index

- `08-speech-and-edge-cases.md`: four new H2s with exact titles and quoted say lines ("A screen share shows secrets" with "Stop there, please" plus live-key rotation; "Several participants disagree" with no-winner line; "They ask her to write to an external system" with confirm-and-wait line plus never-delete; "They say her memory is wrong" with correction-acceptance line). "Tool failure" extended in place (still exactly one such H2): connector outcomes reported once, never invented. Email section rewritten: Ming can email one chapter deck plus card link on request via `swc_send_resource`; nothing else.
- `00-ming-brief.md`: may-do list gains screen notes, business web lookup, same-email memory with correction, in-call deck email, follow-up preference. May-nots rewritten: no "starts fresh", no "does not search the public web"; web search scoped to the visitor's business plus current facts, emails limited to only a chapter deck plus card link on request, memory across same-email calls with correction replacing the note, plus screen-secret, no-winner, confirmed-writes-only/never-delete, and never-invent-tool-results may-nots.
- `README.md`: 08/09 entries describe the new content; still 21 documents, `swc-ming` tag section untouched, no aimee references.

### Task 3: MEETINGS-SETUP.md enterprise sections

- "Skills policy" replaced with: model and perception layers (`tavus-gpt-5.6-terra` via `TAVUS_LLM_MODEL`, Raven-1 limited emotion recognition, awareness queries, visual tool prompt); capabilities and `TAVUS_SKILLS_OFF`; `TAVUS_SLIDES_TRIGGER`; `TAVUS_MEMORY` (default on, `off` omits `participant_tags`, hashed `swc-` tags); `TAVUS_CONNECTORS` with the `--connector-add Linear https://mcp.linear.app/mcp --auth oauth2` command, `authorize_url` linking for the Spectrum Web Co team, `save_issue`-only scoping, re-run plus `--check`; pronunciation dictionary ("Spectrum Web Co terms", ten alias rules, upsert-by-name); `x-site-key` header tool auth; Google Meet versus Tavus room limits (canvas never, presentation undocumented, greenscreen n/a, never promise slides/canvas in Meet).
- Also fixed stale `tavus-gemma-4` mentions (PAL settings, optional vars) to `tavus-gpt-5.6-terra`, guardrail count 15 to 22 net (15 + 8 new minus retired slides_not_on_meet), optional-vars line gains the four env flags, and the knowledge-base intro now says knowledge-first with scoped web search instead of "not from the open internet".
- The single `pf4fee2148aa` retirement note kept verbatim; no "stays off"/"stay off" remains.

### Task 4: runbook and mutation plan

- Both files carry the enterprise create sequence (tag `swc-ming`, usernames `spectrumweb-ming` meet / `spectrumweb-ming-voice` voice, `/ming/kb` manifest, 27 documents, dictionary and capability rows in `--check`), the connector-linking sequence (`--connector-add`, open `authorize_url`, `TAVUS_CONNECTORS` JSON with `save_issue`, re-run, `--check`), the env flags with defaults, and the five live tests (screen share with secrets variant, deck by email with duplicate refusal, follow-up preference, second call with same email plus correction, "show me the slides" presentation attempt with result recorded).
- Mutation plan payload updated: model `tavus-gpt-5.6-terra`, 13 objectives, 22 guardrails net (15 + 8 new minus retired slides_not_on_meet), 11 tools, dictionary, `x-site-key`, capability/`slides_trigger` wording, ~4,872-token prompt; verify rows list the new drift rows; cutover notes `TAVUS_MEMORY` default-on participant tags.

### Task 5: visitor honesty copy plus render test

- `emails/MeetingConfirmed.tsx` "How the call works" panel gains the five sentences (shared screen, same-email notes, business web lookup, in-call chapter deck, "Video is not recorded; the transcript goes to Ove at Spectrum Web Co"), one per source line.
- `content/guides/ai-hosted-intro-call.md` "How the call works" paragraph carries the same five facts; "What she won't do" needed no change (no contradiction).
- `lib/content.ts` booking host body plus three new points (shared screen, same-email notes, in-call deck); no test covers booking copy.
- `lib/meeting-confirmed-email.test.ts` (new; under the vitest include path, written like `lib/recap.test.ts` with `render` from `@react-email/components`, `createElement` from react and the default export of `../emails/MeetingConfirmed`, no JSX): renders scheduled and now modes, asserts all five facts plus the Ove line, asserts no `transcript-only`.

## Files changed

Modified: `docs/ming/09-tools-slides-and-voice.md`, `docs/ming/08-speech-and-edge-cases.md`, `docs/ming/00-ming-brief.md`, `docs/ming/README.md`, `MEETINGS-SETUP.md`, `.planning/phases/05-verification/05-USER-SETUP.md`, `.planning/tavus/mutation-plan.md`, `emails/MeetingConfirmed.tsx`, `content/guides/ai-hosted-intro-call.md`, `lib/content.ts`.
Created: `lib/meeting-confirmed-email.test.ts`, `.planning/phases/14-documentation-and-privacy-copy/14-01-SUMMARY.md` (this file).

Untouched per contract: `.mcp.json`, `SUPABASE-*.md`, `supabase/migrations/`, `.planning/milestone.lock`, scripts, Convex, routes, and all sibling-owned paths.

## Verification exercised (allowed commands only)

- `grep -n 'starts fresh\|does not search the public web' docs/ming/00-ming-brief.md` → nothing.
- `grep -c 'swc_' docs/ming/09-tools-slides-and-voice.md` → 22 (≥ 11); three new tool names present; `Tavus surface only|Tavus video room` → 2; `stays off` → nothing.
- `grep -c` new H2s in 08 → 4; `^## Tool failure` → exactly 1; `aimee` in README → nothing.
- All seven setup tokens (`x-site-key`, `TAVUS_SKILLS_OFF`, `TAVUS_SLIDES_TRIGGER`, `TAVUS_MEMORY`, `TAVUS_CONNECTORS`, `--connector-add`, `pronunciation`) hit in MEETINGS-SETUP.md; no `stays off|stay off`.
- All six runbook tokens hit in both 05-USER-SETUP.md and mutation-plan.md.
- Email and guide each match all five honesty patterns; lib/content.ts matches 3+; `transcript-only|transcript only` → nothing in all three.
- `git grep -n -i aimee -- ':!.planning'` → only the `aimeecodes` line in `docs/ming/01-what-we-build.md` and the one MEETINGS-SETUP.md retirement note.

## Deviations from Plan

None — plan executed exactly as written, plus two consistency fixes in the same spirit: stale `tavus-gemma-4`/15-guardrail mentions in MEETINGS-SETUP.md updated to the Phase 12 values, and the knowledge-base intro sentence corrected to knowledge-first with scoped web search. No Magic Canvas or slides capability is ever claimed to work inside Google Meet.

## Deferred

- Gates (lint, vitest including the new render test, build, both dry runs) and all commits: orchestrator-owned per contract.
