# Meetings: Ming Chen (Tavus) in the embedded video room on Convex

Live-test status: the user has deferred allocation-consuming verification until more meeting quota is available. Phase 15 VER-04 and the original milestone remain open. Setup and publication commands below are reference instructions, not authorization to run provider operations during this continuation; see the dated verification boundary at the end.

## How it works

1. A visitor books at `/book`. Next.js (`/api/meetings`) validates the form and calls the Convex action `meetings:book`, authenticated with `SITE_SERVER_SECRET`.
2. Convex stores the meeting and queues room creation. Next.js then attempts the visitor invitation and Ove's booking email through Resend. The visitor invitation links `/meeting/<cardToken>` (`cardPath` in `convex/lib/draft.ts`), the draft-notes page containing the embedded room, and includes an `.ics` invite. The older `/meetings/<token>` path renders the same page (`app/meeting/[token]/page.tsx` re-exports `app/meetings/[token]/page.tsx`); both paths are disallowed in `app/robots.ts`. Booking creates no Google Calendar event or Meet link; Google credentials are not a booking dependency.
3. "Start now" attempts Tavus room creation immediately. Scheduled creation is queued one minute before the slot. The once-a-minute `meetings:sweep` cron re-queues missed work and retries failed Tavus creation (up to 4 attempts, at least 30 seconds apart). Creating a remote room is not acknowledgement that this visitor's browser has joined it.
4. Remote creation uses `convex/lib/tavus.ts` with no `meeting_url` and with a per-call briefing: the visitor's name and company, their chosen need and slot, their notes fenced off as untrusted text, Ming's SI disclosure and transcription notice, and a first-name greeting. Ming proposes architecture and a first slice only as a draft Ove confirms in writing, never pricing, effort, dates, team size or binding scope. On the notes page, `room:joinRoom` returns the existing room or creates one within the access window.
5. After the call Tavus sends the transcript to `/api/tavus/webhook`, and the PAL's post-call action posts a structured recap (who, what they want, users, current state, constraints, timeline, budget range only if volunteered, decision makers, risks, next step, candidate architecture and first slice as a draft, follow-up questions) to the same webhook. Ove's recap email goes out as soon as both have arrived. If the structured recap fails or hasn't arrived 10 minutes after the transcript, the sweep sends the recap anyway, clearly labelled, with key excerpts matched from the visitor's own words, the gaps to cover and the full transcript. A failed send is retried by the sweep every 10 minutes (6 tries), and the recap is only marked sent (`recapSentAt`) after a successful send.
6. If Ming cannot join after all retries, Tavus is not configured, or the call time passes before she gets in, Ove gets an "Action needed" email.

Limits: 3 bookings per email and 5 per visitor IP in any 24 hours (the IP is stored only as a SHA-256 hash salted with `SITE_SERVER_SECRET`), and "Start now" is refused while 3 calls are already joining or live. Submitting the same booking twice returns the existing meeting.

The host name (`AGENT` in `convex/lib/site.ts`) is the single source for the site, the emails, the per-call briefing and the PAL script.

Convex needs the Tavus secret (it makes those calls). Vercel needs `CONVEX_URL`/`NEXT_PUBLIC_CONVEX_URL`, `SITE_SERVER_SECRET` and `RESEND_API_KEY`, plus `AI_GATEWAY_API_KEY` only off Vercel (OIDC authenticates the gateway on Vercel, so no key is needed in production) and the optional `GENUI_MODEL` override (default `openai/gpt-4.1-mini`).

## Booking availability and recovery

`GET /api/meetings/slots` returns `{ slots: string[], now: boolean, live: boolean, zone: string }` with `Cache-Control: no-store`. A failed configured occupancy lookup returns HTTP 503 `{ ok: false, message: string }`, without slots, fictional availability flags or internal provider details. Genuine no-candidate or unconfigured inventory can still be a successful empty response. For scheduled `POST /api/meetings`, a failed lookup also returns 503 before any booking, mail, SMS or consent write; a successfully checked but unavailable chosen slot remains 409.

The form accepts only successful, valid inventory with native boolean flags and finite timezone-bearing slot instants; duplicate instants render once. Loading or failure disables submission, shows status or a retry action, and does not turn into "bookings switched off". Retry keeps the visitor's details, topic, notes and consent inputs. Pending refresh cannot submit against last-known inventory.

Day grouping, labels and summary share the browser's calendar; slot generation remains Sydney-based. Changing day clears time. Refresh keeps a selection only if its day and instant are still in the rendered inventory; removed times/days or empty inventory clear the affected choice. The submission guard requires the exact selected instant on the displayed day, even if a disabled button is bypassed. A 409 clears the conflicted choice; busy/unavailable switches to scheduling and refreshes. A fresh `now: false` disables Start now. None of this reserves a slot: server revalidation is authoritative.


## One-time setup

### Tavus: Ming's face
The previous face `r2821874203e` is gone: `GET /v2/faces/r2821874203e` returned Replica not found on 2026-10-10, so it cannot be restored. Production uses Ming Chen `r16378524035` (`finetune_status: completed`). A replacement face is created from a single consented photo with Phoenix-4.5 ([Image to Face](https://docs.tavus.io/sections/faces/image-to-face-quickstart)); once Tavus shows `finetune_status: completed`, that id is `TAVUS_FACE_ID`. Keep the written consent from the person in the photo on file: Tavus requires you to hold the rights to the likeness.

The photo must be a JPG or PNG of at least 512×512 (a 512×512 image is exactly the minimum, so use the original, uncompressed file), one adult, chest-up, centred, looking straight at the camera, even lighting, face fully visible ([Phoenix-4.5 image requirements](https://docs.tavus.io/sections/faces/phoenix-45-image-requirements)). A photo has no audio, so the face also needs a voice: a stock voice slug such as `anna`, `julia` or `ivy` (listen to the samples in PAL Maker first), or a Tavus Voice you trained from consented audio (`default_voice_id`).

**Framing and background.** A face cannot be reframed after creation: Update Face only changes the name and the voice. Conversation green screen (`apply_greenscreen`) is not available for Phoenix-4.5 faces, so there is no runtime fix either. The docs do not say how the training photo maps onto the output canvas; the square photo produced a square tile, so the training image is the only lever. For a widescreen tile, extend a square photo to 16:9 before upload (outpaint the backdrop, or composite the chest-up cutout onto a wide, evenly lit background; subject centred, head fully in frame, both shoulders visible, at least 512 px tall), create the face from that image and judge the framing on the watermarked preview before waiting for the finetune or switching `TAVUS_FACE_ID` ([Phoenix-4.5 image requirements](https://docs.tavus.io/sections/faces/phoenix-45-image-requirements), [background customizations](https://docs.tavus.io/sections/conversational-video-interface/conversation/customizations/background-customizations)).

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

- **System prompt** ([prompting guide](https://docs.tavus.io/sections/onboarding-guide/prompting-guide)): Ming's identity, warm and sharp Australian business tone, the 30-minute call flow (greet, confirm agenda and time, discovery per need, qualification, play-back summary, next steps), discovery tracks for Ship a Product, Recruiting & Talent Placement, Social Narratives (coming soon), our products and our tools, the budget rule (a range only if the visitor volunteers one), hard rules (no prices, timelines, scope or commitments; honest SI disclosure; transcription notice; privacy; no legal or financial advice; escalation to Ove in writing, usually within one business day Sydney time; polite exit for off-topic or abusive callers), and a knowledge section generated from `lib/content.ts` at run time. Kept under Tavus's 5,000-token guideline; the script prints the size.
- **PAL settings** ([Create PAL](https://docs.tavus.io/api-reference/pals/create-pal)): `default_face_id`, English only, spoken SI disclosure before every greeting, `tavus-gpt-5.6-terra` LLM (override with `TAVUS_LLM_MODEL`), STT hotwords for our names, patient turn-taking, Raven-1 perception with limited emotion recognition and awareness queries, pronunciation dictionary, env-switched capabilities and `x-site-key` tool auth.
- **Room venue** ([Tavus conversations](https://docs.tavus.io/sections/conversational-video-interface/conversation)): the intro call runs in the embedded Tavus video room on `/meeting/<cardToken>` (`cardPath` in `convex/lib/draft.ts`; the `/meetings/<token>` alias renders the same page, and robots disallows both) — there is no Meet, Zoom or Teams fallback. The PAL carries no `@tavusinvite.com` conferencing identity: the next provisioning run PATCHes away any live conferencing layer, and until then `--check` reports it as drift.
- **Objectives** ([objectives](https://docs.tavus.io/sections/conversational-video-interface/pal/objectives)): confirm time, identify the need, branch to the matching discovery track, then goal, constraints and timeline, budget check, play-back and next steps.
- **Guardrails** ([guardrails](https://docs.tavus.io/sections/conversational-video-interface/guardrails)), 22 of them, tagged `swc-ming` and updated in place: no pricing or commitments, honest SI disclosure, no regulated advice, sensitive data, prompt integrity, abusive caller exit, English-only call, no vendor claims, no system access, visitor pitch or job seeker, compliance assurance deferred, plus web search scope, memory transparency, screen share consent, multi-participant etiquette, meeting control, data minimisation, connector actions confirmed and tool failure honesty.
- **Post-call recap action** ([post-call actions](https://docs.tavus.io/sections/conversational-video-interface/pal/post-call-tool)) `swc_intro_call_recap`, posting to `SITE_URL/api/tavus/webhook`. It authenticates with the same key derived from `SITE_SERVER_SECRET`, so run the script with the production secret and the canonical site URL (the one that serves `/api` without a redirect). Without `SITE_SERVER_SECRET` it skips the action and recaps use the excerpt fallback.

Preview the whole payload without calling Tavus:

```
node scripts/tavus-pal.mjs --dry-run
```

### Pre-provisioning gate

Run the gate on the merged and deployed commit before any re-provisioning:

```
npm run preflight
```

The gate runs five steps in order and stops at the first failure: the meet dry run, the voice dry run (each must print a System prompt budget line strictly under 5,000 tokens), `npm run lint`, `npm test`, then `npm run build`. Each step prints `ok <step>` or `FAIL <step> (exit N)`; the gate exits 0 only when every step passes, and exits 1 on the first failed step, a missing budget line, or a prompt at or over 5,000 tokens. Lint, test and build stream their output as they run; the dry-run output stays captured and only the token counts from the two budget lines are printed (`ok dry-run meet/voice: about N tokens`). At the end the gate prints the gated commit and notes when tracked files are modified.

Every step runs offline with provider credentials stripped from its environment: every `TAVUS_*`, `MOBILE_MESSAGE_*` and `HINDSIGHT_*` key plus `CONVEX_DEPLOY_KEY`, `RESEND_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `AI_GATEWAY_API_KEY`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REFRESH_TOKEN` and `CONTACT_WEBHOOK_URL`. The dry runs use `--skip-documents` with no Tavus key, and the build runs `next build` only without the deploy key, so it cannot deploy Convex. The build fetches Google Fonts (`next/font/google`); no credential leaves the machine. Delete leftover `qa-harness` `dist/`, `results/` and `shell.html` before the gate; they break lint.

The gate does not prove live tool delivery, the document recrawl, or live calls. Re-provisioning, the recrawl and `--check` against the live PALs start only after `npm run preflight` exits 0.

Create Ming (the primary path; a fresh PAL is reproducible from the script and checkable with `--check`):

```
TAVUS_API_KEY=... TAVUS_FACE_ID=<Ming's face id> SITE_URL=https://www.spectrumweb.co SITE_SERVER_SECRET=... node scripts/tavus-pal.mjs
```

Leave `TAVUS_PAL_ID` unset for a create. Neither profile takes a `@tavusinvite.com` invite address: the embedded room is the only venue, so there is no conferencing username to reserve and no allowlist to set. If the live PAL still carries a conferencing layer from an earlier provisioning, the next update run PATCHes it away, and `--check` reports it as drift until then.

```
Next: npx convex env set --prod TAVUS_PAL_ID <id>
Next: npx convex env set --prod TAVUS_CHAPTER_DOCUMENTS <map the create printed>
Then: node scripts/tavus-pal.mjs --check
```

Update her later (same PAL id, so nothing changes in Convex; add `TAVUS_FACE_ID` to swap the face):

```
TAVUS_API_KEY=... TAVUS_PAL_ID=... SITE_URL=https://www.spectrumweb.co SITE_SERVER_SECRET=... node scripts/tavus-pal.mjs
```

Optional script variables: `TAVUS_LLM_MODEL` (default `tavus-gpt-5.6-terra`), `TAVUS_SKILLS_OFF` (comma list of `presentation`, `magic_canvas`, `internet_search`, `memory` to detach; default all attached), `TAVUS_SLIDES_TRIGGER` (default `on_demand`), `TAVUS_MEMORY` (default on; `off` omits `participant_tags`), `TAVUS_CONNECTORS` (JSON array of connector id plus tools; default none), `TAVUS_VOICE_ID` (a Tavus Voice that overrides the face's voice) and `TAVUS_FORCE=1` (overwrite unapplied PAL Maker edits; without it a PAL with pending Maker changes is left alone). Edits made in PAL Maker are overwritten on the next run, so make lasting changes in the script.

Keep `TAVUS_API_KEY`, `TAVUS_PAL_ID` and `TAVUS_CHAPTER_DOCUMENTS` in Convex. `TAVUS_FACE_ID` in Convex is optional and overrides the PAL's face for every call. In production the face stays `TAVUS_FACE_ID=<Ming's face id>`; `TAVUS_PAL_ID` is whatever the last create printed, and `TAVUS_CHAPTER_DOCUMENTS` is the non-secret comma-separated `slug=document_id` map the last provisioning run printed.

### Checking the live PAL
`node scripts/tavus-pal.mjs --check` (add `--outbound` for the voice profile) is read-only: it only GETs, never POSTs, PATCHes or DELETEs. It needs `TAVUS_API_KEY` and `TAVUS_PAL_ID` (or `TAVUS_OUTBOUND_PAL_ID` with `--outbound`), builds the expected PAL from the repo and prints one line per field: `ok  <field>`, `DRIFT  <field>: expected <x> | live <y>` or `?  <field> (not reported by the API)`, then a summary line, and exits 1 when any field drifted. It compares the name, system prompt (hash and length), greeting, disclosure settings, face, `swc-ming` document tag, the absence of any conferencing identity, the authored keys of the `llm`, `stt`, `knowledge_base`, `conversational_flow` and `perception` layers (so a PAL Maker reset of the model or the RAG settings shows up), objectives and guardrail names, the detached skills and the presentation skill. Per tool it compares the delivery URL, HTTP method, auth header name and location, the parameter and required name sets, and the declared parameter types, ignoring body template text; for documents it compares the ready `swc-ming` name set against the `/ming/kb` manifest names. For chapter documents (meet profile only) it compares the exported `TAVUS_CHAPTER_DOCUMENTS` value against the live map built from the ready tagged chapter documents, and reports unknown unless that variable is exported for the check. A live conferencing layer reports drift until the next provisioning run PATCHes it away. Run it after every script run and whenever PAL Maker was opened, because Maker drafts can silently revert fields the script set.

### Cutting over to a new PAL
1. After `npm run preflight` exits 0, create the new PAL with the command above (`TAVUS_API_KEY`, `TAVUS_FACE_ID=<Ming's face id>`, `SITE_URL`, `SITE_SERVER_SECRET`, no `TAVUS_PAL_ID`).
2. Run the `Then:` line the create printed (`TAVUS_PAL_ID=<new id> node scripts/tavus-pal.mjs --check`); every row must be `ok`.
3. Swap the Sydney production deployment. The project's default `--prod` is still Virginia `doting-goshawk-680`, so target Sydney explicitly: `npx convex env set --prod --deployment loyal-scorpion-703 TAVUS_PAL_ID <new id>`. Bookings from that moment summon the new PAL. Do the same for `TAVUS_OUTBOUND_PAL_ID`. Set `TAVUS_CHAPTER_DOCUMENTS` from the provisioning output the same way: `npx convex env set --prod --deployment loyal-scorpion-703 TAVUS_CHAPTER_DOCUMENTS <map the create printed>`.
4. Do a live "Start now" call from `/book` and confirm Ming joins, answers from the knowledge base and the recap email arrives.
5. Do not roll Sydney back to `pf4fee2148aa` or face `r2821874203e`. Checked 2026-10-10, and not deleted by the cutover session: `GET /v2/pals/pf4fee2148aa` returns `Invalid persona_id`, `GET /v2/faces/r2821874203e` returns Replica not found, and `GET /v2/documents?tags=swc-aimee` returns `total_count: 0`. Those env sets would point production at a missing PAL and a missing face. The live 30-minute call is still required before Phase 15 closes.

### Production ids (2026-10-10)

- Meet PAL `p3d4964b89c3`. The `spectrumweb-ming` invite identity still on the live PAL is removed by the next provisioning run; until then `node scripts/tavus-pal.mjs --check` reports it as drift.
- Voice PAL `p59f24f7ac73` (audio-only, no invite address). `--check --outbound` exited 0. Tavus create dropped the hyphen in `pal_name`; a replace put `Ming Chen - Spectrum Web Co Voice Architect` back, and the script now does that itself.
- Sydney Convex `loyal-scorpion-703` holds `TAVUS_PAL_ID=p3d4964b89c3`, `TAVUS_OUTBOUND_PAL_ID=p59f24f7ac73` and `TAVUS_FACE_ID=r16378524035`. `TAVUS_CHAPTER_DOCUMENTS` is not set there yet; phase 38 sets it on Sydney `loyal-scorpion-703` from the provisioning output like `TAVUS_PAL_ID`. `meetings:status` returns `tavus: true` and `voice: true`. `GET /api/meetings/slots` returns `live: true`.
- The meet PAL's only connector is Linear `cb-957c05c70ed8` with `save_issue`. `GET /v2/connectors/cb-957c05c70ed8` returns `oauth_status: linked`.
- A Start-now probe opened a conversation on that PAL and face, the draft card at `/meetings/<token>` returned 200, and `POST /v2/conversations/<id>/end` ended the room. The webhook then marked the meeting completed, so it does not hold a slot. The human 30-minute call (VER-04) has not been done. The previous PAL, face and `swc-aimee` documents were already absent at this check; there is no rollback to them.

### Ming's knowledge base
Ming answers from a knowledge base first, with scoped web search for current facts (see "Capabilities and TAVUS_SKILLS_OFF" and `docs/ming/09-tools-slides-and-voice.md`). The source documents live in `docs/ming/` (brief and catalogue, method and patterns, boundaries and FAQ, plans, speech and tools, practice transcripts and mock meetings, vendor landscape, probing how-tos, invites, and call visuals) and the site serves them as Markdown at `https://www.spectrumweb.co/ming/kb/<slug>.md`, with a JSON manifest of every document at `https://www.spectrumweb.co/ming/kb`. `scripts/tavus-pal.mjs` upserts every manifest entry plus the six chapter decks as Tavus documents tagged `swc-ming` and attaches the tag to the PAL. Every meet-profile provisioning run prints `TAVUS_CHAPTER_DOCUMENTS=<slug=document_id, ...>` (non-secret comma-separated pairs) with its `Next: npx convex env set --prod ...` line; set it on Sydney `loyal-scorpion-703` like `TAVUS_PAL_ID` so `room:joinRoom` can return the map, and it takes effect without a redeploy. `--check` compares the ready `swc-ming` name set against those manifest names, so adding a document does not require a new hard-coded total. After editing anything under `docs/ming/`, deploy the site and re-run `node scripts/tavus-pal.mjs` to recrawl. `--dry-run` prints the whole payload (PAL, objectives, guardrails, documents) without calling Tavus, and `--skip-documents` updates the PAL without touching the documents.

### Model and perception layers
The script sets `layers.llm.model` to `tavus-gpt-5.6-terra` (override with `TAVUS_LLM_MODEL`), with speculative inference on and temperature 0.6. `layers.perception` runs Raven-1 with limited emotion recognition: three visual awareness queries (is a screen shared and what is on it; is more than one person present and who is speaking; signs of confusion or wrap-up), two audio awareness queries (a second speaker joining; read-aloud or thinking-aloud), three end-of-call perception analysis queries (what was shared on screen; how engagement changed; moments of confusion, disagreement or disengagement), and a visual tool prompt that fires `swc_screen_observed` on a shared product, dashboard, code, architecture or document, never on credentials, passwords, keys, personal data or anything private. A shared screen is analysed too when Raven is on; no extra config is needed.

### Capabilities and TAVUS_SKILLS_OFF
Four capabilities attach by default: `presentation`, `magic_canvas`, `internet_search` and `memory`. `TAVUS_SKILLS_OFF` is a comma list of any of those four to detach; anything switched off is DELETE-detached on every run (404s tolerated). The voice profile never attaches `presentation` or `magic_canvas` because an audio-only room has no screen. `docs/ming/09-tools-slides-and-voice.md` teaches Ming what each capability may do.

### TAVUS_SLIDES_TRIGGER
`TAVUS_SLIDES_TRIGGER` sets the presentation skill's `slides_trigger` (default `on_demand`). The `how-we-build` overview plus the five chapter decks are the only documents ever shown. Ming's `screenVideo` track is the display signal for a shared slide, and `TAVUS_CHAPTER_DOCUMENTS` resolves a `document_id` cue to its chapter.

### TAVUS_MEMORY
`TAVUS_MEMORY` is on by default: both conversation creates send `participant_tags` with a hashed tag (`swc-` plus 24 hex chars of the lowercased booking email, so no address ever reaches Tavus) and notes carry across calls booked with the same email. Set `TAVUS_MEMORY=off` and the `participant_tags` key is omitted entirely, making every call stateless.

### Hindsight call memory
After an intro call ends, the draft card's notes are written to the two Hindsight banks the recall tool already reads: `swc-customer-communication` (goal, constraints, open question, confirmation) and `swc-solutions-architect` (candidate architecture, first slice). Each beat passes the same banned-content guard as the card, and any beat carrying an email address is dropped whole, so no address ever leaves Convex. Every write carries exactly one tag — the visitor's hashed participant tag — with document id `call-<meetingId>` and `timestamp: "unset"` (no event date), so a retry or a duplicate replaces the same document instead of adding a second copy. `TAVUS_MEMORY=off` stops the writer and recall together, keeping every call stateless. A failed retain logs `hindsight retain failed` with `{ id, reason }` and a failed recall logs `hindsight recall failed` with `{ id, reason }`, where the id is the meeting id and the reason is a status code, `timeout`, `network` (or `bad_response` for recall); note text, addresses and tags never reach the logs. A recall against a bank with no write yet answers 404 and logs `status_404`, which is expected until the first call is retained.

### TAVUS_CONNECTORS and --connector-add
`TAVUS_CONNECTORS` is a JSON array of connector id plus tools (for example `[{"id":"c8-abc123","tools":["save_issue"]}]`) that becomes `layers.mcp` with `spoken_updates: "outcome"` and `visual_updates: "none"`. Empty or unset means no `layers.mcp` at all. Create a connector first, then link it:

```
TAVUS_API_KEY=... node scripts/tavus-pal.mjs --connector-add Linear https://mcp.linear.app/mcp --auth oauth2
```

The command POSTs `/v2/connectors`, prints the connector id and an `authorize_url`, and exits before the PAL flow. Open the `authorize_url` in a browser to link OAuth for the Spectrum Web Co team, then set `TAVUS_CONNECTORS` to the id plus the scoped tools (`save_issue` only: Ming files issues, never deletes, never touches anything else) and re-run `node scripts/tavus-pal.mjs` so `layers.mcp` lands on the PAL, then `--check`. Ming says exactly what a connector is about to write and waits for yes before every action.

### Pronunciation dictionary
The script upserts a dictionary named "Spectrum Web Co terms" (ten alias rules: Supabase, Vercel, Tavus, Next.js, Solana, Web3, RAG, MVP, Xero, Twilio), matching by name: PATCH replaces the full rule list when it exists, POST creates it otherwise. Its id becomes `layers.tts.pronunciation_dictionary_id` on create and patch, and `--check` compares the live dictionary name. `--dry-run` prints every rule.

### Tool auth
Every first-class tool (the recap action, the build-plan lookup and all eleven meeting tools) authenticates with `{ type: "api_key", location: "header", name: "x-site-key", value: <hookKey> }`, where the hook key is derived from `SITE_SERVER_SECRET`. The Next.js side accepts the `x-site-key` header or the legacy `key` query, each compared against the same derived key. Rotate `SITE_SERVER_SECRET` and rerun the PAL script so the stored tool auth matches again.

### The room is the venue
In the embedded Tavus video room Ming joins, sees and hears the visitor, reads a shared screen via Raven, calls first-class tools, answers from knowledge, follows objectives and guardrails, remembers via participant tags, uses connectors, and speaks with the dictionary pronunciations. Overlays render on the video with Ming centered: an identity plate in the top corner (logo and name line, not a replacement background), the agenda, chapters, transcript, notes and About panels in the left column, the deck, plan shapes, board and whiteboard in the right column, and the caption with the call bar in the bottom strip. On a wide viewport (about 1100px and up) the joined room widens beyond the usual page width so the stage fits both columns clear of the middle 40% face band (`lib/stage-float.ts`, measured stage width); a too-narrow stage moves the panels to the tab row with one sheet over the lower video instead. On a phone screen the joined stage sticks under the site header with the call bar in the bottom strip, and the draft notes scroll beneath. The model reorders those slides only when the gateway is available (`AI_GATEWAY_API_KEY` set, or a Vercel runtime where OIDC authenticates the gateway with no key): at most one model call per token every 5 seconds with a 30-second replay cache of the last safe scene, otherwise the catalogue order stays; it cannot write new lines. See `docs/ming/27-call-visuals.md`. Chapter slides show through the presentation skill's `screenVideo` track. `apply_greenscreen` does not apply to Phoenix-4.5 faces. (Why no Meet: the Google Meet fallback was dropped for a uniform experience — every call runs in the embedded room, so no Google credentials gate anything.)

### Browser room: captions, slides and the notes page
A visitor meets Ming on `/meeting/<cardToken>` (`cardPath` in `convex/lib/draft.ts`; the `/meetings/<token>` alias renders the same page, and robots disallows both), linked from the invitation email. The public token-keyed Convex action `room:joinRoom` returns an existing room or creates a Tavus conversation with no `meeting_url` and `properties.enable_closed_captions: true`, stores `tavusConversationId` and `roomUrl`, and sets the status to live. It returns `{ ok: true, url, name, conversationId }` (plus optional `chapterDocuments`, the `document_id` to chapter map from `TAVUS_CHAPTER_DOCUMENTS` set on Sydney `loyal-scorpion-703` like `TAVUS_PAL_ID`) only to the token holder; this is remote provisioning, not browser-join acknowledgement. Daily's browser-only client (`@daily-co/daily-js`) loads on demand, creates an owned call object with the visitor's first name, and joins under the custom Leave/Mute/Camera bar. The webhook, transcript and recap continue using the intro conversation id.

Rules (`convex/lib/room.ts`, shared by Convex and the page): the room opens ten minutes before the slot and closes two minutes before it ends; an existing room can be rejoined for five minutes after the slot. The page hides the button entirely when `TAVUS_API_KEY` or `TAVUS_PAL_ID` is not set in Convex. The room link is returned only to the token holder and never appears in `roomInfo`, emails or logs.
Uncertain room creation (intro room only): every `startRoom` create — the scheduled summon and the visitor join — tags `conversation_name` with a per-meeting marker (` · m:<meeting id>`) that survives the 120-character cap. A create that times out throws `tavus_timeout` instead of failing: the `roomClaimedAt` lease is kept, `roomUncertainAt` is stamped, and the next attempt waits out the 90 s lease, then reconciles through Tavus List Conversations before creating — it adopts the marked room with zero new creates, creates exactly once when nothing matches, and creates nothing when the lookup itself fails. At most one paid conversation exists per meeting; a second create never fires while a lease is live.

`components/draft/MingRoom.tsx` and `lib/room-session.ts` own one browser opening attempt and call identity. Rapid Open activations start one attempt. Cancel, close, token change or unmount invalidates it: late action/import/join results and old SDK events cannot publish a session or revive live callbacks. Only the owned call is destroyed; an unrelated Daily singleton causes a visible contention error instead of takeover. Replacement waits for confirmed teardown across token chains, even A→B→A. A failed release remains unavailable with retry disabled and directs the visitor to leave the page, rather than silently opening another call. Retired Open/Leave/media/Ask callbacks stay inert; changing callback prop identities alone does not replace a healthy call.

Ask Ming is registered only after the current call joins and keeps the three-second cooldown. Viewing a local chapter does not imply a joined data channel. Microphone and camera controls are unavailable before join, and their labels and pressed states follow the owned call's observed `localAudio()`/`localVideo()` values. Daily setters return synchronously; that return is not device acknowledgement. Each device permits one pending change, preserves reported state until confirmation, and exposes failure if the change cannot be confirmed. Leave remains usable during join or device changes. Waiting text and wrapping controls occupy separate growing rows, including enlarged text. These are browser ownership/observation rules, not proof of physical media delivery or cancellation of a remote Tavus session.


Historical live probes before this quota-deferred batch used headless Chrome with typed requests standing in for speech, first against bare rooms and then on a deployed notes page with a test booking. They observed Ming's greeting, transcription events, typed `conversation.respond`, a reported screen-share tile after a slide request, plan-marker updates, and the three-second Ask cooldown. They did not visually verify the slide, visitor speech, a phone browser or Magic Canvas cards. This is baseline evidence, not validation of the current ownership, device or consent changes. The browser transcript from `lib/room-events.ts` favours streamed spoken text over interrupted final utterances and collapses Ming's replica/PAL copies; it stays in the visitor's browser, separate from the server transcript and recap. `canvas_show_page` can move an already identified chapter; an unknown document id does not guess another chapter. Leave/Close disconnects this browser, not the remote conversation; Tavus is configured with a 60-second participant-left timeout, and rejoin remains subject to access rules.

Guardrail events: a room call raises many `conversation.guardrail.violated` events (6 to 11 in a three-turn call, different guardrails each run) because Tavus's judge reads our imperative guardrails loosely. Tavus documents them as flags that do not block or rewrite a reply, and nothing here consumes them, so they are noise rather than a fault. The identity line and the Slides section are written for the room, so Ming is never told to refuse slides. The system prompt estimate counts guardrail text, so it sits within a few tokens of Tavus's 5,000 guideline: trim before adding.

### Recap: draft architecture and first slice
Alongside the discovery fields, the post-call recap carries `candidate_architecture` and `first_slice` (stored as `candidateArchitecture` and `firstSlice` on the meeting, see `convex/lib/recap.ts`). They are Ming's draft from the call: the recap email shows them under "Draft proposal" with a note that Ove confirms the architecture and scope in writing, and the email renders fine when either is missing. They never contain prices, effort, dates or team size.

### Convex environment (the important part)
Set these in the Convex deployment, not only in Vercel:

```
npx convex env set SITE_SERVER_SECRET ...
npx convex env set SITE_URL https://spectrumweb.co
npx convex env set TAVUS_API_KEY ...
npx convex env set TAVUS_PAL_ID <id printed by the last create>
npx convex env set TAVUS_CHAPTER_DOCUMENTS <map printed by the last provisioning run>
npx convex env set TAVUS_FACE_ID <Ming's face id>
npx convex env set TAVUS_OUTBOUND_PAL_ID <id printed by the last --outbound create>
npx convex env set HINDSIGHT_API_URL ...
npx convex env set HINDSIGHT_API_KEY ...
```
Set both Hindsight names in Vercel as well: the recall route reads them there.

Or put them in a local file and run `npm run convex:env -- .env.meetings` (add `--prod` for the production deployment). `SITE_SERVER_SECRET` must be identical in Convex, Vercel and the PAL script run: it authenticates every Next.js → Convex call, and separate HMAC-SHA256 keys derived from it sign the Tavus webhook URL, the recap action and the Convex → Next.js notify call. The webhook still accepts the previous key format, so calls queued before an upgrade keep verifying. If you rotate it, rerun the PAL script so the recap action gets the new key.

### Deploying the Convex functions
The Vercel build runs `scripts/build.mjs`: with `CONVEX_DEPLOY_KEY` set (Vercel, Production scope; create it in the Convex dashboard under Settings > Deploy Keys) it runs `npx convex deploy --cmd "next build"`, so functions, cron and the Convex URL ship with every deploy. Without the key it builds Next.js only. Locally, `npx convex dev` keeps functions in sync.

## Troubleshooting

Look at the meeting row in the Convex dashboard (table `meetings`). `lastError` says what failed:

| lastError | Meaning |
| --- | --- |
| `never_provisioned` | The room was never created before the call ended. |
| `tavus_not_configured` | `TAVUS_API_KEY` or `TAVUS_PAL_ID` missing in the Convex env. The meeting fails at join time and Ove is emailed. |
| `tavus_4xx:...` | Tavus rejected the request (quota or bad PAL/face id: rerun the PAL script). |
| `join_stalled`, `missed_window` | A join hung or the call time passed before Ming got in. `missed_window` also emails Ove. |

Recaps: `recap` holds Tavus's structured recap. `recapError` says why it is missing (`recap_empty`, or `recap_error` / `recap_timeout` / `recap_skipped` from the post-call action), and `recapAttempts` counts sweep retries. A recap that keeps falling back usually means the action's key or URL is stale: rerun the PAL script with the current `SITE_SERVER_SECRET` and `SITE_URL`, and check the conversation's `application.post_call_action_executed` event in Tavus.

The old Supabase `site_meeting_*` functions and the pg_cron job that called `/api/meetings/dispatch` are retired, and the dispatch route has been removed: unschedule the job. Existing rows in Supabase are not migrated.

## Build-plan tool

`POST /api/tavus/tools/build-plan` takes the same query `key` as the Tavus webhook. The plan id is one of `video-intake`, `convex-and-supabase`, `rag-assistant`, `consented-voice` or `member-dashboard`. If she needs a moment to recall a pattern she says "Let me look into that for you." The same beats are in `/ming/presentations/how-we-build.pdf`, shown in the embedded video room. Practice transcripts for those ids are in `docs/ming/10-sample-meeting-transcripts.md`. They are practice, not clients and not case studies.

## Draft card and mid-call tools

Each meeting gets a `cardToken`. The visitor opens `/meeting/<cardToken>` (`cardPath` in `convex/lib/draft.ts`; the `/meetings/<token>` alias renders the same page) from the invitation email. The page shows only the beats Ming has stored. It is a draft, not a quote. These tools use the same query `key` as the webhook:

- `POST /api/tavus/tools/capture-beat` writes one of goal, constraints, candidateArchitecture, firstSlice, openQuestion.
- `POST /api/tavus/tools/readback` speaks only those stored lines.
- `POST /api/tavus/tools/compare-shapes` returns two shapes for one allowlisted plan, then stores choice `a` or `b`.
- `POST /api/tavus/tools/pace` takes `rushed`, `detail` or `unclear` and returns one question, or tells her to play the card back.
- `POST /api/tavus/tools/note-split` stores both positions and who to ask next. It does not pick a winner.
- `POST /api/tavus/tools/voice-followup` requires current native boolean `consent: true` for audio-only follow-up before meeting lookup or `voice:startVoice`. Prior booking/SMS consent, a phone preference or an already-open voice room does not substitute. It puts the link on the card, never dials a phone, and returns no room URL, email address or phone number.

Chapter PDFs are shown in the embedded video room: `/ming/presentations/video-intake.pdf`, `convex-and-supabase.pdf`, `rag-assistant.pdf`, `consented-voice.pdf` and `member-dashboard.pdf`, plus the existing `how-we-build.pdf`.

### Requested resource emails

`POST /api/tavus/tools/send-resource` sends only the requested allowlisted kind. Email identity comes from the canonical meeting id returned by `draft:contactForResource` and the ledger key, shared across intro and voice conversation ids:

| Email kind | Ledger key |
| --- | --- |
| `plan-deck` (also omitted/template kind with a plan) | plan id |
| `overview` | `overview:how-we-build` |
| `card` | `card` |
| `plan-pdf` or legacy `pdf` alias | `pdf:<plan>` |

The route hashes that identity into an opaque 77-character `swc-resource-…` key. The four mailers pass it to `lib/email.ts` as the HTTP `Idempotency-Key`, not a MIME header; it contains no address, phone, card token or secret. An already-recorded resource returns the existing duplicate response without sending. `draft:markResourceSent` stores unique keys, preserving unrelated SMS keys and draft fields, without a schema migration.

Generated plan PDFs still pass the BANNED guard and carry the draft/non-commitment disclaimer. Their creation/modification metadata uses a fixed neutral epoch for reproducibility, not the meeting date. Unchanged inputs produce stable attachment bytes and serialized mail payloads. A legitimately edited draft/contact/template can change the payload without changing the resource identity.

[Resend's documented idempotency window](https://resend.com/docs/dashboard/emails/idempotency-keys) is 24 hours. Identical retained-key/payload replays can recover a missing ledger mark without a second provider send. Same-key/different-payload and still-in-progress requests can return 409: these remain mail failures, do not mark success and do not rotate the key. No automatic retry layer is added. If mail was accepted but marking throws or returns failure, the tool does not report settled success; acceptance/delivery is ambiguous, not proof nothing was sent. An explicit identical replay can complete the mark within the window; after expiry, an absent ledger can permit another send. This is not eternal exactly-once delivery, an atomic Resend/Convex transaction or an inbox-delivery guarantee.

## Build Plan delivery, the plan SMS kind, the catalogue recipe and unrun steps

### Automatic attendee Build Plan delivery
After the call, `sendAttendeePdf` in `lib/meetings.ts` emails the Build Plan PDF to the attendee when the meeting has an email address, a catalogue plan id on the draft card, and a transcript or at least one stored beat. The automatic send fires only on the end-of-call signal that also makes the owner recap claimable, never on mid-call callbacks. The send is claimed before the mail goes out (`meetings:claimBuildPlanPdf`), confirmed only on mail success (`meetings:markBuildPlanPdfSent`) and released on mail failure (`meetings:releaseBuildPlanPdf`), so a duplicate webhook and a sweep retry collapse to one email. The sweep retries the attendee email through the attendee-only notify kind `attendee-pdf` (the owner `recap` kind, its waiting period and claim are untouched), and a separate bounded `plan-sms` retry covers a plan text that failed or was held by quiet hours after the email was sent — including an email that landed but could not be marked (`sent_unconfirmed`), without resending the email (bounded by attempts tracked in `planSmsAttempts`/`planSmsDueAt` and a two-day age, holds during quiet hours, once-only, STOP honoured). Any existing claim row for the shared plan key skips the pass silently — no retry used, nothing marked, nothing logged — and a released claim is retried with its budget intact. The retry window anchors on the call — the email send time, else the email claim, else the call end — never on booking creation. The sweep skips STOPped numbers, missing `plan` consent and used budgets without consuming an attempt. The attendee email blind-copies Ove (`mailBuildPlanPdf` in `lib/mailers.tsx` passes `bcc` through `sendEmail` in `lib/email.ts`, skipped when the attendee address is Ove's own), covering both the automatic post-call send and the in-call `plan-pdf` kind; no other email carries the copy. The owner recap is unchanged, and a failed attendee send never blocks it; the attendee leg runs even when the owner send fails, with the owner retry signal unchanged. The PDF is the scene document the in-call `plan-pdf` kind renders, with the draft line on every page. The token-addressed route `app/meeting/[token]/plan.pdf/route.ts` serves the same document over the `/meeting/<cardToken>/plan.pdf` address (public-safe fields only, noindex, no-store; malformed, unknown, plan-less or blocked tokens answer 404 with no bytes).

### The plan SMS consent kind
Consent counts only after a verified YES reply to one link-free confirmation text naming Spectrum Web Co (`smsOptinText` in `lib/sms.ts`), sent with `custom_ref` `swc-optin` and carrying the provider `{optout}` token. The booking checkbox says: "We’ll text this number once to ask you to reply YES. We send no meeting or Build Plan text until you do. After that: your meeting link, and your Build Plan link after the call. Texts go out between 8am and 8pm Sydney time, and you can reply STOP at any time to opt out." This booking's checkbox is also stored on the meeting as `meetings.smsOptIn` (`v.optional(v.boolean())` in `convex/schema.ts`); rows created before the field read as not opted in.
The confirmation reads `Spectrum Web Co: reply YES to get your meeting link by text. If you did not book with us, ignore this.{optout}`; the plan-only variant, sent when no pending meeting for the number is still active at send time, reads `Spectrum Web Co: reply YES to get your Build Plan link by text. If you did not book with us, ignore this.{optout}`. Texts wait for the 08:00 to 20:00 Sydney window instead of being dropped, so a night booking gets its confirmation at 08:00. A STOP reply or a provider unsubscribe at any point records the opt-out through `sms:recordStop`, and no later booking clears it or sends to it. At most one confirmation goes out per 24 h, with at most 3 unanswered in 30 days; rows that carry `kinds` but no `confirmedAt` read as unconfirmed and get nothing but the confirmation. The `plan` kind covers only the post-call PDF link text: `smsPlanPdfText` in `lib/sms.ts` carries only the link in fixed copy with no name, one GSM-7 segment, ending with the literal `{optout}` token directly after the link. The Mobile Message send API expands that token to exactly 20 characters chosen for the sender type (` Opt out: Reply Stop` for dedicated or shared numbers, ` OptOut mb.st/XXXXXX` with the account's own 6-character opt-out code for alphanumeric or own-number senders); every length and segment check runs on that expanded form. The automatic send attempts that text only with this booking's opt-in (`smsOptIn === true`) plus stored, confirmed `plan` consent, outside quiet hours (8pm to 8am Sydney time), inside the per-call text budget, and never after STOP; the automatic plan text counts in the shared two-text budget (`sms:plan` in `resourcesSent` via `markPlanSmsSent` in `convex/meetings.ts`). The in-call `sms-plan` kind shares the same once-only marker, so the link is never texted twice; it reads this booking's opt-in through `meetings:get`, needs a stored, supported plan on the card (without one Ming is told to pull up a build plan first), and a failed claim is reported as a failure rather than as already texted. The invite-key claim is at-most-once: any existing claim row, confirmed or not, reads as a duplicate and is never reclaimed, so a stuck unconfirmed claim blocks its key for good. Confirm and release failures are logged without the phone number. The email result stands whatever the text does.

#### SMS provider setup (unrun operator steps)
Texts stay off until a human completes these steps; no step below was run from this repo:
1. Set the sender to the dedicated number. The sender must be a number: an alphanumeric sender such as the default `SpectrumWeb` cannot receive YES replies, so no number could ever confirm and every text would stay off, and its `{optout}` expansion is a link (` OptOut mb.st/XXXXXX`) rather than reply instructions. The platform adds ` Opt out: Reply Stop` to every consent text from the dedicated number.
2. Set the credentials as environment names only (values stay in the Mobile Message dashboard and the deployment, never in a doc): `MOBILE_MESSAGE_API_USERNAME`, `MOBILE_MESSAGE_API_PASSWORD`, `MOBILE_MESSAGE_SENDER`.
3. In the Mobile Message dashboard (Settings, API) set the inbound webhook to the keyless URL `https://<site>/api/sms/inbound` with no key in the URL, generate the Webhook Signing Secret, and set it as `MOBILE_MESSAGE_WEBHOOK_SECRET` server-side.
4. `POST /api/sms/inbound` verifies each event before touching Convex: `X-MM-Timestamp` must be unix-seconds within 5 minutes of the server clock, and `X-MM-Signature` must equal the lowercase hex HMAC-SHA256 of `<timestamp>.<raw body>` keyed with `MOBILE_MESSAGE_WEBHOOK_SECRET`. Provider `unsubscribe` events and inbound STOP words record through `sms:recordStop` from the `sender` number only, and a YES reply carrying `original_custom_ref` `swc-optin` confirms through `sms:confirmOptin`. The webhook is required for both YES and STOP: without it no number can confirm and no opt-out is recorded. Everything else is acknowledged and ignored.

Two YES replies need an operator eye. A YES that lands in the instant between the provider accepting the confirmation and the sent mark landing is acknowledged but not counted. The visitor replies YES once more. A YES without the provider ref is ignored by design. If YES replies arrive but no link goes out, check that the provider passes the ref on the reply. Until the 24 hour window lapses the visitor cannot be re-asked. A fresh ticked booking after it lapses sends a new confirmation.

### The empty catalogue and how Ove adds a consented row
`CASE_STUDIES` in `lib/case-studies.ts` ships empty: Ming names no client and retells no practice transcript as client work. Ove adds a row only after that client has agreed in writing to it being shown on an intro call, using the exact `CaseStudy` fields with `consented: true`. The shape below is a docs-only example, not a real client:

```ts
{ id: "<slug>", consented: true, planIds: ["<plan-id>"], title: "<title>", outcome: "<outcome>", shape: "<chosen shape>", client: "<approved display name>", url: "<public story page>", built: "<one sentence of what was built>" }
```

`client`, `url` and `built` stay absent until approved; a missing name or a missing built line stays missing. An unconsented row, or a row with a banned line, never renders (`caseStudyForPlan` returns null).

### Web publication, Tavus recrawl and PAL provisioning are separate, unrun steps
Web publication is done by the 6ac56ff deploy, which serves the updated `docs/ming/` pages and chapter PDFs. The Tavus recrawl (a live `node scripts/tavus-pal.mjs` run, which upserts the `swc-ming` documents) and PAL provisioning (a live `node scripts/tavus-pal.mjs` run that creates or updates the PAL) were NOT run in this phase and stay unrun steps owned by a human after this phase. No provider write was performed here: the PAL script ran only with `--dry-run`, and no live email, SMS, Tavus call, booking submission or deployment occurred. Scheduled reminder texts were deferred and do not exist.

### Human QA script (one real call, once allocation returns)
Run in order on a single live 30-minute call:
1. Join on a phone from the emailed link, and separately from the text link after replying YES to the confirmation text.
2. Scroll the notes and confirm the stage stays stuck under the header with the call bar reachable; open the Agenda tab and confirm the agenda sheet reads over the lower video.
3. Join on a laptop and confirm the left column and right column sit on the video clear of the middle band, with the caption in the bottom strip.
4. Tap a whiteboard node and use Pin and Ask Ming.
5. Request an email and a text mid-call and confirm each arrives once.
6. Confirm the draft out loud and see the "You confirmed" row.
7. End the call and confirm the Build Plan PDF arrives once and Ove receives the blind copy.
8. Reply STOP and confirm no further texts arrive.
9. Quiet hours: schedule the call to end after 8pm Sydney to watch the silence live, or record that the quiet-hours rule is covered by the unit-tested path and not observed live.
Report anything that looks wrong before Phase 15 closes.

### Visual QA harness (what automation proved)
A rerunnable browser harness lives in `.planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/` (README there). It mounts the real room components (`LiveCompanionDraft`, `MingRoom`) in headless Chrome inside a production-faithful page shell: 10 call states over phone, tablet, desktop and short-landscape viewports with programmatic geometry checks (no horizontal scroll; every zone rect inside the stage rect with nothing of the room in page flow; the face band clear above the bottom strip with the presenting exemptions; sheets below the face line and never over the picture-in-picture; the stuck stage holds the call bar while scrolled; 44px targets; glass contrast ratios). Prerequisites: a prior `npm run build`, headless Chrome, and `puppeteer-core` from outside the repo; no dependency was added. Commands from its README, run inside `qa-harness`: `node shell.mjs`, then `node build.mjs`, then `node run.mjs`. What it cannot prove: real Tavus video and audio (the harness video is a stand-in stream labelled as not real footage), the iOS Safari and Android Chrome engines, and live email and SMS delivery. Seven Build Plan PDFs (the five plans, an empty draft and a long-text stress draft) were also rendered and read page by page; every one fits the two-page maximum.

## Voice follow-up

Set `TAVUS_OUTBOUND_PAL_ID` after an authorized voice-profile publication with `node scripts/tavus-pal.mjs --outbound` (then `--check --outbound`). Neither profile carries an invite address: the embedded room is the only venue. `voice:startVoice` takes `{ secret, id, consent: boolean }` for an existing meeting. Its handler authenticates first, then requires native `true` before any claim/provider work; missing or wrong-type consent fails Convex validation. It creates an `audio_only: true` Tavus conversation and stores `voiceUrl`, `voiceConversationId`, `voiceStartsAt` and `voiceEndsAt`. It does not dial the visitor's phone or make cold calls.

The authored `swc_prepare_voice_followup` schema in `scripts/tavus-pal.mjs` requires `consent` of type boolean with no default. Its body template is `consent: "{consent}"`: a string that is exactly one placeholder renders as the argument's native value per the Tavus tool-delivery rule (https://docs.tavus.io/sections/conversational-video-interface/pal/llm-tool-delivery), so a `consent: true` argument arrives as JSON `true` rather than the string `"true"` or the unresolved template; the render-to-route cases in `app/api/tavus/tools/voice-followup/route.test.ts` prove the authored template through the route. `readToolBody` accepts top-level fields and the existing `arguments`/`args` object or JSON-string envelopes; nested fields override top-level ones, so nested false cannot be bypassed by top-level true. After authentication, anything other than native true returns HTTP 200 `{ ok: false, reason: "consent", say: … }` before lookup/action work; bad auth still returns empty 401. Ready, duplicate and pending responses retain their speak-only shape without exposing the URL. Local meet/outbound dry-runs checked this proposed configuration; it has not been published to the live PAL as part of this batch, and human consent elicitation/native template delivery remain unproven.

The voice room posts to the same `/api/tavus/webhook`. Events are matched to the meeting by `voiceConversationId` (events from the intro call match by `conversationId`), and they never touch the intro-call `transcript`, `recap` or `status`: the transcript is stored as `voiceTranscript` and the recap action's output as `voiceRecap` (or `voiceRecapError`). Voice recap mail follows two arrival steps. `application.transcription_ready` stores the transcript; when the analysis (or analysis error) already landed it sends straight away when claimable, exactly like the intro-call branch, otherwise it only arms `voiceRecapDueAt` without sending. `application.recap_ready` sends one "Voice follow-up recap" email to Ove, which says it is the audio-only follow-up session rather than the intro call, when the transcript is present and claimable. After `voiceRecapDueAt` passes, the sweep sends a transcript-only fallback through the `voice-recap` notify kind, bounded by `MAX_RECAP_ATTEMPTS`. The sending callback first claims the send (`voiceRecapClaimedAt`, a 90-second lease like the intro-call recap), so a transcript and a recap arriving together cannot both mail; a failed email answers 500 and hands the claim back (`meetings:releaseVoiceRecap`) so Tavus's retry can send even inside the lease, and `voiceRecapSentAt` marks it sent so retries and later events never resend it. The marker, timeout and reconcile protection above covers only the intro room — the scheduled summon and the visitor join through `startRoom` (see "Browser room" above). The voice follow-up (`voice:startVoice` → `startConsentedVoice`) carries no marker and does no reconcile, and still releases `voiceClaimedAt` on failure, so operators must not rely on it for double-create safety. `voice:startVoice` claims the meeting the same way (`voiceClaimedAt`) before it asks Tavus for a room, so two overlapping tool calls create one room; the second is told the link is on its way. The room's own start and end (`voiceStartsAt`, `voiceEndsAt`, from `max_call_duration`) drive its briefing and `swc_pace`, not the intro call's slot. `GET /api/meetings` status now also reports `voice`, true when both `TAVUS_API_KEY` and `TAVUS_OUTBOUND_PAL_ID` are set in Convex.

`lib/recap.ts` formats the follow-up's recorded `voiceStartsAt` in Sydney time, independently of the intro's `startsAt`. A missing, nonfinite or out-of-range voice start is shown as `Voice start time unavailable (not recorded)`; epoch zero is valid. Voice transcript, analysis and fallback excerpts/gaps use only `voiceTranscript`, `voiceRecap` and `voiceRecapError`, never intro transcript, recap or intro perception analysis. Missing voice analysis stays a labelled voice-transcript fallback, not invented analysis. Shared contact/draft-card context remains shared, and the email keeps its voice-specific subject and note.

## Quota-deferred verification (2026-10-10)

The user explicitly chose to continue building without spending meeting allocation on a live test, and will test when more allocation is available. The authorized deferral is recorded in `.planning/STATE.md`; Phase 15 VER-04, other human-dependent sign-offs and the original milestone remain open. Resume the human workflow with `/gsd-verify-work 15` only when the user authorizes the live test. The setup/publication commands above are operational instructions, not commands exercised during this quota-safe batch.

QA exercised actual availability/booking handlers, voice route/action enforcement, resource route → mailer → real guarded PDF renderer → captured transport, the real ledger mutation, and actual recap shaping/email rendering. Browser proof used the actual `/book` page on a local Next production service and newly compiled actual MingRoom/LiveCompanionDraft components with isolated Convex/Daily dependency stand-ins; it did not replace the room UI. Resource retained-key/409 behaviour, Tavus audio-only responses and Daily join/device acknowledgement were simulated provider boundaries, not live results.

The initial integrated wave failed (648 of 661 tests passed, 13 failed). Focused r1 verification subsequently passed 123 affected tests and closed those failures; this was not a full-suite rerun. Final r2 proof separately passed 31 controller tests and 51 rendered room/parent cases, including the corrected 200%-text waiting/control layout. Root types and the safe Next-only 91-page build passed; this is not Convex deployment proof. The r2 snapshot initially failed targeted lint on `prefer-const` at `components/draft/MingRoom.tsx:345:9`. After Main's explicit manual arbitration, the producer consolidated the split declaration/assignment into one initialized `const`; QA then ran only `npx --no-install eslint components/draft/MingRoom.tsx` once, with exit 0, zero errors and zero warnings, closing the remaining local advisory finding. The retained controller, rendered-component, types and build evidence precedes that declaration-only correction: no post-correction full suite, types, build, browser or callback-order runtime check is claimed. Native signed gates remain unavailable and human/provider verification remains open; local closure is not an all-green release, WCAG certification or production-readiness certification.

No new live Tavus conversation/chat/preview, PAL publication, real Daily join, outbound mail/SMS or deployment was performed for this continuation's local proof. Earlier live probes and production-id observations above are historical, not current consent-schema adoption evidence. Production booking smoke retained unrelated local analytics 404/MIME and WebGL console noise; it was not a strict clean-console pass.

Future user-authorized live proof still needs: live PAL adoption and faithful consent elicitation/native boolean tool delivery; physical Daily camera/microphone permissions, joined state and remote media; actual Tavus voice callbacks, transcript and analysis; real Resend retention/conflict enforcement and inbox delivery; and production Convex occupancy/deployment behaviour. Local simulated boundaries cannot close these gaps or VER-04.

