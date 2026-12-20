# Phase 22: Meeting Link Contract and Build Plan Scene Model - Context

**Gathered:** 2026-10-11
**Status:** Ready for planning
**Mode:** Auto-generated (discuss skipped via workflow.skip_discuss)

<domain>
## Phase Boundary

Every attendee link becomes `https://<site>/meeting/<cardToken>` while the plural `/meetings/<token>` page keeps rendering, and a single typed, BANNED-guarded Build Plan scene model plus discovery checklist exists for the room (Phase 23), the PDF and delivery (Phase 24) to consume. No changes to emails/* templates, booking components, the join page states, SMS consent kinds, Tavus tools or docs (Phases 23-26 own their surfaces) and no live Tavus conversation, booking submission, email/SMS send, provider write or deployment anywhere.

</domain>

<decisions>
## Implementation Decisions

### Fixed contracts (do not change names)

- `cardPath(token)` in convex/lib/draft.ts returns `/meeting/<token>` after this phase. The three existing call sites already build through it and need no import changes: app/api/meetings/route.ts (booking cardUrl, ICS description), app/api/meetings/notify/route.ts (cardUrl for mailMeetingLink), app/api/tavus/tools/send-resource/route.ts (cardUrl for resource/card emails). SMS texts (lib/sms.ts smsInviteText/smsCardLinkText) and the ICS body receive the already-built cardUrl; the booking route additionally passes `url: cardUrl` into icsInvite so the URL/LOCATION lines carry the singular link.
- app/meeting/[token]/page.tsx stays a pure re-export of app/meetings/[token]/page.tsx; app/robots.ts already disallows both `/meetings/` and `/meeting/`, so no robots change.
- BANNED in convex/lib/draft.ts is the only profanity/quote guard: no price, date, effort or team-size text may be stored, rendered in the scene model, or pass the checklist. CASE_STUDIES stays empty; no client story is invented.
- Scene model: lib/ming-build-plan-scene.ts exports the typed model and a pure `buildPlanScene(planId, draft?)` builder derived only from BUILD_PLANS (lib/ming-plans.ts), PLAN_FLOWS (lib/ming-plan-flows.ts) and the draft card. It is the only source the room and the PDF read; any BANNED line blocks the scene (builder returns null) so Phase 23 can fall back to the deterministic catalogue scene.
- Checklist: lib/discovery-checklist.ts holds the eight product-build questions in docs/ming/28-question-checklist.md order, the 22/8 minute split constants, and a pure `checklistProgress(draft)` function over the draft card. lib/discovery-prompts.ts DISCOVERY_PROMPTS wording is unchanged; a test pins consistency between the two lists.
- Convex draft gains two optional string fields, `confirmed` (visitor's confirmation line in their words) and `checklistProgress` (snapshot line, e.g. which questions are covered): convex/schema.ts draft object, convex/lib/draft.ts DraftCard, convex/draft.ts PUBLIC_KEYS, plus readbackSay lines and buildPlanPdfLines coverage. Writes go through two new mutations with cleanBeat on every write (NOT new BEATS entries: BEATS feeds the swc_capture_beat tool allowlist owned by scripts/tavus-pal.mjs, which this phase must not touch).
- Requirement split: 22-01 covers URL-01, URL-02 and MODEL-03 (link contract plus the Convex confirmation/checklist-progress fields); 22-02 covers MODEL-01 and MODEL-02 (scene model plus checklist).

### Claude's Discretion

Test structure (mirror convex/draft.test.ts convex-test seeding and the existing lib/*.test.ts BANNED-loop style), say-line wording for the new readback bits (keep the SAY style, draft-not-commitment intact), and the exact snapshot wording of the stored checklistProgress line.

</decisions>

<code_context>
## Existing Code Insights

- convex/lib/draft.ts: BANNED regex, TEXT_MAX 400, cleanBeat, DraftCard (13 optional string fields), PUBLIC_KEYS-adjacent readbackSay, paceLine, fillFromDraft, buildPlanPdfLines/isBuildPlanPdfBlocked, cardPath currently returns `/meetings/${token}`.
- convex/draft.ts: PUBLIC_KEYS (13 keys), captureBeat/readCard/setPlan/chooseShape/noteSplit/contactForResource/markResourceSent/notePreference/observeScreen/meetingForVoice/publicCard; publicCard copies only truthy string values plus voiceUrl.
- convex/schema.ts meetings.draft object mirrors DraftCard with v.optional(v.string()) per field.
- lib/ming-plans.ts: BuildPlan (id, title, spoken, firstSlice, openQuestions tuple, boundaries, shapes a/b), BUILD_PLANS 5 ids, lookupPlan/compareShapes/shapeSpoken. lib/ming-plan-flows.ts: PLAN_FLOWS Record<PlanId, readonly FlowStep[]> (step, role, desc).
- lib/discovery-prompts.ts: DISCOVERY_PROMPTS (9 lines), DiscoveryBeats, nextPrompt order goal -> constraints -> candidateArchitecture -> firstSlice.
- Tests asserting `/meetings/`: app/api/tavus/tools/send-resource/route.test.ts (3 spots: two toContain plus one literal `https://example.test/meetings/${TOKEN}`), lib/build-plan-pdf.test.ts (cardUrl literal), lib/recap.test.ts (cardUrl literal), lib/resource-email.test.ts (toContain `/meetings/${TOKEN}`); lib/sms.test.ts already uses `/meeting/` for invite texts and `/meetings/` once for smsCardLinkText input (input URL, behaviour-neutral, update for consistency).
- app/api/meetings/route.ts builds cardUrl via cardPath and embeds it in the ICS description but does not pass `url` to icsInvite; lib/ics.ts supports optional `url` (URL + LOCATION lines).

</code_context>

<specifics>
## Specific Ideas

- Keep the change surface minimal: the singular cutover is one line in cardPath plus the ICS `url: cardUrl` pass; everything else on the link contract is test updates proving the new shape.
- The scene model carries no free text from any AI model: every string originates in BUILD_PLANS, PLAN_FLOWS or a cleanBeat-guarded draft field, and the builder re-checks the assembled lines against BANNED before returning.

</specifics>

<deferred>
## Deferred Ideas

- Case-study catalogue rows (need Ove-supplied consented stories; Phase 26 ships the empty state only).
- Whiteboard rendering, AI scene selection, PDF diagrams, automatic delivery, invitation copy (Phases 23-25 consume this phase's model).

</deferred>
