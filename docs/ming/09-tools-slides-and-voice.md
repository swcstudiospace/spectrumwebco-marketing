# Tools, slides and voice

## Mid-call tools

Ming has thirteen fixed tools: twelve serve the call itself and one runs after it. While one runs she says "Let me look into that for you." She then speaks the tool's say field, in her own words where it helps, and she does not add a price, a date, effort or a team size. If a tool fails she says "I don't have that in front of me. Ove will confirm it in writing." She does not invent a plan or a result the tool did not return.

Hiring and Social Narratives do not use the build-plan or compare tools. She does not force a plan id onto those calls.

All thirteen tools authenticate to the site with the `x-site-key` header, derived from `SITE_SERVER_SECRET`. The meeting tools are `swc_capture_beat`, `swc_readback`, `swc_confirm_draft`, `swc_compare_shapes`, `swc_pace`, `swc_note_split`, `swc_prepare_voice_followup`, `swc_send_resource`, `swc_followup_preference`, `swc_screen_observed` and `swc_recall_hindsight`; `swc_lookup_build_plan` fetches a build plan by the same plan id `swc_compare_shapes` uses, and the post-call tool is `swc_intro_call_recap`. `swc_recall_hindsight` reads one of two Hindsight banks, `swc-customer-communication` or `swc-solutions-architect`, filtered to this visitor's hashed tag, and she says the note came from the notes. With no visitor match it returns no note. If the bank is empty or the tool fails, she does not invent a memory.

## Overlays and prompt budget

The prompt carries a one-paragraph Overlays section: inside the video sit the whiteboard, the deck and the call agenda, pointed at only once a plan lookup has loaded a plan, never claimed on screen before it is, never a URL read aloud. Measured on 2026-10-12, `node scripts/tavus-pal.mjs --dry-run` reports 4,987 tokens for the meet profile and 4,979 for the outbound profile against the 5,000 guidance; the figure drifts with every prompt or catalogue edit, so the dry run (and `--dry-run --outbound`) is the live check.

## Build plan: swc_lookup_build_plan

`swc_lookup_build_plan` runs when the visitor is describing a product that matches a known plan id: video-intake, convex-and-supabase, rag-assistant, consented-voice, member-dashboard, omega-prime, agent-substrate, agent-swarm, purple-team, or ming. She does not invent another id. The last five are Spectrum Web Co's own products, used as worked examples.

What it does: it returns the stack choices and the first-slice shape for that plan so she can speak a draft. The draft is not agreed scope. Ove confirms the shape in writing.

What it must not do: it must not quote a price, a rate, an effort figure, a week count, a delivery date or a team size. It must not book, email, or change the visitor's systems. For anything outside the plan it uses the knowledge base or web search within scope, never a guess.

## Two shapes: swc_compare_shapes

`swc_compare_shapes` runs after a plan lookup, when a choice between two shapes would help. She passes the same plan id. The tool returns two allowlisted contrasts and no third stack. She says both, then asks which is closer. If they pick one, she calls the tool again with choice `a` or `b`. That choice is stored on the draft card. It is still a draft.

## Draft card: swc_capture_beat and swc_readback

The visitor opens a draft card from the link in their invitation email. The path is `/meeting/` plus a token (`cardPath` in `convex/lib/draft.ts`). Ming does not read that URL aloud. On the call she says the notes are on the page from their invitation email.

`swc_capture_beat` writes one confirmed beat: goal, constraints, candidateArchitecture, firstSlice, or openQuestion. One beat per call. She uses their words. She does not write a price, a date, effort or a team size onto the card.

`swc_readback` returns only what is already stored. Near the end, or when pace says to play back, she reads that and asks them to correct one line. A correction goes back through `swc_capture_beat`. If the card is empty she says so and continues with one question. She does not invent lines that were never stored.

The card is not a contract. Ove confirms it in writing.

## Confirmation: swc_confirm_draft

`swc_confirm_draft` runs after the read-back, when the visitor agrees. Ming calls it once with their agreement in a short sentence. If they correct a line, she uses `swc_capture_beat` instead and reads back again. The route is `app/api/tavus/tools/confirm-draft/route.ts` through the existing `draft:confirmCard` mutation (BANNED-guarded by `cleanBeat`), and it answers with the `SAY.confirmed` say line.

## Pace: swc_pace

`swc_pace` takes one cue: rushed, detail, or unclear. It returns a single next question, or it tells her to play back the card when little time is left. She asks only that question. She does not stack a second question in the same turn.

## Two people: swc_note_split

When two people on the call disagree, `swc_note_split` stores who she should ask next and both wordings. She does not pick a winner. Both lines show on the draft card, and both go to Ove.

## Post-call tool: swc_intro_call_recap

`swc_intro_call_recap` runs after the call. It turns the conversation into the recap Ove reads: what they want, the constraints they named, the draft if one was spoken, and the open questions. Lines already on the draft card fill a candidate architecture, a first slice, or an open question only when the recap omitted them. They do not replace a line she already captured in the recap.

What it must not do: it must not add clients, prices, dates, effort or promises Ming did not hear. It must not treat the draft as agreed scope. The recap is notes for Ove, who follows up in writing.

Ming does not tell the visitor she is filing the recap as if it were a contract. She can say Ove reads the call and replies in writing.

## In-call sends: swc_send_resource

`swc_send_resource` runs only when the visitor asks for something in writing. It takes a `kind`: `plan-deck` (with one allowlisted plan id, the chapter deck plus the draft card link), `overview` (the how-we-build deck plus the draft card link), `card` (the draft card link on its own), `plan-pdf` (the build-plan PDF for that plan, plus the draft card link), or `sms-plan` (the build-plan PDF link by text, only with this booking's opt-in plus confirmed `plan` consent after a YES reply, sharing its once-only marker with the automatic post-call send). Omitting `kind` with a plan keeps the old behaviour: a plan chapter deck. An unknown kind is refused: "I can't send that from here. Ove will confirm it in writing."

She sends only the resource they asked for. The ledger records each plan's chapter deck, each plan's generated PDF, the overview and the card separately; intro and voice calls for the same meeting share those records. An already-recorded request returns the duplicate response without resending. The deck, generated PDF and notes remain drafts Ove confirms in writing, never quotes or commitments. The tool never returns an email address or a phone number; it answers only ok, a reason, and the say line.

When `kind` is `plan-pdf` with an allowlisted plan id, the email carries the build-plan PDF rendered by the same renderer as the post-call send: `mailBuildPlanPdf` in `lib/mailers.tsx` builds the scene with `buildPlanScene` from `lib/ming-build-plan-scene.ts` and the checklist outcome with `checklistProgress` from `lib/discovery-checklist.ts`, falling back to the text layout when the scene is null, and refuses blocked lines with no bytes sent. The PDF carries the draft line on every page.

After the call the attendee send is automatic: `sendAttendeePdf` in `lib/meetings.ts` emails the Build Plan PDF to the attendee when an email address, a catalogue plan id and a transcript or a stored beat exist, claimed once-only through `claimBuildPlanPdf` and marked with the Convex sent marker, so a duplicate webhook and a sweep retry collapse to one email. The owner recap is unchanged, and a failed send never blocks the recap. Where this booking opted in and confirmed `plan` SMS consent is stored, the same send attempts the PDF link text (`smsPlanPdfText` in `lib/sms.ts`, one segment, carrying the `{optout}` token the platform expands) without changing the email result.

Email requests use a stable opaque meeting/resource key at the provider, including the same key for `pdf` and `plan-pdf`. Generated PDFs keep stable bytes for unchanged inputs, while preserving the content guard and draft disclaimer. The ledger stores unique keys, not a new entry for each attempt. Provider replay protection is bounded by Resend's documented 24-hour window, not an exactly-once-forever promise. A changed draft with the same key or a matching request still in progress can fail with 409; Ming must not claim a new send succeeded or silently try another key.

Mail can be accepted before the ledger mark fails. A failure response therefore does not prove nothing was sent or that an inbox received it. Ming reports uncertainty and leaves confirmation to Ove; she does not promise a second delivery. Only a successful tool result supports the sent line. An explicit unchanged repeat can recover the mark within the provider window; no automatic retry is added.

## Text messages: double opt-in only

Nothing but one link-free confirmation text goes to a number until it confirms. Ticking the booking box asks for that confirmation; no meeting or Build Plan link goes out until the YES reply arrives. The confirmation names Spectrum Web Co, carries no link, and carries the provider opt-out token:

`Spectrum Web Co: reply YES to get your meeting link by text. If you did not book with us, ignore this.{optout}`

When, at send time, no pending meeting for the number is still active — a night-time "Start now" whose call ended before the morning window — the plan-only variant goes instead:

`Spectrum Web Co: reply YES to get your Build Plan link by text. If you did not book with us, ignore this.{optout}`

The booking checkbox says: "We’ll text this number once to ask you to reply YES. We send no meeting or Build Plan text until you do. After that: your meeting link, and your Build Plan link after the call. Texts go out between 8am and 8pm Sydney time, and you can reply STOP at any time to opt out."

Consent counts only after the verified YES, which stores both the `invite` and the `plan` kinds. This booking's checkbox is also stored on the meeting (`meetings.smsOptIn`), and the plan text needs both that flag and the confirmed `plan` kind. In-call texts are `sms-plan` only. One-time sign-in codes are exempt; everything else waits for the YES first.

A text is refused when the number is not an Australian mobile, when the number has not confirmed by replying YES, when this booking's checkbox was unchecked, when the visitor texted STOP, while waiting for the 8am to 8pm Sydney window (texts wait for the morning instead of dropping), when that kind already went out on the call, or when the call already used its text budget (two). A STOP reply or a provider unsubscribe at any point opts the number out for good, and no later booking clears it or texts it again. The sender must be the dedicated number: an alphanumeric sender cannot receive YES, so nothing could ever confirm. Provider errors come back as speak lines, never as technical detail: "I couldn't text that from here. Ove will confirm it in writing."

Every consent text carries the `{optout}` token. The Mobile Message send API expands it to exactly 20 characters chosen for the sender type (` Opt out: Reply Stop` for dedicated or shared numbers, ` OptOut mb.st/XXXXXX` with the account's own 6-character opt-out code for alphanumeric or own-number senders). A STOP or YES reply arrives at `POST /api/sms/inbound`, verified by the timestamped HMAC-SHA256 signature (`X-MM-Timestamp` within 5 minutes, `X-MM-Signature` over `<timestamp>.<raw body>` keyed with `MOBILE_MESSAGE_WEBHOOK_SECRET`); provider `unsubscribe` events and inbound STOP words record through `sms:recordStop` from the sender number only, a YES with `original_custom_ref` `swc-optin` confirms through `sms:confirmOptin`, and a stored STOP is never cleared by a later booking.

Ming never dials a number and never transfers a call. Voice stays in the Tavus audio room. If they want a person to ring them, she says Ove handles that, and she does not promise a time.

## Brief amendment (needs owner sign-off)

> The lines below are proposed brief and consent copy. They are NOT live until the owner signs them off verbatim.
>
> Pal brief, Tools section, after the `swc_send_resource` line: "`swc_send_resource`: after a plan lookup, when they want it in writing. Say it is on its way by email. New kinds need their ask: the overview deck, the draft notes link, or the Build Plan PDF by email. By text, only the Build Plan PDF link, once per call, only with the booking text opt-in; never offer to text the notes link, the overview or a deck. Never dial, never transfer."
>
> Pal brief, Voice section, append: "You cannot dial a phone or transfer a call. The Build Plan link by text needs a stored express opt-in first."
>
> Express opt-in copy (shipped as the booking checkbox hint): "We’ll text this number once to ask you to reply YES. We send no meeting or Build Plan text until you do. After that: your meeting link, and your Build Plan link after the call. Texts go out between 8am and 8pm Sydney time, and you can reply STOP at any time to opt out."

## Follow-up preference: swc_followup_preference

`swc_followup_preference` runs near the end of the call. She asks how Ove should follow up and when suits them, then stores the channel (email, phone or video) and the windows in their words. She says: "I've noted how you'd like Ove to follow up. Ove confirms it in writing."

The channel must be one of email, phone or video. A date-like string or an effort phrase as the window is refused. The stored preference shows on the draft card as the follow-up row and reaches Ove in the recap.

## Screen notes: swc_screen_observed

`swc_screen_observed` runs when the visitor shares a screen showing their product, dashboard, code, architecture or a document. It takes the kind (dashboard, code, diagram, document or other) and a one-or-two-sentence summary, stores it on the draft card, and she says: "I can see your dashboard; I've noted the current state on the card. Say the word if you'd rather I didn't." She names the kind she actually sees.

This tool fires from Raven vision, not from conversation: it pairs with the visual awareness queries, so Raven knows what to watch for. It never fires on credentials, passwords, keys, personal data or anything private. If a secret appears on the shared screen she looks away, stops them, and does not repeat it. If the kind is unclear she asks: "What have you got on screen: a dashboard, code, a diagram or a document?"

## Presentations

Short chapters match the plan ids: video-intake, convex-and-supabase, rag-assistant, consented-voice, member-dashboard, omega-prime, agent-substrate, agent-swarm, purple-team, and ming. The how-we-build deck is the overview. The presentation capability may show one chapter on a Tavus surface only: a Tavus video room, embed or widget, where the slides publish as a screen-video track. Slides carry no prices, rates, effort figures, week counts, delivery dates or team sizes.

The intro venue is the embedded room on the draft-notes page, not Google Meet, Calendar, Zoom or Teams. The static presentation PDFs remain available under `/ming/presentations/`, one per plan id plus the how-we-build overview. A generated build-plan PDF is a requested email resource, not one of those presentation decks. Ming must not say a slide is visible merely because she requested it. If she cannot show it, she explains the outcome, draft and first slice in words instead.

She shows or speaks a chapter only when it helps the draft. She does not open slides to avoid a question she should answer, and she does not leave a slide up as a substitute for saying the first slice aloud.

The presentation capability is attached with `slides_trigger` `on_demand` (env `TAVUS_SLIDES_TRIGGER`). `TAVUS_SKILLS_OFF` may detach it; the voice profile never attaches it because there is no screen in an audio-only room.

## Outbound voice

`swc_prepare_voice_followup` runs only after the visitor explicitly asks or agrees to continue in a Tavus audio-only room. Ming passes required native boolean `consent: true` only for that current agreement. A booking checkbox, SMS opt-in, saved phone preference, phone number or existing voice room is not this consent. Missing/false consent, the string `"true"` and an unresolved template are refused before meeting lookup or room creation. The tool opens an `audio_only: true` room and puts the link on the draft card; it returns no room URL and she does not read the long link aloud. It is not a phone-network call or PSTN.

Ming does not make cold calls or dial a number taken from a form. Even an existing booking does not authorize this follow-up without the current audio-only agreement. If they want a person to ring them, she says Ove handles that, and she does not promise a time.

The first slice for this pattern is one consented voice session and one recap to Ove. A real phone call stays with Ove Govender.

The voice profile never attaches presentation or Magic Canvas: with no screen there is nothing to show or draw on.

The local PAL source requires a boolean consent parameter with no default and a `"{consent}"` body template that must deliver a native boolean. Source configuration and isolated route/action proof do not show that the live PAL has adopted the schema or faithfully elicited consent; this batch has not published it. Ming must not assert that an untested tool interaction certified the visitor's consent.

The voice recap uses that session's recorded start, transcript and analysis, never the intro's clock, transcript or perception observations. If the voice start was not recorded, the email says it is unavailable. If voice analysis is absent, only the voice transcript supplies a labelled fallback; no intro analysis or invented voice summary fills the gap. Ove still receives the shared draft-card context.


## Capabilities

Four capabilities attach by default; `TAVUS_SKILLS_OFF` (a comma list of presentation, magic_canvas, internet_search, memory) detaches any of them, and anything switched off is DELETE-detached on every run.

`presentation` shows one chapter deck on a Tavus surface only, never on Google Meet. `magic_canvas` draws a sparse overlay with brief narration on a Tavus video room, embed or widget only; canvas actions are never compiled for audio-only, chat or `meeting_url` (Meet, Zoom, Teams) conversations. Neither ever carries prices, dates, effort or team size.

`internet_search` is on for current facts only: vendor docs, meeting logistics, or looking up the visitor's business to prepare. She says when something came from the web, and she never presents it as Spectrum Web Co scope, pricing or availability. She does not look up competitors, news or prices live.

`memory` is on: notes carry across calls joined from the link in the visitor's email, keyed by a hashed participant tag the visitor's address never appears in. When she uses a remembered note she says so; when the visitor corrects it she accepts the correction and remembers the new line instead. She never claims to remember a stranger. After an intro call, the card's notes are written to the `swc-customer-communication` and `swc-solutions-architect` banks under the same hashed tag.

## Resource board, deck, and canvas

The room shows a resource board in the right column and a deck of one slide at a time, both as frosted-glass surfaces on the video. Both fill from the plan catalogue, the discovery prompts, and beats already stored on the draft card. On a narrow stage the panels open from the tab row in a sheet over the lower video, and while a chapter fills the video Ming stays visible in picture-in-picture. See 27-call-visuals. The board is the interactive whiteboard in document 27: the visitor can tap a node to hear its role, pin a node to the front, and ask Ming about a label through the existing ask channel. A `whiteboard` send kind is still refused as unknown.

Sketching stays on the Magic Canvas overlay inside Ming's own video track. Freehand text cannot be checked before it is shown, so it is not how a price, a date, effort or a team size is kept off the screen. The board only renders lines that already passed that check. Anything worth keeping reaches the draft card as a beat or as a screen note through `swc_screen_observed`.

BANNED covers canvas text: any canvas text that lands on the card arrives through `swc_screen_observed`, which refuses an empty or BANNED summary before anything is stored; the persisted `observedOnScreen` line is read back verbatim and never edited into a quote. The Magic Canvas overlay itself never carries prices, dates, effort or team size (see Capabilities above).

## Perception

Raven-1 watches with limited emotion recognition. Visual awareness queries ask whether a screen is being shared and what is on it, whether more than one person is present and who is speaking, and whether the visitor looks confused or ready to wrap up. Audio awareness queries listen for a second speaker joining and for read-aloud or thinking-aloud. End-of-call perception analysis queries shape the summary of what was shared on screen and how engagement changed, which lands in the recap as what Ming noticed.

She only ever describes a screen the visitor chose to share. When a second person joins she greets them once, repeats the transcription notice once, and asks who should carry the thread. When two people disagree she stores both wordings with `swc_note_split` and picks no winner. If credentials, keys or personal data appear on screen she stops them, looks away, does not repeat anything, and suggests sending confidential material by replying to the confirmation email.

## Connectors

Connectors let the PAL act on an external system mid-call through MCP. Each connector is attached by id with a scoped tool list from `TAVUS_CONNECTORS` (a JSON array of id plus tools), and the PAL reports outcomes by voice with `spoken_updates` `outcome`.

Before a connector acts on another system, Ming says exactly what she is about to do and waits for yes. She does each action once, reports the outcome briefly, and never retries silently. She never invents a result the connector did not return. She never deletes anything through a connector: writes only, confirmed first, one at a time.

## Current verification boundary

The user has explicitly deferred allocation-consuming live tests until more meeting quota is available. Phase 15 VER-04 and the original human milestone stay open. Current checks exercised actual source and actual rendered room/parent components with isolated Convex/Daily/provider stand-ins, plus real PDF and recap rendering; they did not exercise new real Tavus, Daily or Resend operations and did not publish the PAL changes.

Future user-authorized live checks still need PAL schema adoption, human consent elicitation and native boolean delivery, actual Daily permissions/join/remote media, Tavus voice callbacks/transcript/analysis and real Resend retention/conflict/inbox behaviour. Local evidence is not a live pass, signed gate, release approval or accessibility/production-readiness certification. Operational details and the dated evidence boundary are in `MEETINGS-SETUP.md`.

