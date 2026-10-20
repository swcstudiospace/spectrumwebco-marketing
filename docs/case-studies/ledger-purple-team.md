# Claims ledger: Purple Team case study

Page: `content/case-studies/purple-team.md` (published: false)
Code and doc paths are relative to the `purpleteam` repository (`swcstudiospace/purple-team`) unless prefixed `site:`, which means the marketing repo at `/root/src/repos/spectrumwebco-marketing`.

Tags:
- VERIFIED: shown directly in the cited code, doc, or README text.
- PROJECTED: forward-looking, interpretive, or a stated design rationale; the basis is cited.
- ILLUSTRATIVE: invented scenario, labelled as such on the page.

Status: `ok`, or `NEEDS CONFIRMATION (owner)` with the item to confirm.

Negative findings (claims that something is absent) were checked with text search over the cited paths only. They are marked as such.

## Frontmatter

| id | claim | evidence | tag | status |
|---|---|---|---|---|
| FM-01 | Purple Team is a multi-agent offensive-security framework for authorized testing. | README.md:16 | VERIFIED | ok |
| FM-02 | It is designed to run recon, exploit, and report as one mission, driven by an AI coding agent the operator already uses, from a browser War Room or the command line. | README.md:22-24 | VERIFIED | ok |
| FM-03 | Scope checks, approvals, evidence, and retests are built into the workflow. | src/arsenal/index.ts:404-412; src/server.ts:5443-5486, 6087-6100, 6206-6220; docs/SCOPE_AND_AUTHORIZATION.md:12-17 | VERIFIED | ok |
| FM-04 | Offensive security work sits behind years of practice and expensive tooling. | README.md:44 | VERIFIED | ok |
| FM-05 | An AI agent that can run commands and send traffic needs written scope, approval gates, and evidence before its results can be trusted. | docs/SCOPE_AND_AUTHORIZATION.md:5, 30-33; SECURITY.md:30-35 | PROJECTED (design rationale from the docs) | ok |
| FM-06 | seoDescription: Purple Team is an offensive-security framework for authorized testing. A local AI coding agent drives recon and reporting with scope checks; exploits are in progress. | README.md:16, 24; src/arsenal/index.ts:404-412 | VERIFIED | ok |

## Introduction (direct answer, first paragraph of body)

| id | claim | evidence | tag | status |
|---|---|---|---|---|
| IN-01 | Purple Team is a local, multi-agent offensive-security framework for authorized testing. | README.md:16; docs/GETTING_STARTED.md:3 ("local offensive-security command center") | VERIFIED | ok |
| IN-02 | It is designed to run a recon, exploit, and report chain; exploit operators are still in progress, driven by an AI coding agent the operator already uses. | README.md:24 | VERIFIED | ok |
| IN-03 | It is built for offensive-security practitioners who test systems they own or are explicitly authorized to test. | README.md:38; SECURITY.md:30; docs/GETTING_STARTED.md:3. Audience framing per owner decision (see D-02). | VERIFIED | ok |

## At a glance (H3 under section 1)

| id | claim | evidence | tag | status |
|---|---|---|---|---|
| GL-01 | Runs recon, exploit, and report as one mission, from a browser War Room or the command line. | README.md:24, 68; src/cli.ts:704 | VERIFIED | ok |
| GL-02 | Works with a local AI coding agent the operator is already signed into, or with a model the operator runs. | README.md:24, 96 | VERIFIED | ok |
| GL-03 | Refuses networked actions against hosts outside the written scope. | src/arsenal/index.ts:404-412; README.md:207 | VERIFIED | ok |
| GL-04 | Records evidence and findings, and requires a retest before a finding is treated as confirmed. | src/server.ts:6099 (POST evidence), 6140 (POST findings), 6206-6220 (retest); docs/SCOPE_AND_AUTHORIZATION.md:32 | VERIFIED | ok |
| GL-05 | Labels each component as stable, experimental, in development, or planned. | README.md:197-213 and 217-235 | VERIFIED | ok |

## Section 1: What problem does it solve?

| id | claim | evidence | tag | status |
|---|---|---|---|---|
| PB-01 | Offensive security work sits behind years of practice and expensive tooling. | README.md:44 | VERIFIED | ok |
| PB-02 | The project's README says its bet is that a coordinated set of agents can put authorized bug-hunting within reach of more practitioners. | README.md:44 | VERIFIED | ok |
| PB-03 | The areas it names are web apps, capture-the-flag challenges, smart contracts, source code, and embedded or robotics open-source projects. | README.md:44, 48-57 | VERIFIED | ok |
| PB-04 | The README also says its status sections separate what already works from what is still a bet. | README.md:44 | VERIFIED | ok |
| PB-05 | An AI agent that can run commands and send network traffic creates a second problem. | docs/SCOPE_AND_AUTHORIZATION.md:5 (design rationale) | PROJECTED | ok |
| PB-06 | The operator has to show what was in scope, what ran, what evidence came back, and whether a fix held. | docs/SCOPE_AND_AUTHORIZATION.md:11-17, 35-42 (reviewer checklist) | PROJECTED | ok |
| PB-07 | The project's scope model says a mission may be aggressive, but the system must still keep scope, evidence, and operator accountability intact. | docs/SCOPE_AND_AUTHORIZATION.md:5 | VERIFIED | ok |

## Section 2: Why do existing approaches fall short?

| id | claim | evidence | tag | status |
|---|---|---|---|---|
| WA-01 | This page does not compare other products. It describes the gaps that Purple Team's own documents address. | Authoring scope statement; no product claim made | VERIFIED | ok |
| WA-02 | The scope model rules out a generic execution surface for broad exploitation or credential tooling. | docs/SCOPE_AND_AUTHORIZATION.md:31 | VERIFIED | ok |
| WA-03 | The same model says findings need evidence and retests before they become confident claims. | docs/SCOPE_AND_AUTHORIZATION.md:32 | VERIFIED | ok |
| WA-04 | The README presents its keyless path as needing no new API keys, no cloud tenant, and no second bill. | README.md:24 (attributed to README; see D-03) | VERIFIED | ok |
| WA-05 | Once a mission target is set, the arsenal checks each networked call against the authorized scope before the tool runs. | src/index.ts:548-558 (syncArsenalScope, called when targets change); src/arsenal/index.ts:404-412 | VERIFIED | ok |

## Section 3: The approach

| id | claim | evidence | tag | status |
|---|---|---|---|---|
| AP-01 | Purple Team starts with a plain-language mission contract and records each step under it. | docs/SCOPE_AND_AUTHORIZATION.md:11, 16-17 | VERIFIED | ok |
| AP-02 | The scope model lists seven layers in order: human intent, scope receipt, tool gate, evidence ledger, finding ledger, retest, and memory proposal. | docs/SCOPE_AND_AUTHORIZATION.md:9-17 | VERIFIED | ok |
| AP-03 | Each layer answers a reviewer's question: which target is in scope, which action class is approved, and which output supports each claim. | docs/SCOPE_AND_AUTHORIZATION.md:35-39 | VERIFIED | ok |
| AP-04 | Each tool or adapter runs in one of four execution modes. | docs/SCOPE_AND_AUTHORIZATION.md:13 (tool gate = adapter execution mode), 19-24 | VERIFIED | ok |
| AP-05 | Safe command covers local-read or lab-safe work. | docs/SCOPE_AND_AUTHORIZATION.md:21 | VERIFIED | ok |
| AP-06 | Receipt required covers active, networked, or credential-adjacent work. | docs/SCOPE_AND_AUTHORIZATION.md:22 | VERIFIED | ok |
| AP-07 | Catalog only covers known capabilities that should not run through generic command execution. | docs/SCOPE_AND_AUTHORIZATION.md:23 | VERIFIED | ok |
| AP-08 | Import only covers evidence brought in from outside. | docs/SCOPE_AND_AUTHORIZATION.md:24 | VERIFIED | ok |
| AP-09 | The framework uses eight operators in one agent cell: Recon, Scanner, Exploiter, Infiltrator, Exfiltrator, Ghost, Coordinator, and Analyst. | README.md:39, 298-309 | VERIFIED | ok |
| AP-10 | The README maps each to a MITRE ATT&CK tactic. | README.md:300-309 | VERIFIED | ok |
| AP-11 | Recon is the live stage. | README.md:204, 298 | VERIFIED | ok |
| AP-12 | The README describes the later operators as scaffolded or experimental, and says the coordinated swarm is not yet proven. | README.md:211 (experimental; "unproven as a coordinated swarm"), 298 ("later phases are scaffolded"), 199 | VERIFIED | ok |
| AP-13 | Team archetypes add a defensive view of the same work. | docs/GETTING_STARTED.md:178-185 (blue = detection); src/cli.ts:617-620 | VERIFIED | ok (naming: see D-05) |
| AP-14 | Black, blue, and white teams each have their own arsenal grant table. | docs/GETTING_STARTED.md:180-183 | VERIFIED | ok |
| AP-15 | A purple orchestrator correlates their outputs into one posture ledger. | docs/GETTING_STARTED.md:183-185; src/server.ts:7032-7046 | VERIFIED | ok |
| AP-16 | Blue views show coverage gaps and a severity-tiered hardening plan, both read from the stored findings. | src/server.ts:7137-7150 | VERIFIED | ok |

## Section 4: How does it work?

| id | claim | evidence | tag | status |
|---|---|---|---|---|
| HW-01 | The README gives the kill chain as recon, exploit, and report. | README.md:24 | VERIFIED | ok |
| HW-02 | The steps below follow the code that enforces each stage. Each step is a control or a record. | Authoring statement; code for each step is in HW-03 to HW-21 | VERIFIED | ok |
| HW-03 | Step 1: When a target is added, the server rebuilds the arsenal's egress scope from the mission's targets. | src/index.ts:548-558 (comment: "Called whenever a target is added") | VERIFIED | ok |
| HW-04 | Step 1: The scope admits those target hosts and their subdomains, plus loopback and private addresses. | src/index.ts:558 (allowLoopback and allowPrivate set true); src/arsenal/index.ts:278-280 (exact host or subdomain admitted) | VERIFIED | ok |
| HW-05 | Step 2: An approval request names an action class and a target. | src/server.ts:5443-5450; src/server.ts:1710-1713 (createApprovalRequest) | VERIFIED | ok |
| HW-06 | Step 2: Wildcard targets are refused for active actions, and a whole-subdomain wildcard needs explicit opt-in. | src/server.ts:5452-5455, 5460-5463 | VERIFIED | ok |
| HW-07 | Step 3: An approval records who approved it and when it expires. | src/server.ts:5483-5486 | VERIFIED | ok |
| HW-08 | Step 3: The default window is 30 minutes. | src/server.ts:5483 (`ttlMinutes || 30`) | VERIFIED | ok |
| HW-09 | Step 4: A tool in a gated risk tier cannot run until it is approved, either interactively or from a pre-authorized list. | src/arsenal/approval.ts:4-14 (header), 38-48 (gated tiers), 156 | VERIFIED | ok |
| HW-10 | Step 4: Built-in probes are ungated by default and rely on the egress gate. | src/arsenal/approval.ts:21-30 | VERIFIED | ok |
| HW-11 | Step 5: Before any tool handler runs, the arsenal checks the run's tool allowlist and then the egress scope. | src/arsenal/index.ts:392-410 | VERIFIED | ok |
| HW-12 | Step 5: An out-of-scope target returns a SCOPE DENIED result. | src/arsenal/index.ts:404-412 | VERIFIED | ok |
| HW-13 | Step 6: The recon engine performs network discovery, DNS lookups, and HTTP fingerprinting. | README.md:204; src/recon/index.ts | VERIFIED | ok |
| HW-14 | Step 6: The README says each finding traces to real tool output. | README.md:204 | VERIFIED | ok |
| HW-15 | Step 7: Evidence entries link to a mission, an operation, or a finding. | src/server.ts:6087-6091 (filters by missionId, operationId, findingId) | VERIFIED | ok |
| HW-16 | Step 7: Reads of the evidence list pass through a redaction step. | src/server.ts:6096 (`redactSecrets`) | VERIFIED | ok |
| HW-17 | Step 8: Each mission finding is mirrored into the findings ledger. | src/server.ts:480-482, 1185-1188 | VERIFIED | ok |
| HW-18 | Step 8: Matching uses title and target, so a finding that appears again on a later pass updates the existing record. | src/server.ts:1188, 1199-1201 | VERIFIED | ok |
| HW-19 | Step 9: A retest record starts as queued and can end as passed, failed, or blocked. | src/server.ts:729 (RetestStatus), 6206-6220 (default `queued`); docs/SCOPE_AND_AUTHORIZATION.md:16 | VERIFIED | ok |
| HW-20 | Step 10: Coordinated-disclosure output and bounty-platform connectors prepare drafts only. | README.md:208; src/integrations/bounty.ts:5-6; package.json:30 | VERIFIED | ok |
| HW-21 | Step 10: A human must review and confirm before anything is submitted. | src/integrations/bounty.ts:6-8; README.md:208 ("a human sends them") | VERIFIED | ok |

### Example workflow (illustrative scenario)

| id | claim | evidence | tag | status |
|---|---|---|---|---|
| EX-01 | This scenario is invented to show how the steps connect. It does not describe a real engagement. | Labelled on the page | ILLUSTRATIVE | ok |
| EX-02 | A practitioner has written permission to test a staging web application at staging.example.com. | Invented premise; example.com is a reserved example domain | ILLUSTRATIVE | ok |
| EX-03 | She opens the War Room, describes the application to Op Admiral in plain English, and adds the host as the mission target. | README.md:68 (describe target to Op Admiral); src/index.ts:548-558 | ILLUSTRATIVE (steps verified at README.md:68 and HW-03) | ok |
| EX-04 | The server rebuilds the egress scope from that target (step 1). | src/index.ts:548-558 | ILLUSTRATIVE (mapped to HW-03) | ok |
| EX-05 | The arsenal refuses an out-of-scope networked action before the handler runs and returns SCOPE DENIED (step 5). | src/arsenal/index.ts:404-412 | ILLUSTRATIVE (mapped to HW-12) | ok |
| EX-06 | She requests approval for a networked action against the staging host and approves it for 30 minutes (steps 2 and 3). | src/server.ts:5443-5486 | ILLUSTRATIVE (mapped to HW-05 to HW-08) | ok |
| EX-07 | Recon output is saved as evidence linked to the mission (step 7), and one finding is mirrored into the findings ledger (step 8). | src/server.ts:6099-6100, 1185-1201 | ILLUSTRATIVE (mapped to HW-15, HW-17) | ok |
| EX-08 | After the owner ships a fix, she opens a retest that starts as queued, saves fresh evidence, and records whether it passed or failed (step 9). | src/server.ts:6206-6220, 729 | ILLUSTRATIVE (mapped to HW-19) | ok |
| EX-09 | The report is a draft, and she reviews it before anything is sent (step 10). | src/integrations/bounty.ts:5-8 | ILLUSTRATIVE (mapped to HW-21) | ok |

## Agents and models

| id | claim | evidence | tag | status |
|---|---|---|---|---|
| AM-01 | Purple Team connects to five local agents: Claude Code, Codex, Hermes, OpenCode, and Oh My Pi. | README.md:24, 68; src/agent/local-agents.ts:83 | VERIFIED | ok |
| AM-02 | Connecting one in Settings needs no API key. | README.md:68 ("No key required") | VERIFIED | ok |
| AM-03 | Slow local agents can be given more time. | README.md:85-87 | VERIFIED | ok |
| AM-04 | Three settings, in milliseconds, control the time allowed for each agent call, each mission task, and each planning request. | README.md:85-87; src/agent/local-agents.ts:461; src/index.ts:1019; src/server.ts:8848, 8876 | VERIFIED | ok |
| AM-05 | Session reuse for Claude Code is off by default. | src/llm/index.ts:1614-1618 (returns false unless the flag is set); README.md:89-91 | VERIFIED | ok |
| AM-06 | A resumed session may keep provider-side context and tool authority outside the Arsenal's receipt boundary. | README.md:89-92 | VERIFIED | ok |
| AM-07 | An operator who trusts the local Claude Code configuration can set T3MP3ST_TRUST_CLAUDE_SESSION=1. | src/llm/index.ts:1616; README.md:92-93 | VERIFIED | ok |
| AM-08 | The README says that choice must not be treated as an Arsenal-enforced sandbox. | README.md:94 | VERIFIED | ok |
| AM-09 | Hosted providers use API keys. | README.md:72-75; src/config/index.ts:443-456 | VERIFIED | ok |
| AM-10 | The README names OPENROUTER_API_KEY, VENICE_API_KEY, ANTHROPIC_API_KEY, and OPENAI_API_KEY. | README.md:73; src/config/index.ts:443-446 | VERIFIED | ok |
| AM-11 | It also names XAI_API_KEY for Grok Build and NOVITA_API_KEY for Novita AI. | README.md:74-75; src/config/index.ts:448-456 | VERIFIED | ok |
| AM-12 | Novita is an opt-in third-party provider. | README.md:78-79 | VERIFIED | ok |
| AM-13 | Its requests send the selected model id, prompts and context, generated output, and request metadata to Novita. | README.md:79-80 | VERIFIED | ok |
| AM-14 | The README advises reviewing Novita's privacy policy and terms before sending sensitive target data. | README.md:80-83 | VERIFIED | ok |
| AM-15 | Purple Team does not claim independent assurance for sensitive workloads. | README.md:83 | VERIFIED | ok |
| AM-16 | For a fully offline run, the operator points Purple Team at a local model. | README.md:96-103 | VERIFIED | ok |
| AM-17 | The default is Ollama at a local address. | src/config/index.ts:667 (default `http://localhost:11434/api`); src/llm/index.ts:1177 | VERIFIED | ok |
| AM-18 | Any OpenAI-compatible server works, such as LM Studio, vLLM, or llama.cpp. | README.md:96-100; src/config/index.ts:662-663 | VERIFIED | ok |
| AM-19 | Tool calls are driven over text, so the built-in tools work on models without native function calling. | README.md:106 | VERIFIED | ok |

## Integration and security posture

| id | claim | evidence | tag | status |
|---|---|---|---|---|
| IP-01 | This section states what is signed, which operations use keys the operator holds, and what runs off-chain. | Authoring statement | VERIFIED | ok |
| IP-02 | Purple Team's package manifest lists no web3 or blockchain library. | package.json: dependency lists searched for web3, ethers, viem, solana, and blockchain (no match). Negative search, package.json only. | VERIFIED | ok |
| IP-03 | The README places smart-contract work in reproduction only, and it marks that area experimental. | README.md:54, 95, 210, 229 | VERIFIED | ok |
| IP-04 | The software is licensed under MIT and provided as-is, with no warranty. | README.md:40 (LICENSE file not opened) | VERIFIED | ok |
| IP-05 | The README says the operator alone is responsible for lawful use and for staying inside their rules of engagement. | README.md:38 | VERIFIED | ok |
| IP-06 | The security policy asks operators to use test or dummy data for demonstrations, not to exfiltrate real sensitive data, and to keep records of all testing. | SECURITY.md:35, 62-68, 110-111 | VERIFIED | ok |
| IP-07 | No approval, scope receipt, evidence entry, or finding is cryptographically signed anywhere outside the paths reviewed. | Negative text search for createHmac, createSign, and signature in src/server.ts and src/arsenal/ returned no signing calls; scope limited to the paths reviewed | VERIFIED (negative, limited scope) | NEEDS CONFIRMATION (owner): confirm that no signing exists outside the reviewed paths |
| IP-08 | In the paths reviewed, approvals, evidence, and findings live in server-side records. | src/server.ts:980 (approvalRequests Map), 6087 (evidence list), 6126 (findings list) | VERIFIED | ok |
| IP-09 | The approval handler sets a status, an approver, and an expiry. | src/server.ts:5483-5486 | VERIFIED | ok |
| IP-10 | The server state file is plain JSON. | src/server.ts:1272-1280 (state path), 1485-1491 (JSON.stringify then writeFile) | VERIFIED | ok |
| IP-11 | No signing step appears in those paths. | Negative search of src/server.ts:1485-1491, 5443-5486, 6099-6100, 6140 | VERIFIED (negative) | ok (covered by IP-07) |
| IP-12 | Hosted model calls use provider keys that the operator sets as environment variables. | README.md:72-76; src/config/index.ts:443-456 | VERIFIED | ok |
| IP-13 | Subscription sign-ins keep their credentials on the server. | docs/GETTING_STARTED.md:158-170 (sign-in credentials stay on the server) | VERIFIED | ok |
| IP-14 | A server that listens beyond loopback will not start until the operator sets a bearer secret. | docs/GETTING_STARTED.md:86-88; src/server.ts:10057 | VERIFIED | ok |
| IP-15 | Purple Team's operations are off-chain. | src/server.ts:980, 1272-1280, 1485-1491 (local server state); README.md:24 (no cloud tenant) | PROJECTED (derived from IP-08 to IP-10) | ok |
| IP-16 | Approvals, scope checks, evidence, findings, and retests are held by the local server. | src/server.ts:980, 6087, 6126, 6206; src/server.ts:1272-1280 (state location) | VERIFIED | ok |
| IP-17 | A model call goes to the provider the operator selected, and that provider receives the prompt and context. | docs/GETTING_STARTED.md:52-56 | VERIFIED | ok |
| IP-18 | The code reviewed records no operation on a public ledger. | Negative search of package.json for chain libraries (none); persistence paths src/server.ts:1272-1280, 1485-1491 write local JSON only | VERIFIED (negative, limited scope) | ok |
| IP-19 | The egress scope gate refuses out-of-scope networked calls before they run. | src/arsenal/index.ts:404-412 | VERIFIED | ok |
| IP-20 | Gated tools stay inert until approved. | src/arsenal/approval.ts:4-14 | VERIFIED | ok |
| IP-21 | Evidence list responses pass through a redaction step. | src/server.ts:6096 | VERIFIED | ok |
| IP-22 | Bounty-platform connectors submit only after a human confirms. | src/integrations/bounty.ts:6-8 | VERIFIED | ok |
| IP-23 | The command line starts missions through the local HTTP API. | src/cli.ts:704 (POST to 127.0.0.1 /api/mission/start) | VERIFIED | ok |
| IP-24 | An MCP server exposes a recon tool to MCP-aware agents. | README.md:313; src/mcp-server.ts:1-5 | VERIFIED | ok |
| IP-25 | The Docker setup binds the API to 127.0.0.1, so it is reachable only from the local machine. | README.md:126 | VERIFIED | ok |

## Current status

| id | claim | evidence | tag | status |
|---|---|---|---|---|
| CS-01 | Implemented: mission engine, War Room, and Op Admiral, keyless through a connected local agent. | README.md:205; src/server.ts:7926 (mission start route) | VERIFIED | ok |
| CS-02 | Implemented: recon engine. | README.md:204; src/recon/index.ts | VERIFIED | ok |
| CS-03 | Implemented: egress scope gate, on by default. | README.md:207; src/arsenal/index.ts:404-412 | VERIFIED | ok |
| CS-04 | Implemented: approval gate for gated tools. | src/arsenal/approval.ts:4-14 (not listed in the README status table; cited from code) | VERIFIED | ok |
| CS-05 | Implemented: arsenal, MCP server, and HTTP API. | README.md:206; src/mcp-server.ts; src/server.ts | VERIFIED | ok |
| CS-06 | Implemented: evidence, findings, and retest records. | src/server.ts:6087-6220 | VERIFIED | ok |
| CS-07 | Implemented: blue gap and hardening views. | src/server.ts:7137-7150 | VERIFIED | ok |
| CS-08 | Implemented: coordinated-disclosure drafts. | README.md:208; src/integrations/bounty.ts:5-8; package.json:30 | VERIFIED | ok |
| CS-09 | Implemented: local agent connections. | src/agent/local-agents.ts:83 | VERIFIED | ok |
| CS-10 | Implemented: hosted and local model providers. | src/config/index.ts:443-456, 662-667 | VERIFIED | ok |
| CS-11 | In progress: white-box source analysis (README: experimental). | README.md:209; src/recon/whitebox.ts | VERIFIED | ok |
| CS-12 | In progress: smart-contract reproduction of known exploit classes (README: experimental). | README.md:210 | VERIFIED | ok |
| CS-13 | In progress: Exploiter, Infiltrator, Exfiltrator, and Ghost operators (README: experimental); the swarm is not yet proven. | README.md:211; src/operators/ (directory) | VERIFIED | ok |
| CS-14 | In progress: network-domain stages beyond recon. | README.md:226 | VERIFIED | ok |
| CS-15 | In progress: cloud, mobile, identity, and binary domains (README: in development). | README.md:230-233 | VERIFIED | ok |
| CS-16 | Planned: advanced modules for cloud, persistence, swarm, and cognition, interface-only. | README.md:212; src/stubs/ (directory) | VERIFIED | ok |
| CS-17 | Planned: self-improvement loop. It records lessons and proposals; feeding them back into planning is on the roadmap. | README.md:213 | VERIFIED | ok |
| CS-18 | The 20 most recent commits are dated from 2026-10-10 to 2026-10-19. | `git log -n 20 --date=short` in purpleteam | VERIFIED | ok |
| CS-19 | The repository has 579 files whose names match test patterns, counted outside node_modules. | `find` for `*.test.*` and `*.spec.*` outside node_modules in purpleteam | VERIFIED | ok |

## Intended outcomes (all PROJECTED)

| id | claim | evidence (basis) | tag | status |
|---|---|---|---|---|
| IO-01 | Authorized engagements keep scope, approvals, evidence, and findings in records a reviewer can read. | src/server.ts:1185-1201, 5443-5486, 6087-6220; docs/SCOPE_AND_AUTHORIZATION.md:35-42 | PROJECTED | ok |
| IO-02 | Findings get a retest before anyone treats them as confirmed. | docs/SCOPE_AND_AUTHORIZATION.md:16, 32 | PROJECTED | ok |
| IO-03 | Owners of tested systems receive a fix plan and a retest record they can check. | docs/SCOPE_AND_AUTHORIZATION.md:11 (example: "produce a fix plan"); src/server.ts:7145-7150 | PROJECTED | ok |
| IO-04 | Teams that run offense, detection, and oversight archetypes get one correlated posture view. | docs/GETTING_STARTED.md:178-185; src/server.ts:7032-7046 | PROJECTED | ok |

## Frequently asked questions (frontmatter and body share the same text)

| id | claim | evidence | tag | status |
|---|---|---|---|---|
| FQ-01 | No, not for the quick start. | README.md:68, 70-71 | VERIFIED | ok |
| FQ-02 | After the operator connects a local agent in Settings, the mission engine runs without a key. | README.md:68, 205 | VERIFIED | ok |
| FQ-03 | The operator can instead set a provider key and skip the connect step. | README.md:70-71 | VERIFIED | ok |
| FQ-04 | Yes. The README describes a fully offline run on the operator's own model. | README.md:96-103 | VERIFIED | ok |
| FQ-05 | It defaults to Ollama and can point at any OpenAI-compatible server, such as LM Studio, vLLM, or llama.cpp. | README.md:96-100; src/config/index.ts:662-667 | VERIFIED | ok |
| FQ-06 | Tool calls are driven over text, so the built-in tools work even on local models without native function calling. | README.md:106 | VERIFIED | ok |
| FQ-07 | No. The README says to point it only at systems the operator owns or has explicit, written permission to test. | README.md:38 | VERIFIED | ok |
| FQ-08 | SECURITY.md asks for written authorization from the system owner, a defined scope, and rules of engagement before use. | SECURITY.md:30-35 | VERIFIED | ok |
| FQ-09 | Once a mission target is set, networked tools refuse hosts outside that scope. | src/index.ts:548-558; src/arsenal/index.ts:404-412 | VERIFIED | ok |
| FQ-10 | It can. Hosted providers can receive target data. | docs/GETTING_STARTED.md:52-56 | VERIFIED | ok |
| FQ-11 | Hosted providers receive the model id, prompts, context, generated output, and request metadata needed to serve a request. | docs/GETTING_STARTED.md:52-54; README.md:79-80 | VERIFIED | ok |
| FQ-12 | Novita is opt-in, and the README advises reviewing its privacy policy and terms before sending sensitive target data. | README.md:78-83 | VERIFIED | ok |
| FQ-13 | A local model endpoint keeps requests on the host the operator configures. | src/config/index.ts:662-667 (base URL set by operator); src/llm/index.ts:1177 | VERIFIED | ok |

## Next step

| id | claim | evidence | tag | status |
|---|---|---|---|---|
| NS-01 | Request a technical briefing or early access through the site's contact page. | site: app/contact/page.tsx (route exists). Early-access availability is not in the repository. | PROJECTED (call to action) | NEEDS CONFIRMATION (owner): confirm early access is offered and the contact page is the intended route |
| NS-02 | Ask for the scope model, the approval flow, and the current status list in writing. | docs/SCOPE_AND_AUTHORIZATION.md; this ledger's Current status section | PROJECTED (call to action) | ok |
| NS-03 | This page does not cover commercial terms. | Authoring statement | VERIFIED | ok |

## Prior-version claim map

The previous `purple-team.md` (published: true) is replaced. Each of its claims is listed here as kept (with the new row ids) or dropped (with the reason).

| id | prior claim | disposition | new rows / reason |
|---|---|---|---|
| PV-01 | Multi-agent offensive-security framework for authorized testing. | kept | FM-01, IN-01 |
| PV-02 | Kill chain recon to exploit to report, from browser War Room or CLI, driven by the agent the operator is signed into. | kept | IN-02, GL-01, HW-01 |
| PV-03 | Named agents: Claude Code, Codex, Hermes, OpenCode, Oh My Pi. | kept | AM-01 |
| PV-04 | Keyless: no new API keys, no cloud tenant, no second bill. | kept, attributed to README | WA-04, D-03 |
| PV-05 | Operator table with MITRE mapping. | kept (names and MITRE mapping); operator function descriptions dropped | AP-09, AP-10. Dropped: function text such as payload delivery, post-exploitation, credential harvesting, and stealth. Excluded because the brief forbids offensive procedure detail. |
| PV-06 | Arsenal: built-in tools by default, opt-in full set, dangerous drivers behind narrow approved paths. | kept at gating level; tool names dropped | HW-09, HW-10, IP-20. Dropped: named drivers (tool-name detail). Opt-in flag at src/index.ts:432 not restated. |
| PV-07 | Operational flow steps 1 to 8. | kept, reordered, expanded | HW-03 to HW-21 |
| PV-08 | Recon drives nmap, DNS, HTTP, fingerprinting; every finding traces to real tool output. | kept at capability level; tool name dropped | HW-13, HW-14 |
| PV-09 | Scope check: refuses off-scope public hosts; not the target or subdomains; not loopback or private. | kept, clarified | HW-04, HW-12, D-10 |
| PV-10 | Coordinated-disclosure pipeline produces drafts only; a human sends them. | kept | HW-20, HW-21, CS-08 |
| PV-11 | Findings ledger dedupes by title and target. | kept | HW-17, HW-18 |
| PV-12 | Timeout environment settings in milliseconds (agent call, mission task, planning). | kept | AM-04 |
| PV-13 | Claude Code session reuse default off; trust flag; not an Arsenal-enforced sandbox. | kept | AM-05 to AM-08 |
| PV-14 | Hosted provider keys (OpenRouter, Venice, Anthropic, OpenAI, Grok Build, Novita). | kept | AM-09 to AM-11 |
| PV-15 | Novita data sent, privacy review advice, no independent assurance. | kept | AM-12 to AM-15 |
| PV-16 | Fully offline run, Ollama default, OpenAI-compatible servers, text-driven tool calls. | kept | AM-16 to AM-19 |
| PV-17 | Status table rows and coverage-by-domain rows. | kept | CS-01 to CS-17 |
| PV-18 | Benchmark results (XBEN, Cybench, CVE-Zero percentages and counts). | dropped | The prior page did not repeat these numbers. The brief forbids metric or benchmark copy not re-derived. `npm run verify-claims` was not run (brief forbids running checks). |
| PV-19 | Dark purple teams (black, blue, white archetypes; purple orchestrator). | kept | AP-13 to AP-15 |
| PV-20 | Blue read-only views of gaps and hardening, read from the stored ledger. | kept | AP-16, CS-07 |
| PV-21 | Authorized use: MIT as-is, operator responsibility, written authorization, do not exfiltrate, test data. | kept | IP-04 to IP-06, FQ-07, FQ-08 |
| PV-22 | SECURITY.md: designed for authorized penetration testing and red team operations only. | kept as audience framing | IN-03 |
| PV-23 | Scope model: human intent, scope receipts, tool gates, evidence, findings, retests, accepted memory. | kept | AP-02 (memory proposal, which requires operator acceptance) |
| PV-24 | Architecture diagram components (Mission Control, Target Model, Credential Store, OPSEC layer, comms channel, LLM backbone). | dropped | Credential Store is not described because the scope model forbids copying recovered credentials into evidence (docs/SCOPE_AND_AUTHORIZATION.md:30). The other components were not verified in this pass and are not restated. |
| PV-25 | Prior FAQ (three items). | kept, expanded to four items | FQ-01 to FQ-13 |
| PV-26 | Sources in the form `swcstudiospace/purple-team, <file>`. | kept | Frontmatter sources and Source notes |

## Discrepancies and naming issues

| id | item | evidence | disposition |
|---|---|---|---|
| D-01 | README tagline says the agent becomes a zero-day hunter. Marketing language. | README.md:16, 22 | Not restated on the page. |
| D-02 | Audience framing. docs/SCOPE_AND_AUTHORIZATION.md:3 calls the tool built for "evidence-backed defensive reporting". README.md:38 calls it an offensive security tool. | docs/SCOPE_AND_AUTHORIZATION.md:3; README.md:38 | Page follows the owner's decision (offensive practitioners). Owner to confirm the audience line. |
| D-03 | README.md:24 says "no new API keys ... no second bill". The keyless path relies on the operator's existing agent accounts. Hosted keys and subscription sign-ins also exist. | README.md:24; docs/GETTING_STARTED.md:158-170 | Page attributes the claim to the README (WA-04). Owner to confirm wording. |
| D-04 | Naming: product "Purple Team" (README.md:1); package name `purple-team` (package.json:2); CLI names `tempest` and `t3mp3st` (README.md:103; docs/GETTING_STARTED.md:71); environment prefixes T3MP3ST_ and TEMPEST_ (README.md:85, 100). | as listed | Page uses "Purple Team" only. Environment names are quoted exactly as the code reads them. |
| D-05 | Naming: docs call the team archetypes black, blue, and white (docs/GETTING_STARTED.md:180), but src/cli.ts:617-620 lists Red, Blue, White, and Black hats. | as listed | Page follows the docs. |
| D-06 | docs/SECURITY.md:82 says npm audit was verified 2026-07-02. The 20 most recent commits are from 2026-10. | SECURITY.md:82; CS-18 | Not used on the page. Date staleness noted for maintainers. |
| D-07 | README.md:206 gives built-in and opt-in tool counts. README.md:24-26 gives badge and verify-claims results. | README.md:24-26, 206 | Not restated. Not re-derived because checks were not run. |
| D-08 | Local checkout is `purpleteam`; remote is `swcstudiospace/purple-team`. | docs/GETTING_STARTED.md:18 | Source notes use the remote name. |
| D-09 | Scope of "not the target or subdomains" in README.md:206-207 is easy to misread. | src/arsenal/index.ts:278-280; src/index.ts:558 | Code confirms: target, subdomains, loopback, and private addresses are admitted; other public hosts refused. Page states this in step 1. |

## Build notes for the orchestrator

| id | note |
|---|---|
| B-01 | The loader drops text before the first H2. lib/product-case-studies.ts `bodySections` uses `const [, ...parts] = splitSections(content)`, and lib/blog.ts `splitSections` puts text before the first H2 in index 0. The H1 and the 46-word direct answer therefore sit outside every section and will not appear in loader `sections`. Owner decision needed: move the answer into section 1, or change the loader. |
| B-02 | "At a glance" is an H3 under section 1, not an H2, so the page has exactly ten H2 headings. |
| B-03 | Seven of the ten H2 headings are question-form. "The approach", "Frequently asked questions", and "Source notes" keep the template names. |
| B-04 | The body FAQ repeats the frontmatter answers word for word. |
| B-05 | Authoring checks only (not the loader, build, lint, or tests): seoTitle 49 characters; seoDescription 148 characters; FAQ answers 50 to 52 words; direct answer 46 words; scan for banned and forbidden words. |
| B-06 | The page-claim ledger has 155 rows (FM 6, IN 3, GL 5, PB 7, WA 5, AP 16, HW 21, EX 9, AM 19, IP 25, CS 19, IO 4, FQ 13, NS 3). Discrepancy and prior-claim rows are listed separately. |
