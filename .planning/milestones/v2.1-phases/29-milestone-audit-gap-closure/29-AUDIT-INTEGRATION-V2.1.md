# Milestone v2.1 (phases 22-28) integration audit

Repo `/root/src/repos/spectrumwebco-marketing`, checkout `gsd/milestone-closeout-v2`, HEAD `d2983b4` over main `6ac56ff`. Read-only. Only `node scripts/tavus-pal.mjs --dry-run` and `--dry-run --outbound` were run (rc 0, no provider write). Human-only criteria (real call, email, SMS, devices, provisioned PAL, publication, recrawl) are not counted as breaks.

## Summary

| Measure | Count |
|---|---|
| Cross-phase connections traced | 38 (30 WIRED, 3 BROKEN, 5 WIRED-with-defect counted under WARNING) |
| WIRED (verified end to end) | 30 |
| BROKEN (BLOCKER) | 3 |
| WARNING (fragile, dead, inconsistent or doc drift) | 19 (W1-W19) plus 3 low-priority doc items in section 7 |
| E2E flows traced | 12 |
| Flows complete | 9 |
| Flows broken | 3 |

### BLOCKERS
- **B1. STOP is never recorded.** `convex/sms.ts:53` `recordStop` and `lib/sms.ts:90` `isStopMessage` have no production caller. There is no inbound SMS route under `app/api`, and the sender is the alphanumeric `SpectrumWeb` (`lib/sms.ts:5`, `AUTH-SETUP.md:74`). `stopped` can therefore never become true, yet every text ends "Reply STOP to end.". Affects DLV-02, INV-02 and the docs claim below.
- **B2. Plan switch defeats the plan-binding guard, so a PDF can show a false "Confirmed" marker and a stale "What you confirmed" section.** `convex/draft.ts:80` `setPlan` only merges `planId`, so a prior `shapeChoice` and `confirmed` survive. `lib/ming-build-plan-scene.ts:99` binds both to `draft.planId === plan.id`, and that is now the new plan. Affects OVL-01, PDF-01, MODEL-01 and MODEL-03.
- **B3. The recap is not a scene-model consumer.** MODEL-01 and 22-02 name "room, PDF and recap". `lib/recap.ts:200-213` `cardFrom` and `emails/MeetingRecap.tsx:228-251` never read `confirmed`, `shapeChoice`, the checklist or `buildPlanScene`. Ove sees the confirmation only through the attendee-PDF BCC. 22-VERIFICATION marks MODEL-01 SATISFIED.

## 1. Link contract (URL-01, URL-02): flow COMPLETE, 3 warnings

Single builder: `cardPath` at `convex/lib/draft.ts:109` returns `/meeting/${token}`. Every link maps to it.

| Builder | Evidence | Status |
|---|---|---|
| Booking response `cardUrl` | `app/api/meetings/route.ts:197`, `base` from `lib/http.ts:16` | WIRED |
| Invitation email (`MeetingInvite` button and `FallbackUrl`) | `lib/mailers.tsx:80-86`, `emails/MeetingInvite.tsx:53-55` | WIRED |
| ICS `DESCRIPTION`, `URL`, `LOCATION` | `route.ts:210-218`, `lib/ics.ts:16-20` | WIRED |
| Booking SMS invite | `route.ts:247` -> `smsInviteText` (`lib/sms.ts:69`) | WIRED |
| `notify` kind confirmed | `notify/route.ts:54` | WIRED but dead (W3) |
| Resource, card and deck emails | `send-resource/route.ts:50-53, 91, 194` | WIRED |
| `sms-card`, `sms-deck`, `sms-plan` | `send-resource/route.ts:196-201` (`${cardUrl}/plan.pdf`) | WIRED |
| Automatic PDF email `cardUrl` | `lib/meetings.ts:164-166` | WIRED |
| Automatic plan text | `lib/meetings.ts:257-260` | WIRED |
| Room page | `next.config.ts:17` rewrite plus `app/meeting/[token]/page.tsx:1` re-export | WIRED (redundant, W1) |
| `plan.pdf` route | `app/meeting/[token]/plan.pdf/route.ts` | WIRED |
| `robots.ts` | `app/robots.ts:6` disallows `/meetings/` and `/meeting/` | WIRED |
| Plural assertions in code and tests | none remain; every `/meetings/` hit in code is `/api/meetings/` | WIRED |

Trace: `meetings:book` returns `cardToken` -> `route.ts:197` validates `^[a-f0-9]{32}$` -> `cardPath` -> email, ICS, SMS and JSON -> `BookingFlow` join button -> `/meeting/<token>`.

- **W1.** The `/meeting/:token` rewrite (`next.config.ts:17`) duplicates the re-export page (`app/meeting/[token]/page.tsx:1`). Next runs `afterFiles` rewrites before dynamic routes, so the re-export is probably dead for the one-segment path (not run in a browser). Only `plan.pdf` needs the real route. MEETINGS-SETUP documents only the re-export. Fix: delete the rewrite, or delete the re-export page and keep a `plan.pdf` route plus the rewrite, and document the one that stays.
- **W2.** `README.md:134` still says `/meetings/<cardToken>`. `MEETINGS-SETUP.md:105` still says the card "at `/meetings/<token>` returned 200". Fix: change README to `/meeting/<cardToken>` and mark the line-105 probe as historical.
- **W3.** `meetings:notify` kind `confirmed` is never scheduled. Its only occurrences are the type and arg declaration at `convex/meetings.ts:43, 461`. `notify/route.ts:51-66` and `mailMeetingLink` (`lib/mailers.tsx:92`) therefore never run. That path renders `MeetingConfirmed` with a "Join the video room" button on the raw Tavus `roomUrl` (`emails/MeetingConfirmed.tsx:80-85`), which would break URL-01 if it were ever scheduled. Related: `meetings:book` returns no `roomUrl` (`convex/meetings.ts:449-455`), yet `route.ts:24, 195` reads `result.roomUrl`. So `roomUrl` is always undefined in the booking route, and the owner booking email never gets its Room row or button (`emails/MeetingNotification.tsx:78-92`). Fix: delete the `confirmed` kind, `mailMeetingLink` and the `roomUrl` plumbing in the booking route, or return `roomUrl` from `book`.

## 2. Scene model consumers (MODEL-01): 3 of 4 WIRED, recap BROKEN

| Consumer | Evidence | Status |
|---|---|---|
| `lib/mailers.tsx` `mailBuildPlanPdf` (automatic and in-call `plan-pdf`) | `:147`, scene -> `renderSceneBuildPlanPdf`, null falls back to text layout | WIRED |
| `plan.pdf` route | `route.ts:32-52`, same scene-or-fallback pattern | WIRED |
| `genui` route -> `refineCallScene` allowlists -> `CallWhiteboard` | `genui/route.ts:89-90` attaches `sceneModel`; `call-scene-ai.ts:26-27, 80-81` allowlists patterns and node ids; `CallWhiteboard.tsx:119` reads `scene.sceneModel` | WIRED |
| `CallWhiteboard` client fallback | `buildPlanScene(planId)` with no draft; nodes, edges and patterns only | WIRED |
| Owner recap | no import; B3 | BROKEN |

- **W4. Plan-binding not mirrored.** The PDF `PlanCard` includes `siteUrl` and `card.draft`, but the route never passes `cardUrl`. `plan.pdf/route.ts:13, 34-39` omits `cardUrl`, while `mailers.tsx:152` includes it. PDF-03 says the route "serves the same document". The two differ by the "Draft notes: <url>" line (`build-plan-pdf.tsx:290, 332`). Fix: pass `cardUrl: `${card.siteUrl.replace(/\/$/, "")}${cardPath(token)}``.
- **W5. Two models.** The deck "architecture" slide uses `stackNodes(plan.spoken)` (`lib/call-scene.ts:63-73, 138`), while the whiteboard uses the flow-step nodes. Both come from the catalogue, so they never contradict, but they are two derivations.
- **W6. Doc mismatch.** `docs/ming/31:9` says "patterns are the shape labels plus the boundaries line". Code is a hand-written `PLAN_PATTERNS` table (`lib/ming-build-plan-scene.ts:36-54`). Fix: reword doc 31.

## 3. Confirmation flow (OVL-01): happy path WIRED, plan-switch BROKEN (B2)

Trace:
1. `scripts/tavus-pal.mjs:749-757` `swc_confirm_draft` (`path: "confirm-draft"`, `conversation_id` and `text` templates) and prompt line `:253`.
2. `app/api/tavus/tools/confirm-draft/route.ts:10-24`: `authorised`, `toolText`, then `draft:confirmCard`.
3. `convex/draft.ts:183-194`: `cleanBeat` (BANNED guard, 400 chars) -> `mergeDraft({confirmed})`. Schema field at `convex/schema.ts:90`.
4. `PUBLIC_KEYS` (`convex/draft.ts:44`) -> `publicCard` (`:219-235`) -> `LiveCompanionDraft` `ROWS` "You confirmed" (`components/draft/LiveCompanionDraft.tsx:40`, `visibleCardRows` `:222`).
5. Also `readCard` -> `readbackSay` (`convex/lib/draft.ts:132-143`).
6. `buildPlanScene` -> `confirmations` (`lib/ming-build-plan-scene.ts:111-118`) -> PDF "What you confirmed" (`lib/build-plan-pdf.tsx:277`), included in the `buildScenePdfLines` BANNED guard.
7. `tavus-drift.test.ts` pins the tool name list. The live PAL does not yet carry the tool (human provisioning step).

- **B2 detail.** `setPlan` (`convex/draft.ts:80-90`) and the `lookup` route (`build-plan/route.ts:15-19`) never clear plan-scoped fields. Sequence: `swc_compare_shapes` plan A choice a -> `swc_lookup_build_plan` plan B -> `draft.planId` is B, `shapeChoice` is still "a". Then `buildPlanScene(B)` has `samePlan` true, marks B's shape A "Confirmed", and prints A's `confirmed` text. The same applies on the live card (`LiveCompanionDraft.tsx:301`). `sendAttendeePdf` always renders `draft.planId`, so the documented guard "a PDF for another plan shows neither the chosen marker nor the confirmations" (`docs/ming/31:17`) never fires on the automatic path. Fix: in `setPlan`, when `planId` differs from `draft.planId`, drop `shapeChoice`, `confirmed` and `openQuestion`; do the same in `chooseShape` when the plan changes. Also clear `confirmed` on `captureBeat` (a correction after a confirmation leaves a stale confirmation) or store the plan id with the confirmation.
- **W7. Orphan writer.** `draft:noteChecklist` (`convex/draft.ts:196-206`) and `DraftCard.checklistProgress` are written by nothing: no route and no tool (grep: tests only). The checklist outcome is derived from beats (`lib/discovery-checklist.ts`). The field is read in `readbackSay`, `buildPlanPdfLines` and the PDF guard but is always empty in production. MODEL-03 text says the card "stores ... checklist progress". Fix: delete the mutation, field and reads, or add the tool.
- **W8. Checklist overclaims.** `SOURCES` (`lib/discovery-checklist.ts:45-54`) credits q3 from `observedOnScreen`, q7 from `preferredTimes`, q8 ("who decides, who owns the code") from `preferredContact` (a follow-up channel such as "email"), and q2 and q5 from the same `constraints` beat. The attendee PDF then prints "We covered N of 8 discovery questions on the call." (`build-plan-pdf.tsx:66-74`). Doc 28:34 documents the mapping but the visitor-facing sentence is not true. Fix: soften the PDF wording ("N of 8 areas have a note on the card"), or capture each answer separately.
- **W9. Marker wording.** The chosen shape is rendered "Confirmed:" (`build-plan-pdf.tsx:60`, rendered in `BuildPlanSceneDocument`), but `SAY.compareChosen` says "closer draft ... not agreed scope" (`convex/lib/draft.ts:66`). Fix: label it "Your pick".

## 4. Post-call delivery (PDF-02, PDF-03, DLV-01, DLV-02, OVL-03): email path and isolation COMPLETE, STOP BROKEN (B1)

Trace, email:
1. `app/api/tavus/webhook/route.ts:19-30`: `out.recap && !out.duplicate` (the owner-recap-claimable end-of-call signal). The owner `sendRecap` runs first, then `if (channel === "meet") await sendAttendeePdf(out.meeting)`. A mid-call callback returns `recap:false` (`convex/meetings.ts:493-524`).
2. `lib/meetings.ts:140-206` `sendAttendeePdf`: gate (email, `isPlanId`, transcript or beat); `claimBuildPlanPdf` (`convex/meetings.ts:602-618`, 90 s lease, sentAt -> duplicate); `mailBuildPlanPdf` (`bcc` Ove unless the owner is the attendee; Resend key `swc-build-plan-<id>`); on failure `releaseBuildPlanPdf(claimedAt)`; on success `markBuildPlanPdfSent`; on a marker failure release with `sent_unconfirmed` (`:185-195`) then still attempt the text.
3. Sweep: attendee loop `convex/meetings.ts:703-714` (`attendee-pdf`, 6 attempts, 10-min spacing, skips `buildPlanPdfError`). Notify route `:38-41`.
4. Plan text: `sendPlanLinkText` (`lib/meetings.ts:233-317`): fresh `getMeeting`; `planSmsSentAt`; `sms:plan` marker; `isPlanId`; `auMobile`; `consentFor` (`stopped`, kind `plan`); quiet hours; budget `sms:` count < `SMS_MAX_PER_CALL` (2, `convex/lib/sms.ts`); token; `smsFitsBudget(text,1)`; `smsConfig`; claim `sms:recordInviteSms` under `${id}:plan-pdf`; send; `confirmInviteSms` (even if the marker write fails); `markPlanSmsSent` (stamps `planSmsSentAt` and adds `sms:plan` to `resourcesSent`). Failure: `releaseInviteSms`.
5. Sweep text retry `convex/meetings.ts:727-773` (`plan-sms`): 2-day cap anchored on email send, 8 am to 8 pm Sydney hold, existing claim row skips silently, attempts bounded, consent pre-check. Notify route `:42-50` texts only and never resends the email. `normalizeAuMobile` and `sydneyHour` match `lib/phone.ts` and `lib/sms.ts`.
6. In-call `sms-plan` (`send-resource/route.ts:182-243`): plan-id gate, quiet hours, `sms:plan` duplicate, budget, claim `${meeting.id}:plan-pdf` (the same key as the automatic path), send, confirm or release, then `markSent("sms:plan")`. A duplicate answers `smsDuplicate`.
7. Owner isolation: the notify `recap` branch runs `sendRecap` then `sendAttendeePdf`; `attendee-pdf` and `plan-sms` never touch `recapSentAt`, `recapClaimedAt` or `recapDueAt`. `sendAttendeePdf` and `sendPlanLinkText` never throw. WIRED.

- **B1 detail.** `grep recordStop` finds only the definition and tests. The provider is Mobile Message with an alphanumeric sender, which cannot receive replies. Claims that are not backed: `docs/ming/09-tools-slides-and-voice.md:77` ("A STOP reply is stored against the number and future texts stay off"), `MEETINGS-SETUP.md:252` (human QA step 8), `24-VERIFICATION.md:66` ("STOP honoured"), and the checkbox hint `lib/content.ts:1160`. Every consent check reads `stopped`, but nothing writes it. Fix: add an inbound-SMS webhook (for example `app/api/sms/inbound/route.ts`, keyed by `siteKey`) that applies `isStopMessage` and calls `sms:recordStop` for the AU-normalised number, and configure Mobile Message to deliver replies (a dedicated number or reply-capable sender). Otherwise change the copy to "To stop texts, email <address>", add a manual stop path, and correct doc 09:77, MEETINGS-SETUP step 8 and the verification wording.
- **W10. Per-booking opt-in inconsistent.** The invite text requires this booking's checkbox ("a later unchecked booking is never texted", `app/api/meetings/route.ts:59-65`, `:70-72`). `sendPlanLinkText` (`lib/meetings.ts:254`) and the sweep (`convex/meetings.ts:759`) need only stored `plan` consent from any earlier booking. A visitor who ticked the box once gets plan texts on later unchecked bookings. Fix: record the opt-in on the meeting row (`smsOptIn`) and require it in the three plan-text gates, or document the difference.
- **W11. card/deck kinds unreachable.** `SMS_KINDS` needs consent kinds `card` and `deck` (`send-resource/route.ts:27-28, 174`). Only `["invite","plan"]` is ever stored (`app/api/meetings/route.ts:51`). So `sms-card` and `sms-deck` always answer `smsConsent`, yet they are in the tool enum (`scripts/tavus-pal.mjs:811`), in the prompt (spending prompt tokens), and doc 09:72 says they are recorded for in-call texts. Fix: drop `sms-card` and `sms-deck` from enum, prompt and docs, or add the consent capture.
- **W12. Quiet-hours drop.** An invite text requested between 8 pm and 8 am Sydney is silently skipped (`route.ts:79`) and never queued, though the box says "Text me the meeting link". Also, "Your ... meeting room is ready" (`lib/sms.ts:70`) is sent at booking time, up to days before the room opens (`ROOM_LEAD_MS` 10 min, `convex/lib/room.ts:5`). Fix: say "booked" in the copy and state the night limit in the hint.
- **W13. Budget accounting.** `convex/lib/sms.ts` says the 2-text budget spans "card, deck, plan, invite", but the invite is never counted (`resourcesSent` has only `sms:` entries from in-call and `markPlanSmsSent`). Practically 2 (invite plus plan) is what the checkbox says, so the visitor-facing claim holds, but the comment is wrong. Fix: correct the comment.
- **W14. sent_unconfirmed not honoured by the claim.** `claimBuildPlanPdf` (`convex/meetings.ts:609`) checks only `buildPlanPdfSentAt`. A webhook retry or a notify `recap` after a `sent_unconfirmed` release re-claims and re-sends, relying on Resend's 24 h idempotency key for dedupe. The sweep correctly skips (`:704`). Fix: return `duplicate:true` when `buildPlanPdfError === "sent_unconfirmed"`.
- **W15. In-call PDF plus automatic PDF.** The in-call `plan-pdf` (ledger `pdf:<plan>`, `send-resource/route.ts:131-143`) and the automatic send are not deduped. A visitor who asked for the PDF mid-call receives a second one after the call (and Ove two BCCs). PDF-02 reads "once". The text path does share a marker; the email path does not. Fix: skip the automatic send when `resourcesSent` has `pdf:<planId>`, or document it as a final copy.
- **W16. Prompt budget margin.** `--dry-run` prints "19977 characters, about 4994 tokens" (meet) and "19936 characters, about 4984 tokens" (outbound), rc 0. The claim in doc 09:13 and 27-VERIFICATION is CONFIRMED against the script's `length/4` heuristic (`scripts/tavus-pal.mjs:930`), but with a 6-token and 16-token margin, and it is not a real tokenizer count. Any prompt edit breaks it. Also `scripts/tavus-pal.mjs:249` still says "linked from their confirmation email" while the email is now an invitation (INV-01). Fix: trim some prompt text (the dead `sms-card` and `sms-deck` lines are free savings) and say "invitation email".

## 5. Room UI (UI-01..UI-04, OVL-02, OVL-04): flow COMPLETE, 2 warnings

- `LiveCompanionDraft` (`useQuery(publicCard)`) -> `MingRoom` props `card`, `activePlanId`, `shapeChoice` -> `CallAgenda` via `buildCallAgenda({draft: card, endsAt: info.endsAt, now})` (`MingRoom.tsx:337-340`, `agendaForRender` hydration-safe) -> compact copy in the pinned stage (`:861`) and the full copy in the aside (`:943`, mutually exclusive via `pinStage`).
- `stage-float` (`floatingDeckWidth`, `brandFrameFits`, `roomBreakout`, `stageCanvasHeight/MinHeight`, `BREAKOUT_MIN_VIEWPORT`) and `room-focus` (`nextRoomFocus`, `roomFocusTarget`) are imported and used (`MingRoom.tsx:20-21, 353-363, 698-717`). `RoomSession` is wired.
- GenUI: the fetch (`MingRoom.tsx:623`) sends `token`, `planId`, `chapterSlug` and up to 8 final lines after a 900 ms debounce, aborts on change and ignores stale replies (`sceneReq`, `stamp`). The route (`genui/route.ts`) validates the token, reads `draft:publicCard`, runs the model only when a card exists (`hasCard`), and not when `genuiInFlight` is set or within `GENUI_MIN_INTERVAL_MS` 5 s. The gate is `isGatewayAvailable()` (`AI_GATEWAY_API_KEY` or `VERCEL === "1"`, `lib/call-scene-ai.ts:50-53`). The response is `sceneIsSafe`-checked and `applyFocus` validates every id against the allowlists. The 5 s throttle exceeds the 4 s model timeout. WIRED.
- **W17. Local fallback scene ignores the card.** `MingRoom.tsx:389` calls `buildCallScene({planId, shapeChoice, chapterSlug})` with no `beats`. Beats and the "What we heard" slide appear only from the server scene after the first successful fetch. If the fetch fails or the AI path is slow, the whiteboard, deck and board show no stored beats. Fix: pass `beats: card` (it is already a prop).
- **W18. Two "next questions" can disagree.** With only a goal stored, the deck's "Ask next" is `DISCOVERY_PROMPTS[6]` "Which tools or vendors have to stay?" (`lib/discovery-prompts.ts:26-30`), while the agenda shows q2 "Who uses it, and who must not use it?" (`lib/discovery-checklist.ts:15`). Both are on screen at once. Fix: derive the deck's live question from `checklistProgress.next`, or hide the agenda "next".
- **W19. Docs.** `docs/ming/27:21` says a throttled request returns the catalogue scene, but `genui/route.ts:125-127` replays the cached AI scene within 30 s. Reword.

## 6. Invitations (INV-01..INV-03): flow COMPLETE

- `lib/mailers.tsx:80-87` picks `MeetingInvite` when `cardUrl` exists, else `MeetingConfirmed`. `MeetingInvite` shares `MeetingAgenda` with `MeetingConfirmed` and has a join button, fallback URL, phone line and draft-not-quote line. The `.ics` is attached only for a scheduled booking with no room link, which is every scheduled booking given W3 (matches `docs/ming/26`).
- The booking checkbox (`lib/content.ts:1158-1160`, rendered at `BookingFlow.tsx:224-228`) -> `smsOptIn` (`route.ts:136`) -> `recordSmsInviteConsent` stores `["invite","plan"]` -> `sendSmsInvite` gates: checkbox, `cardUrl`, AU mobile, stored `invite`, not stopped, quiet hours, `smsFitsBudget(text,1)`, config; claim/confirm/release with key `meetingId`. The text is one GSM-7 segment on `https://www.spectrumweb.co` (about 135 septets). WIRED.
- Hint accuracy: "Two texts at most: your meeting link, and your Build Plan link after the call" matches what is sent (one invite, one plan text, with the plan text shared between the in-call and automatic paths). Inaccurate points: STOP (B1), night invite drop and "ready" wording (W12), consent persistence (W10).

## 7. Docs versus code

| Item | Doc | Code | Result |
|---|---|---|---|
| Tool count | 13 (`09:5`), 12 call plus 1 post-call | `tavus-drift.test.ts` 13 names; 11 `midCallTool` plus lookup plus recap | OK |
| `swc_send_resource` kinds | 7 plus legacy `pdf` | `send-resource/route.ts:77-84` | OK, but see W11 |
| Limits | 2 texts, 8 pm to 8 am, 6 tries, 90 s lease, 3 per email, 5 per IP, 4 attempts | constants in `convex/meetings.ts:14-25`, `convex/lib/sms.ts`, `lib/sms.ts:19-23` | OK |
| AI gate and env | `AI_GATEWAY_API_KEY` or `VERCEL === "1"`, `GENUI_MODEL` default `openai/gpt-4.1-mini` | `call-scene-ai.ts:50-55, 91` | OK. `.env.example` has neither name (WARNING-low) |
| Blind copy | `09`, `31:17`, `MEETINGS-SETUP:226` | `mailers.tsx:168-178`, `lib/email.ts` `bcc` | OK. Also applies to the in-call `plan-pdf` |
| STOP stored | `09:77` | no writer | **FALSE (B1)** |
| card/deck consent recorded | `09:72` | not recorded | **FALSE (W11)** |
| Patterns | `31:9` | hand-written table | **FALSE (W6)** |
| Live card row plan-bound | `31:17` | `LiveCompanionDraft.tsx:40, 222` show `confirmed` unconditionally | **FALSE (B2 context)** |
| Endpoint list | `MEETINGS-SETUP.md:197-204` | route set `app/api/tavus/tools/*` | Omits `confirm-draft`, `followup-preference`, `screen-observed`, `build-plan`, `recall-hindsight` (WARNING-low); no mention of `/api/meetings/genui` or `plan.pdf` route |
| Plural path | `README.md:134`, `MEETINGS-SETUP:105` | singular | stale (W2) |
| ICS | (not stated) | no RFC 5545 line folding of the long `DESCRIPTION` (`lib/ics.ts:16-17`) | WARNING-low |

Docs and requirements that claim live state: none claim the PAL, publication or recrawl is done. `MEETINGS-SETUP.md:240-241` says they are unrun. The new `swc_confirm_draft` tool and the Overlays prompt exist only in the script; the live PAL `p3d4964b89c3` has neither until provisioned (human step, not a break).

## 8. API coverage and auth

| Route | Consumer | Auth |
|---|---|---|
| `POST /api/meetings` | `BookingFlow` | public, honeypot, rate limits, `smsOptIn` |
| `POST /api/meetings/notify` | `convex meetings:notify` (`failed`, `recap`, `attendee-pdf`, `plan-sms` scheduled; `confirmed` never, W3) | `x-site-key` `siteKey("notify")` |
| `POST /api/meetings/genui` | `MingRoom.tsx:623` | 128-bit token plus per-token throttle (per instance) |
| `GET /meeting/[token]/plan.pdf` | `smsPlanPdfText` links, SMS | bearer token, `no-store`, `noindex`, 404 on a bad token or no plan |
| `/api/tavus/tools/*` (12) | PAL tools (`scripts/tavus-pal.mjs`) | `authorised()` |
| `/api/tavus/webhook` | Tavus callbacks | `authorised()` |
| `convex draft:noteChecklist` | none | W7 |
| `convex sms:recordStop` | none | B1 |

Orphaned: `draft:noteChecklist`, `sms:recordStop`, `isStopMessage`, `mailMeetingLink` plus the `confirmed` notify kind. All public Convex queries (`publicCard`, `buildPlanForToken`, `roomInfo`) require the 32-hex token.

## 9. Requirements integration map

| Req | Integration path | Status | Issue |
|---|---|---|---|
| URL-01 | `cardPath` -> all builders | WIRED | W3 dead raw-Tavus path |
| URL-02 | rewrite plus re-export plus robots | WIRED | W1, W2 |
| MODEL-01 | `buildPlanScene` -> mailers, PDF route, genui -> whiteboard | PARTIAL | B3 recap not a consumer |
| MODEL-02 | `DISCOVERY_CHECKLIST` -> agenda, PDF, whiteboard | WIRED | W8, W18, script copy is hand-duplicated |
| MODEL-03 | `confirmCard`, `noteChecklist` -> schema -> card | PARTIAL | W7 `noteChecklist` unreachable; B2 |
| UI-01 | genui -> `call-scene-ai` -> allowlists -> `applyFocus` -> room | WIRED | human live check |
| UI-02 | `CallWhiteboard` -> `onAsk` | WIRED | |
| UI-03 | `BrandFrame`, `GenDeck`, `stage-float`, consented case studies | WIRED | |
| UI-04 | harness evidence only | WIRED (code) | human check |
| UI-05 | gates | WIRED | |
| PDF-01 | `renderSceneBuildPlanPdf` | PARTIAL | B2 false marker; W9 |
| PDF-02 | webhook -> `sendAttendeePdf` -> claim -> mark -> sweep | WIRED | W14, W15 |
| PDF-03 | `plan.pdf` route | WIRED | W4 differs from the email PDF |
| DLV-01 | `mailBuildPlanPdf` shared | WIRED | |
| DLV-02 | `sendPlanLinkText` gates | PARTIAL | B1 STOP; W10 |
| INV-01 | `MeetingInvite` | WIRED | |
| INV-02 | `sendSmsInvite` | PARTIAL | B1; W12 |
| INV-03 | `roomAccess` -> `JOIN_COPY` | WIRED | |
| DOC-10..12 | docs | PARTIAL | W2, W6 |
| OVL-01 | tool -> route -> mutation -> card -> PDF | PARTIAL | B2 on plan switch; needs provisioning |
| OVL-02 | genui gate | WIRED | |
| OVL-03 | `bcc` | WIRED | W15 |
| OVL-04 | `CallAgenda` | WIRED | W18 |
| OVL-05 | `--dry-run` 4994 / 4984 | WIRED | W16 margin |
| QA-01, QA-02 | harness | n/a (human) | |
| DOC-13 | docs vs code | PARTIAL | B1 claim, W6, W11, endpoint list gap |
| DOC-14 | env names and QA script | WIRED | `.env.example` omits the two AI names |

Requirements with no cross-phase wiring: QA-01, QA-02 (harness only), UI-05 (gate only).

## 10. Flows

| Flow | Result |
|---|---|
| F1 link contract | complete |
| F2a scene -> email/PDF | complete |
| F2b scene -> whiteboard/genui | complete |
| F2c scene -> recap | **broken (B3)** |
| F3a confirmation, single plan | complete |
| F3b confirmation across plan switch | **broken (B2)** |
| F4a post-call email, claim, mark, sweep | complete |
| F4b plan text with consent, in-call and automatic, shared marker | complete |
| F4c STOP opt-out | **broken (B1)** |
| F4d owner recap isolation | complete |
| F5 room UI and genui | complete |
| F6 invitations (email, ICS, SMS invite) | complete |
