---
requirements-completed: [DOC-10, DOC-11, DOC-12]
---

# Phase 26 Plan 01: Ming Documentation and Knowledge Base Upgrade Summary

Docs 09, 26, 27, 28 and README now teach what phases 22-25 merged (twelve tools, MeetingInvite-primary dispatch, singular `/meeting/` links, scene model, interactive whiteboard, automatic PDF delivery), new doc 31 describes the Build Plan and checklist, video-intake.pdf says embedded room, and MEETINGS-SETUP.md covers the link shape, the `plan` SMS kind, automatic delivery, the empty catalogue recipe and the unrun publication/recrawl note. No product code changed; no provider write occurred.

## Commits (all ending `Refs SPE-10195`, no push)

- `0ceea0a` docs(26-01): tasks 1-3 bring docs 09, 26, 27, 28 into agreement with merged code
- `5389618` docs(26-01): task 4 adds build-plan doc 31 and indexes it in README
- `ac8817c` docs(26-01): task 5 video-intake PDF says embedded room, not Meet
- `e532e4e` docs(26-01): task 6 setup covers link shape, plan SMS, delivery, catalogue, unrun steps

## What changed (all verified against merged code first)

**Task 1 — doc 09** (`docs/ming/09-tools-slides-and-voice.md`): kept the twelve-tool head, verified name-for-name against `scripts/tavus-pal.mjs` (`swc_capture_beat`, `swc_readback`, `swc_compare_shapes`, `swc_pace`, `swc_note_split`, `swc_prepare_voice_followup`, `swc_send_resource`, `swc_followup_preference`, `swc_screen_observed`, `swc_recall_hindsight` in `meetingTools` plus `swc_lookup_build_plan` as `LOOKUP_TOOL` plus `swc_intro_call_recap` as `RECAP_TOOL` in `convex/lib/recap.ts`). Draft-card path is now `/meeting/` plus a token citing `cardPath`. Added the `plan-pdf` renderer paragraph (`mailBuildPlanPdf` builds `buildPlanScene` + `checklistProgress`, text fallback, blocked refusal, draft line every page) and the automatic once-only attendee delivery + `plan` SMS kind paragraph (`sendAttendeePdf`, `claimBuildPlanPdf`, Convex sent marker, owner recap unchanged, `smsPlanPdfText` one segment). Replaced the "not a drawing surface" passage with a pointer to the document 27 whiteboard; kept the `whiteboard` send kind refused. SMS kinds now read `invite`/`plan` at booking, `card`/`deck`/`plan` in call.

**Task 2 — doc 26** (`docs/ming/26-meeting-invites.md`): "Verified scope" replaced with "Dispatch truth" — `MeetingInvite` with card URL (subject `You're invited: 30 minutes with Ming, <when>`) is primary per `mailMeeting`, `MeetingConfirmed` only the no-card-URL fallback. Every link reads `/meeting/<cardToken>` (3 hits, 0 `/meetings/<cardToken>`). SMS section rewritten to merged behaviour: booking stores `invite`+`plan` (`sms:recordConsent`), `smsInviteText` fixed copy one GSM-7 segment, three in-call kinds (`sms-card`, `sms-deck`, `sms-plan` carrying only the `/plan.pdf` link), STOP/quiet-hours (8pm-8am Sydney)/duplicate/budget-of-two refusals.

**Task 3 — docs 27, 28**: doc 27 "three sources only" replaced with the scene model as the single source the room and PDF read (`buildPlanScene` from `BUILD_PLANS`/`PLAN_FLOWS`/draft card; nodes/edges, patterns, two alternatives with the `chosen` marker rendered as `Confirmed:`, open questions, confirmations, verbatim beats; BANNED trip yields no scene). "What this is not" replaced with the interactive whiteboard (`CallWhiteboard`: tap-for-role, pin, `whiteboardAskText` ask channel, `MingRoom` mounting, null-scene silence, BANNED lines dropped). AI SDK paragraph extended with allowlisted focus (`applyFocus`, per-request allowlists, unknowns dropped, `source: "model"`, catalogue fallback). Send line includes the PDF link text; PDF line is scene-driven with the draft line every page. Empty-catalogue rule kept; no client invented. Doc 28 keeps the 22/8 split and eight-question order and adds "The checklist module" naming `lib/discovery-checklist.ts` (`DISCOVERY_CHECKLIST` q1-q8, `DISCOVERY_MINUTES = { total: 30, questions: 22, wrap: 8 }`, exact `checklistProgress` beat mapping, openQuestion marks nothing).

**Task 4 — doc 31 + README**: new `docs/ming/31-build-plan-and-checklist.md` (418 words, H1 + five H2: contents, sources, draft line with the exact `BUILD_PLAN_PDF_DRAFT_LINE` text, automatic delivery + token PDF route, empty case-study rule, standing footer). README: twelve tools, `/meeting/<cardToken>` for doc 26, doc 31 indexed, `## Documents (33)` + `Thirty-three documents in all (00-31 plus this README)`.

**Task 5 — video-intake.pdf**: single stack line `Tavus on Meet` changed to `Tavus in the embedded room` (stream length 396 to 409 recomputed); layout, draft line and Ove-confirms line preserved. Extraction: video-intake contains "embedded room", zero "meet" lines; the other five chapter PDFs contain no "Meet" wording. Route file unmodified.

**Task 6 — MEETINGS-SETUP.md**: booking-flow, room-venue, browser-room and draft-card sentences use `/meeting/<cardToken>` via `cardPath` with the `/meetings/<token>` alias rendering the same page and both disallowed in robots (line 105 historical probe note left verbatim). New section "Build Plan delivery, the plan SMS kind, the catalogue recipe and unrun steps": automatic `sendAttendeePdf` (gates, claim/confirm/release, owner recap unchanged, failure never blocks, `/meeting/<cardToken>/plan.pdf` route with noindex/no-store and 404-with-no-bytes cases); `plan` consent kind (`sms:recordConsent`, `smsPlanPdfText` one GSM-7 segment, quiet hours, budget, STOP, shared once-only marker with in-call `sms-plan`); empty `CASE_STUDIES` plus the Ove consented-row recipe (`consented: true`, approved fields only, `caseStudyForPlan` null otherwise); explicit note that web publication and the Tavus recrawl (`node scripts/tavus-pal.mjs`, `swc-ming` documents) are separate, unrun steps with no provider write; scheduled reminder texts noted as deferred and nonexistent.

## Verification output

- Targeted: `lib/ming-plans` + `lib/ming-mock-meetings` 31/31; `lib/sms` 12/12 (W1a); `convex/sms` 7/7 (W1b, separate run, no fallback); `lib/call-scene` + `lib/camera-deck` + `lib/discovery-prompts` 24/24; `lib/build-plan-pdf` 8/8; presentations route 2/2.
- Full `npm test`: 60 files, 784 tests, all green.
- Greps: T1 `/meeting/<cardToken>|/meeting/`` 1, stale 0; README twelve 1 / eleven 0; T2 MeetingInvite 1+, `/meeting/<cardToken>` 3, `/meetings/<cardToken>` 0; T3 whiteboard 3, not-canvas 0, `22` 3 in doc 28 + `lib/discovery-checklist.ts` 1 (I1); T4 doc-31 index 1, Thirty-three 1; W2 old counts 0/0; T6 `/meeting/<cardToken>` 5, consent-plan 6, unrun-note 2, recrawl-script 2.
- W3 BANNED scan (tsx import from `convex/lib/draft.ts`) over all seven changed/new docs: 09: 8 (baseline 8), 26: 1 (baseline 1), 27: 0 (baseline 2, improved), 28: 0, 31: 0, README: 0, MEETINGS-SETUP: 9 (baseline 9). PASS: zero new banned matches. Note: the raw regex trips on pre-existing prohibition phrasing ("must not quote a price", "two people", "24 hours", `$VAR`, ISO dates in provenance), so the check is applied as no-new-hits, not zero-hits — a literal zero-hit gate is unsatisfiable without deleting the standing rules.
- `npm run lint`: 2 errors + 9 warnings, ALL from a peer's uncommitted in-flight edit to `lib/build-plan-pdf.tsx` (import swap removed `Rect`/`Circle` while usages remain) plus `lib/ming-build-plan-scene.ts` — none of my files (docs/PDF/MEETINGS-SETUP only, all committed). Left untouched per scope boundary.
- `npm run build`: not run per assignment (concurrent orchestrator build owns it).
- No provider writes: `scripts/tavus-pal.mjs` never invoked; no recrawl, deployment, Tavus conversation, booking, live email/SMS. Untracked user files and `.planning/STATE.md`, `ROADMAP.md`, `state.json` untouched.

## Deviations

None from the plan's substance. Interpretations recorded: (1) W3 applied as no-new-hits (see above); the pre-existing hits are prohibition phrasing, not content violations. (2) MEETINGS-SETUP.md line 105 historical probe sentence keeps its `/meetings/<token>` text as history. (3) README twelve-tool fix landed in the task 4 commit rather than task 1's; all plan greps pass on the final tree. (4) Doc 31 title/section order per CONTEXT discretion. (5) PDF regenerated by byte-surgical replacement (static checked-in artefact, no generator exists; `lib/deck.ts` confirmed unrelated) rather than `@react-pdf/renderer`.

## Docs changed (exact list)

- `docs/ming/09-tools-slides-and-voice.md`
- `docs/ming/26-meeting-invites.md`
- `docs/ming/27-call-visuals.md`
- `docs/ming/28-question-checklist.md`
- `docs/ming/31-build-plan-and-checklist.md` (new)
- `docs/ming/README.md`
- `docs/ming/presentations/video-intake.pdf`
- `MEETINGS-SETUP.md`

## Self-Check: PASSED

All eight files on disk with the listed changes; all four commits present (`0ceea0a`, `5389618`, `ac8817c`, `e532e4e`); `git status` shows only the peer's three uncommitted `lib/` files plus pre-existing untracked files, none of mine.

## Corrective follow-up (Phase 14 re-verification gap, 2026-10-11)

- `content/guides/ai-hosted-intro-call.md` lines 13/17: "in Google Meet" rewritten to "in the interactive video room on this site"; "Google Calendar invite with the Meet link" rewritten to the shipped flow (invitation email carries the video-room link, calendar file attached, join from phone/tablet/laptop, no download, no account). Matches `emails/MeetingInvite.tsx` copy (30 minutes, shared screen, same-email memory, web lookup, chapter deck, video not recorded, draft-not-quote, Ove follows up). BANNED scan: 0 hits.
- `.planning/tavus/mutation-plan.md` line 117: "reaches the Meet room" corrected to "reaches the room" (one-word cleanup as named; sibling runbook already says "watch the room").
- Sweep of `content/`, `lib/content.ts`, `app/`, `components/` for visitor-facing "Google Meet"/"Meet link"/"Meet" intro-call promises: only `content/blog/introducing-spectrum-web-co.md:28,176` still promises Google Meet — left untouched per instruction (Phase-11-owned file). Other "meet" hits are idiomatic ("where people and agents meet"), internal identifiers (`meetUrl`, `meet1`, "Meet recap" test fixtures, meet channel names), or room-correct copy ("Meet Ming on this page"); none fixed, none wrong.
- Verification: `npm test` 60 files / 784 green; `npm run lint` 0 errors (4 pre-existing `convex/_generated` warnings); `npm run build` passed.
- Commit: `docs(26-01): phase-14 gap closes guide venue and mutation-plan wording` (files: guide, mutation plan, this summary).
