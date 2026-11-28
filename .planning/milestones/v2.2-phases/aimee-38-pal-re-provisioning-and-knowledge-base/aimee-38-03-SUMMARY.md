---
phase: aimee-38-pal-re-provisioning-and-knowledge-base
plan: aimee-38-03
subsystem: infra
tags: [convex, env, chapter-documents, operator-doc, evidence]

# Dependency graph
requires:
  - phase: aimee-38-pal-re-provisioning-and-knowledge-base
    provides: plan 02 (both PALs re-provisioned in place, README deleted, 38 documents ready, the printed chapter map)
provides:
  - TAVUS_CHAPTER_DOCUMENTS set on Sydney Convex loyal-scorpion-703 and read back identical
  - MEETINGS-SETUP.md Production ids updated with the 2026-10-14 facts (names and ids only)
  - The PROV-01 to PROV-07 evidence map
affects: [phase-40-live-call, phase-42-closeout]

actuals:
  tasks: 2
  commits: 0
  executor: orchestrator inline (one authorised env write, one read-back and one docs edit)

key-files:
  modified:
    - MEETINGS-SETUP.md
  created:
    - .planning/phases/aimee-38-pal-re-provisioning-and-knowledge-base/aimee-38-03-SUMMARY.md

key-decisions:
  - "TAVUS_CHAPTER_DOCUMENTS lives on Convex only: convex/room.ts is its only reader (parseChapterDocuments), so nothing is set on Vercel"
  - "The voice PAL keeps its Linear connector (D-05 resolution); both --check commands use the same TAVUS_CONNECTORS"

requirements-completed: [PROV-01, PROV-02, PROV-03, PROV-05, PROV-06, PROV-07]
completed: 2026-10-14
status: complete
---

# Phase 38 Plan 03: Convex Env, Operator Doc and Evidence Summary

**Sydney Convex now holds the six-chapter document map, both PALs check clean, and every PROV requirement has a recorded proof, most of it re-checked independently by the orchestrator after the executor's run.**

## Task 1: Sydney Convex chapter-documents write and read-back (D-08)

- Target: `--deployment loyal-scorpion-703` on every call, with `env -u CONVEX_DEPLOY_KEY` (the project's default `--prod` is Virginia `doting-goshawk-680`; the `CONVEX_DEPLOY_KEY` in `.env.vercel-prod` is a redacted placeholder and was not used). Convex CLI login only.
- `convex env set TAVUS_CHAPTER_DOCUMENTS <map>` exited 0 ("Successfully set TAVUS_CHAPTER_DOCUMENTS (on prod deployment loyal-scorpion-703)"). The value is the non-secret map the plan 02 meet run printed: `how-we-build=d7-ca577c0763c1,video-intake=d5-09e44c57dc5e,convex-and-supabase=d9-c212e9ab42a7,rag-assistant=dc-62c895f1dfa8,consented-voice=d2-ce63785e4be1,member-dashboard=df-343eb12a328d`.
- Read-back with `convex env get` compared byte for byte against the printed map: identical.
- Id reads on the same deployment: `TAVUS_PAL_ID=p3d4964b89c3`, `TAVUS_OUTBOUND_PAL_ID=p59f24f7ac73`, `TAVUS_FACE_ID=r16378524035`, `SITE_URL=https://www.spectrumweb.co`. `TAVUS_API_KEY` and `SITE_SERVER_SECRET` are set (names only; each `env get` exited 0 with the value discarded).
- Where it is read: only `convex/room.ts` (`parseChapterDocuments(process.env.TAVUS_CHAPTER_DOCUMENTS)`), so it belongs on Convex and not on Vercel. No other Convex env name was written.

## Task 2: Operator doc update, secret grep and closing evidence (D-14)

- `MEETINGS-SETUP.md` "Production ids" now reads "(2026-10-14)" and records, with names and non-secret ids only: both in-place provisioning runs and their objectives ids, the emptied conferencing layer, the 13 tools including `swc_confirm_draft` (`t77b77ce81f31`), both `--check` exit-0 results, the Linear connector on both PALs and the rule to run both profiles with the same `TAVUS_CONNECTORS`, the Sydney env facts including the chapter map, the 38-document knowledge base with the README deletion and the new `31-build-plan-and-checklist` (`d0-bae8d996a085`), and the unchanged fact that no human call has been made. The line that said phase 38 would set `TAVUS_CHAPTER_DOCUMENTS` now states the outcome. No runbook command, venue description or other section was touched.
- Secret-pattern scan over `MEETINGS-SETUP.md` and the three phase 38 SUMMARY files for `sk-` and `tvs-` prefixes, long hex or base64 tokens, an `x-site-key` value and email-style addresses (excluding the public business and handle names): no match.

## Evidence map (PROV-01 to PROV-07)
> Superseded corpus counts (record kept, not rewritten): this map describes the 2026-10-14 corpus (38 documents, six chapter decks). The 2026-11-19 republish recorded in `MEETINGS-SETUP.md` supersedes it — 48 documents (37 manifest plus eleven chapter decks) and an eleven-entry `TAVUS_CHAPTER_DOCUMENTS` — and HEAD `CHAPTERS` is eleven decks (`how-we-build` plus ten plan decks).

Independent re-checks were run by the orchestrator after the plan 02 executor reported success; they are marked (O).

| Requirement | Proof |
|-------------|-------|
| PROV-01 meet PAL re-provisioned, no conferencing, in-video prompt | Plan 02 task 1 (meet run exit 0, `Updated Ming (meet)`, prompt about 4,990 tokens). (O) Live read of `p3d4964b89c3`: `layers.conferencing` is `{allowlist: [], username: null}` with no email field; the prompt contains the Overlays section and `swc_confirm_draft`; `updated_at` 2026-10-14T06:02:10Z. (O) `--check` exit 0, 0 drift, 101 ok, 2 unknown. |
| PROV-02 voice PAL re-provisioned with the FIX-01 tool, no presentation or Magic Canvas | Plan 02 task 3 (voice run exit 0, `Updated Ming (voice)`, prompt about 4,982 tokens). Live voice PAL skills `memory` and `internet_search` only; `swc_prepare_voice_followup` present with its `consent` parameter (the `tools.swc_prepare_voice_followup.parameters` row is ok). (O) `--check --outbound` exit 0, 0 drift, 100 ok, 2 unknown. |
| PROV-03 stale README gone, no operator-instruction document | Plan 02 task 2: documentation confirmed `DELETE /v2/documents/{document_id}`; re-read answered 200 with `document_name` README and id `d9-34c16767644f`; DELETE answered 204; re-read answered 404. (O) The live `swc-ming` set no longer contains a document named README. |
| PROV-04 knowledge base recrawled, every manifest document and chapter ready, and Ming speaks the SI wording | Corpus leg proven; spoken leg open (PROV-04 is not in `requirements-completed`). Plan 02 task 2 readiness poll: 38 of 38 ready on the first attempt. (O) Compared against the production manifest (32 slugs) plus the six chapters: 38 expected, 38 live, none missing, none not ready, none extra; the new `31-build-plan-and-checklist` exists. The leg "Ming speaks the SI wording and the in-video positions" is graded on the first live call (phase 40). |
| PROV-05 both `--check` commands exit 0 against live payloads | Plan 02 meet check exit 0 (0 drift, 100 ok, 3 unknown) and voice check exit 0 (0 drift, 100 ok, 2 unknown). (O) Re-run by the orchestrator with the chapter map set: meet 0 drift, 101 ok, 2 unknown; voice 0 drift, 100 ok, 2 unknown. (O) Re-run again with `TAVUS_FACE_ID=r16378524035` also passed to the read-only checks (a check never writes) and the chapter map for the meet check: meet 0 drift, 102 ok, 1 unknown; voice 0 drift, 101 ok, 1 unknown. The one remaining unknown is `layers.knowledge_base`, which the Tavus API does not report; `default_face_id` is compared and ok once the face id is passed. |
| PROV-06 Sydney Convex env | Task 1 above: ids read back as the provisioned PALs and Ming's face, `TAVUS_API_KEY` and `SITE_SERVER_SECRET` set, chapter map set and read back identical. |
| PROV-07 connectors linked with only their listed tools, reported by `--check` | `GET /v2/connectors/cb-957c05c70ed8` returns `oauth_status: linked` (plan 01). Both live PALs carry `layers.mcp` with exactly connector `cb-957c05c70ed8` and tool `save_issue` (live reads), and both `--check` runs report the `layers.mcp.connectors` row ok against `TAVUS_CONNECTORS='[{"id":"cb-957c05c70ed8","tools":["save_issue"]}]'`. The row compares connector ids only; the tool list is proven by the live reads. |

## Open items (none block this phase)

- Owner question: the voice PAL carries a Linear write connector left by the 2026-10-10 provisioning, and this phase preserved it. Recorded in STATE.md; remove it only on the owner's word (a manual PATCH, or a script change).
- Phase 40 prerequisite found by the 2026-10-14 reads: `HINDSIGHT_API_URL` and `HINDSIGHT_API_KEY` are set neither on Sydney Convex nor in Vercel production, so call memory is inert until the owner supplies them. Not a phase 38 requirement; not set here.
- Phase 38 success criterion 5 (Ming speaks the SI wording and the in-video positions from the recrawled knowledge base) is observed on the first live call, phase 40. Verification of this phase is therefore `human_needed` for that one criterion.

## Deviations from Plan

Plan 03 was run by the orchestrator inline rather than by an executor agent: one authorised env write, a read-back and a documentation edit. Plan 02 was revised once before running (the voice connector, see CONTEXT D-05) after the plan 01 tracer found the live voice PAL already carried the Linear connector.

## Self-Check

- No secret, token, email address or phone number appears in this file or in `MEETINGS-SETUP.md`'s new text (scan above).
- Convex writes: exactly one (`TAVUS_CHAPTER_DOCUMENTS` on `loyal-scorpion-703`). Provider writes by this plan: none. No Tavus conversation, preview, email, text or deployment.
- `## Self-Check: PASSED`

---
*Phase: aimee-38-pal-re-provisioning-and-knowledge-base*
*Completed: 2026-10-14*

## Unit 2B local hardening refresh (2026-11-21, SPE-34647 / graph SPE-35597)

Local scope only, mocked/no provider writes: `scripts/tavus-pal.mjs --dry-run` (meet) and `--dry-run --outbound` (voice), local manifest via `listDocuments()` (`lib/ming-kb.ts`), and grep over `scripts/tavus-pal.mjs`. CONTEXT and the three PLANs are unchanged: they already name these local checks (CONTEXT D-12, plan 38-02 task verifies); this refresh only records fresh local results against ROADMAP criteria 1–4. Criterion 5 stays owner-live on the phase 40 call. No live `--check`, recrawl, or provisioning ran; no hosting claim.

| Criterion | Local result | Evidence (command + result) |
|---|---|---|
| 1 — meet PAL: no conferencing/invite identity, in-video prompt; voice PAL: FIX-01 voice tool, no presentation/Magic Canvas | PASS (local payload) | `node scripts/tavus-pal.mjs --dry-run` exit 0; `grep -i conferenc` over both dry-run payloads: no match (exit 1); meet capabilities `presentation: attached`, `magic_canvas: attached`; voice (`--dry-run --outbound`) capabilities `presentation: detached`, `magic_canvas: detached`, `internet_search: attached`, `memory: attached`; voice payload carries `swc_prepare_voice_followup` (native boolean `consent`). Prompt budget: meet `System prompt: 19768 characters, about 4942 tokens`, voice `about 4935 tokens` — both under 5,000. |
| 2 — no `docs/ming/README.md` document and no operator-instruction doc under `swc-ming`; manifest + chapters ready | PASS (local manifest) | `listDocuments()` returned 37 slugs `00-ming-brief`…`36-mock-meeting-ming`, `has README: false` (`documentSlug()` returns null for `readme.md`, `lib/ming-kb.ts:23`), `has 31-build-plan-and-checklist: true`. `docs/ming/README.md` remains in the repo as the corpus index only and is never served or crawled. Chapter decks: `docs/ming/presentations/` holds 11 PDFs covering every plan id (`how-we-build`, `video-intake`, `convex-and-supabase`, `rag-assistant`, `consented-voice`, `member-dashboard`, `omega-prime`, `substrate`, `swarm`, `purple-team`, `ming`). Note: the dry-run manifest fetch against the live site returned `GET https://www.spectrumweb.co/ming/kb -> 402` (known hosting/billing state, not a code failure); the local manifest above is the corpus of record. |
| 3 — both `--check` commands exit 0 against live payloads | NOT RUN (owner-live) | Not executed: `--check` needs live Tavus + Sydney secrets and is a provider call; per assignment no live `--check`, recrawl, or provisioning (no provider writes). Prior live proof stands in this SUMMARY (meet 0 drift/102 ok/1 unknown, voice 0 drift/101 ok/1 unknown). Local proxy: both dry-runs exit 0 today, so the payload shape `--check` compares is unchanged. |
| 4 — Sydney Convex `loyal-scorpion-703` env points at provisioned PALs/face, secrets set (names only) | NOT RUN (owner-live) | Not re-read: requires a Convex CLI call with Sydney credentials. Prior proof stands (Task 1 above: ids read back, chapter map byte-identical, secrets confirmed by name). No env was written in this refresh. |
| 5 — Ming speaks the SI wording + in-video positions on the first live call (phase 40) | blocked-owner-live | Resume: `/gsd-verify-work 38` after the phase 40 live call. Not marked complete. |

Additional local checks (EC-03/REG-03, KB/manifest): the `/ming/kb` JSON manifest (`app/ming/kb/route.ts`) lists only documents `listDocuments()` can read from `docs/ming/`, so a missing chapter doc cannot produce a dead link; `app/ming/kb/route.test.ts` returns a plain-text 404 for missing/README slugs. Tools enum: the dry-run in-room tools are present — `swc_lookup_build_plan`, `swc_compare_shapes`, `swc_capture_beat`, `swc_readback`, `swc_confirm_draft`, `swc_pace`, `swc_note_split`, `swc_prepare_voice_followup`, `swc_send_resource`, `swc_followup_preference`, `swc_screen_observed`, `swc_recall_hindsight` — plus the `swc_screen_observed` visual tool prompt. Gates/formatters skipped per assignment; the orchestrator verifies at wave end.
