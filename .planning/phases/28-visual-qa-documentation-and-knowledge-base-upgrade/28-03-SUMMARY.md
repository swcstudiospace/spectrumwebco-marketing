# Phase 28 Plan 03: Documentation and Knowledge Base Upgrade Summary

One-liner: docs/ming 09, 27, 28, 31, README, MEETINGS-SETUP.md and .env.example now describe exactly what phases 22-27 shipped, proven by the full suite.

## What changed per file

- docs/ming/09-tools-slides-and-voice.md: thirteen fixed tools (twelve serve the call, one runs after it); the meeting-tool list gains swc_confirm_draft; new Confirmation section (route app/api/tavus/tools/confirm-draft/route.ts through draft:confirmCard, BANNED-guarded by cleanBeat, answers SAY.confirmed); new Overlays and prompt budget paragraph (4,992 meet / 4,982 outbound tokens against the 5,000 guidance).
- docs/ming/README.md: line 18 now reads thirteen fixed tools (eleven meeting tools, the build-plan lookup and the post-call recap); the (33) count still holds (00-31 plus README, no new document).
- lib/tavus-drift.test.ts: TOOL_NAMES gains the missing swc_recall_hindsight so the fixture pins the full script set.
- docs/ming/27-call-visuals.md: AI gating corrected to the OIDC-or-key contract (isGatewayAvailable, GENUI_MODEL default openai/gpt-4.1-mini, model only on a real card, 5 s throttle GENUI_MIN_INTERVAL_MS, 30 s replay cache GENUI_SCENE_TTL_MS bounded to 200 GENUI_SCENE_CACHE_MAX, catalogue fallback, no free text, banned lines dropped); new call-agenda paragraph verified against CallAgenda and buildCallAgenda.
- docs/ming/28-question-checklist.md: q1-q8 order and 22/8 split verified unchanged against DISCOVERY_CHECKLIST and DISCOVERY_MINUTES; added the swc_confirm_draft capture line after read-back.
- docs/ming/31-build-plan-and-checklist.md: confirmations now stored through swc_confirm_draft; What-you-confirmed fills from the stored confirmation with a You-confirmed live-card row; attendee email blind-copies Ove via mailBuildPlanPdf bcc through sendEmail, no other email carries the copy.
- MEETINGS-SETUP.md: Vercel env line gains AI_GATEWAY_API_KEY (off-Vercel only) and GENUI_MODEL; room-is-the-venue gating corrected; tool auth nine to eleven; delivery section states the blind copy; case-study recipe replaced with a docs-only fenced CaseStudy example; unrun steps extended with PAL provisioning; new five-step human QA script for one real call.
- .env.example: appended empty AI_GATEWAY_API_KEY and GENUI_MODEL; no other Phase 27 key missing.

## Corrected claims with code evidence

| Claim | Evidence |
|---|---|
| Eleven meeting tools plus lookup plus recap, thirteen total | scripts/tavus-pal.mjs meetingTools array (capture, readback, confirm, compare, pace, note-split, prepare-voice, send-resource, followup, screen, recall-hindsight), lookupTool, recapTool |
| Confirm contract (agree once, correction via capture, route, mutation, SAY.confirmed) | app/api/tavus/tools/confirm-draft/route.ts, convex/lib/draft.ts SAY.confirmed and cleanBeat |
| OIDC-or-key gating, exact VERCEL check | lib/call-scene-ai.ts isGatewayAvailable |
| GENUI_MODEL default openai/gpt-4.1-mini | lib/call-scene-ai.ts DEFAULT_MODEL |
| Throttle 5 s, TTL 30 s, cap 200, catalogue fallback, card-only model call | app/api/meetings/genui/route.ts GENUI_MIN_INTERVAL_MS, GENUI_SCENE_TTL_MS, GENUI_SCENE_CACHE_MAX, draft:publicCard branch |
| Agenda N of 8, phase, next, minutes, polite live region, hidden with no data | components/draft/CallAgenda.tsx, lib/call-agenda.ts buildCallAgenda |
| Checklist order, 22/8 split, beat mapping | lib/discovery-checklist.ts DISCOVERY_CHECKLIST, DISCOVERY_MINUTES, SOURCES |
| Confirmations fill What-you-confirmed | lib/ming-build-plan-scene.ts confirmations from draft.confirmed; You-confirmed row in LiveCompanionDraft |
| Blind copy on attendee send only | lib/mailers.tsx mailBuildPlanPdf bcc, lib/email.ts sendEmail, lib/mail-build-plan-pdf.test.ts bcc matrix |
| CaseStudy exact fields | lib/case-studies.ts CaseStudy type |
| Overlays paragraph and token numbers | scripts/tavus-pal.mjs overlaysSection; dry-run prints 4992 meet, 4982 outbound |

## Test evidence

- node scripts/tavus-pal.mjs --dry-run and --dry-run --outbound exit 0; printed 4,992 and 4,982 tokens match doc 09.
- Doc subset (mock-meetings, discovery-checklist, drift, kb, plans, build-plan-scene, call-scene, call-scene-ai, discovery-prompts, case-studies, mail-build-plan-pdf, call-agenda): 12 files, 128 tests pass.
- npm test: 65 files, 844 tests pass (matches the plan baseline exactly).
- npx tsc --noEmit --incremental false: exit 0.
- npm run lint: 0 errors; 4 warnings, all pre-existing unused-eslint-disable directives in convex/_generated (untouchable, not this plan's files).
- No provider write, Tavus call, live email, SMS, publication or deployment performed; presentations PDFs untouched; no new dependency.

## Deviations from Plan

None - plan executed exactly as written. One plan-anticipated fixture fix: TOOL_NAMES lacked swc_recall_hindsight and gained it, as the task instructed.

## Known Stubs

None. No empty values, placeholders or unwired data added; the fenced case-study row uses angle-bracket placeholders by threat-model design (T-28-03) and the catalogue stays empty.

## Self-Check: PASSED

- All eight owned files edited and committed; SUMMARY.md written.
- Commits 6272ae7, 4cd9a5e, 0f6c236 present in git log.
- Only plan-scoped paths staged (explicit git add); sibling plans' files untouched.

## Round 2 (post room, PDF and checklist changes)

Verified each new fact in code, then updated:

- docs/ming/27: deck bullet now states pinned phone stage (sticky under header, call bar inside, one-line agenda beneath, scroll into view once, no animation under reduced motion), wide breakout at about 1100px with face-band fit from measured stage width (`lib/stage-float.ts`), in-flow fallback, Previous/Next always visible with body-only scroll and Ask this on the questions slide (Round 3b confirmed landed in `components/draft/CallVisuals.tsx` at finish time), HUD hidden on meeting pages with content clearing the fixed header, and the one-line compact agenda.
- docs/ming/31: checklist outcome now quotes the exact `sceneChecklistLine` sentences (N-of-8 plus Still-to-cover, all-8, none-answered variants).
- MEETINGS-SETUP.md: venue line updated to match; new Visual QA harness subsection (10 states, commands, limits, seven-PDF two-page sentence); Human QA script extended to the ordered nine-step call.
- Docs 04 and 28 untouched by design: Ming's own question wording stays.
- Gates: dry runs exit 0 (4992/4982), doc subset green, npm test 66 files / 860 pass on re-run (one transient failure in an unowned file on the first pass, clean on the immediate re-run, left alone), tsc exit 0, lint 0 errors.

Commits: 66a2e4b docs(28-03) round 2 pinned stage and PDF lines; c8a1180 docs(28-03) round 2 venue, harness and QA script.

## Self-Check (Round 2): PASSED

- Round 2 commits present; only owned paths staged; no provider writes.

## Review fixes (28-REVIEW-CONTENT I-01, I-02)

- Committed the pending doc 27 deck-controls sentence (70fcaad) after re-verifying against `components/draft/CallVisuals.tsx`.
- I-01: doc 09 token counts now dated 2026-10-12, flagged as drifting with every prompt or catalogue edit, with the dry run named as the live check.
- I-02: QA step 9 now schedules the call past 8pm Sydney or records quiet-hours as unit-path coverage (`lib/meetings-attendee.test.ts` quiet-hours test verified in code).
- M-01 (two-page test pin) is not this plan's file; left for the owning executor.
- Gates: dry runs exit 0 (4992/4982), doc subset 5 files / 86 pass, npm test 860 pass, tsc exit 0, lint 0 errors. Commit 21c047a.

- sms-plan (commit 0475d7e): doc 09 kinds list gains `sms-plan` (PDF link by text, stored `plan` consent, once-only marker shared with the automatic send), verified in the send-resource route and script enum; doc 31 and MEETINGS-SETUP checked, no contradiction, no duplication. Token figures refreshed to 4,994/4,984 with the measured/drifts wording kept. Gates: doc subset 6 files / 91 pass, npm test 66 files / 867 pass, tsc 0, lint 0 errors. Commit 95a3a19.

## Greptile round 1 docs (Refs SPE-10279)

- Doc 26 SMS paragraph: quotes the new two-text checkbox hint verbatim from `lib/content.ts`, notes the automatic plan text counts in the shared two-text budget (`sms:plan` in `resourcesSent` via `markPlanSmsSent`), the stored-supported-plan gate with the pull-up-a-plan say line, and failed-claim-reported-as-failure.
- MEETINGS-SETUP delivery: end-of-call-only automatic send (same signal as owner-recap claimable, never mid-call), sweep retry split into attendee-only `attendee-pdf` (owner recap untouched) and bounded `plan-sms` (planSmsAttempts/planSmsDueAt, two-day age, quiet-hours hold, once-only, STOP honoured); plan-SMS section quotes the checkbox hint and the sms-plan gate.
- Doc 31: chosen marker and What-you-confirmed gated on matching draft planId; other-plan PDFs show neither.
- Gates: dry runs exit 0 (4994/4984), doc subset 6 files / 91 pass, npm test 68 files / 889 pass, tsc exit 0, lint 0 errors. Commit 7f16aa7.

- Docs 2 (Refs SPE-10279): doc 26 SMS paragraph gains the ten-minute claim lease (stale/legacy reclaim, number-free logging), the sweep's no-attempt holds (STOP, no consent, used budget), sent_unconfirmed coverage without email resend, and plan-before-quiet ordering — all verified in convex/sms.ts, convex/meetings.ts, lib/meetings.ts. Setup attendee paragraph gains the owner-independent attendee leg (owner retry signal unchanged) plus the same plan-sms/sent_unconfirmed/skips detail; opt-in paragraph gains the claim lease and logging. Gates: dry runs exit 0 (4994/4984), doc subset 6 files / 94 pass, npm test 68 files / 904 pass, tsc exit 0, lint 0 errors. Commit 805afd2.

- Docs 3 (Refs SPE-10279): lease removed after round 2 — doc 26 and setup opt-in paragraphs now state at-most-once claims (any row reads duplicate, stuck unconfirmed blocks its key, logging stays number-free); setup delivery paragraph gains the terminal plan-key skip and the call-anchored retry window (email send time, else email claim, else call end). Verified in convex/sms.ts, convex/meetings.ts, lib/meetings.ts. Gates: dry runs exit 0 (4994/4984), doc subset 6 files / 94 pass, npm test 68 files / 906 pass, tsc exit 0, lint 0 errors. Commit 618e20f.

- Docs 4 (Refs SPE-10279): one clause each in doc 26 and setup — terminal hold logs once with the meeting id only and marks the leg terminal (verified: same-mutation patch to MAX, later sweeps skip pre-lookup; sent_unconfirmed exact-match already stated). Gates: dry runs exit 0 (4994/4984), doc subset 6 files / 94 pass, npm test 68 files / 906 pass, tsc exit 0, lint 0 errors. Commit c94e39f.
