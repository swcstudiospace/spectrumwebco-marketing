---
phase: aimee-38-pal-re-provisioning-and-knowledge-base
plan: 02
subsystem: pal-provisioning
tags: [tavus, pal, knowledge-base, connectors, recrawl, delete, check]
requires: [aimee-38-01]
provides:
  - Meet PAL re-provisioned in place with exit-0 run and exit-0 meet check
  - Stale README document deleted with re-read proof and 38-document ready table
  - Voice PAL re-provisioned in place with exit-0 run and exit-0 outbound check
  - TAVUS_CHAPTER_DOCUMENTS map for plan 03
affects: [aimee-38-03, phase-40-live-call]
actuals:
  tokens: 9000
  tasks: 3
  commits: 0
tech-stack:
  added: []
  patterns: [secret-scoped single-shell capture, redacted provider-run recording]
key-files:
  created:
    - .planning/phases/aimee-38-pal-re-provisioning-and-knowledge-base/aimee-38-02-SUMMARY.md
  modified: []
key-decisions:
  - "Run the voice profile with the same Linear connector env as the meet run (D-05 revised 2026-10-14); the live voice PAL already carries that layer and keeping it is the conservative reading of D-01"
  - "Treat the retained empty layers.conferencing object (username null, allowlist empty) as the removed identity per the exit-0 oracle rows"
requirements-completed: [PROV-01, PROV-02, PROV-03, PROV-05, PROV-07]
duration: ~35min
completed: 2026-10-14
status: complete
---

**Both PALs re-provisioned in place, the stale README deleted by the authorised call, all 38 swc-ming documents ready with no extras, and both --check oracles exit 0 with zero drift.**

## Entry Gate (recorded, not run)

- Gated commit: `824b72f` (`npm run preflight` exit 0: meet prompt about 4,990 tokens, voice about 4,982, lint 0 errors, 82 test files and 1,323 tests, build ok).
- HEAD at execution: `186d8c6`. `git diff --stat 824b72f HEAD -- . ':!.planning'` is empty (only `.planning/` files differ). No second gate needed; none run.

## Secret Handling (all tasks, D-06)

- `TAVUS_API_KEY` and `SITE_SERVER_SECRET` each captured with `env -u CONVEX_DEPLOY_KEY npx --no-install convex env get --deployment loyal-scorpion-703 <NAME>` into shell variables inside one shell per run with tracing off (`set +x` first), passed as child-process env only alongside `SITE_URL=https://www.spectrumweb.co`. Values never printed, never written to any file. No `env`/`printenv` call anywhere. `CONVEX_DEPLOY_KEY` never used.
- No git write and no Convex write made by this plan (reads were `convex env get`, Tavus GETs, the authorised runs and the single authorised DELETE).

## Task 1: Meet in-place run with the connector env

Command: `TAVUS_PAL_ID=p3d4964b89c3 TAVUS_CONNECTORS='[{"id":"cb-957c05c70ed8","tools":["save_issue"]}]' node scripts/tavus-pal.mjs` (no flag, so the recrawl runs; `TAVUS_FACE_ID` unset per D-07, no create). Exit code: `0`.

Observed output facts (names and ids only):

- Recrawled immediately: `00-ming-brief`, `01-what-we-build`, `02-solution-architecture-playbook`, `03-reference-architectures`, `04-discovery-questions`, `23-rescue-and-access-preconditions`, `24-hiring-intake-depth`, `27-call-visuals`, `28-question-checklist`, `30-case-studies`, `how-we-build`, `video-intake`, `convex-and-supabase`, `rag-assistant`.
- Recrawl skipped with 429 keep-existing (script treats 429/409 as keep-existing per D-10): the remaining manifest slugs and `consented-voice`, `member-dashboard`.
- Crawl limit reached before `31-build-plan-and-checklist`; waited 20s (attempt 1/12), then `Created 31-build-plan-and-checklist (d0-bae8d996a085)` — the corpus gap from the plan 01 baseline is closed.
- `Updated Ming (meet).`
- `TAVUS_PAL_ID=p3d4964b89c3`
- Objectives: `o8004efddf8e5` (new set; supersedes baseline `o8e17af29176d`, which the script deletes).
- Guardrails: same 26 ids as baseline (`gd7e9a03ebab0`, `g59ba4ffe90d9`, `g5bb591414fc3`, `g5974fb04f347`, `g65f57865f56f`, `g08eafe347d5e`, `gc8dd85513e95`, `gf20d0f8a98f7`, `g667c5f6af111`, `gf553d306cbed`, `g51196bae3cb5`, `g8458aa9fa05e`, `gec638e42accf`, `gbb4578551a7c`, `g3ed12448f99c`, `g2851afa18911`, `gb99e3390c99d`, `gec2626006afd`, `g536a418602db`, `g1ef35ad80831`, `g4e4b1b28d1f0`, `g62c04e6245b8`, `gf5db3767a2af`, `gb3502b5136b8`, `g1ef2f8aaaab0`, `g8f62615a7a49`).
- Knowledge documents (`swc-ming`): 38 ids listed (the 37 retained plus new `d0-bae8d996a085`; README still present at run time, deleted in Task 2).
- Skills attached: `presentation`, `magic_canvas`, `internet_search`, `memory`. Skills detached: none.
- Pronunciation dictionary: Spectrum Web Co terms (`pd_f526d67549bc4b7a`).
- Recap action: `t916a2c3c46cd`. Build-plan lookup: `tc8a1868576ed`. Room tools: `t0a115c3f491a`, `t7e9c7a141684`, `t77b77ce81f31`, `tf49cb833c130`, `tf6b990279359`, `ta4d532973eb0`, `t6ba77e2d3062`, `tdb0d939be522`, `t727dddcf2eff`, `t98dbdf5e9b1a`, `t0c09dd9a32b4` (13 tools total; `t77b77ce81f31` is the created `swc_confirm_draft` the live set lacked).
- Presentations: `d7-ca577c0763c1`, `d5-09e44c57dc5e`, `d9-c212e9ab42a7`, `dc-62c895f1dfa8`, `d2-ce63785e4be1`, `df-343eb12a328d`.
- `TAVUS_CHAPTER_DOCUMENTS=how-we-build=d7-ca577c0763c1,video-intake=d5-09e44c57dc5e,convex-and-supabase=d9-c212e9ab42a7,rag-assistant=dc-62c895f1dfa8,consented-voice=d2-ce63785e4be1,member-dashboard=df-343eb12a328d` (non-secret; plan 03 sets it on Sydney Convex — NOT set by this plan).
- `System prompt: about 4990 tokens.`
- No response reported pending PAL Maker edits; no `TAVUS_FORCE` used. No transient failure, so no retry was needed.

## Task 2: README deletion and bounded readiness poll

Documentation citation: Tavus API reference "Delete Document" (`https://docs.tavus.io/api-reference/documents/delete-document.md`, found via `https://docs.tavus.io/llms.txt`): `delete /v2/documents/{document_id}` on `https://tavusapi.com`, `x-api-key` header, `204` = document deleted successfully, `404` = document not found. Method and path match D-09 exactly.

Deletion proof (one secret-scoped shell, `x-api-key` from the captured variable):

- `GET /v2/documents/d9-34c16767644f` before: status `200`, `document_name=README`, `document_id=d9-34c16767644f`. Confirmed exact name and id before the delete.
- `DELETE https://tavusapi.com/v2/documents/d9-34c16767644f`: status `204`.
- `GET /v2/documents/d9-34c16767644f` after: status `404`, body `Document not found`. Gone.
- No other document deleted; no other delete call made.

Readiness poll: expected set = 32 manifest slugs from `GET https://www.spectrumweb.co/ming/kb` (slugs `00` through `31`, count 32, fetched without secret) plus the six chapter decks `how-we-build`, `video-intake`, `convex-and-supabase`, `rag-assistant`, `consented-voice`, `member-dashboard` = 38 names. `GET /v2/documents?tags=swc-ming&limit=100`, first attempt: count `38`, missing none, not-ready none, extra none. Poll ended immediately, well inside the 10-minute bound.

Readiness table (name, id, status):

| document_name | document_id | status |
|---|---|---|
| 00-ming-brief | da-0c0a312d57a6 | ready |
| 01-what-we-build | d2-31ae39980303 | ready |
| 02-solution-architecture-playbook | d6-a65f1520ea37 | ready |
| 03-reference-architectures | d8-62a71c50d4a4 | ready |
| 04-discovery-questions | d1-eb85f711c13b | ready |
| 05-engagement-model-and-boundaries | d4-a8cde61f13d4 | ready |
| 06-faq-and-objections | d1-1e5deafce666 | ready |
| 07-sample-build-plans | d0-50f03de6f36c | ready |
| 08-speech-and-edge-cases | d5-17bfd47a5886 | ready |
| 09-tools-slides-and-voice | d0-e312349e9c95 | ready |
| 10-sample-meeting-transcripts | d4-b22746992c26 | ready |
| 11-vendor-landscape-cloud-and-ai | d9-b3b4eb5d9a19 | ready |
| 12-vendor-landscape-business-saas | d9-1a9931227df2 | ready |
| 13-mock-meeting-video-intake | dd-8a68920beb19 | ready |
| 14-mock-meeting-convex-and-supabase | d9-c8469110d80a | ready |
| 15-mock-meeting-rag-assistant | d4-3ca8d3906732 | ready |
| 16-mock-meeting-consented-voice | d0-679867046a25 | ready |
| 17-mock-meeting-member-dashboard | d8-d43c99d921a9 | ready |
| 18-how-to-probe-by-customer-type | da-45a3bc56ad6d | ready |
| 19-how-to-probe-by-customer-type-part-2 | d0-df670e58fd31 | ready |
| 20-followup-and-recap-contract | d0-2b8c6eeeee37 | ready |
| 21-privacy-memory-and-data | d7-3eae4a6101b4 | ready |
| 22-room-only-meeting-guide | d4-bdb3ac8a333a | ready |
| 23-rescue-and-access-preconditions | df-784c1eae519f | ready |
| 24-hiring-intake-depth | d3-ac27c7b2d558 | ready |
| 25-rag-and-model-choice-scoping | d7-70f5356467bf | ready |
| 26-meeting-invites | da-bff77529a5cb | ready |
| 27-call-visuals | de-b07d7af658de | ready |
| 28-question-checklist | da-a7b18f40963f | ready |
| 29-products-services-tools | d4-28553c91dcc1 | ready |
| 30-case-studies | df-60d06b9dd5cc | ready |
| 31-build-plan-and-checklist | d0-bae8d996a085 | ready |
| how-we-build | d7-ca577c0763c1 | ready |
| video-intake | d5-09e44c57dc5e | ready |
| convex-and-supabase | d9-c212e9ab42a7 | ready |
| rag-assistant | dc-62c895f1dfa8 | ready |
| consented-voice | d2-ce63785e4be1 | ready |
| member-dashboard | df-343eb12a328d | ready |

Expected-set comparison: every manifest slug and all six chapters present and `ready`; no `swc-ming` document outside the set. No non-README extra ever appeared, so nothing was reported-or-deleted beyond the README.

## Task 3: Voice in-place run and outbound check

Command: `TAVUS_OUTBOUND_PAL_ID=p59f24f7ac73` with the SAME `TAVUS_CONNECTORS='[{"id":"cb-957c05c70ed8","tools":["save_issue"]}]'` as the meet run (D-05 revised 2026-10-14; the live voice PAL already carries that layer), `node scripts/tavus-pal.mjs --outbound`. Exit code: `0`.

Observed output facts (names and ids only):

- Recrawled immediately: `05-engagement-model-and-boundaries`, `06-faq-and-objections`, `07-sample-build-plans`, `08-speech-and-edge-cases`, `09-tools-slides-and-voice`, `19-how-to-probe-by-customer-type-part-2`, `25-rag-and-model-choice-scoping`, `26-meeting-invites`, `29-products-services-tools`, `consented-voice`, `member-dashboard`.
- Recrawl skipped with 429 keep-existing: the rest (a mix of hourly-cooldown and too-many-crawls messages — both are the documented keep-existing path; every document still reads `ready` per the Task 2 poll and the voice `--check` documents row is `ok`).
- `Updated Ming (voice).`
- `TAVUS_OUTBOUND_PAL_ID=p59f24f7ac73`
- Objectives: `od4c3ec01e00f` (new set; supersedes baseline `oae31651b64d3`, which the script deletes).
- Guardrails: same 26 ids as the meet run. Knowledge documents: same 38 ids. Recap, lookup and room tool ids: identical to the meet run.
- Skills attached: `internet_search`, `memory`. Skills detached: none. No `presentation`, no `magic_canvas` — the outbound profile skips them per D-12.
- Pronunciation dictionary: Spectrum Web Co terms (`pd_f526d67549bc4b7a`).
- `System prompt: about 4982 tokens.`
- No pending PAL Maker edits reported; no retry needed.

## Meet --check (after Task 2, meet env of Task 1)

Exit code: `0`. Summary line: `meet PAL p3d4964b89c3 (Ming Chen - Spectrum Web Co Solutions Architect): 0 drift, 100 ok, 3 unknown`.

Rows verbatim (field, status; no drift values remain):

```text
ok  pal_name
ok  system_prompt
ok  greeting
ok  disclosure_type
ok  verbal_disclosure
ok  visual_disclosure
?  default_face_id (not compared: TAVUS_FACE_ID is not set)
ok  document_tags
ok  conferencing.username
ok  conferencing.allowlist
ok  layers.llm
ok  layers.stt
?  layers.knowledge_base (not reported by the API)
ok  layers.conversational_flow
ok  layers.perception
ok  layers.mcp
ok  objectives_id
ok  objectives
ok  guardrails
ok  tools
ok  tools.swc_intro_call_recap.url / .method / .auth / .parameters / .required / .types
ok  tools.swc_lookup_build_plan.url / .method / .auth / .parameters / .required / .types
ok  tools.swc_capture_beat.url / .method / .auth / .parameters / .required / .types
ok  tools.swc_readback.url / .method / .auth / .parameters / .required / .types
ok  tools.swc_confirm_draft.url / .method / .auth / .parameters / .required / .types
ok  tools.swc_compare_shapes.url / .method / .auth / .parameters / .required / .types
ok  tools.swc_pace.url / .method / .auth / .parameters / .required / .types
ok  tools.swc_note_split.url / .method / .auth / .parameters / .required / .types
ok  tools.swc_prepare_voice_followup.url / .method / .auth / .parameters / .required / .types
ok  tools.swc_send_resource.url / .method / .auth / .parameters / .required / .types
ok  tools.swc_followup_preference.url / .method / .auth / .parameters / .required / .types
ok  tools.swc_screen_observed.url / .method / .auth / .parameters / .required / .types
ok  tools.swc_recall_hindsight.url / .method / .auth / .parameters / .required / .types
ok  skills.attached
ok  tts.pronunciation_dictionary
ok  documents
?  chapter_documents (member-dashboard=df-343eb12a328d,consented-voice=d2-ce63785e4be1,rag-assistant=dc-62c895f1dfa8,convex-and-supabase=d9-c212e9ab42a7,video-intake=d5-09e44c57dc5e,how-we-build=d7-ca577c0763c1 (not compared: TAVUS_CHAPTER_DOCUMENTS is not set))
ok  layers.mcp.connectors
```

The 3 `?` rows are acceptable unknowns (oracle rule): `default_face_id` and `chapter_documents` are not compared because their env inputs are unset by design (D-07 forbids create; plan 03 sets the chapter map), and `layers.knowledge_base` is not reported by the API. No prompt text recorded.

## Voice --check --outbound (after Task 3, voice env of Task 3)

Exit code: `0`. Summary line: `voice PAL p59f24f7ac73 (Ming Chen - Spectrum Web Co Voice Architect): 0 drift, 100 ok, 2 unknown`.

Rows: same field list as the meet check, except that `chapter_documents` is skipped for the outbound profile (the voice profile carries no presentations, so neither an expected map nor a live map exists and the row is omitted, never unknown) and that `conferencing.username` / `conferencing.allowlist` are `ok` (expected none, live none — the voice PAL never had the layer). The 2 `?` rows are `default_face_id` and `layers.knowledge_base`; every other row is `ok`, zero DRIFT. A clean voice check therefore says nothing about the chapter map.

## Live PAL reads (names and ids only)

Voice `p59f24f7ac73` (`Ming Chen - Spectrum Web Co Voice Architect`), `updated_at` `2026-10-14T06:04:45.428993Z`:

- Layers present: `perception`, `tts`, `llm`, `stt`, `conversational_flow`, `mcp`. No `conferencing`.
- `layers.mcp` exactly: connectors [`cb-957c05c70ed8`], connector tools [`save_issue`] — the D-05 value, nothing else.
- Skills attached: `memory`, `internet_search`. No `presentation`, no `magic_canvas` (D-12 PROV-02 shape).
- `objectives_id`: `od4c3ec01e00f`. Tool `swc_prepare_voice_followup` present with the `consent` parameter (voice `--check` `tools.swc_prepare_voice_followup.parameters` row `ok`; baseline lacked it live).

Meet `p3d4964b89c3` (`Ming Chen - Spectrum Web Co Solutions Architect`), `updated_at` `2026-10-14T06:02:10.773363Z`:

- Layers present: `perception`, `tts`, `llm`, `stt`, `conversational_flow`, `conferencing`, `mcp`.
- `layers.conferencing` live value: `allowlist` empty, `username` null — the script's `remove /layers/conferencing` PATCH ran (baseline username removed); the API retains the emptied object. The oracle rows `conferencing.username` / `conferencing.allowlist` are `ok` (expected none, live none). No conferencing identity remains.
- `layers.mcp` exactly: connectors [`cb-957c05c70ed8`], connector tools [`save_issue`].
- Skills attached: `memory`, `magic_canvas`, `presentation`, `internet_search`.
- `objectives_id`: `o8004efddf8e5`.

## Stop conditions: none tripped

- Connector `cb-957c05c70ed8` usable throughout (both `--check` `layers.mcp.connectors` rows `ok` against the D-05 value; no `needs_reauth` seen).
- No Tavus response reported pending PAL Maker edits (`TAVUS_FORCE` never set, never needed).
- README re-read showed exactly `README` / `d9-34c16767644f`; documentation confirmed the endpoint and method.
- No document outside the expected set appeared; nothing besides the README was deleted.
- Readiness poll passed on the first attempt; no timeout.
- No non-transient API error; both runs exited 0 on the first attempt, so the single-retry allowance was unused.
- Post-write `--check` rows show zero DRIFT on both profiles.

## Deviations from Plan

None - plan executed exactly as written. All writes stayed inside the authorised scope: two in-place PAL updates by pinned id, one document DELETE by pinned id, recrawls. No `convex env set`, no conversation/preview/chat test, no PAL create, no hand edit of any layer/tool/skill, no email/text/deployment.

## Self-Check

- SUMMARY file exists at `.planning/phases/aimee-38-pal-re-provisioning-and-knowledge-base/aimee-38-02-SUMMARY.md`.
- Redaction: this file carries names and non-secret ids only. Grep verdict: no key-shaped strings, no long hex or base64 tokens, no site-key value, no email-style addresses, no secret value; the only hex-like strings are short Tavus resource ids (single-letter and double-letter prefixed) and the gated/head commit hashes, all of which the plan requires.
- No git writes made (nothing staged or committed by this plan); no Convex writes made (only `env get` reads).
- `## Self-Check: PASSED`
