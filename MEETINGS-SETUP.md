# Meetings: Google Meet + Ming Chen (Tavus) on Convex

## How it works

1. A visitor books at `/book`. Next.js (`/api/meetings`) validates the form and calls the Convex action `meetings:book`, authenticated with `SITE_SERVER_SECRET`.
2. Convex stores the meeting, creates a Google Calendar event with a Meet link (Google emails the visitor an invite), opens the Meet space so Ming can join without knocking, and queues Ming. The Calendar event id is derived from the meeting id, so a retry reuses the same event instead of sending a second invite.
3. "Start now": Ming joins immediately. Scheduled: the Convex scheduler starts Ming one minute before the call. The `meetings:sweep` cron (every minute) re-queues anything the scheduler missed, retries failed Tavus joins (4 attempts, at least 30 seconds apart), retries Calendar creation every 5 minutes (up to 12 times) and emails the visitor their link when it finally succeeds.
4. Each join creates a Tavus conversation (`convex/lib/tavus.ts`) with the Meet link and a per-call briefing: the visitor's name and company, the need they picked, whether they pressed "Start now" or booked a time (with the time in their timezone), her role as the AI Solutions Architect for the call (after discovery and qualification she proposes a candidate stack and a first slice in two or three sentences, as a draft Ove confirms in writing, never pricing, effort, dates, team size or binding scope), their booking notes fenced off as untrusted visitor text, and a greeting that introduces her as the AI Solutions Architect, uses their first name, gives the transcription notice and checks they still have the 30 minutes.
5. After the call Tavus sends the transcript to `/api/tavus/webhook`, and the PAL's post-call action posts a structured recap (who, what they want, users, current state, constraints, timeline, budget range only if volunteered, decision makers, risks, next step, candidate architecture and first slice as a draft, follow-up questions) to the same webhook. Ove's recap email goes out as soon as both have arrived. If the structured recap fails or hasn't arrived 10 minutes after the transcript, the sweep sends the recap anyway, clearly labelled, with key excerpts matched from the visitor's own words, the gaps to cover and the full transcript. A failed send is retried by the sweep every 10 minutes (6 tries), and the recap is only marked sent (`recapSentAt`) after a successful send.
6. If Ming cannot join after all retries, Tavus is not configured, or the call time passes before she gets in, Ove gets an "Action needed" email.

Limits: 3 bookings per email and 5 per visitor IP in any 24 hours (the IP is stored only as a SHA-256 hash salted with `SITE_SERVER_SECRET`), and "Start now" is refused while 3 calls are already joining or live. Submitting the same booking twice returns the existing meeting.

The host name (`AGENT` in `convex/lib/site.ts`) is the single source for the site, the emails, the per-call briefing and the PAL script.

Convex needs the Google and Tavus secrets (it makes those calls). Vercel needs `CONVEX_URL`/`NEXT_PUBLIC_CONVEX_URL`, `SITE_SERVER_SECRET` and `RESEND_API_KEY`.

## One-time setup

### Google Cloud
1. Enable **Google Calendar API** and **Google Meet REST API** in the project.
2. OAuth consent screen: set the publishing status to **In production**. In *Testing* mode refresh tokens expire after 7 days, which silently breaks every invite.
3. Create a Web or Desktop OAuth client. For a **Web** client, add `http://localhost:5178` under *Authorized redirect URIs* (Desktop clients accept any localhost port). Then mint a refresh token as the calendar owner:
   `GOOGLE_CLIENT_ID=... GOOGLE_CLIENT_SECRET=... node scripts/google-token.mjs`
   (or run it without the variables and paste them when prompted). Scopes requested: `calendar.events`, `calendar.freebusy`, `meetings.space.settings`, `gmail.readonly`. An `invalid_client` error means the secret does not belong to that client ID.

### Tavus: Ming's face
The face `r2821874203e` belonged to the previous host persona and is not used for Ming. Ming's face is generating from a single consented photo with Phoenix-4.5 ([Image to Face](https://docs.tavus.io/sections/faces/image-to-face-quickstart)); once Tavus shows `finetune_status: completed` for it, its id is your `TAVUS_FACE_ID` (written as `<Ming's face id>` below). Keep the written consent from the person in the photo on file: Tavus requires you to hold the rights to the likeness.

The photo must be a JPG or PNG of at least 512×512 (a 512×512 image is exactly the minimum, so use the original, uncompressed file), one adult, chest-up, centred, looking straight at the camera, even lighting, face fully visible ([Phoenix-4.5 image requirements](https://docs.tavus.io/sections/faces/phoenix-45-image-requirements)). A photo has no audio, so the face also needs a voice: a stock voice slug such as `anna`, `julia` or `ivy` (listen to the samples in PAL Maker first), or a Tavus Voice you trained from consented audio (`default_voice_id`).

**Framing and background.** A face cannot be reframed after creation: Update Face only changes the name and the voice. Conversation green screen (`apply_greenscreen`) is not available for Phoenix-4.5 faces and Google Meet has no compositing layer, so there is no runtime fix either. The docs do not say how the training photo maps onto the output canvas; the square photo produced a square tile, so the training image is the only lever. For a widescreen tile, extend a square photo to 16:9 before upload (outpaint the backdrop, or composite the chest-up cutout onto a wide, evenly lit background; subject centred, head fully in frame, both shoulders visible, at least 512 px tall), create the face from that image and judge the framing on the watermarked preview before waiting for the finetune or switching `TAVUS_FACE_ID` ([Phoenix-4.5 image requirements](https://docs.tavus.io/sections/faces/phoenix-45-image-requirements), [background customizations](https://docs.tavus.io/sections/conversational-video-interface/conversation/customizations/background-customizations)).

Easiest: in [PAL Maker](https://maker.tavus.io/dev/faces/create), create a face, upload the photo (it checks the requirements as you go), name it Ming and pick the voice. Or with the API, from a public URL of the photo that stays valid for at least 24 hours (for example a presigned S3 link):

```
curl -X POST https://tavusapi.com/v2/faces \
  -H "x-api-key: $TAVUS_API_KEY" -H "Content-Type: application/json" \
  -d '{"face_name":"Ming","model_name":"phoenix-4.5","train_image_url":"https://.../ming.png","voice_name":"anna"}'

curl -H "x-api-key: $TAVUS_API_KEY" https://tavusapi.com/v2/faces/<face_id>
```

Add `"auto_fix_training_image": true` only if Tavus rejects the photo; it lets Tavus adjust the image to fit. The preview is usable once `status` is `completed` (about a minute) but carries a watermark; wait until `finetune_status` is `completed` (a few hours) before taking real calls ([preview and status](https://docs.tavus.io/sections/faces/phoenix-45-preview-and-status)). The returned `face_id` is your `TAVUS_FACE_ID`.

### Tavus: Ming's PAL
`scripts/tavus-pal.mjs` creates a PAL, or updates one in place when `TAVUS_PAL_ID` is set. It builds everything from the repo and is the single source of truth, so rerun it whenever `lib/content.ts` (services, products, tools, FAQs, booking and contact facts) or the host's rules change:

- **System prompt** ([prompting guide](https://docs.tavus.io/sections/onboarding-guide/prompting-guide)): Ming's identity, warm and sharp Australian business tone, the 30-minute call flow (greet, confirm agenda and time, discovery per need, qualification, play-back summary, next steps), discovery tracks for Ship a Product, Recruiting & Talent Placement, Social Narratives (coming soon), our products and our tools, the budget rule (a range only if the visitor volunteers one), hard rules (no prices, timelines, scope or commitments; honest AI disclosure; transcription notice; privacy; no legal or financial advice; escalation to Ove in writing, usually within one business day Sydney time; polite exit for off-topic or abusive callers), and a knowledge section generated from `lib/content.ts` at run time. Kept under Tavus's 5,000-token guideline; the script prints the size.
- **PAL settings** ([Create PAL](https://docs.tavus.io/api-reference/pals/create-pal)): `default_face_id`, English only, spoken AI disclosure before every greeting, `tavus-gpt-5.6-terra` LLM (override with `TAVUS_LLM_MODEL`), STT hotwords for our names, patient turn-taking, Raven-1 perception with limited emotion recognition and awareness queries, pronunciation dictionary, env-switched capabilities and `x-site-key` tool auth.
- **Meeting identity** ([Google Meet / Zoom / Teams](https://docs.tavus.io/sections/conversational-video-interface/pal/meetings)): Tavus only joins a `meeting_url` when the PAL has a conferencing username, so the script sets `<TAVUS_CONFERENCING_USERNAME>@tavusinvite.com` and only accepts calendar invites from `ove@spectrumweb.co`.
- **Objectives** ([objectives](https://docs.tavus.io/sections/conversational-video-interface/pal/objectives)): confirm time, identify the need, branch to the matching discovery track, then goal, constraints and timeline, budget check, play-back and next steps.
- **Guardrails** ([guardrails](https://docs.tavus.io/sections/conversational-video-interface/guardrails)), 23 of them, tagged `swc-ming` and updated in place: no pricing or commitments, honest AI disclosure, no regulated advice, sensitive data, prompt integrity, abusive caller exit, English-only call, no vendor claims, no system access, visitor pitch or job seeker, compliance assurance deferred, plus web search scope, memory transparency, screen share consent, multi-participant etiquette, meeting control, data minimisation, connector actions confirmed and tool failure honesty.
- **Post-call recap action** ([post-call actions](https://docs.tavus.io/sections/conversational-video-interface/pal/post-call-tool)) `swc_intro_call_recap`, posting to `SITE_URL/api/tavus/webhook`. It authenticates with the same key derived from `SITE_SERVER_SECRET`, so run the script with the production secret and the canonical site URL (the one that serves `/api` without a redirect). Without `SITE_SERVER_SECRET` it skips the action and recaps use the excerpt fallback.

Preview the whole payload without calling Tavus:

```
node scripts/tavus-pal.mjs --dry-run
```

Create Ming (the primary path; a fresh PAL is reproducible from the script and checkable with `--check`):

```
TAVUS_API_KEY=... TAVUS_FACE_ID=<Ming's face id> SITE_URL=https://www.spectrumweb.co SITE_SERVER_SECRET=... TAVUS_CONFERENCING_USERNAME=spectrumweb-ming node scripts/tavus-pal.mjs
```

Leave `TAVUS_PAL_ID` unset for a create. `TAVUS_CONFERENCING_USERNAME` must be a username nobody holds on tavusinvite.com: the default `spectrumweb-ming` is new and free; the previous PAL, `pf4fee2148aa`, keeps its old username, so no suffix is needed. A suffix such as `spectrumweb-ming-2` is only needed if Tavus reports the name taken. If the name is taken the script stops before creating anything with an error that names the username, says an existing PAL holds it (the previous PAL, `pf4fee2148aa`, when you are creating its replacement) and suggests `TAVUS_CONFERENCING_USERNAME=<username>-2`. A successful create ends with `Created Ming (meet).`, the `TAVUS_PAL_ID=<id>` line and two instructions:

```
Next: npx convex env set --prod TAVUS_PAL_ID <id>
Then: node scripts/tavus-pal.mjs --check
```

Update her later (same PAL id, so nothing changes in Convex; add `TAVUS_FACE_ID` to swap the face):

```
TAVUS_API_KEY=... TAVUS_PAL_ID=... SITE_URL=https://www.spectrumweb.co SITE_SERVER_SECRET=... node scripts/tavus-pal.mjs
```

Optional script variables: `TAVUS_CONFERENCING_USERNAME` (default `spectrumweb-ming`; must be unique across tavusinvite.com, so each PAL, including the `--outbound` voice profile, needs its own), `TAVUS_INVITE_ALLOWLIST` (comma-separated emails or regexes, default `ove@spectrumweb.co`), `TAVUS_LLM_MODEL` (default `tavus-gpt-5.6-terra`), `TAVUS_SKILLS_OFF` (comma list of `presentation`, `magic_canvas`, `internet_search`, `memory` to detach; default all attached), `TAVUS_SLIDES_TRIGGER` (default `on_demand`), `TAVUS_MEMORY` (default on; `off` omits `participant_tags`), `TAVUS_CONNECTORS` (JSON array of connector id plus tools; default none), `TAVUS_VOICE_ID` (a Tavus Voice that overrides the face's voice) and `TAVUS_FORCE=1` (overwrite unapplied PAL Maker edits; without it a PAL with pending Maker changes is left alone). Edits made in PAL Maker are overwritten on the next run, so make lasting changes in the script.

Keep `TAVUS_API_KEY` and `TAVUS_PAL_ID` in Convex. `TAVUS_FACE_ID` in Convex is optional and overrides the PAL's face for every call. In production the face stays `TAVUS_FACE_ID=<Ming's face id>`; `TAVUS_PAL_ID` is whatever the last create printed.

### Checking the live PAL
`node scripts/tavus-pal.mjs --check` (add `--outbound` for the voice profile) is read-only: it only GETs, never POSTs, PATCHes or DELETEs. It needs `TAVUS_API_KEY` and `TAVUS_PAL_ID` (or `TAVUS_OUTBOUND_PAL_ID` with `--outbound`), builds the expected PAL from the repo and prints one line per field: `ok  <field>`, `DRIFT  <field>: expected <x> | live <y>` or `?  <field> (not reported by the API)`, then a summary line, and exits 1 when any field drifted. It compares the name, system prompt (hash and length), greeting, disclosure settings, face, `swc-ming` document tag, conferencing username and allowlist, the authored keys of the `llm`, `stt`, `knowledge_base`, `conversational_flow` and `perception` layers (so a PAL Maker reset of the model or the RAG settings shows up), objectives and guardrail names, the detached skills and the presentation skill. It compares the username it is given, so run it with the same `TAVUS_CONFERENCING_USERNAME` as the create (the `Then:` line a create prints includes it). Run it after every script run and whenever PAL Maker was opened, because Maker drafts can silently revert fields the script set.

### Cutting over to a new PAL
1. Create the new PAL with the command above (`TAVUS_API_KEY`, `TAVUS_FACE_ID=<Ming's face id>`, `SITE_URL`, `SITE_SERVER_SECRET`, a fresh `TAVUS_CONFERENCING_USERNAME`, no `TAVUS_PAL_ID`).
2. Run the `Then:` line the create printed (`TAVUS_PAL_ID=<new id> TAVUS_CONFERENCING_USERNAME=<the username you chose> node scripts/tavus-pal.mjs --check`); every row must be `ok`.
3. Swap the production deployment: `npx convex env set --prod TAVUS_PAL_ID <new id>`. Bookings from that moment summon the new PAL; nothing else in Convex or Vercel changes. Do the same with `--outbound` and `TAVUS_OUTBOUND_PAL_ID` for the voice profile.
4. Do a live "Start now" call from `/book` and confirm Ming joins, answers from the knowledge base and the recap email arrives.
5. Only then retire the old PAL `pf4fee2148aa` — delete it or rename it in PAL Maker: the old PAL pf4fee2148aa (face r2821874203e) still holds the conferencing username spectrumweb-aimee and the swc-aimee documents; delete them after the live call passes. Until the live call passes it stays untouched, so a swap back is two `env set`s: `TAVUS_PAL_ID pf4fee2148aa` and `TAVUS_FACE_ID r2821874203e` (the face override is sent on every call, so restoring the PAL alone would keep Ming's face).

### Ming's knowledge base
Ming answers from a knowledge base first, with scoped web search for current facts (see "Capabilities and TAVUS_SKILLS_OFF" and `docs/ming/09-tools-slides-and-voice.md`). The source documents live in `docs/ming/` (21 documents: brief and catalogue, method and patterns, boundaries and FAQ, plans, speech and tools, practice transcripts and mock meetings, vendor landscape, probing how-tos) and the site serves them as Markdown at `https://www.spectrumweb.co/ming/kb/<slug>.md`, with a JSON manifest of every document at `https://www.spectrumweb.co/ming/kb`. `scripts/tavus-pal.mjs` upserts all 21 of them plus the six chapter decks as Tavus documents tagged `swc-ming` and attaches the tag to the PAL, so after editing anything under `docs/ming/` deploy the site and re-run `node scripts/tavus-pal.mjs` to recrawl. `--dry-run` prints the whole payload (PAL, objectives, guardrails, documents) without calling Tavus, and `--skip-documents` updates the PAL without touching the documents.

### Model and perception layers
The script sets `layers.llm.model` to `tavus-gpt-5.6-terra` (override with `TAVUS_LLM_MODEL`), with speculative inference on and temperature 0.6. `layers.perception` runs Raven-1 with limited emotion recognition: three visual awareness queries (is a screen shared and what is on it; is more than one person present and who is speaking; signs of confusion or wrap-up), two audio awareness queries (a second speaker joining; read-aloud or thinking-aloud), three end-of-call perception analysis queries (what was shared on screen; how engagement changed; moments of confusion, disagreement or disengagement), and a visual tool prompt that fires `swc_screen_observed` on a shared product, dashboard, code, architecture or document, never on credentials, passwords, keys, personal data or anything private. A shared screen is analysed too when Raven is on; no extra config is needed.

### Capabilities and TAVUS_SKILLS_OFF
Four capabilities attach by default: `presentation`, `magic_canvas`, `internet_search` and `memory`. `TAVUS_SKILLS_OFF` is a comma list of any of those four to detach; anything switched off is DELETE-detached on every run (404s tolerated). The voice profile never attaches `presentation` or `magic_canvas` because an audio-only room has no screen. `docs/ming/09-tools-slides-and-voice.md` teaches Ming what each capability may do.

### TAVUS_SLIDES_TRIGGER
`TAVUS_SLIDES_TRIGGER` sets the presentation skill's `slides_trigger` (default `on_demand`). The `how-we-build` overview plus the five chapter decks are the only documents ever shown.

### TAVUS_MEMORY
`TAVUS_MEMORY` is on by default: both conversation creates send `participant_tags` with a hashed tag (`swc-` plus 24 hex chars of the lowercased booking email, so no address ever reaches Tavus) and notes carry across calls booked with the same email. Set `TAVUS_MEMORY=off` and the `participant_tags` key is omitted entirely, making every call stateless.

### TAVUS_CONNECTORS and --connector-add
`TAVUS_CONNECTORS` is a JSON array of connector id plus tools (for example `[{"id":"c8-abc123","tools":["save_issue"]}]`) that becomes `layers.mcp` with `spoken_updates: "outcome"` and `visual_updates: "none"`. Empty or unset means no `layers.mcp` at all. Create a connector first, then link it:

```
TAVUS_API_KEY=... node scripts/tavus-pal.mjs --connector-add Linear https://mcp.linear.app/mcp --auth oauth2
```

The command POSTs `/v2/connectors`, prints the connector id and an `authorize_url`, and exits before the PAL flow. Open the `authorize_url` in a browser to link OAuth for the Spectrum Web Co team, then set `TAVUS_CONNECTORS` to the id plus the scoped tools (`save_issue` only: Ming files issues, never deletes, never touches anything else) and re-run `node scripts/tavus-pal.mjs` so `layers.mcp` lands on the PAL, then `--check`. Ming says exactly what a connector is about to write and waits for yes before every action.

### Pronunciation dictionary
The script upserts a dictionary named "Spectrum Web Co terms" (ten alias rules: Supabase, Vercel, Tavus, Next.js, Solana, Web3, RAG, MVP, Xero, Twilio), matching by name: PATCH replaces the full rule list when it exists, POST creates it otherwise. Its id becomes `layers.tts.pronunciation_dictionary_id` on create and patch, and `--check` compares the live dictionary name. `--dry-run` prints every rule.

### Tool auth
Every first-class tool (the recap action, the build-plan lookup and all nine meeting tools) authenticates with `{ type: "api_key", location: "header", name: "x-site-key", value: <hookKey> }`, where the hook key is derived from `SITE_SERVER_SECRET`. The Next.js side accepts the `x-site-key` header or the legacy `key` query, each compared against the same derived key. Rotate `SITE_SERVER_SECRET` and rerun the PAL script so the stored tool auth matches again.

### Google Meet versus a Tavus room
On a Google Meet (`meeting_url`) call Ming joins, sees and hears the room, reads a shared screen via Raven, calls first-class tools, answers from knowledge, follows objectives and guardrails, remembers via participant tags, uses connectors, and speaks with the dictionary pronunciations. Magic Canvas never compiles for Meet, Zoom, Teams, audio-only or chat: overlays only work in a Tavus-hosted video room, embed or widget. Presentation on Meet is undocumented, so the live runbook tries "show me the slides" and records what happens; until proven, Ming speaks the beats and says "I don't have slides up on this Meet. I'll walk it in words." `apply_greenscreen` does not apply to Phoenix-4.5 faces. Never promise that slides or a canvas are visible inside Google Meet.

### Browser room: captions, slides and the notes page
Besides Google Meet, a visitor can meet Ming in a Tavus video room on their draft-notes page (`/meetings/<cardToken>`, linked from the confirmation email). It is the same intro call over a different transport: the Convex action `room:joinRoom` (public, keyed by the card token like `draft:publicCard`) creates the Tavus conversation with no `meeting_url` and `properties.enable_closed_captions: true`, stores the conversation id in `tavusConversationId` and the room link in `roomUrl`, and sets the status to live. So the webhook, transcript and recap email are unchanged. The page loads Daily's call client on demand (`@daily-co/daily-js`, a separate chunk that downloads only when a visitor opens the room) and embeds Daily's own call UI with `createFrame`, passing the visitor's first name so the room skips its "Enter your name" step. `joinRoom` returns `{ url, name, conversationId }` to the token holder.

Rules (`convex/lib/room.ts`, shared by Convex and the page): the room opens ten minutes before the slot and closes two minutes before it ends; an existing room can be rejoined for five minutes after the slot; it never opens while Ming already holds the Meet (`on_meet`); a booking whose Meet join gave up, or that never got a Meet link, can still use it. A claim (`roomClaimedAt`, 90-second lease) makes `meetings:claimSummon` stand down, so Ming is never in both places. The page hides the button entirely when `TAVUS_API_KEY` or `TAVUS_PAL_ID` is not set in Convex. The room link is returned only to the token holder and never appears in `roomInfo`, emails or logs.

What the visitor gets, and what was checked on live calls (headless Chrome, with typed requests standing in for speech; first against bare rooms, then on the deployed notes page with a test booking while `TAVUS_PAL_ID` was briefly set, then unset again): Ming joins and greets; Daily transcription starts on its own and the call bar has a Captions button; the page receives Tavus's `conversation.utterance.streaming` and `conversation.utterance` events, and `lib/room-events.ts` turns them into the live transcript under the video (streamed text is trusted over the final utterance because it holds only the words actually spoken when the visitor interrupts, and Ming's `replica` and `pal` copies of each event collapse into one line; the transcript is shown only in the visitor's browser and is never stored by us, the server-side call transcript and recap are unchanged); the plan examples gain "Ask Ming to walk me through it" and "Ask Ming to show the slides" buttons that send a typed `conversation.respond`; asking for slides makes her call `canvas_show_page` on that plan's deck and her `screenVideo` track goes playable, then `canvas_stop` takes it down; the same buttons, and the chapter chips under the video, also open that chapter's PDF on this page (`lib/camera-deck.ts`). A `canvas_show_page` turns to the page she asked for when the chapter is already on screen or named in the tool arguments. Tavus document ids are not stored in the repo, so an unknown `document_id` does not switch to a different chapter; and `swc_lookup_build_plan` stores the plan with `draft:setPlan` so it loads on the page. On the deployed page the call UI reported "Ming Chen … is screen sharing" with a "Screen share" tile when she showed a slide (read from the page's text, not looked at), the page's transcript showed the typed requests and her replies, the plan marker on the page moved to the plan she looked up, the "Ask Ming" buttons ignore a repeat click inside three seconds, and closing the room removed the frame but kept the transcript. Not checked: how the slide looks, a visitor speaking rather than typing (the fake microphone makes a tone, so spoken visitor lines are untested), a phone browser, and Magic Canvas cards, which Tavus documents as rendered only by its hosted embed or `@tavus/cvi-ui`, so none are expected in this frame. Ming is told to say a slide is up only once she has started one. Closing the room does not end the call (Tavus ends it 60 seconds after the visitor leaves); the visitor can rejoin from the same page.

Guardrail events: a room call raises many `conversation.guardrail.violated` events (6 to 11 in a three-turn call, different guardrails each run) because Tavus's judge reads our imperative guardrails loosely and cannot tell the channel. Tavus documents them as flags that do not block or rewrite a reply, and nothing here consumes them, so they are noise rather than a fault. What does matter is the steering text: the identity line, the Slides section and `slides_not_on_meet` are channel-aware so Ming is not told to refuse slides in the room. The system prompt estimate counts guardrail text, so it sits within a few tokens of Tavus's 5,000 guideline: trim before adding.

On Google Meet there is no live-caption feed we can reach (Tavus delivers the transcript only after the call), so the notes page tells Meet visitors to turn on Meet's own captions (CC).

### Recap: draft architecture and first slice
Alongside the discovery fields, the post-call recap carries `candidate_architecture` and `first_slice` (stored as `candidateArchitecture` and `firstSlice` on the meeting, see `convex/lib/recap.ts`). They are Ming's draft from the call: the recap email shows them under "Draft proposal" with a note that Ove confirms the architecture and scope in writing, and the email renders fine when either is missing. They never contain prices, effort, dates or team size.

### Convex environment (the important part)
Set these in the Convex deployment, not only in Vercel:

```
npx convex env set SITE_SERVER_SECRET ...
npx convex env set SITE_URL https://spectrumweb.co
npx convex env set GOOGLE_CLIENT_ID ...
npx convex env set GOOGLE_CLIENT_SECRET ...
npx convex env set GOOGLE_REFRESH_TOKEN ...
npx convex env set TAVUS_API_KEY ...
npx convex env set TAVUS_PAL_ID <id printed by the last create>
npx convex env set TAVUS_FACE_ID <Ming's face id>
npx convex env set TAVUS_OUTBOUND_PAL_ID <id printed by the last --outbound create>
```

Or put them in a local file and run `npm run convex:env -- .env.meetings` (add `--prod` for the production deployment). `SITE_SERVER_SECRET` must be identical in Convex, Vercel and the PAL script run: it authenticates every Next.js → Convex call, and separate HMAC-SHA256 keys derived from it sign the Tavus webhook URL, the recap action and the Convex → Next.js notify call. The webhook still accepts the previous key format, so calls queued before an upgrade keep verifying. If you rotate it, rerun the PAL script so the recap action gets the new key.

### Deploying the Convex functions
The Vercel build runs `scripts/build.mjs`: with `CONVEX_DEPLOY_KEY` set (Vercel, Production scope; create it in the Convex dashboard under Settings > Deploy Keys) it runs `npx convex deploy --cmd "next build"`, so functions, cron and the Convex URL ship with every deploy. Without the key it builds Next.js only. Locally, `npx convex dev` keeps functions in sync.

## Troubleshooting

Look at the meeting row in the Convex dashboard (table `meetings`). `lastError` says what failed:

| lastError | Meaning |
| --- | --- |
| `calendar_not_configured` | A Google variable is missing in the Convex env. |
| `google_token:invalid_grant...` | Refresh token expired/revoked (consent screen still in Testing, or the token was minted with a different client). Re-run `scripts/google-token.mjs`. |
| `google_403:...` / `google_404:...` | API not enabled, wrong calendar id, or missing scope. |
| `google_no_meet_link:<eventId>` | The event exists but Google had not attached a Meet link yet. The sweep retries on the same event. |
| `meet_space_not_open` | The Meet REST API call failed; Ming may be held in the lobby. Check the `meetings.space.settings` scope. |
| `never_provisioned` | Calendar creation never succeeded before the call ended. |
| `tavus_not_configured` | `TAVUS_API_KEY` or `TAVUS_PAL_ID` missing in the Convex env. The meeting fails at join time and Ove is emailed. |
| `tavus_4xx:...` | Tavus rejected the request (quota, bad PAL/face id, invalid meeting URL, or a PAL without a conferencing username: rerun the PAL script). |
| `join_stalled`, `missed_window` | A join hung or the call time passed before Ming got in. `missed_window` also emails Ove. |

Recaps: `recap` holds Tavus's structured recap. `recapError` says why it is missing (`recap_empty`, or `recap_error` / `recap_timeout` / `recap_skipped` from the post-call action), and `recapAttempts` counts sweep retries. A recap that keeps falling back usually means the action's key or URL is stale: rerun the PAL script with the current `SITE_SERVER_SECRET` and `SITE_URL`, and check the conversation's `application.post_call_action_executed` event in Tavus.

The old Supabase `site_meeting_*` functions and the pg_cron job that called `/api/meetings/dispatch` are retired, and the dispatch route has been removed: unschedule the job. Existing rows in Supabase are not migrated.

## Build-plan tool

`POST /api/tavus/tools/build-plan` takes the same query `key` as the Tavus webhook. The plan id is one of `video-intake`, `convex-and-supabase`, `rag-assistant`, `consented-voice` or `member-dashboard`. If she needs a moment to recall a pattern she says "Let me look into that for you." The same beats are in `/ming/presentations/how-we-build.pdf` for a Tavus video room. Google Meet does not show those slides. Practice transcripts for those ids are in `docs/ming/10-sample-meeting-transcripts.md`. They are practice, not clients and not case studies.

## Draft card and mid-call tools

Each meeting gets a `cardToken`. The visitor opens `/meetings/<cardToken>` from the confirmation email. The page shows only the beats Ming has stored. It is a draft, not a quote. These tools use the same query `key` as the webhook:

- `POST /api/tavus/tools/capture-beat` writes one of goal, constraints, candidateArchitecture, firstSlice, openQuestion.
- `POST /api/tavus/tools/readback` speaks only those stored lines.
- `POST /api/tavus/tools/compare-shapes` returns two shapes for one allowlisted plan, then stores choice `a` or `b`.
- `POST /api/tavus/tools/pace` takes `rushed`, `detail` or `unclear` and returns one question, or tells her to play the card back.
- `POST /api/tavus/tools/note-split` stores both positions and who to ask next. It does not pick a winner.
- `POST /api/tavus/tools/voice-followup` calls `voice:startVoice` for someone who already asked to keep talking. It puts the Tavus audio-only link on the card. It does not dial a phone, and the tool response does not include the URL.

Chapter PDFs, for a Tavus video room only, are `/ming/presentations/video-intake.pdf`, `convex-and-supabase.pdf`, `rag-assistant.pdf`, `consented-voice.pdf` and `member-dashboard.pdf`, plus the existing `how-we-build.pdf`. Google Meet does not show those slides.

## Voice follow-up

Set `TAVUS_OUTBOUND_PAL_ID` after `node scripts/tavus-pal.mjs --outbound` (a create needs its own fresh `TAVUS_CONFERENCING_USERNAME`, for example `spectrumweb-ming-voice`; then `--check --outbound`). A voice follow-up is a Tavus `audio_only` room for someone who already booked or asked to talk. It is not a phone-network call, and there are no cold calls. The Convex action `voice:startVoice` takes `{ secret, id }` for an existing meeting, creates that room, and stores `voiceUrl` and `voiceConversationId`. It does not dial the visitor's phone.

The voice room posts to the same `/api/tavus/webhook`. Events are matched to the meeting by `voiceConversationId` (events from the Meet call still match by `conversationId`), and they never touch the Meet `transcript`, `recap` or `status`: the transcript is stored as `voiceTranscript` and the recap action's output as `voiceRecap` (or `voiceRecapError`). The first voice transcript sends one "Voice follow-up recap" email to Ove, which says it is the audio-only follow-up session rather than the intro call and includes the structured recap when it arrived before the transcript (otherwise the transcript excerpt). The sending callback first claims the send (`voiceRecapClaimedAt`, a 90-second lease like the Meet recap), so a transcript and a recap arriving together cannot both mail; a failed email answers 500 and hands the claim back (`meetings:releaseVoiceRecap`) so Tavus's retry can send even inside the lease, and `voiceRecapSentAt` marks it sent so retries and later events never resend it. `voice:startVoice` claims the meeting the same way (`voiceClaimedAt`) before it asks Tavus for a room, so two overlapping tool calls create one room; the second is told the link is on its way. The room's own start and end (`voiceStartsAt`, `voiceEndsAt`, from `max_call_duration`) drive its briefing and `swc_pace`, not the intro call's slot. `GET /api/meetings` status now also reports `voice`, true when both `TAVUS_API_KEY` and `TAVUS_OUTBOUND_PAL_ID` are set in Convex.
