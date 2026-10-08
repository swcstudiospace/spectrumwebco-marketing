# Mutation plan: create the Ming Chen PAL and cut over from `pf4fee2148aa` (2026-10-08)

Status: PLAN ONLY. No step below was executed in this session (no API key, no API MCP). `MING_FACE_ID` is the single placeholder: replace it with the Ming face id before running anything. Secrets are never printed; every secret is read into the shell with `npx convex env get --prod`.

## Before / after

| Item | Before (live today, as documented in `MEETINGS-SETUP.md` and `.planning/ROADMAP.md:5`) | After |
| --- | --- | --- |
| Convex prod `TAVUS_PAL_ID` | `pf4fee2148aa` | new PAL id printed by step 3 |
| Convex prod `TAVUS_FACE_ID` | `r2821874203e` | `MING_FACE_ID` |
| Convex prod `TAVUS_OUTBOUND_PAL_ID` | existing voice PAL (id not readable here) | id printed by step 5 `--outbound` create (or unchanged if the voice profile is updated in place) |
| Persona | Aimee Kim | Ming Chen (`convex/lib/site.ts:4-5`) |
| `pal_name` | (old PAL, not read) | `Ming Chen - Spectrum Web Co Solutions Architect` |
| Conferencing username | `spectrumweb-aimee` (held by `pf4fee2148aa`) | `spectrumweb-aimee-2` |
| Fields preserved | - | everything the script authors: system prompt, greeting, disclosures, 13 objectives, 15 guardrails, 8 tools, 21 documents + 6 decks (`swc-aimee` tag), layers (llm, stt, knowledge_base, conversational_flow, perception, conferencing), detached skills. The same `scripts/tavus-pal.mjs` generates both the old and the new PAL, so no field is hand-copied. |

## Sequence

### 1. Pre-conditions (read-only)

- `GET /v2/faces/MING_FACE_ID` (https://docs.tavus.io/api-reference/faces/get-face) shows `status: completed` (preview usable, watermarked) and ideally `finetune_status: completed` (tuned, no watermark), per https://docs.tavus.io/sections/faces/phoenix-45-preview-and-status. Taking real calls on a preview-only face puts the watermark on the Meet feed.
- Decide the framing first (gate 7b): if the face is to be recreated from a widened/landscape source image, do that before this plan and use the second face's id as `MING_FACE_ID`. A face's background cannot be changed afterwards (PATCH face takes only `face_name` and `default_voice_id`, https://docs.tavus.io/api-reference/faces/update-face).
- Written consent for the likeness is on file (https://docs.tavus.io/sections/faces/overview#platform-policies).
- The site is deployed so `https://www.spectrumweb.co/aimee/kb` serves the 21 documents (needed unless `--skip-documents`).

### 2. Environment (values never echoed)

```sh
read -rs TAVUS_API_KEY < <(npx convex env get --prod TAVUS_API_KEY) && export TAVUS_API_KEY
export SITE_SERVER_SECRET="$(npx convex env get --prod SITE_SERVER_SECRET)"
export SITE_URL="$(npx convex env get --prod SITE_URL)"      # expected https://www.spectrumweb.co
export TAVUS_FACE_ID=MING_FACE_ID
export TAVUS_CONFERENCING_USERNAME=spectrumweb-aimee-2
unset TAVUS_PAL_ID                                           # create, not update
```

`spectrumweb-aimee` is held by `pf4fee2148aa`; the script's pre-flight `GET /v2/pals/check-username` (https://docs.tavus.io/api-reference/pals/check-conferencing-username) refuses a taken name before any write and suggests the `-2` suffix (script lines 787-796).

### 3. Create

```sh
node scripts/tavus-pal.mjs
```

Writes, in order (script `main()`): username check (GET) -> `upsertGuardrails` -> `POST /v2/pals` (https://docs.tavus.io/api-reference/pals/create-pal) with the dry-run payload -> objectives -> documents and decks (unless `--skip-documents`) -> presentation skill -> recap, lookup and meeting tools -> `POST /v2/pals/{id}/tools`.

Payload (quoted from `node scripts/tavus-pal.mjs --dry-run --skip-documents` with `TAVUS_FACE_ID=MING_FACE_ID`):

- `pal_name`: `Ming Chen - Spectrum Web Co Solutions Architect`
- `default_face_id`: `MING_FACE_ID`
- `greeting`: "Hi, great to meet you. Quick heads-up: this call is transcribed so Ove can follow up with you personally, and video isn't recorded. What would you like to talk about today?"
- `disclosure_type`: `always`; `verbal_disclosure`: "Just so you know, I'm Ming, the AI host for Spectrum Web Co, not a person."
- `document_tags`: `["swc-aimee"]`
- `layers.conferencing`: `{ "username": "spectrumweb-aimee-2", "allowlist": ["ove@spectrumweb.co"] }` (the dry run printed the default `spectrumweb-aimee`; the env in step 2 overrides it)
- `layers.llm.model`: `tavus-gemma-4`; `detach_skills`: `memory`, `internet_search`, `magic_canvas`
- objectives: 13; guardrails: 15; documents: 21 + 6 decks; tools: 8
- system prompt: 18,678 characters (~4,670 tokens)

Expected tail of the output (script lines 853-868):

```
Created Ming (meet).
TAVUS_PAL_ID=<new id>
Meeting identity: spectrumweb-aimee-2@tavusinvite.com (invites accepted only from: ove@spectrumweb.co)
...
Next: npx convex env set --prod TAVUS_PAL_ID <new id>
Then: TAVUS_PAL_ID=<new id> TAVUS_CONFERENCING_USERNAME=spectrumweb-aimee-2 node scripts/tavus-pal.mjs --check
```

### 4. Verify (read-only)

```sh
TAVUS_PAL_ID=<new id> node scripts/tavus-pal.mjs --check     # TAVUS_CONFERENCING_USERNAME=spectrumweb-aimee-2 is still exported from step 3
```

Every row must be `ok` and the exit code 0. `--check` compares the username it is given with the live one, so it needs the same `TAVUS_CONFERENCING_USERNAME` as the create. Rows compared (`lib/tavus-drift.ts` `diffPal`): `pal_name`, `system_prompt` (fingerprint), `greeting`, `disclosure_type`, `default_face_id` (= `MING_FACE_ID`, only when `TAVUS_FACE_ID` is exported), `document_tags` contains `swc-aimee`, `conferencing.username`, `conferencing.allowlist`, the authored keys of `layers.llm`, `layers.stt`, `layers.knowledge_base`, `layers.conversational_flow` and `layers.perception`, `objectives_id`, `objectives`, `guardrails`, `skills.detached`, `skills.presentation`. Any `DRIFT` row: stop, do not cut over.

### 5. Cutover

```sh
npx convex env set --prod TAVUS_PAL_ID <new id>
npx convex env set --prod TAVUS_FACE_ID MING_FACE_ID
```

From this moment `convex/lib/tavus.ts:110-111` sends `pal_id=<new id>` and `face_id=MING_FACE_ID` on every Create Conversation. Nothing else in Convex or Vercel changes.

Voice profile (audio-only follow-ups, `convex/lib/tavus.ts:143`):

```sh
TAVUS_CONFERENCING_USERNAME=spectrumweb-aimee-voice-2 node scripts/tavus-pal.mjs --outbound   # create; or set TAVUS_OUTBOUND_PAL_ID to update in place
TAVUS_OUTBOUND_PAL_ID=<voice id> TAVUS_CONFERENCING_USERNAME=spectrumweb-aimee-voice-2 node scripts/tavus-pal.mjs --check --outbound
npx convex env set --prod TAVUS_OUTBOUND_PAL_ID <voice id>
```

Then one live Google Meet call with the new PAL (invite `spectrumweb-aimee-2@tavusinvite.com` from `ove@spectrumweb.co`) before anything is retired.

### 6. Rollback (one command each)

```sh
npx convex env set --prod TAVUS_PAL_ID pf4fee2148aa
npx convex env set --prod TAVUS_FACE_ID r2821874203e
```

The old PAL `pf4fee2148aa` and face `r2821874203e` are untouched by this plan; nothing is deleted, patched or renamed. Rollback is the env swap only.

### 7. Confirmation gates still open

| Gate | Owner decision | Effect on this plan |
| --- | --- | --- |
| 7a. Face readiness | wait for `finetune_status: completed` or accept the watermarked preview for the first live call | step 1 |
| 7b. Recreate the face from a widened source image | yes -> create the second face first, `MING_FACE_ID` = that id; no -> proceed with the square-sourced face (its framed background stays, no Tavus-side fix exists for Phoenix-4.5) | step 1, before any PAL write |
| 7c. Retire `pf4fee2148aa` | only after the live call on the new PAL passes (`MEETINGS-SETUP.md:91`); delete or rename in PAL Maker, or `DELETE /v2/pals/{pal_id}` (https://docs.tavus.io/api-reference/pals/delete-pal) | outside this plan |
| 7d. Convex env readability | the operator runs `npx convex env get --prod TAVUS_PAL_ID` to confirm it is still `pf4fee2148aa` before step 5 | step 2 |
