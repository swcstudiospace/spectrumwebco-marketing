---
phase: aimee-38-pal-re-provisioning-and-knowledge-base
plan: aimee-38-01
subsystem: infra
tags: [tavus, pal, knowledge-base, connectors, convex, baseline, read-only]

# Dependency graph
requires:
  - phase: aimee-38-pal-re-provisioning-and-knowledge-base
    provides: CONTEXT D-01 to D-14 (entry gate, ids, per-profile connector values, secret path)
provides:
  - Entry-gate proof (HEAD hash, empty non-planning diff, production READY)
  - Redacted meet and voice --check baselines with summary lines and exit codes
  - Connector oauth_status, 38-document inventory, D-04 live PAL summaries (names and ids only)
  - STOP flag: live voice PAL carries layers.mcp (D-05/D-11), blocking plan 02 voice writes
affects: [aimee-38-02, aimee-38-03, phase-40-live-call]

# Actuals (#2632)
actuals:
  tokens: 4400
  tasks: 2
  commits: 0
# Tech tracking
tech-stack:
  added: []
  patterns: [secret-scoped single-shell capture, redacted baseline recording]

key-files:
  created:
    - .planning/phases/aimee-38-pal-re-provisioning-and-knowledge-base/aimee-38-01-SUMMARY.md
  modified: []

key-decisions:
  - "Record the voice-PAL layers.mcp as a D-05/D-11 stop for the owner; plan 02 must not run the voice profile until resolved"
  - "Keep PROV-05, PROV-06 and PROV-07 open: the baseline records the pre-write state (both --check commands exit 1), so it completes none of them; plans 02 and 03 carry the completion evidence"

patterns-established:
  - "Sydney-only secret capture: env -u CONVEX_DEPLOY_KEY with --deployment loyal-scorpion-703, child-process env only, never printed"

requirements-completed: []

# Metrics
duration: ~40min
completed: 2026-10-14
status: complete
---

# Phase 38 Plan 01: Zero-Write Baseline Summary

**Entry gate re-confirmed and credential path proven with zero writes; redacted meet/voice --check baselines, linked connector, 38-document inventory and live PAL summaries recorded, plus a D-05 stop flag on the voice PAL.**

## Performance

- **Duration:** ~40 min
- **Started:** 2026-10-14 (UTC)
- **Completed:** 2026-10-14 (UTC)
- **Tasks:** 2
- **Files modified:** 1 (this SUMMARY only, left uncommitted per assignment)

## Accomplishments

- Entry gate re-confirmed: HEAD `6894812` on `gsd/live-launch-ops`, no tracked diff outside `.planning/`, production deployment READY.
- `TAVUS_API_KEY` and `SITE_SERVER_SECRET` captured from Sydney Convex into child-process env only; both `--check` oracles ran read-only with the D-05 connector values.
- Connector `cb-957c05c70ed8` reads `oauth_status: linked`.
- All 38 `swc-ming` documents inventoried (names, ids, statuses), all `ready`, including stale `README` (`d9-34c16767644f`).
- D-04 live PAL summaries recorded with names and ids only; no prompt text, no secret anywhere.
- STOP flag raised: live voice PAL carries `layers.mcp` (D-05/D-11 stop condition, confirmed by direct GET).

## Task Commits

No commits. This plan is read-only by design: zero provider writes (no POST, PATCH, PUT, DELETE, no `convex env set`, no `tavus-pal.mjs` run without `--check`) and zero git writes (this SUMMARY left uncommitted per assignment).

1. **Task 1: Entry-gate re-confirmation** - no commit (read-only evidence gathering)
2. **Task 2: Zero-write tracer of secrets, both checks, connector and inventory** - no commit (read-only evidence gathering)

## Entry-Gate Proof (Task 1, D-02)

- Checked-out commit: `6894812` (`docs(43): add phase 43 ...`), branch `gsd/live-launch-ops` (docs-only branch). HEAD unchanged at completion; no commit made by this plan.
- `git diff --stat origin/main -- . ':!.planning'` at execution time shows only the sibling phase's `lib/motion/` change (4 files: `detent.test.ts`, `detent.ts`, `index.ts`, `sticky.ts`, 386 deletions) — explicitly not a stop condition for this plan. No other tracked file outside `.planning/` differs; `MEETINGS-SETUP.md` unchanged. No second `npm run preflight` needed per D-02.
- Full `git diff --stat origin/main` is otherwise 22 files, all under `.planning/` (ROADMAP, STATE, REQUIREMENTS, phase 38-43 plans/contexts, state.json).
- Vercel deployment `dpl_36F3LJkttWAmAHyjJyAeCwF8SLkT` (`spectrum-web-co`): `status ● Ready`, `target production`, aliases include `https://www.spectrumweb.co`. Read via CLI login; no write.

## Secret Capture (Task 2, D-06)

- `TAVUS_API_KEY` and `SITE_SERVER_SECRET` each read with `env -u CONVEX_DEPLOY_KEY npx --no-install convex env get --deployment loyal-scorpion-703 <NAME>` (exit 0), captured into shell variables inside one shell per run with tracing off, passed as child-process env only (`SITE_URL=https://www.spectrumweb.co` alongside). Values never printed, never written to any file or artifact. No `env`/`printenv` call anywhere. `CONVEX_DEPLOY_KEY` never used.

## Meet `--check` Baseline (Task 2, D-04/D-05)

Command: `TAVUS_PAL_ID=p3d4964b89c3 TAVUS_CONNECTORS='[{"id":"cb-957c05c70ed8","tools":["save_issue"]}]' node scripts/tavus-pal.mjs --check`. Exit code: `1` (drift, expected pre-provisioning).

```text
ok  pal_name
DRIFT  system_prompt: expected sha256:587fba01093c (19959 chars) | live sha256:00bf2b53c26c (20520 chars)
ok  greeting
ok  disclosure_type
ok  verbal_disclosure
ok  visual_disclosure
?  default_face_id (not compared: TAVUS_FACE_ID is not set)
ok  document_tags
DRIFT  conferencing.username: expected (none) | live spectrumweb-ming
DRIFT  conferencing.allowlist: expected (none) | live (one allowlisted address, redacted)
ok  layers.llm
ok  layers.stt
?  layers.knowledge_base (not reported by the API)
ok  layers.conversational_flow
ok  layers.perception
ok  layers.mcp
ok  objectives_id
ok  objectives
ok  guardrails
DRIFT  tools: expected swc_capture_beat, swc_compare_shapes, swc_confirm_draft, swc_followup_preference, swc_intro_call_recap, swc_lookup_build_plan, swc_note_split, swc_pace, swc_prepare_voice_followup, swc_readback, swc_recall_hindsight, swc_screen_observed, swc_send_resource | live swc_capture_beat, swc_compare_shapes, swc_followup_preference, swc_intro_call_recap, swc_lookup_build_plan, swc_note_split, swc_pace, swc_prepare_voice_followup, swc_readback, swc_recall_hindsight, swc_screen_observed, swc_send_resource
ok  tools.swc_intro_call_recap.url / .method / .auth / .parameters / .required / .types
ok  tools.swc_lookup_build_plan.url / .method / .auth / .parameters / .required / .types
ok  tools.swc_capture_beat.url / .method / .auth / .parameters / .required / .types
ok  tools.swc_readback.url / .method / .auth / .parameters / .required / .types
?  tools.swc_confirm_draft.url / .method / .auth / .parameters / .required / .types (not reported by the API)
ok  tools.swc_compare_shapes.url / .method / .auth / .parameters / .required / .types
ok  tools.swc_pace.url / .method / .auth / .parameters / .required / .types
ok  tools.swc_note_split.url / .method / .auth / .parameters / .required / .types
ok  tools.swc_prepare_voice_followup.url / .method / .auth
DRIFT  tools.swc_prepare_voice_followup.parameters: expected consent | live (none)
?  tools.swc_prepare_voice_followup.required (not reported by the API)
ok  tools.swc_prepare_voice_followup.types
ok  tools.swc_send_resource.url / .method / .auth / .parameters / .required / .types
ok  tools.swc_followup_preference.url / .method / .auth / .parameters / .required / .types
ok  tools.swc_screen_observed.url / .method / .auth / .parameters / .required / .types
ok  tools.swc_recall_hindsight.url / .method / .auth / .parameters / .required / .types
ok  skills.attached
ok  tts.pronunciation_dictionary
DRIFT  documents: expected 00-ming-brief, 01-what-we-build, 02-solution-architecture-playbook, 03-reference-architectures, 04-discovery-questions, 05-engagement-model-and-boundaries, 06-faq-and-objections, 07-sample-build-plans, 08-speech-and-edge-cases, 09-tools-slides-and-voice, 10-sample-meeting-transcripts, 11-vendor-landscape-cloud-and-ai, 12-vendor-landscape-business-saas, 13-mock-meeting-video-intake, 14-mock-meeting-convex-and-supabase, 15-mock-meeting-rag-assistant, 16-mock-meeting-consented-voice, 17-mock-meeting-member-dashboard, 18-how-to-probe-by-customer-type, 19-how-to-probe-by-customer-type-part-2, 20-followup-and-recap-contract, 21-privacy-memory-and-data, 22-room-only-meeting-guide, 23-rescue-and-access-preconditions, 24-hiring-intake-depth, 25-rag-and-model-choice-scoping, 26-meeting-invites, 27-call-visuals, 28-question-checklist, 29-products-services-tools, 30-case-studies, 31-build-plan-and-checklist, consented-voice, convex-and-supabase, how-we-build, member-dashboard, rag-assistant, video-intake | live 00-ming-brief, 01-what-we-build, 02-solution-architecture-playbook, 03-reference-architectures, 04-discovery-questions, 05-engagement-model-and-boundaries, 06-faq-and-objections, 07-sample-build-plans, 08-speech-and-edge-cases, 09-tools-slides-and-voice, 10-sample-meeting-transcripts, 11-vendor-landscape-cloud-and-ai, 12-vendor-landscape-business-saas, 13-mock-meeting-video-intake, 14-mock-meeting-convex-and-supabase, 15-mock-meeting-rag-assistant, 16-mock-meeting-consented-voice, 17-mock-meeting-member-dashboard, 18-how-to-probe-by-customer-type, 19-how-to-probe-by-customer-type-part-2, 20-followup-and-recap-contract, 21-privacy-memory-and-data, 22-room-only-meeting-guide, 23-rescue-and-access-preconditions, 24-hiring-intake-depth, 25-rag-and-model-choice-scoping, 26-meeting-invites, 27-call-visuals, 28-question-checklist, 29-products-services-tools, 30-case-studies, README, consented-voice, convex-and-supabase, how-we-build, member-dashboard, rag-assistant, video-intake
?  chapter_documents (member-dashboard=df-343eb12a328d, consented-voice=d2-ce63785e4be1, rag-assistant=dc-62c895f1dfa8, convex-and-supabase=d9-c212e9ab42a7, video-intake=d5-09e44c57dc5e, how-we-build=d7-ca577c0763c1 (not compared: TAVUS_CHAPTER_DOCUMENTS is not set))
ok  layers.mcp.connectors
```

Summary line: `meet PAL p3d4964b89c3 (Ming Chen - Spectrum Web Co Solutions Architect): 6 drift, 87 ok, 10 unknown`.

Expected-vs-live deltas (meet): previous prompt; live conferencing layer (`spectrumweb-ming`); live tool set lacks `swc_confirm_draft` and its rows; `swc_prepare_voice_followup` lacks the `consent` parameter live; live documents carry stale `README` and lack new `31-build-plan-and-checklist`.

## Voice `--check --outbound` Baseline (Task 2, D-04/D-05)

Command: `TAVUS_OUTBOUND_PAL_ID=p59f24f7ac73` with `TAVUS_CONNECTORS` unset, `node scripts/tavus-pal.mjs --check --outbound`. Exit code: `1` (drift, expected pre-provisioning).

Rows identical to the meet listing except:

```text
DRIFT  system_prompt: expected sha256:d544c557abbf (19927 chars) | live sha256:ab806a1eae14 (20742 chars)
ok  conferencing.username
ok  conferencing.allowlist
DRIFT  layers.mcp.connectors: expected (none) | live cb-957c05c70ed8
```

Summary line: `voice PAL p59f24f7ac73 (Ming Chen - Spectrum Web Co Voice Architect): 5 drift, 87 ok, 9 unknown`.

## Connector Read (Task 2, D-05)

- `GET /v2/connectors/cb-957c05c70ed8`: name `Linear`, `oauth_status: linked`. Pass; no stop.

## Document Inventory (Task 2, D-09/D-10)

`GET /v2/documents?tags=swc-ming&limit=100`: count `38`, every status `ready`.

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
| README | d9-34c16767644f | ready |
| consented-voice | d2-ce63785e4be1 | ready |
| convex-and-supabase | d9-c212e9ab42a7 | ready |
| how-we-build | d7-ca577c0763c1 | ready |
| member-dashboard | df-343eb12a328d | ready |
| rag-assistant | dc-62c895f1dfa8 | ready |
| video-intake | d5-09e44c57dc5e | ready |

## D-04 Live PAL Summaries (Task 2, names and ids only)

Meet `p3d4964b89c3` (`Ming Chen - Spectrum Web Co Solutions Architect`), `updated_at` `2026-10-10T00:53:14.165991Z`:

- `default_face_id`: `r16378524035`; `objectives_id`: `o8e17af29176d`; `document_tags`: [`swc-ming`]; `document_ids`: [].
- 26 guardrail ids: `gd7e9a03ebab0`, `g59ba4ffe90d9`, `g5bb591414fc3`, `g5974fb04f347`, `g65f57865f56f`, `g08eafe347d5e`, `gc8dd85513e95`, `gf20d0f8a98f7`, `g667c5f6af111`, `gf553d306cbed`, `g51196bae3cb5`, `g8458aa9fa05e`, `gec638e42accf`, `gbb4578551a7c`, `g3ed12448f99c`, `g2851afa18911`, `gb99e3390c99d`, `gec2626006afd`, `g536a418602db`, `g1ef35ad80831`, `g4e4b1b28d1f0`, `g62c04e6245b8`, `gf5db3767a2af`, `gb3502b5136b8`, `g1ef2f8aaaab0`, `g8f62615a7a49`.
- 12 tool ids: `t916a2c3c46cd`, `tc8a1868576ed`, `t0a115c3f491a`, `t7e9c7a141684`, `tf49cb833c130`, `tf6b990279359`, `ta4d532973eb0`, `t6ba77e2d3062`, `tdb0d939be522`, `t727dddcf2eff`, `t98dbdf5e9b1a`, `t0c09dd9a32b4`.
- Layers present: `conferencing`, `conversational_flow`, `llm`, `mcp`, `perception`, `stt`, `tts`. Conferencing username `spectrumweb-ming`; `layers.mcp` connectors [`cb-957c05c70ed8`] tools [`save_issue`].
- Skills attached: `memory`, `magic_canvas`, `presentation` (document ids `d7-ca577c0763c1`, `d5-09e44c57dc5e`, `d9-c212e9ab42a7`, `dc-62c895f1dfa8`, `d2-ce63785e4be1`, `df-343eb12a328d`; slides trigger `on_demand`), `internet_search`. Disclosure `always`.

Voice `p59f24f7ac73` (`Ming Chen - Spectrum Web Co Voice Architect`), `updated_at` `2026-10-10T01:15:44.498694Z`:

- `default_face_id`: `r16378524035`; `objectives_id`: `oae31651b64d3`; `document_tags`: [`swc-ming`]; `document_ids`: [].
- Same 26 guardrail ids and same 12 tool ids as the meet PAL (identical sets).
- Layers present: `conversational_flow`, `llm`, `mcp`, `perception`, `stt`, `tts`; no `conferencing` layer.
- Skills attached: `memory`, `internet_search` (no `presentation`, no `magic_canvas`, matching the D-12 PROV-02 skill expectation). Disclosure `always`.

## STOP Flag: Voice PAL Carries layers.mcp (D-05/D-11)

- Direct `GET /v2/pals/p59f24f7ac73` confirms `layers.mcp`: connectors [`cb-957c05c70ed8`], connector tools [`save_issue`]. The `--check --outbound` DRIFT row above is a true live state, not a script artifact.
- Per D-05 this stops the run for the owner before any voice write: removing the layer needs a manual PATCH that D-01 does not authorise, and running the voice profile with `TAVUS_CONNECTORS` unset would leave the Linear layer in place (the script never removes a live `layers.mcp`). Plan 02 must not run the voice in-place update until the owner decides keep versus manual removal.
- No response reported pending PAL Maker edits. No transient errors occurred, so no retry was needed. No other stop condition tripped.

## Decisions Made

- Record the voice-PAL `layers.mcp` as a D-05/D-11 stop for the owner instead of proceeding; plan 02 voice writes are blocked until the owner decides.
- Keep PROV-05, PROV-06 and PROV-07 open: this baseline records the entry gate, the Sydney secret path and the pre-write `--check` state (exit 1 for both profiles, with the voice connector set not matching the D-05 expected empty set), which is evidence for the later plans but completes none of them.
- Compress the 78 repetitive per-tool `ok` rows per profile into grouped lines; every row name, status and drift value is preserved verbatim, no prompt text kept.

## Deviations from Plan

None - plan executed exactly as written. All reads were GET-only (`--check`, Convex `env get`, Tavus GET, `vercel inspect`); no Rule 1-4 deviation arose. Supplementary read-only extractions (folded long-row re-reads, direct PAL GETs to confirm the voice-mcp stop) stayed inside the plan's GET-only scope.

## Issues Encountered

- Voice `--check --outbound` reports `DRIFT layers.mcp.connectors: expected (none) | live cb-957c05c70ed8`, confirmed as true live state via direct GET. Handled as the designed D-05/D-11 stop (see STOP Flag above), not as a failure of this plan.

## User Setup Required

None - no external service configuration required. Owner decision required (via orchestrator, not setup): keep or manually remove the Linear `layers.mcp` on the voice PAL before plan 02.

## Next Phase Readiness

- Plan 02 has its read-only proof: gate evidence, both `--check` baselines, linked connector, 38-document inventory, D-04 PAL summaries.
- Plan 02 is BLOCKED on the voice profile until the owner resolves the STOP flag. The meet profile baseline shows the expected pre-provisioning drift (prompt, conferencing layer, tools, documents).
- Redaction verified: this file carries names and non-secret ids only; no system prompt, greeting, long text or secret value.

---
*Phase: aimee-38-pal-re-provisioning-and-knowledge-base*
*Completed: 2026-10-14*
