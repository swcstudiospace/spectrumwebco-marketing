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
- **PAL settings** ([Create PAL](https://docs.tavus.io/api-reference/pals/create-pal)): `default_face_id`, English only, spoken AI disclosure before every greeting, `tavus-gemma-4` LLM, STT hotwords for our names, patient turn-taking, Raven-1 perception with biometric emotion recognition limited.
- **Meeting identity** ([Google Meet / Zoom / Teams](https://docs.tavus.io/sections/conversational-video-interface/pal/meetings)): Tavus only joins a `meeting_url` when the PAL has a conferencing username, so the script sets `<TAVUS_CONFERENCING_USERNAME>@tavusinvite.com` and only accepts calendar invites from `ove@spectrumweb.co`.
- **Objectives** ([objectives](https://docs.tavus.io/sections/conversational-video-interface/pal/objectives)): confirm time, identify the need, branch to the matching discovery track, then goal, constraints and timeline, budget check, play-back and next steps.
- **Guardrails** ([guardrails](https://docs.tavus.io/sections/conversational-video-interface/guardrails)), 15 of them, tagged `swc-ming` and updated in place: no pricing or commitments, honest AI disclosure, no regulated advice, sensitive data, prompt integrity, abusive caller exit, English-only call, no vendor claims, no system access, visitor pitch or job seeker, compliance assurance deferred.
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

Optional script variables: `TAVUS_CONFERENCING_USERNAME` (default `spectrumweb-ming`; must be unique across tavusinvite.com, so each PAL, including the `--outbound` voice profile, needs its own), `TAVUS_INVITE_ALLOWLIST` (comma-separated emails or regexes, default `ove@spectrumweb.co`), `TAVUS_LLM_MODEL` (default `tavus-gemma-4`), `TAVUS_VOICE_ID` (a Tavus Voice that overrides the face's voice) and `TAVUS_FORCE=1` (overwrite unapplied PAL Maker edits; without it a PAL with pending Maker changes is left alone). Edits made in PAL Maker are overwritten on the next run, so make lasting changes in the script.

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
Ming answers from a knowledge base, not from the open internet. The source documents live in `docs/ming/` (21 documents: brief and catalogue, method and patterns, boundaries and FAQ, plans, speech and tools, practice transcripts and mock meetings, vendor landscape, probing how-tos) and the site serves them as Markdown at `https://www.spectrumweb.co/ming/kb/<slug>.md`, with a JSON manifest of every document at `https://www.spectrumweb.co/ming/kb`. `scripts/tavus-pal.mjs` upserts all 21 of them plus the six chapter decks as Tavus documents tagged `swc-ming` and attaches the tag to the PAL, so after editing anything under `docs/ming/` deploy the site and re-run `node scripts/tavus-pal.mjs` to recrawl. `--dry-run` prints the whole payload (PAL, objectives, guardrails, documents) without calling Tavus, and `--skip-documents` updates the PAL without touching the documents.

### Skills policy
The script detaches the `memory`, `internet_search` and `magic_canvas` skills from the PAL on every run, and they should stay off: Magic Canvas has no UI surface inside Google Meet, internet search undermines knowledge-only answers (she should say what the knowledge base says and leave the rest to Ove), and memory across calls conflicts with the transcript-only privacy promise made on the call. Anything she needs to know goes into `docs/ming/` instead.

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
