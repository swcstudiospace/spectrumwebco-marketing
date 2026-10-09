# Tavus tooling inventory for this session (2026-10-08)

Scope: the Ming Chen face/PAL question (square-photo background, PAL cutover from `pf4fee2148aa`). Branch `aimee-meeting-tools`, HEAD `f3083d5`.

## Tools present

| Tool | Kind | Access | What it does |
| --- | --- | --- | --- |
| `tavus_docs_search_tavus` | Tavus docs MCP | read-only | Full-text search over docs.tavus.io |
| `tavus_docs_query_docs_filesystem_tavus` | Tavus docs MCP | read-only | `rg`/`sed`/`jq` over a virtual copy of the docs (`.mdx`) and `/openapi/openapi.yaml`; stateless, 30 KB per call |
| `tavus_docs_submit_feedback` | Tavus docs MCP | write (docs feedback only, never Tavus account state) | Reports a documentation problem to the Tavus docs team; not used |

## Tools absent

- Tavus API MCP: no list/get/create/update/delete for faces (`/v2/faces`), PALs (`/v2/pals`), conversations, documents or tools.
- `TAVUS_API_KEY`: not in the shell environment (`env | grep -c TAVUS_API_KEY` -> `0`). No `SITE_SERVER_SECRET` either. The Convex prod env (`npx convex env get --prod ...`) was not queried.

Consequence: nothing in the Tavus account could be read or changed from this session. All account-level statements below are plan, not observation.

## Capability table

| Required capability | Present? | Fallback |
| --- | --- | --- |
| Read Tavus docs (background rules, face requirements, endpoints) | yes (`tavus_docs_*`) | - |
| List faces / get the Ming face `status` + `finetune_status` (GET `/v2/faces/{face_id}`, https://docs.tavus.io/api-reference/faces/get-face) | no | Operator runs it with the key, or reads it in the Tavus platform UI |
| Change a face's background after creation | not a Tavus capability: PATCH `/v2/faces/{face_id}` takes only `face_name` and `default_voice_id` (https://docs.tavus.io/api-reference/faces/update-face) | Recreate the face (POST `/v2/faces`) from a different source image |
| Per-conversation background swap for Phoenix-4.5 | not a Tavus capability: "Background customization is not currently available with Phoenix-4.5 faces" (https://docs.tavus.io/sections/conversational-video-interface/conversation/customizations/background-customizations); `properties.apply_greenscreen` "resolves to `false` when used with Phoenix-4.5 face" (https://docs.tavus.io/api-reference/conversations/create-conversation) | none for Google Meet; green-screen compositing would need an app-side WebGL player, which this product does not have |
| List PALs / get PAL `pf4fee2148aa` (https://docs.tavus.io/api-reference/pals/list-pals, https://docs.tavus.io/api-reference/pals/get-pal) | no | `scripts/tavus-pal.mjs --check` (read-only GETs) once the key is available |
| Check conferencing username availability (https://docs.tavus.io/api-reference/pals/check-conferencing-username) | no | `scripts/tavus-pal.mjs` calls `GET /v2/pals/check-username` itself before any create and refuses a taken name (script line 787-796) |
| Create the Ming PAL (POST `/v2/pals`, https://docs.tavus.io/api-reference/pals/create-pal) | no | `scripts/tavus-pal.mjs` (create when `TAVUS_PAL_ID` is unset) |
| Upsert documents / decks / tools / guardrails / objectives | no | same script (`upsertDocuments`, `upsertPresentations`, `upsertGuardrails`, `upsertRecapTool`, `upsertLookupTool`, `upsertTool`) |
| Drift report against the live PAL | no | `scripts/tavus-pal.mjs --check` (`lib/tavus-drift.ts`) |
| Preview the exact create payload without the key | yes, locally | `node scripts/tavus-pal.mjs --dry-run --skip-documents` (run in this session, see `discovery-notes.md`) |
| Cutover / rollback of the production PAL | no (Convex CLI not run) | `npx convex env set --prod TAVUS_PAL_ID <id>` / `TAVUS_FACE_ID <id>`, per `MEETINGS-SETUP.md` lines 87-91 |

## Fallback tool: `scripts/tavus-pal.mjs`

The repository's own provisioning script is the configuration tool. Modes (script lines 44-53):

- Create: with `TAVUS_API_KEY`, `TAVUS_FACE_ID` and `SITE_SERVER_SECRET` exported, `node scripts/tavus-pal.mjs` (no `TAVUS_PAL_ID`)
- Update in place: same with `TAVUS_PAL_ID=...`
- Voice profile: `--outbound` with `TAVUS_OUTBOUND_PAL_ID`
- Check: `--check [--outbound]` read-only drift report, exit 1 on drift
- Preview: `--dry-run [--outbound]`; `--skip-documents` skips the Knowledge upsert from `SITE_URL/aimee/kb`

Environment it reads (script lines 27-40): `TAVUS_API_KEY`, `SITE_SERVER_SECRET` (for the recap/tool webhooks), `SITE_URL`, `TAVUS_FACE_ID`, optional `TAVUS_CONFERENCING_USERNAME` (default `spectrumweb-aimee`, `spectrumweb-aimee-voice` with `--outbound`), optional `TAVUS_INVITE_ALLOWLIST`, `TAVUS_LLM_MODEL`, `TAVUS_VOICE_ID`, `TAVUS_FORCE`.

No secret value was printed or stored by this task.
