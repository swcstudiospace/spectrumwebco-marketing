# Phase 38: PAL Re-provisioning and Knowledge Base - Context

**Gathered:** 2026-10-14
**Status:** Ready for planning
**Mode:** Auto-generated (discuss skipped via workflow.skip_discuss), curated by the orchestrator from STATE.md, MEETINGS-SETUP.md, `scripts/tavus-pal.mjs` and a read-only look at the live accounts on 2026-10-14. Tags: [owner] decided by the owner, [live] observed on 2026-10-14 with read-only calls, [orchestrator] made at the orchestrator's discretion from that evidence.

<domain>
## Phase Boundary

Close PROV-01 to PROV-07: bring both live PALs, the Tavus knowledge base and the Sydney Convex env in line with the merged v2.2 code. Entry gate met on 2026-10-14: PR #30 squash-merged to `main` as `302895c` (tree identical to the PR head `d4f75b2`), Vercel production deployment `dpl_36F3LJkttWAmAHyjJyAeCwF8SLkT` is READY with the Convex functions deployed, and `npm run preflight` exited 0 on `302895c` (meet prompt about 4,990 tokens, voice about 4,982, 83 test files and 1,334 tests passed, lint 0 errors, build ok).

In scope: `scripts/tavus-pal.mjs` runs (read-only `--check`, then the writing runs for the meet and voice profiles), one Tavus document deletion, the recrawl, the Sydney Convex env write for `TAVUS_CHAPTER_DOCUMENTS`, and the documentation of the outcome (`MEETINGS-SETUP.md` "Production ids", this phase's SUMMARY files, STATE.md).

Out of scope:
- Any Tavus conversation, preview, chat-mode test, Daily join, booking submission, email, text, deployment, Hindsight call or Supabase change. The reserved meeting allocation is not touched. The "Ming speaks the SI wording" leg of the roadmap's criterion 5 is graded on the first live call (phase 40), not here.
- Code changes. If a run exposes a code defect, record it and stop; do not patch product code inside this phase.
- Setting Hindsight env (see D-13).
</domain>

<decisions>
## Implementation Decisions

### Authorisation

- **D-01 [owner]:** On 2026-10-14 the owner answered "Authorize phase 38 writes" to this exact scope: re-provision the meet and voice PALs from `scripts/tavus-pal.mjs`, delete the stale README knowledge document, recrawl the `swc-ming` documents and chapter decks, and set `TAVUS_CHAPTER_DOCUMENTS` on Sydney Convex `loyal-scorpion-703`. Anything outside that list is NOT authorised and stops the run for the owner: a Tavus conversation or preview, `TAVUS_FORCE=1`, deleting any document other than the README, creating a PAL, changing any Convex env name other than those in D-08.
- **D-02 [owner]:** The entry gate is satisfied (see Phase Boundary). Plan 38-01 re-confirms before any write that the checked-out tree equals `origin/main` (`git diff --stat origin/main` is empty for tracked files outside `.planning/`) and that the production deployment is still READY. Docs-only changes under `.planning/` or to `MEETINGS-SETUP.md` do not need a second `npm run preflight`; any other tracked change does.

### Update path and ids

- **D-03 [orchestrator]:** Update both PALs in place: `TAVUS_PAL_ID=p3d4964b89c3` (meet) and `TAVUS_OUTBOUND_PAL_ID=p59f24f7ac73` (voice). The ids are already wired into Sydney Convex, so nothing changes in Convex for them; the in-place run PATCHes away the live conferencing layer, replaces the prompt, tools, guardrails and objectives, and deletes the superseded objectives set (`scripts/tavus-pal.mjs` `main()`). `MEETINGS-SETUP.md` also documents a create-and-swap path. It is not used because tools, guardrails, documents and the pronunciation dictionary are upserted by name and shared across PALs, so a fresh PAL would not isolate the live one, and per STATE.md the only call on the live PAL since 2026-10-10 is the Start-now probe.
- **D-04 [orchestrator]:** Before the first write, record a redacted baseline: the `--check` output for both profiles plus a summary of each live PAL (ids, tool ids, document ids, layers present, skill names, `updated_at`), with no system prompt text kept and no secret. There is no other rollback for an in-place update, so the baseline is the record of what was replaced.
- **D-05 [live]:** `TAVUS_CONNECTORS` differs per run because the script applies one `layers.mcp` to whichever profile it runs.
  - Meet run and meet `--check`: `TAVUS_CONNECTORS='[{"id":"cb-957c05c70ed8","tools":["save_issue"]}]'`. The live meet PAL carries exactly that Linear connector today, and `GET /v2/connectors/cb-957c05c70ed8` must still report `oauth_status: linked` (read it before the write; if it does not, stop for the owner to re-authorise through the `authorize_url`). The script never removes a live `layers.mcp` (it only adds or replaces layers it authors), so an empty value would leave the Linear layer in place and make `--check` report it as drift against an expected empty set.
  - Voice run and voice `--check --outbound`: `TAVUS_CONNECTORS` is the same single Linear connector, `'[{"id":"cb-957c05c70ed8","tools":["save_issue"]}]'`. Resolved on 2026-10-14 after the plan 38-01 tracer found, by a direct `GET /v2/pals/p59f24f7ac73`, that the live voice PAL already carries `layers.mcp` with exactly that connector and tool (left by the 2026-10-10 provisioning, which ran with the variable set); this replaces the earlier assumption that only the meet PAL had one. Keeping it is the conservative reading of D-01: nothing that exists is removed, `--check --outbound` then expects exactly that connector, and removing it would need a manual PATCH that D-01 does not authorise. Stop for the owner if the live voice PAL carries any connector or tool other than `cb-957c05c70ed8` with `save_issue`. Whether the voice PAL should keep a Linear write connector at all is an open owner question, not a blocker, recorded in STATE.md.
  - PROV-07 is closed by both `--check` runs reporting the connector set that matches these values.

### Credentials

- **D-06 [orchestrator]:** `TAVUS_API_KEY` and `SITE_SERVER_SECRET` come from Sydney Convex at run time and live only in the child process environment: `env -u CONVEX_DEPLOY_KEY npx --no-install convex env get --deployment loyal-scorpion-703 <NAME>`, captured into shell variables, never echoed, never written to a file, a log or any planning artifact (names only). Verified 2026-10-14: that command exits 0 for `TAVUS_API_KEY`, `SITE_SERVER_SECRET` and `TAVUS_PAL_ID` using the Convex CLI login in `~/.convex/config.json`. The `CONVEX_DEPLOY_KEY` in `.env.vercel-prod` is a redacted placeholder and must not be used; leave `CONVEX_DEPLOY_KEY` unset for every Convex CLI call (a stale value makes the CLI refuse).
- **D-07 [orchestrator]:** Every run uses `SITE_URL=https://www.spectrumweb.co` (the value Sydney Convex already holds, and the host that serves `/api` and `/ming/kb` without a redirect). `TAVUS_FACE_ID=r16378524035` is passed only to a create (D-01 forbids one) and to the read-only `--check` runs, where it makes the `default_face_id` row comparable.

### Convex env

- **D-08 [orchestrator]:** Target Sydney explicitly with `--deployment loyal-scorpion-703` on every `npx convex env` call; the project's default `--prod` is Virginia `doting-goshawk-680`. Observed 2026-10-14 on Sydney: `TAVUS_PAL_ID=p3d4964b89c3`, `TAVUS_OUTBOUND_PAL_ID=p59f24f7ac73`, `TAVUS_FACE_ID=r16378524035`, `SITE_URL=https://www.spectrumweb.co`, and `TAVUS_CHAPTER_DOCUMENTS` NOT set (the only write this phase makes). `TAVUS_API_KEY` and `SITE_SERVER_SECRET` are set (PROV-06). Set `TAVUS_CHAPTER_DOCUMENTS` to the `slug=document_id` map the meet run prints, then read it back and compare. The six chapter slugs are `how-we-build`, `video-intake`, `convex-and-supabase`, `rag-assistant`, `consented-voice`, `member-dashboard`; their ids on 2026-10-14 are `d7-ca577c0763c1`, `d5-09e44c57dc5e`, `d9-c212e9ab42a7`, `dc-62c895f1dfa8`, `d2-ce63785e4be1`, `df-343eb12a328d`, which a recrawl keeps because documents are matched by name.

### Knowledge base

- **D-09 [live]:** Tavus holds 38 documents tagged `swc-ming` (kb documents `00` to `30`, six chapter decks and the stale `README`, id `d9-34c16767644f`, url `https://www.spectrumweb.co/ming/kb/README.md`, last crawled 2026-10-10). The site never serves that README (`lib/ming-kb.ts` refuses it), and `scripts/tavus-pal.mjs` has no document delete. PROV-03: delete it with `DELETE https://tavusapi.com/v2/documents/d9-34c16767644f` after re-reading it by id and confirming `document_name` is `README`. Confirm the endpoint and method against the Tavus documentation (tavus-docs MCP or docs.tavus.io) before the call.
- **D-10 [orchestrator]:** The recrawl is the meet run itself (no `--skip-documents`): the script POSTs `/recrawl` for each existing manifest slug and chapter PDF, creates any new one, and treats 409 (still processing) and 429 (recrawled within the hour) as keep-existing. PROV-04 is closed only when the manifest slugs from `GET https://www.spectrumweb.co/ming/kb` plus the six chapters all appear in `GET /v2/documents?tags=swc-ming` with `status: ready` (poll with a bounded timeout and a pause between reads), and the live set contains no `swc-ming` document outside that expected set. A document outside the set, other than the README, is reported to the owner and never deleted by the executor.
- **D-11 [orchestrator]:** Order of operations, one profile at a time, stopping at the first failure:
  1. read-only baseline `--check` for both profiles (D-04) and the connector read (D-05);
  2. meet in-place run, then the README deletion, then the readiness poll;
  3. meet `--check` must exit 0;
  4. voice in-place run with `--outbound`, then `--check --outbound` must exit 0;
  5. the Convex env write and read-back (D-08);
  6. documentation of the outcome (D-14).
  A transient failure (5xx, 429, 409) may be retried once because the script is idempotent. Any other non-zero exit stops the run and records the redacted error. A response saying the PAL has pending PAL Maker edits stops for the owner: `TAVUS_FORCE=1` overwrites a human's unapplied edits and is not authorised (D-01).

### Acceptance and records

- **D-12 [orchestrator]:** `node scripts/tavus-pal.mjs --check` and `--check --outbound` are the acceptance oracle for PROV-01, PROV-02, PROV-05 and PROV-07. Both must exit 0 with no `DRIFT` row. A check never writes, so both receive `TAVUS_FACE_ID=r16378524035` and the meet check also receives the `TAVUS_CHAPTER_DOCUMENTS` map the meet run printed; the one row that stays `unknown` is `layers.knowledge_base`, which the Tavus API does not report. The meet check runs after the README is deleted and the corpus is ready, because the documents row reports the README as drift until then. PROV-01 additionally needs the live meet PAL to show no `layers.conferencing`, and PROV-02 needs the live voice PAL to carry the `swc_prepare_voice_followup` tool and no `presentation` or `magic_canvas` skill; read both from the PAL with the read-only Tavus calls.
- **D-13 [live, informational]:** `HINDSIGHT_API_URL` and `HINDSIGHT_API_KEY` are not set on Sydney Convex (`convex env get` answered not found) and are not among the Vercel production env names, while `lib/hindsight.ts` `hindsightConfig()` returns null unless both are set. The retain writer (Convex) and the recall route (Vercel) are therefore inert in production, so CALL-07 and the live confirmation of FIX-05 cannot pass until the owner supplies the Hindsight URL and key. This is not a phase 38 requirement and the executor must not set them; it is recorded as an entry prerequisite for phase 40.
- **D-14 [orchestrator]:** Records carry names and non-secret ids only. The SUMMARY files keep the redacted `--check` output, the ids that changed or stayed, the document readiness table and the Convex read-back. `MEETINGS-SETUP.md` "Production ids" is updated with the 2026-10-14 provisioning facts, and the line that says phase 38 sets `TAVUS_CHAPTER_DOCUMENTS` is replaced by the outcome. A grep of every file this phase changed for key-shaped strings (`sk-`, `tvs-`, long hex or base64 tokens, the `x-site-key` value) must come back empty.

### Claude's Discretion

- How the executor shapes its helper commands, as long as D-06 and D-14 hold.
- How many plans carry the work. Every plan that writes to a provider depends on the baseline plan; the baseline plan writes nothing.
</decisions>

<code_context>
## Existing Code Insights

- `scripts/tavus-pal.mjs`: flags `--dry-run`, `--check`, `--outbound`, `--skip-documents`, `--connector-add`; env `TAVUS_API_KEY`, `TAVUS_PAL_ID`, `TAVUS_OUTBOUND_PAL_ID`, `TAVUS_FACE_ID`, `SITE_URL`, `SITE_SERVER_SECRET`, `TAVUS_CONNECTORS`, `TAVUS_FORCE`, `TAVUS_SKILLS_OFF`, `TAVUS_SLIDES_TRIGGER`, `TAVUS_MEMORY`, `TAVUS_LLM_MODEL`, `TAVUS_VOICE_ID`. `main()` (about line 1176) upserts guardrails, a new objectives set, the pronunciation dictionary, documents and presentations, PATCHes the PAL (or creates it), removes a live conferencing layer, attaches capabilities, upserts tools and prints `TAVUS_CHAPTER_DOCUMENTS=` and the `Next:` Convex lines. `checkDrift()` (about line 1271) is GET-only.
- `lib/tavus-drift.ts` holds the comparison rows `--check` prints; `lib/preflight.ts` and `scripts/preflight.mjs` are the offline gate.
- `MEETINGS-SETUP.md` sections "Pre-provisioning gate", "Checking the live PAL", "Cutting over to a new PAL", "Production ids (2026-10-10)" and "TAVUS_CONNECTORS and --connector-add" are the runbook this phase executes and updates.
- Live PAL baseline read on 2026-10-14 (meet `p3d4964b89c3`, last updated 2026-10-10): `layers.conferencing` present (username `spectrumweb-ming`), `layers.mcp` with connector `cb-957c05c70ed8` and tools `save_issue`, 12 tool ids, skills `memory`, `magic_canvas`, `presentation` (six chapter document ids) and `internet_search` attached, `document_tags` `swc-ming`, `objectives_id` `o8e17af29176d`, 26 guardrail ids, face `r16378524035`.
</code_context>

<specifics>
## Specific Ideas

- Plan 1 is a tracer that proves the credential path end to end with zero writes: read the two secrets from Convex, run both `--check` commands, list the documents, read the connector.
- The executor must keep secrets out of tool output: capture them into variables inside one shell command, pass them as environment to the child only, and print only exit codes, ids and redacted check rows.
</specifics>

<deferred>
## Deferred Ideas

- Provisioning Hindsight env (D-13): owner input needed, graded in phase 40.
- Recreating Ming's face from a widened source image: optional, not needed for the cutover.
</deferred>
