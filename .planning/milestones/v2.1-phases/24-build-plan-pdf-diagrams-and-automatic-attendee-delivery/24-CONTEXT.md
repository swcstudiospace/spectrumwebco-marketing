# Phase 24: Build Plan PDF Diagrams and Automatic Attendee Delivery - Context

**Gathered:** 2026-10-11
**Status:** Ready for planning
**Mode:** Auto-generated (discuss skipped via workflow.skip_discuss)

<domain>
## Phase Boundary

After a call the attendee automatically receives, once, a designed Build Plan PDF (architecture diagram, patterns, alternatives, confirmations, checklist outcome) by email plus an authorised link by text where consent exists; in-call plan-pdf and link requests keep working through the same renderer. Reads the Phase 22 scene model and checklist only. Does not touch convex/lib/draft.ts, convex/draft.ts, lib/ming-build-plan-scene.ts or lib/discovery-checklist.ts (Phase 22 owns them), does not change the /meeting/<token> link contract, and runs no live email, SMS, Tavus call, booking submission, provider write or deployment (every send is mocked in tests; the parent owns integrated verification).

</domain>

<decisions>
## Implementation Decisions

### User decisions (from ROADMAP Phase 24 success criteria 1-5 and the immersive brief)

- The attendee PDF is automatic and once-only: one Build Plan email with the PDF attached when a transcript or draft exists, guarded by a Convex sent marker (claim then confirm, like recapSentAt) so a retry or duplicate webhook never sends twice. The owner recap is unchanged and an attendee failure never blocks it.
- A token-addressed PDF route serves the same document for the SMS link. SMS is a link channel, never a PDF attachment channel.
- The link text is sent only with a stored opt-in of a new `plan` kind, outside quiet hours, within the per-call budget and in one GSM-7 segment; STOP is honoured.
- The send-resource tool's plan-pdf kind uses the same renderer as the automatic send.
- The draft-not-commitment line stays on every PDF page. Any line that trips BANNED means no bytes at all. Never a price, date, effort or team size on any surface; no real client story is invented (fixtures stay practice-style); the AI model never writes free text that reaches the screen (every PDF string comes from BUILD_PLANS, PLAN_FLOWS, the scene builder or the stored draft card).

### Fixed contracts shared with Phase 22 (do not change names or shapes)

- Scene model: `lib/ming-build-plan-scene.ts`, `buildPlanScene(planId, draft?)` returning `BuildPlanScene | null`; types `BuildPlanScene`, `SceneNode`, `SceneEdge`, `SceneAlternative` (confirmed with the Phase 22 planner; no fallback path needed).
- Checklist: `lib/discovery-checklist.ts` (`DISCOVERY_CHECKLIST`, `checklistProgress`).
- Token shape: `/^[a-f0-9]{32}$/` (as `app/meetings/[token]/page.tsx:25` and `cardUrlFor` in `app/api/tavus/tools/send-resource/route.ts:48-51`). An invalid token serves 404 and never leaks bytes.
- Links are built through `cardPath()` in `convex/lib/draft.ts` (read-only here; Phase 22 renames it to `/meeting/<token>`).
- Idempotency patterns to mirror: `mailBuildPlanPdf`'s `idempotencyKey` param (sha256 `resourceEmailKey` in the send-resource route); `recapSentAt`/`recapClaimedAt` claim-then-confirm with `RECAP_LEASE_MS` in `convex/meetings.ts` (plus the `releaseVoiceRecap` claimedAt-compare release); the `smsInvites` record/confirm/release claim table in `convex/sms.ts`.
- Consent machinery in `convex/sms.ts` is a generic kinds array (no schema change needed for `plan`); current granted kinds are `invite` (booking route) and `card`/`deck` (send-resource gates). The `plan` grant is a one-line kinds addition at the booking consent site, flagged for Phase 25 which owns that file and its checkbox copy.
- AGENTS.md: read `node_modules/next/dist/docs` before route/page work.

### Claude's Discretion

Convex field and mutation names (suggested: `buildPlanPdfClaimedAt`, `buildPlanPdfSentAt`, `buildPlanPdfError`, `planSmsSentAt`, `claimBuildPlanPdf`, `markBuildPlanPdfSent`, `releaseBuildPlanPdf`, `markPlanSmsSent`, `buildPlanForToken`), the PDF route path under `app/` (suggested `app/meeting/[token]/plan.pdf/route.ts`), the SMS copy wording (must stay GSM-7 one-segment), response headers, and test file layout. Voice-channel attendee PDF is deferred (meet channel only).

</decisions>

<code_context>
## Existing Code Insights

- PDF today: `lib/build-plan-pdf.tsx` (`BuildPlanPdfDocument`, `renderBuildPlanPdf` returning `{ok:false,reason:"blocked"}` before any bytes, `BUILD_PLAN_PDF_DRAFT_LINE` as a `fixed` footer); `lib/build-plan-pdf.test.ts` asserts byte reproducibility and blocked refusal via the real renderer.
- Catalogue: `lookupPlan` in `lib/ming-plans.ts:143`; `PLAN_FLOWS` in `lib/ming-plan-flows.ts`; plan ids via `isPlanId` in `convex/lib/draft.ts`.
- On-demand mailer: `mailBuildPlanPdf({name,email,planId,deckUrl,draft,cardUrl,idempotencyKey})` in `lib/mailers.tsx:129-162` (unknown plan or blocked render returns false); plan-pdf email kind in the send-resource route uses key `pdf:<plan>` in `resourcesSent`.
- Owner recap path: `deliverRecap` in `lib/meetings.ts:102-113` mails `mailMeetingRecap(recapEmail/voiceRecapEmail)` then settles `markRecapSent`/`markVoiceRecapSent`; `app/api/tavus/webhook/route.ts` calls `sendRecap`/`sendVoiceRecap` on claimed callbacks; `app/api/meetings/notify/route.ts:18` serves the sweep retry via the same `sendRecap`.
- Convex claims: `tavusEvent` in `convex/meetings.ts:404-485` (meet `claimable` on `recapSentAt`/`recapClaimedAt`, voice mirror); `sweep` in `convex/meetings.ts:520-573` resends recap through `notify`; `contactForResource`/`markResourceSent` in `convex/draft.ts:128-156`.
- SMS gates: `auMobile`, `smsQuietHours` (20-8 Australia/Sydney), `smsFitsBudget(text,1)` one-segment, `smsIdempotencyKey`, `SMS_MAX_PER_CALL=2` in `lib/sms.ts`; consent/STOP/kinds in `convex/sms.ts`; booking writes kinds `["invite"]` in `app/api/meetings/route.ts:40-53` (asserted in `app/api/meetings/route.test.ts:94-98`); send-resource SMS kinds `sms-card`/`sms-deck` gate on `card`/`deck` with duplicate/budget/quiet/STOP says.
- Convex tests use `convexTest(schema, modules)` with `makeFunctionReference` (see `convex/sms.test.ts`, `convex/meetings.test.ts`).

</code_context>

<specifics>
## Specific Ideas

- Attendee-send condition (meet channel only): a stored email, `draft.planId` passing `isPlanId`, and a transcript or stored draft beats present; otherwise skip silently (no error, no retry).
- PDF route headers: `Content-Type: application/pdf`, `Content-Disposition: inline`, `X-Robots-Tag: noindex`, `Cache-Control: no-store` (per-visitor document).
- Suggested SMS copy shape: `Your Spectrum Web Co build plan is ready: <url> Reply STOP to end.` (must pass `smsFitsBudget(text,1)` with a 32-hex token URL; test asserts it).
- The PDF link is `${origin}${cardPath(token)}/plan.pdf`, reusing the Phase 22 link contract plus the route suffix.

</specifics>

<deferred>
## Deferred Ideas

- Attendee PDF on the voice channel (intro meet channel only in this phase).
- PDF delivery for meetings with no plan on the card (skipped silently until a plan exists).
- Exporting Phase 23 whiteboard arrangement into the PDF (the PDF draws the scene-model diagram only).

</deferred>
