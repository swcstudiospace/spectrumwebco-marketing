# Claims ledger: Autonogrammer

Page: `content/case-studies/autonogrammer.md` (published: false).
Repositories: `autonogrammer-ship` at HEAD `107ee8106`; `spectrumwebco-marketing` (site).
Path shorthand: `README.md` = autonogrammer-ship root README; `packages/flow/README.md` = flow package README. All other paths are relative to `autonogrammer-ship` unless marked `site:`.

Tags: VERIFIED (read in code, config, or docs in this review), PROJECTED (outcome or audience framing, with basis), ILLUSTRATIVE (invented scenario).
Status: `ok`, or `NEEDS CONFIRMATION` with the owner named.

Method: read the loader (`lib/product-case-studies.ts`) and the existing example page; read engine, roles, prompts, store, gate, env, launch, terminal, uplift, swarm preflight, and planning files; ran `git log -n 20 --date=short` and `find packages/flow -name '*.test.*'`; ran a case-insensitive search of `packages/flow` (ts and tsx) for `wallet|ethers|viem|ethereum|on-chain|blockchain|signMessage`, which returned 0 matches; searched `packages/flow/src` and `packages/flow/lib` for `opencode serve`, which returned 0 matches. No builds, tests, linters, or formatters were run.

## Table 1: page claims

| id | claim | evidence | tag | status |
|---|---|---|---|---|
| S1 | Autonogrammer is a visual builder for multi-agent AI workflows. | README.md:3-4 (the README calls it OpenFlow; see D1) | VERIFIED | ok |
| S2 | Operators draw role cards on a canvas, wire them into a pipeline, swarm, or orchestration, and run them on their own machine with their own provider keys. | README.md:3-5; packages/flow/README.md:7-9 (modes); packages/flow/README.md:284-287 (canvas host starts omp); README.md:196-202 (provider keys entered in the app) | VERIFIED | ok |
| S3 | Draw role cards, wire a pipeline, and run the agents on your own machine with your own keys. | README.md:3-5; packages/flow/README.md:284-287; README.md:196-202 | VERIFIED | ok |
| S4 | Running several AI coding agents on one codebase raises questions about order, instructions, and records. | README.md:3-5 (wire a pipeline, run real parallel agents) | VERIFIED | ok (framing) |
| S5 | Autonogrammer keeps those answers on a canvas that saves to the project and writes a run log for each run. | packages/flow/lib/store.ts:222-224 (pipeline written to project); store.ts:422-425 (run log written); packages/flow/README.md:1096 | VERIFIED | ok |
| A1 | It is for engineering teams that want several AI coding agents to work on one repository, on the operator's own machine, with their own provider keys. | Audience framing from the case-study brief (owner); operation facts at packages/flow/README.md:284-287 and README.md:196-202 | PROJECTED | ok (audience is editorial, not a repository fact) |
| A2 | Operators draw role cards on a canvas, connect them, and run them in parallel. | README.md:3-5; packages/flow/src/server/engine.ts:247 (default four cards in parallel) | VERIFIED | ok |
| P1 | Running several AI agents on one codebase raises three questions: which agent goes first, what each one is told, and where its output goes. | README.md:3-5 (pipeline order; role instructions) | VERIFIED | ok (framing) |
| P2 | Autonogrammer keeps those decisions on a canvas that saves to the project. | packages/flow/lib/store.ts:222-224 | VERIFIED | ok |
| P3 | Each run also writes a log of prompts, outputs, and timings. | packages/flow/README.md:1096 | VERIFIED | ok |
| P4 | The repository README calls the visual builder OpenFlow, and the package README uses the same name. | README.md:1 and README.md:3; packages/flow/README.md:1 | VERIFIED | ok (see D1) |
| P5 | This page uses the product name Autonogrammer, which the product owner chose for this case study. | Case-study brief: owner decision (not a repository fact) | VERIFIED | ok (owner decision) |
| G1 | Who it is for: engineering teams that run several AI coding agents on one repository. | Same basis as A1 | PROJECTED | ok |
| G2 | What runs: role cards arranged as a pipeline, a swarm, or an orchestration. | packages/flow/README.md:7-9 | VERIFIED | ok |
| G3 | Each card is one local omp (Oh-My-Pi, a coding agent) session. | packages/flow/README.md:284-285 (Omp is the Oh-My-Pi coding agent); FLOW.md:30-31 (one card = one omp session) | VERIFIED | ok |
| G4 | Where it runs: on the operator's machine, behind a request gate that accepts loopback addresses by default. | packages/flow/lib/host/gate.ts:102-110; packages/flow/README.md:158-159 | VERIFIED | ok |
| G5 | What is signed: swarm assignments, with an Ed25519 key the operator provides. | packages/flow/README.md:717-718 | VERIFIED | ok |
| G6 | Terminal tickets carry a keyed hash. | packages/flow/lib/terminal/policy.ts:67-68, 74-75 | VERIFIED | ok |
| G7 | No user signs anything. | Search of packages/flow ts and tsx for wallet, ethers, viem, ethereum, on-chain, blockchain, signMessage: 0 matches. Review of lib/terminal/policy.ts, lib/swarm/preflight.ts, lib/omp/launch.ts: no user-signing step. Negative claim based on search and review. | VERIFIED | ok |
| G8 | Status: the seven milestone phases are marked complete. | .planning/ROADMAP.md:17-23; .planning/STATE.md:7-8 | VERIFIED | ok |
| G9 | The internal audit reports tech_debt with no blockers, which is not a clean pass. | .planning/v1.4.0-MILESTONE-AUDIT.md:4, 60 | VERIFIED | ok |
| W1 | The repository's working rules record the failure modes that shaped the design. | FLOW.md:28-73, 251-270 | VERIFIED | ok |
| W2 | The swarm briefing tells every peer to disagree explicitly. | FLOW.md:51-55 (documented; briefing text at packages/flow/src/graph/prompt.ts:242 not read line by line) | VERIFIED | ok |
| W3 | The working rules say a measured failure in round two was every agent repeating the most confident peer. | FLOW.md:52-54 | VERIFIED | ok |
| W4 | Peers in one round share one working directory with no lock, so the later write wins silently. | FLOW.md:62-68 | VERIFIED | ok |
| W5 | The validator warns when a swarm peer can write files. | FLOW.md:66-68 (swarm-writers rule, packages/flow/src/graph/validate.ts; not read) | VERIFIED | ok |
| W6 | A text-only dispatch protocol lost three ways in testing. | FLOW.md:251-267 ("measured: a text-only protocol lost three ways") | VERIFIED | ok |
| W7 | The orchestrator therefore records its decision as a tool call first, and accepts a fenced block as a second channel. | FLOW.md:251-256, 268-270 | VERIFIED | ok |
| W8 | Long unattended runs need hard limits. | FLOW.md:165-167 (modes are meant to be left alone; gauntlet bounded by spend, time, stall) | VERIFIED | ok (framing) |
| W9 | A gauntlet is an orchestration that repeats builder and critic rounds until the work meets a bar the operator wrote. | packages/flow/README.md:9-12; FLOW.md:92-96 | VERIFIED | ok |
| W10 | It stops on a spend cap, a wall-clock cap, or a stall, whichever fires first. | FLOW.md:95-97 ("first to fire wins"); packages/flow/src/graph/types.ts:488-511; packages/flow/src/server/engine.ts:2314-2362 | VERIFIED | ok |
| W11 | Every card also has a wait limit. | packages/flow/src/server/engine.ts:295, 450, 1453 | VERIFIED | ok |
| X1 | Autonogrammer treats each card as one agent session. | FLOW.md:30-31 | VERIFIED | ok |
| X2 | The canvas host starts one omp --mode rpc-ui process per card session. | FLOW.md:30-31; packages/flow/lib/omp/launch.ts:6 | VERIFIED | ok |
| X3 | That process uses a remote procedure call (RPC) mode and exchanges JSON Lines (JSONL) over standard input and output. | packages/flow/lib/omp/rpc.ts:8 ("driven over JSONL stdio") | VERIFIED | ok |
| X4 | The product adds no agent loop of its own, so each card has the tools and model providers that omp provides. | packages/flow/README.md:286-287 | VERIFIED | ok |
| X5 | Around every card, the product adds prompt uplift, which rewrites the task into a spec before it runs. | packages/flow/README.md:14-16; packages/flow/src/server/engine.ts:1116-1118 (upliftTask) | VERIFIED | ok |
| X6 | It also adds shared memory across cards and optional agent-swarm delegation. | packages/flow/README.md:14-16 | VERIFIED | ok |
| X7 | Three modes share the same per-card turn and differ only in scheduling. | FLOW.md:34-38 | VERIFIED | ok |
| X8 | A pipeline runs cards in dependency layers. | packages/flow/src/server/engine.ts:2738-2754 | VERIFIED | ok |
| X9 | A swarm runs peers in rounds, then a synthesizer decides. | FLOW.md:45-50; packages/flow/src/server/engine.ts:2756-2766 | VERIFIED | ok |
| X10 | An orchestration runs a tree in which a parent card dispatches work to cards it can see. | FLOW.md:84-86 | VERIFIED | ok |
| X11 | The package README states that no other package in the repository is modified, which keeps upstream merges clean. | packages/flow/README.md:20-23; README.md:12-13 (documented; not diffed in this review) | VERIFIED | ok |
| X12 | Saved pipelines and roles stay in the project folder, not in a hosted store. | packages/flow/lib/store.ts:222-224, 441-442 | VERIFIED | ok |
| H1 | A run begins when the operator starts a saved canvas. | packages/flow/src/app.tsx:25 (imports start); FLOW.md:30-33 | VERIFIED | ok |
| H2 | The canvas calls `start()` with the pipeline, the task, and a set of options. | packages/flow/src/server/engine.ts:439-445; packages/flow/src/app.tsx:25 | VERIFIED | ok |
| H3 | The defaults set the main limits: at most four cards run at once, a 30-minute turn wait, a five-minute question wait, three rate-limit retries, three uplift attempts, and three protocol re-requests. | packages/flow/src/server/engine.ts:247, 272, 292-296, 303, 439-455 | VERIFIED | ok |
| H4 | At most four cards run at once. | packages/flow/src/server/engine.ts:247, 449 | VERIFIED | ok |
| H5 | The wait for a card to finish a turn times out after 30 minutes. | packages/flow/src/server/engine.ts:295, 450, 1453 | VERIFIED | ok |
| H6 | A question left unanswered waits five minutes by default before the engine moves on. | packages/flow/src/server/engine.ts:296, 451; engine.ts:139-145 (docstring: rejecting lets the agent carry on) | VERIFIED | ok |
| H7 | A provider rate limit is retried in the same session up to three times, after waits of 20, 40, and 80 seconds. | packages/flow/src/server/engine.ts:292-294, 455, 1589-1624; FLOW.md:141-143 | VERIFIED | ok |
| H8 | Prompt uplift gets up to three attempts per task. | packages/flow/src/server/engine.ts:303, 1212 | VERIFIED | ok |
| H9 | After the third failed attempt the card ends, unless the operator chooses to send the original prompt. | packages/flow/src/server/engine.ts:1191-1213 | VERIFIED | ok |
| H10 | A malformed orchestrator control block is re-requested up to three times. | packages/flow/src/server/engine.ts:272; FLOW.md:270-271 | VERIFIED | ok |
| E1 | This scenario is invented to show the modules in order. | Scenario design | ILLUSTRATIVE | ok |
| E2 | It follows the shipped feature-build pipeline for a request to add a retry to an upload client. | .openflow/pipelines/feature-build.json:1-3 (pipeline); the upload-client task is invented | ILLUSTRATIVE | ok |
| E3 | The pipeline links three cards, planner to architect to coder. | .openflow/pipelines/feature-build.json:63-74 | VERIFIED | ok |
| E4 | The planner has no upstream card, so it runs first in its own layer. | packages/flow/src/server/engine.ts:1738 (no sources), 2738-2754 | VERIFIED | ok |
| E5 | Before it sends its prompt, the uplift planner rewrites the task into a spec, with up to three attempts. | packages/flow/src/server/engine.ts:1107 (stage calls upliftTask), 1116-1215 | VERIFIED | ok |
| E6 | The uplift planner is a local headless claude-ultrathink process, which the product starts once per card turn. | packages/flow/lib/uplift/index.ts:9-13, 43-45 | VERIFIED | ok |
| E7 | The prompt is built from the pipeline briefing, the role text, the task, and any upstream output. | packages/flow/src/graph/prompt.ts:87-112 | VERIFIED | ok |
| E8 | The planner has no upstream output. | Scenario condition; packages/flow/src/graph/prompt.ts:102-106 (sections without output are skipped) | ILLUSTRATIVE | ok |
| E9 | The text goes to the planner's omp session, and the engine waits up to 30 minutes for that session to go idle. | packages/flow/src/server/engine.ts:1402-1408 (text composed), 1453 (waitForIdle timeout) | VERIFIED | ok |
| E10 | The architect's prompt includes a section headed with the planner's role and card id. | packages/flow/src/graph/prompt.ts:102-110 | VERIFIED | ok |
| E11 | That section carries the planner's plan as text. | packages/flow/src/graph/prompt.ts:107 | VERIFIED | ok |
| E12 | Suppose the provider refuses a turn with a rate limit. | Scenario condition | ILLUSTRATIVE | ok |
| E13 | The same prompt returns to the same session after 20 seconds, and the engine retries up to three times, waiting 40 and then 80 seconds. | packages/flow/src/server/engine.ts:1589-1624 | VERIFIED | ok |
| E14 | The coder card has write, edit, and bash switched on. | .openflow/pipelines/feature-build.json:52-54 | VERIFIED | ok |
| E15 | It can change files, including through shell commands. | .openflow/pipelines/feature-build.json:52-54; packages/flow/src/server/engine.ts:256-263 (bash can write; not refused) | VERIFIED | ok |
| E16 | The shipped template's prompts also say "Do not use tools." | .openflow/pipelines/feature-build.json:9, 28, 47 | VERIFIED | ok |
| E17 | The coder's switches contradict that instruction. | .openflow/pipelines/feature-build.json:47, 52-54 | VERIFIED | ok (see D7) |
| E18 | This review records the mismatch and does not change the template. | This review (no edits to .openflow) | VERIFIED | ok |
| E19 | Each prompt, output, and timing is written to a run log in `.openflow/runs`. | packages/flow/README.md:1096; packages/flow/lib/store.ts:422-425 | VERIFIED | ok |
| I1 | Every operation described here is off-chain. | Search of packages/flow for chain and wallet terms: 0 matches; review of signing and ticket code | VERIFIED | ok |
| I2 | The code does not read or write a blockchain, and it makes no on-chain guarantee. | Same search: wallet, ethers, viem, ethereum, on-chain, blockchain, signMessage: 0 matches | VERIFIED | ok |
| I3 | The agent-swarm extension signs each assignment for a specialist with an Ed25519 key, a public-key signature scheme. | packages/flow/README.md:717-718 (documented; the signing code is in the external agent-swarm checkout, not read) | VERIFIED | ok |
| I4 | The swarm refuses to dispatch without that key. | packages/flow/README.md:717-718; packages/flow/lib/swarm/preflight.ts:137-143 | VERIFIED | ok |
| I5 | The signing runs inside the card's own omp process. | packages/flow/README.md:724-726 | VERIFIED | ok |
| I6 | [NEEDS CONFIRMATION: the signing call site lives in the external agent-swarm checkout, which this review did not read.] | Not in repository (SWARM_ROOT); packages/flow/README.md:706-715 | VERIFIED | NEEDS CONFIRMATION (owner: agent-swarm extension maintainer) |
| I7 | The terminal host issues a single-use ticket. | packages/flow/lib/terminal/policy.ts:51-53 (consumed by first attempt), 81-86 | VERIFIED | ok |
| I8 | It is a random nonce plus a keyed hash (HMAC-SHA256) over the session id and that nonce, keyed with a per-launch secret. | packages/flow/lib/terminal/policy.ts:67-68, 74-75; packages/flow/lib/terminal/index.ts:42-43, 66 | VERIFIED | ok |
| I9 | The host deletes a ticket before checking it, and it expires after a set time. | packages/flow/lib/terminal/policy.ts:82-87 | VERIFIED | ok |
| I10 | The code contains no step that asks a person to sign a message, a transaction, or a request with a personal key. | Same search as G7; review of all signing sites found (I3, I8) | VERIFIED | ok |
| I11 | Provider keys, which are environment variables named `*_API_KEY` for application programming interface (API) access, reach omp cards, because omp resolves model providers from the environment. | packages/flow/lib/omp/env.ts:9-10, 47, 62, 70 | VERIFIED | ok |
| I12 | The interactive terminal does not receive them. | packages/flow/lib/omp/env.ts:57, 73-75 | VERIFIED | ok |
| I13 | A card whose swarm is on receives the swarm signing key by value in its environment, and its shell tool can read it. | packages/flow/README.md:724-727; packages/flow/lib/omp/launch.ts:43-44, 124-126 | VERIFIED | ok |
| I14 | Setting the file-path variable instead passes only the path. | packages/flow/README.md:728-729 | VERIFIED | ok |
| I15 | In either case, the value is never placed in a command line or in a file the product writes. | packages/flow/README.md:729-730; packages/flow/lib/omp/launch.test.ts:304-308 | VERIFIED | ok |
| I16 | The uplift planner uses the operator's Claude command-line interface (CLI) login. | packages/flow/README.md:296-297 | VERIFIED | ok |
| I17 | Optional shared memory reads its credential from host settings or environment. | packages/flow/README.md:207-208, 214-215 | VERIFIED | ok |
| I18 | Pipelines, run logs, and custom roles are written inside the project folder, under `.openflow/`. | packages/flow/lib/store.ts:222-224, 422-425, 441-442; .openflow/pipelines/ present in repository | VERIFIED | ok |
| I19 | Writes use a temporary file and a rename, so a crash or full disk leaves the whole old file or the whole new one. | packages/flow/lib/store.ts:1157-1181 (writeAtomic) | VERIFIED | ok |
| I20 | Shared memory is optional. | packages/flow/README.md:207-208 (SUBSTRATE_URL unset by default) | VERIFIED | ok |
| I21 | When it is unreachable, the card runs without memory and says so. | packages/flow/src/server/engine.ts:1218-1220 | VERIFIED | ok |
| I22 | The request gate answers only requests addressed to localhost, 127.0.0.1, or [::1], unless the operator sets `FLOW_ALLOW_REMOTE=1`. | packages/flow/lib/host/gate.ts:102-110; packages/flow/README.md:158-159 | VERIFIED | ok |
| I23 | It also refuses cross-origin requests and requires request bodies in JSON format. | packages/flow/lib/host/gate.ts:111-133 | VERIFIED | ok |
| I24 | The gate does not authenticate local callers. | packages/flow/README.md:153-156 | VERIFIED | ok |
| I25 | The package README says nothing authenticates the caller, and the internal audit lists this as accepted debt. | packages/flow/README.md:153-156; .planning/v1.4.0-MILESTONE-AUDIT.md:185 | VERIFIED | ok |
| I26 | The internal audit lists these among its accepted items: the swarm key passed to swarm cards by value, provider keys reaching every card, project Model Context Protocol (MCP) servers that run commands, and a plaintext configuration file for MCP servers. | .planning/v1.4.0-MILESTONE-AUDIT.md:185 | VERIFIED | ok |
| I27 | Permissions default to automatic approval of each tool request. | README.md:210-212; packages/flow/src/server/engine.ts:448, 250-254 | VERIFIED | ok |
| I28 | Every decision is written to the run log. | README.md:211-212 | VERIFIED | ok |
| C1 | The 20 most recent commits are all dated 2026-10-19. | `git log -n 20 --date=short` in autonogrammer-ship (HEAD 107ee8106) | VERIFIED | ok |
| C2 | The package contains 107 test files. | `find packages/flow -name '*.test.*'` (excluding node_modules): 107 | VERIFIED | ok |
| C3 | The roadmap marks all seven phases of milestone v1.4.0 complete. | .planning/ROADMAP.md:17-23 | VERIFIED | ok |
| C4 | Pipeline, swarm, and orchestration modes, selected from one run entry point. | packages/flow/src/server/engine.ts:439-470 (start; modeOf; swarmShape; orchestrationShape) | VERIFIED | ok |
| C5 | Built-in roles for planner, architect, coder, reviewer, orchestrator, and synthesizer, plus a custom role slot. | packages/flow/src/graph/roles.ts:17-98 | VERIFIED | ok |
| C6 | Custom roles saved to the project's `.openflow/roles.json`. | packages/flow/src/graph/roles.ts:331-347, 138-156; packages/flow/lib/store.ts:441-471 | VERIFIED | ok |
| C7 | Prompt uplift with up to three attempts and an operator choice after a failure. | packages/flow/src/server/engine.ts:303, 1116-1215 | VERIFIED | ok |
| C8 | Separate retry budgets for rate limits and dropped connections. | packages/flow/src/server/engine.ts:1591-1598 | VERIFIED | ok |
| C9 | Spend, wall-clock, and stall caps for gauntlet runs. | packages/flow/src/graph/types.ts:488-511; packages/flow/src/server/engine.ts:2314-2362 | VERIFIED | ok |
| C10 | Verdict parsing for verified runs. | packages/flow/src/graph/verdict.ts:17-19; FLOW.md:297-299 | VERIFIED | ok |
| C11 | A loopback request gate. | packages/flow/lib/host/gate.ts:102-152 | VERIFIED | ok |
| C12 | The internal audit records tech_debt for the Omp engine milestone, with no blockers. | .planning/v1.4.0-MILESTONE-AUDIT.md:4, 60 | VERIFIED | ok |
| C13 | Two read routes have no browser consumer: `GET engine/sessions/active` and `GET uplift/:run/:node`. | .planning/v1.4.0-MILESTONE-AUDIT.md:168 | VERIFIED | ok |
| C14 | The accepted secret and permission items in the audit remain listed as accepted debt. | .planning/v1.4.0-MILESTONE-AUDIT.md:185 | VERIFIED | ok |
| C15 | The root README still describes the earlier engine, `opencode serve`. | README.md:11, 129, 205 | VERIFIED | ok (see D2) |
| C16 | The roadmap lists no work after phase 7. | .planning/ROADMAP.md:3-5, 107-134 | VERIFIED | ok |
| C17 | [NEEDS CONFIRMATION: the owner's plan for work after milestone v1.4.0.] | Not in repository | VERIFIED | NEEDS CONFIRMATION (owner: Autonogrammer product owner) |
| O1 | Each outcome below is a projection. | Page convention (Projected label) | PROJECTED | ok |
| O2 | This review measured none of them. | This review ran no timing, load, or cost measurement | VERIFIED | ok |
| O3 | A team could leave a long run going and still have it stop at a fixed spend cap or wall-clock limit. | Basis: packages/flow/src/graph/types.ts:488-511; packages/flow/src/server/engine.ts:2314-2362 | PROJECTED | ok |
| O4 | The gauntlet mode has coded spend, time, and stall caps. | packages/flow/src/graph/types.ts:488-511 | VERIFIED | ok |
| O5 | A reviewer could trace each agent decision after the fact. | Basis: packages/flow/README.md:1096; README.md:211-212 | PROJECTED | ok |
| O6 | Run logs keep prompts, outputs, and timings, and permission decisions are written to the same log. | packages/flow/README.md:1096; README.md:211-212 | VERIFIED | ok |
| O7 | Independent cards could finish sooner than the same cards in one long chain. | Basis: packages/flow/src/server/engine.ts:247, 2738-2754; no timing measured | PROJECTED | ok |
| O8 | Up to four cards run at once by default, and cards in one layer run together. | packages/flow/src/server/engine.ts:247, 2738-2754 | VERIFIED | ok |
| O9 | No timing was measured. | This review | VERIFIED | ok |
| F1 | The canvas host is a process on the operator's machine. | packages/flow/README.md:83-90 (run the canvas), 131-133 (localhost) | VERIFIED | ok |
| F2 | It starts one local omp process for each card session and drives it over a local protocol. | FLOW.md:30-31; packages/flow/lib/omp/rpc.ts:8 | VERIFIED | ok |
| F3 | Model requests go to the provider the operator configured. | README.md:196-202 (provider keys entered in the app); packages/flow/lib/omp/env.ts:9-10 | VERIFIED | ok |
| F4 | The request gate limits the canvas to loopback addresses by default. | packages/flow/lib/host/gate.ts:102-110; packages/flow/README.md:158-159 | VERIFIED | ok |
| F5 | No. | Answer to the blockchain question; supported by I1, I2, G7 | VERIFIED | ok |
| F6 | The code has no wallet, Ethereum, or on-chain library, and no step asks a person to sign with a personal key. | Search: 0 matches (see G7, I2); review (see I10) | VERIFIED | ok |
| F7 | Two things are cryptographically marked. | packages/flow/README.md:717-718; packages/flow/lib/terminal/policy.ts:67-68 | VERIFIED | ok |
| F8 | Swarm assignments are signed with an Ed25519 key the operator provides. | packages/flow/README.md:717-718 | VERIFIED | ok |
| F9 | Terminal tickets carry a keyed hash (HMAC) made from a secret created at launch. | packages/flow/lib/terminal/policy.ts:67-75; packages/flow/lib/terminal/index.ts:42-43, 66 | VERIFIED | ok |
| F10 | Both happen off-chain, on the operator's machine. | I1; packages/flow/README.md:717-730; packages/flow/lib/terminal/policy.ts (in-process) | VERIFIED | ok |
| F11 | The package README lists a login in the app's own profile as a requirement. | packages/flow/README.md:291-295 | VERIFIED | ok |
| F12 | The root README describes a free model tier that needs no key. | README.md:190-195 | VERIFIED | ok |
| F13 | It refers to the earlier engine. | README.md:11, 129, 191, 205 | VERIFIED | ok |
| F14 | [NEEDS CONFIRMATION: whether that free tier still works on the Omp engine.] | Not verified in this review; no free-tier path was traced in packages/flow | VERIFIED | NEEDS CONFIRMATION (owner: Autonogrammer engineering lead; see D3) |
| F15 | Confirm the current setup before you rely on either path. | Advice to the reader | VERIFIED | ok |
| F16 | Cards work in the project folder the operator selects. | README.md:163, 203-204; packages/flow/README.md:244-247 | VERIFIED | ok |
| F17 | Under the default permission mode, each tool request is approved automatically, including shell commands, and every decision is written to the run log. | README.md:210-212; packages/flow/src/server/engine.ts:250-254 (auto answers once to everything) | VERIFIED | ok |
| F18 | Operators should review the resulting changes with normal version control, because the agents work on real files. | README.md:163 ("they edit real files"); advice to the reader | VERIFIED | ok |
| N1 | To ask for a technical briefing or early access, use the contact page on this site. | site: app/contact/page.tsx (exists) | VERIFIED | ok (call to action) |
| N2 | This case study does not discuss commercial terms, and it stays unpublished until the owner signs off. | Page frontmatter published: false; owner sign-off per brief | VERIFIED | ok |
| SN1 | The source notes list each file this page cites. | Page Source notes section | VERIFIED | ok |
| SN2 | Paths marked `autonogrammer-ship` are relative to the Autonogrammer repository. The contact page is in the site repository. | Page Source notes section; site: app/contact/page.tsx | VERIFIED | ok |

## Table 2: discrepancies and naming

| id | claim | evidence | tag | status |
|---|---|---|---|---|
| D1 | Naming: the repository README title and first paragraph say OpenFlow; the flow package README title says OpenFlow; .planning/PROJECT.md heading reads "OpenFlow (autonogrammer)". The owner decision for this product is Autonogrammer. The repository directory is `autonogrammer-ship`. | README.md:1, 3; packages/flow/README.md:1; .planning/PROJECT.md:1; case-study brief | VERIFIED | NEEDS CONFIRMATION (owner: product owner decides whether the README and package name change; page uses Autonogrammer and mentions OpenFlow once) |
| D2 | Engine: the root README says the engine is `opencode serve`, while the code runs one omp process per card. A search of packages/flow/src and packages/flow/lib for `opencode serve` returned 0 matches. The remaining seven `opencode` references are migration code (packages/flow/src/graph/migrate.ts:2, 25, 94, 139, 205, 218-219). | README.md:11, 129, 191, 205; packages/flow/README.md:284-287; packages/flow/lib/omp/rpc.ts:8 | VERIFIED | NEEDS CONFIRMATION (owner: repository maintainers; root README appears stale) |
| D3 | Free tier: the root README says a free model tier needs no key; the flow package README lists a login in the app's profile as a requirement. | README.md:190-195; packages/flow/README.md:291-295 | VERIFIED | NEEDS CONFIRMATION (owner: Autonogrammer engineering lead) |
| D4 | Planning status: ROADMAP.md shows "Plans: TBD" for each phase and "1/0" plan counts in its progress table, while the phases are marked complete; STATE.md reports completion. | .planning/ROADMAP.md:38, 52, 65, 78, 91, 105, 119, 128-134; .planning/STATE.md:7-8 | VERIFIED | NEEDS CONFIRMATION (owner: repository maintainers) |
| D5 | Key decisions: .planning/PROJECT.md lists every key decision with outcome "— Pending" while the phases and STATE.md report completion. | .planning/PROJECT.md:59-68 | VERIFIED | NEEDS CONFIRMATION (owner: repository maintainers) |
| D6 | Milestone status: STATE.md and ROADMAP.md say complete; the audit status field reads tech_debt, not passed. The page reports tech_debt. | .planning/STATE.md:7-8; .planning/v1.4.0-MILESTONE-AUDIT.md:4 | VERIFIED | ok |
| D7 | Template: the feature-build prompts say "Do not use tools", while the coder card has write, edit, and bash switched on. | .openflow/pipelines/feature-build.json:9, 28, 47, 52-54 | VERIFIED | ok (logged; template not changed; owner may decide) |
| D8 | Brief specified "At a glance" as an H2. The page renders it as an H3 so the page has exactly ten H2 sections, as the brief requires. | Brief vs. page | VERIFIED | ok (deviation disclosed) |
| D9 | Site page content/case-studies/openflow.md (owned by the orchestrator) was not read; its product name may overlap with Autonogrammer. | site: content/case-studies/openflow.md (listed only) | VERIFIED | NEEDS CONFIRMATION (owner: orchestrator) |
