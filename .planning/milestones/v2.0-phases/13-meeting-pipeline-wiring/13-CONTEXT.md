# Phase 13: Meeting Pipeline Wiring - Context

**Gathered:** 2026-10-09
**Status:** Ready for planning
**Mode:** Auto-generated (discuss skipped via workflow.skip_discuss)

<domain>
## Phase Boundary

The app side of the pipeline carries the new PAL: conversations opt into memory with a stable participant tag, perception analysis lands in the recap, the three new tools have routes that store to the draft card and send email, header auth is accepted everywhere, and the card and recap show the new fields. No changes to scripts/tavus-pal.mjs or lib/tavus-drift.ts (Phase 12 owns them) and no documentation beyond code comments (Phase 14 owns docs and visitor copy).
</domain>

<decisions>
## Implementation Decisions

### User decisions (2026-10-09)

- Memory is on by default: `joinMeeting` and `startConsentedVoice` send `participant_tags: ["swc-" + sha256(email.trim().toLowerCase()).slice(0, 24)]` unless env `TAVUS_MEMORY === "off"`. The tag never contains the address.
- The three tool routes answer with a spoken `say` line like every other tool and never return personal data (no email address in any tool response).

### Fixed contracts shared with Phase 12 (do not change names)

- Header auth: `lib/tavus-tool-body.ts` `authorised(request)` accepts the `x-site-key` header OR the `key` query parameter, each compared with `sameKey` against `siteKey("tavus")` and `legacyTavusKey()`; the build-plan route and the webhook route accept the same two carriers. Query stays because Tavus `callback_url` has no header option.
- Routes (POST, same `readToolBody` parsing of `conversation_id` / `conversationId` and `arguments`/`args`):
  - `app/api/tavus/tools/send-resource/route.ts`: body `{ conversation_id, plan }`; `plan` must be a PLAN_IDS key (else `{ ok: false, reason: "plan", say }`); loads the meeting (new Convex query `draft:contactForResource` returning `{ id, name, email, cardToken, resourcesSent }` or null); if `resourcesSent` already contains the plan -> `{ ok: true, duplicate: true, say: SAY.resourceDuplicate }`; otherwise `mailResource({ name, email, planId, deckUrl, cardUrl })` from lib/mailers (Resend, same pattern as mailMeetingLink), then mutation `draft:markResourceSent` pushes the plan; answers `{ ok: true, say: SAY.resourceSent }`; mail failure -> `{ ok: false, reason: "mail", say: SAY.resourceFailed }`.
  - `app/api/tavus/tools/followup-preference/route.ts`: body `{ conversation_id, channel, windows }`; channel must be email | phone | video (else `{ ok: false, reason: "channel", say }`); `windows` is cleaned with cleanBeat at 160 characters (BANNED still applies, so an ISO date or an effort phrase is refused with the blocked say line; phrases like "Tuesday or Thursday afternoon, Sydney time" pass); mutation `draft:notePreference` stores `preferredContact` and `preferredTimes`; answers `{ ok: true, say: SAY.preferenceNoted }`.
  - `app/api/tavus/tools/screen-observed/route.ts`: body `{ conversation_id, kind, summary }`; kind must be dashboard | code | diagram | document | other; summary cleaned with cleanBeat; mutation `draft:observeScreen` stores `observedOnScreen` = `"<kind>: <summary>"` (one line, <= TEXT_MAX); answers `{ ok: true, kind, say: SAY.screenObserved(kind) }` where the say line names the kind ("I can see your dashboard; I've noted the current state on the card. Say the word if you'd rather I didn't.").
- Draft fields: `observedOnScreen`, `preferredContact`, `preferredTimes` (convex/schema.ts draft object, convex/lib/draft.ts DraftCard and PUBLIC_KEYS, readbackSay adds "On screen you showed ..." and "You'd like Ove to follow up by ... around ...", the /meetings/[token] card rows "Seen on screen", "Follow-up"). Meeting fields: `resourcesSent: string[]`, `perceptionAnalysis: string`.
- Webhook: `readTavusEvent` maps `event_type: "application.perception_analysis"` with `properties.analysis` (string) to `{ conversationId, event: "application.perception_analysis", perception }`; `meetings:tavusEvent` stores it as `perceptionAnalysis` on the meet channel only (voice rooms have no camera) and returns `{ duplicate: false, recap: false, channel, meeting }`; `canvas.interaction` events are accepted and ignored (return ok).
- Recap email: emails/MeetingRecap.tsx renders a "What Ming noticed" block (perceptionAnalysis) when present and a "Follow-up" line (preferredContact / preferredTimes) and "Seen on screen" from the draft when present; `recapProps` in lib/recap.ts passes them.

### Claude's Discretion

Say-line wording (keep the SAY style: short, spoken, "Ove confirms it in writing" where a commitment could be read), test structure (mirror the existing route tests and convex-test patterns), and whether `draft:contactForResource` and `draft:markResourceSent` are one mutation or a query plus a mutation.
</decisions>

<code_context>
## Existing Code Insights

- Tool routes: app/api/tavus/tools/*/route.ts use `authorised`, `readToolBody`, `loadTool`, `speak`, `toolSecret`, `toolText` from lib/tavus-tool-body.ts; Convex functions in convex/draft.ts (captureBeat, readCard, chooseShape, noteSplit, meetingForVoice, publicCard) use `findMeetingByConversation`.
- Auth matrix test app/api/tavus/tools/auth.test.ts imports every POST handler; extend it to ten routes and add a header case.
- lib/mailers.ts (Resend) has mailMeetingLink, mailMeetingIssue, mailMeetingRecap; emails/*.tsx are React Email components rendered in tests via @react-email/components `render`.
- lib/recap.ts readTavusEvent parses callback bodies; lib/recap.test.ts covers it; recapEmail/voiceRecapEmail build MeetingRecapProps.
- convex/meetings.ts tavusEvent handles meet and voice channels with claims (recapClaimedAt, voiceRecapClaimedAt); keep those paths untouched.
- Deck URL: `${origin}/ming/presentations/${planId}.pdf`; card URL: `${origin}${cardPath(cardToken)}` (cardPath in convex/lib/draft.ts); origin = meeting.siteUrl || site.url, as app/api/meetings/notify/route.ts does.
- `local://tavus-api-facts.md` documents participant_tags and the perception_analysis event.
</code_context>

<specifics>
## Specific Ideas

- Participant tag helper lives in convex/lib/tavus.ts (node:crypto createHash is available in Convex actions) with a unit test proving two spellings of the same address map to one tag and that TAVUS_MEMORY=off omits the field.
</specifics>

<deferred>
## Deferred Ideas

- Storing canvas interactions (only relevant on a Tavus-hosted surface).
</deferred>
