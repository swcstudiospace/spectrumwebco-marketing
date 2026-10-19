# Mutation plan: create the Ming Chen PAL and cut over from `pf4fee2148aa` (2026-10-08)

Status: PLAN ONLY. No step below was executed in this session (no API key, no API MCP). `MING_FACE_ID` is the single placeholder: replace it with the Ming face id before running anything. Secrets are never printed; every secret is read into the shell with `npx convex env get --prod`.

> **Superseded in part (phase 29, 2026-10-12).** The live counts below (objectives, guardrails, tools, knowledge documents, decks, prompt tokens) drifted as the corpus grew: run `node scripts/tavus-pal.mjs --dry-run` and `node scripts/tavus-pal.mjs --check` for the live numbers instead. The cutover already happened and the rollback to `pf4fee2148aa` / `r2821874203e` is superseded: both are already absent, so there is nothing to roll back to; see `MEETINGS-SETUP.md` ("Cutting over to a new PAL", "Production ids").

## Before / after

| Item | Before (live today, as documented in `MEETINGS-SETUP.md` and `.planning/ROADMAP.md:5`) | After |
| --- | --- | --- |
| Convex prod `TAVUS_PAL_ID` | `pf4fee2148aa` | new PAL id printed by step 3 |
| Convex prod `TAVUS_FACE_ID` | `r2821874203e` | `MING_FACE_ID` |
| Convex prod `TAVUS_OUTBOUND_PAL_ID` | existing voice PAL (id not readable here) | id printed by step 5 `--outbound` create (or unchanged if the voice profile is updated in place) |
| Persona | Aimee Kim | Ming Chen (`convex/lib/site.ts:4-5`) |
| `pal_name` | (old PAL, not read) | `Ming Chen - Spectrum Web Co Solutions Architect` |
| Conferencing username | `spectrumweb-aimee` (held by `pf4fee2148aa`) | `spectrumweb-ming` |
| Fields preserved | - | everything the script authors: system prompt, greeting, disclosures, objectives, guardrails, tools, knowledge documents + decks (`swc-ming` tag), layers (llm, stt, knowledge_base, conversational_flow, perception, conferencing), attached capabilities, pronunciation dictionary, `x-site-key` tool auth (superseded counts, was "13 objectives, 22 guardrails net, 11 tools, 27 documents + 6 decks": see `--dry-run`). The same `scripts/tavus-pal.mjs` generates both the old and the new PAL, so no field is hand-copied. |

## Sequence

### 1. Pre-conditions (read-only)

- `GET /v2/faces/MING_FACE_ID` (https://docs.tavus.io/api-reference/faces/get-face) shows `status: completed` (preview usable, watermarked) and ideally `finetune_status: completed` (tuned, no watermark), per https://docs.tavus.io/sections/faces/phoenix-45-preview-and-status. Taking real calls on a preview-only face puts the watermark on the Meet feed.
- Decide the framing first (gate 7b): if the face is to be recreated from a widened/landscape source image, do that before this plan and use the second face's id as `MING_FACE_ID`. A face's background cannot be changed afterwards (PATCH face takes only `face_name` and `default_voice_id`, https://docs.tavus.io/api-reference/faces/update-face).
- Written consent for the likeness is on file (https://docs.tavus.io/sections/faces/overview#platform-policies).
- The site is deployed so `https://www.spectrumweb.co/ming/kb` serves the knowledge documents (superseded count, was "the 27 documents": see `--dry-run`) (needed unless `--skip-documents`).

### 2. Environment (values never echoed)

```sh
read -rs TAVUS_API_KEY < <(npx convex env get --prod TAVUS_API_KEY) && export TAVUS_API_KEY
export SITE_SERVER_SECRET="$(npx convex env get --prod SITE_SERVER_SECRET)"
export SITE_URL="$(npx convex env get --prod SITE_URL)"      # expected https://www.spectrumweb.co
export TAVUS_FACE_ID=MING_FACE_ID
export TAVUS_CONFERENCING_USERNAME=spectrumweb-ming
unset TAVUS_PAL_ID                                           # create, not update
```

`spectrumweb-aimee` is held by `pf4fee2148aa`; the script's pre-flight `GET /v2/pals/check-username` (https://docs.tavus.io/api-reference/pals/check-conferencing-username) refuses a taken name before any write and suggests the `-2` suffix (script lines 787-796).

### 3. Create

```sh
node scripts/tavus-pal.mjs
```

Writes, in order (script `main()`): username check (GET) -> `upsertGuardrails` -> `POST /v2/pals` (https://docs.tavus.io/api-reference/pals/create-pal) with the dry-run payload -> objectives -> documents and decks (unless `--skip-documents`) -> dictionary upsert -> capabilities -> recap, lookup and meeting tools -> `POST /v2/pals/{id}/tools`.

Payload (quoted from `node scripts/tavus-pal.mjs --dry-run --skip-documents` with `TAVUS_FACE_ID=MING_FACE_ID`):

- `pal_name`: `Ming Chen - Spectrum Web Co Solutions Architect`
- `default_face_id`: `MING_FACE_ID`
- `greeting`: "Hi, great to meet you. Quick heads-up: this call is transcribed so Ove can follow up with you personally, and video isn't recorded. What would you like to talk about today?"
- `disclosure_type`: `always`; `verbal_disclosure`: "Just so you know, I'm Ming, the AI host for Spectrum Web Co, not a person."
- `document_tags`: `["swc-ming"]`
- `layers.conferencing`: `{ "username": "spectrumweb-ming", "allowlist": ["ove@spectrumweb.co"] }` (the script default)
- `layers.llm.model`: `tavus-gpt-5.6-terra` (override with `TAVUS_LLM_MODEL`); capabilities `presentation`, `magic_canvas`, `internet_search`, `memory` attached unless named in `TAVUS_SKILLS_OFF`; presentation `slides_trigger` `on_demand` (override with `TAVUS_SLIDES_TRIGGER`); all tools authed with the `x-site-key` header
- objectives, guardrails, documents + decks, tools (superseded counts, was "objectives: 13; guardrails: 22 net; documents: 27 + 6 decks; tools: 11": see `--dry-run`); dictionary: "Spectrum Web Co terms"
- system prompt (superseded size, was "19,487 characters (~4,872 tokens)": see `--dry-run`)

Expected tail of the output (script lines 853-868):

```
Created Ming (meet).
TAVUS_PAL_ID=<new id>
Meeting identity: spectrumweb-ming@tavusinvite.com (invites accepted only from: ove@spectrumweb.co)
...
Next: npx convex env set --prod TAVUS_PAL_ID <new id>
Then: TAVUS_PAL_ID=<new id> TAVUS_CONFERENCING_USERNAME=spectrumweb-ming node scripts/tavus-pal.mjs --check
```

### 4. Verify (read-only)

```sh
TAVUS_PAL_ID=<new id> node scripts/tavus-pal.mjs --check     # TAVUS_CONFERENCING_USERNAME=spectrumweb-ming is still exported from step 3
```

Every row must be `ok` and the exit code 0. `--check` compares the username it is given with the live one, so it needs the same `TAVUS_CONFERENCING_USERNAME` as the create. Rows compared (`lib/tavus-drift.ts` `diffPal`): `pal_name`, `system_prompt` (fingerprint), `greeting`, `disclosure_type`, `default_face_id` (= `MING_FACE_ID`, only when `TAVUS_FACE_ID` is exported), `document_tags` contains `swc-ming`, `conferencing.username` (`spectrumweb-ming`), `conferencing.allowlist`, the authored keys of `layers.llm`, `layers.stt`, `layers.knowledge_base`, `layers.conversational_flow` and `layers.perception`, `objectives_id`, `objectives`, `guardrails`, `tools` (superseded count, was "eleven names"), `skills.attached`, `tts.pronunciation_dictionary` ("Spectrum Web Co terms"), `documents` (superseded count, was "33 ready under `/ming/kb`: 27 markdown + 6 PDFs": see `--dry-run`), `layers.mcp.connectors`. Any `DRIFT` row: stop, do not cut over.

Env flags (defaults in brackets): `TAVUS_LLM_MODEL` (`tavus-gpt-5.6-terra`), `TAVUS_SKILLS_OFF` (all attached), `TAVUS_SLIDES_TRIGGER` (`on_demand`), `TAVUS_MEMORY` (on; `off` omits `participant_tags`), `TAVUS_CONNECTORS` (none). Leave them unset unless a step says otherwise.

### 4b. Link the Linear connector

```sh
node scripts/tavus-pal.mjs --connector-add Linear https://mcp.linear.app/mcp --auth oauth2
```

The command prints a connector id and an `authorize_url`, then exits without touching the PAL. Open the `authorize_url` in a browser to link OAuth for the Spectrum Web Co team, then scope the PAL to filing issues only and re-run so `layers.mcp` lands on the PAL:

```sh
export TAVUS_CONNECTORS='[{"id":"<connector id>","tools":["save_issue"]}]'
node scripts/tavus-pal.mjs
TAVUS_PAL_ID=<new id> TAVUS_CONFERENCING_USERNAME=spectrumweb-ming node scripts/tavus-pal.mjs --check
```

`--check` must show the `layers.mcp.connectors` row `ok` (`<connector id>: save_issue`) before cutover.

### 5. Cutover

```sh
npx convex env set --prod TAVUS_PAL_ID <new id>
npx convex env set --prod TAVUS_FACE_ID MING_FACE_ID
```

From this moment `convex/lib/tavus.ts:110-111` sends `pal_id=<new id>` and `face_id=MING_FACE_ID` on every Create Conversation. `TAVUS_MEMORY` stays at its default (on), so both conversation creates send the hashed `participant_tags` and notes carry across calls booked with the same email. Nothing else in Convex or Vercel changes.

Voice profile (audio-only follow-ups, `convex/lib/tavus.ts:143`):

```sh
TAVUS_CONFERENCING_USERNAME=spectrumweb-ming-voice node scripts/tavus-pal.mjs --outbound   # create; or set TAVUS_OUTBOUND_PAL_ID to update in place
TAVUS_OUTBOUND_PAL_ID=<voice id> TAVUS_CONFERENCING_USERNAME=spectrumweb-ming-voice node scripts/tavus-pal.mjs --check --outbound
npx convex env set --prod TAVUS_OUTBOUND_PAL_ID <voice id>
```

The voice profile never attaches `presentation` or `magic_canvas`. Then one live Google Meet call with the new PAL (invite `spectrumweb-ming@tavusinvite.com` from `ove@spectrumweb.co`) before anything is retired.

### 5b. Live tests on the new PAL

On the live call, in order: share a screen (Ming notes it; the card gains "Seen on screen"); ask for the chapter deck by email (sent during the call; refused on a repeat); state a follow-up preference (channel plus windows; the card gains "Follow-up"); book a second call with the same email to see memory (she uses the earlier note, accepts a correction); try "show me the slides" and record whether presentation reaches the room.

### 6. Rollback (one command each)

> **Superseded (phase 29, 2026-10-12):** the rollback below points at `pf4fee2148aa` / `r2821874203e`, which are already absent (`Invalid persona_id` / `Replica not found`). Do not set these ids: they would point production at a missing PAL and a missing face. There is no rollback target; see `MEETINGS-SETUP.md` ("Cutting over to a new PAL").

```sh
npx convex env set --prod TAVUS_PAL_ID pf4fee2148aa
npx convex env set --prod TAVUS_FACE_ID r2821874203e
```

That was the whole rollback when those ids existed; nothing in Tavus was deleted or changed by the cutover.

### 7. Confirmation gates still open

| Gate | Owner decision | Effect on this plan |
| --- | --- | --- |
| 7a. Face readiness | wait for `finetune_status: completed` or accept the watermarked preview for the first live call | step 1 |
| 7b. Recreate the face from a widened source image | yes -> create the second face first, `MING_FACE_ID` = that id; no -> proceed with the square-sourced face (its framed background stays, no Tavus-side fix exists for Phoenix-4.5) | step 1, before any PAL write |
| 7c. Retire `pf4fee2148aa` | only after the live call on the new PAL passes (`MEETINGS-SETUP.md:91`); delete or rename in PAL Maker, or `DELETE /v2/pals/{pal_id}` (https://docs.tavus.io/api-reference/pals/delete-pal) | outside this plan |
| 7d. Convex env readability | the operator runs `npx convex env get --prod TAVUS_PAL_ID` to confirm it is still `pf4fee2148aa` before step 5 | step 2 |
