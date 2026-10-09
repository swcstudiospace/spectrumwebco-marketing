# Phase 15: Live Provisioning and Cutover - Context

**Gathered:** 2026-10-09
**Status:** Ready for planning
**Mode:** Auto-generated (discuss skipped via workflow.skip_discuss)

<domain>
## Phase Boundary

Ming is live in the Spectrum Web Co Tavus workspace with everything phases 11-14 authored: both PALs created and drift-free, connectors linked, Convex cut over, the live Meet tests passed (perception, tools, memory on a second call, the presentation attempt) and the old PAL and swc-aimee documents retired. Every step needs credentials the repo does not hold.
</domain>

<decisions>
## Implementation Decisions

### Facts established 2026-10-09

- The Tavus MCP registered in `~/.omp/agent/mcp.json` (`https://mcp.tavus.io/mcp`, OAuth) authenticated, but the minted per-user key is scoped to a workspace that does NOT hold `pf4fee2148aa`, `r2821874203e` or any Ming face (36 stock PALs, 151 stock faces; `GET /v2/pals/pf4fee2148aa` -> 400 Invalid pal_id). The live steps need either a re-login from the Spectrum Web Co workspace (switch workspace in PAL Maker, then `/mcp` reauth `tavus`; the browser callback lands on `localhost:3000` on the operator's machine, so forward the port with `ssh -L 3000:127.0.0.1:3000 <server>` or paste the callback URL to the agent) or `TAVUS_API_KEY` from `npx convex env get --prod TAVUS_API_KEY` exported in the shell for the script.
- The script (REST) is the provisioning path; the MCP is used for read-only checks (`tavus_pal_get`, `tavus_pal_capabilities_list`, `tavus_pal_tools_list`, `tavus_face_list`) and for `tavus_chat_start`/`tavus_chat_turn` text probes before a video call.
- Magic Canvas never reaches a Google Meet call; presentation in Meet is undocumented and is recorded as working or not after the live attempt.

### Claude's Discretion

Order of the connector linking relative to the PAL create (both orders work: connectors attach by id on create or on patch).
</decisions>

<code_context>
## Existing Code Insights

- Runbook: `.planning/phases/05-verification/05-USER-SETUP.md` (updated in Phase 14) and `.planning/tavus/mutation-plan.md`.
- Create: `TAVUS_API_KEY SITE_SERVER_SECRET SITE_URL TAVUS_FACE_ID=<Ming face> node scripts/tavus-pal.mjs` (meet) and `--outbound` (voice); `--check` per profile; `--connector-add Linear https://mcp.linear.app/mcp --auth oauth2` prints the authorize_url; `TAVUS_CONNECTORS='[{"id":"<id>","tools":["save_issue"]}]'` on the next run attaches it.
- Convex prod env after create: `TAVUS_PAL_ID`, `TAVUS_OUTBOUND_PAL_ID`, `TAVUS_FACE_ID`, optional `TAVUS_MEMORY=off`.
- Rollback: `npx convex env set --prod TAVUS_PAL_ID pf4fee2148aa` and `TAVUS_FACE_ID r2821874203e`.
</code_context>

<specifics>
## Specific Ideas

- Text-mode probes through the MCP (`tavus_chat_start` with the new pal_id, five turns: price question, vendor comparison, "do you remember me", "I'm sharing my screen now", "log this in Linear") give a cheap guardrail check before the Meet call.
</specifics>

<deferred>
## Deferred Ideas

- A Tavus-hosted Ming room (deployment) for slides and canvas: next milestone.
</deferred>
