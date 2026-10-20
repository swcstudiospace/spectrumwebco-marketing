---
title: "Autonogrammer: a visual builder for multi-agent AI workflows that run on your machine"
product: "Autonogrammer"
summary: "Autonogrammer is a visual builder for multi-agent AI workflows. Operators draw role cards on a canvas, wire them into a pipeline, swarm, or orchestration, and run them on their own machine with their own provider keys."
problem: "Running several AI coding agents on one codebase raises questions about order, instructions, and records. Autonogrammer keeps those answers on a canvas that saves to the project and writes a run log for each run."
seoTitle: "Autonogrammer: local multi-agent AI workflows"
seoDescription: "Autonogrammer is a visual builder for multi-agent AI workflows. Draw role cards, wire a pipeline, and run the agents on your own machine with your own keys."
modified: "2026-10-19"
tags:
  - "multi-agent workflows"
  - "AI coding agents"
  - "visual builder"
  - "local-first"
sources:
  - title: "Repository README"
    path: "autonogrammer-ship, README.md"
  - title: "Flow package README"
    path: "autonogrammer-ship, packages/flow/README.md"
  - title: "Working rules (FLOW.md)"
    path: "autonogrammer-ship, FLOW.md"
  - title: "Run engine"
    path: "autonogrammer-ship, packages/flow/src/server/engine.ts"
  - title: "Role graph and custom roles"
    path: "autonogrammer-ship, packages/flow/src/graph/roles.ts"
  - title: "Prompt builders"
    path: "autonogrammer-ship, packages/flow/src/graph/prompt.ts"
  - title: "Request gate"
    path: "autonogrammer-ship, packages/flow/lib/host/gate.ts"
  - title: "Shipped feature-build pipeline"
    path: "autonogrammer-ship, .openflow/pipelines/feature-build.json"
faq:
  - q: "Does Autonogrammer run on my machine or on a hosted service?"
    a: "The canvas host is a process on the operator's machine. It starts one local omp process for each card session and drives it over a local protocol. Model requests go to the provider the operator configured. The request gate limits the canvas to loopback addresses by default."
  - q: "Does Autonogrammer use a blockchain or ask me to sign with a wallet?"
    a: "No. The code has no wallet, Ethereum, or on-chain library, and no step asks a person to sign with a personal key. Two things are cryptographically marked. Swarm assignments are signed with an Ed25519 key the operator provides. Terminal tickets carry a keyed hash (HMAC) made from a secret created at launch. Both happen off-chain, on the operator's machine."
  - q: "Do I need a paid API key to try it?"
    a: "The package README lists a login in the app's own profile as a requirement. The root README describes a free model tier that needs no key, but it refers to the earlier engine. [NEEDS CONFIRMATION: whether that free tier still works on the Omp engine.] Confirm the current setup before you rely on either path."
  - q: "Who is responsible for the files the agents change?"
    a: "Cards work in the project folder the operator selects. Under the default permission mode, each tool request is approved automatically, including shell commands, and every decision is written to the run log. Operators should review the resulting changes with normal version control, because the agents work on real files."
published: false
---

# Autonogrammer: a visual builder for multi-agent AI workflows that run on your machine

## What is Autonogrammer, and who is it for?

Autonogrammer is a visual builder for multi-agent AI workflows. It is for engineering teams that want several AI agents to work on one repository, on the operator's own machine, with their own provider keys. Operators draw role cards on a canvas, connect them, and run them in parallel.

## What problem does it solve?

### At a glance

- **Who it is for:** engineering teams that run several AI agents on one repository.
- **What runs:** role cards arranged as a pipeline, a swarm, or an orchestration. Each card is one local omp (Oh-My-Pi, an AI agent) session.
- **Where it runs:** on the operator's machine, behind a request gate that accepts loopback addresses (addresses that point at the same machine) by default.
- **What is signed:** swarm assignments, with an Ed25519 key the operator provides. Terminal tickets carry a keyed hash. No user signs anything.
- **Status:** the seven milestone phases are marked complete. The internal audit reports `tech_debt` with no blockers, which is not a clean pass.

Running several AI agents on one codebase raises three questions: which agent goes first, what each one is told, and where its output goes. Autonogrammer keeps those decisions on a canvas that saves to the project. Each run also writes a log of prompts, outputs, and timings.

The repository README calls the visual builder OpenFlow, and the package README uses the same name. This page uses the product name Autonogrammer, which the product owner chose for this case study.

## Why do existing approaches fall short?

The repository's working rules record the failure modes that shaped the design.

- **Peers that agree too quickly.** The swarm briefing tells every peer to disagree explicitly. The working rules say a measured failure in round two was every agent repeating the most confident peer.
- **Peers that overwrite each other.** Peers in one round share one working directory with no lock, so the later write wins silently. The validator warns when a swarm peer can write files.
- **Dispatch lost in prose.** A text-only dispatch protocol lost three ways in testing. The orchestrator therefore records its decision as a tool call first, and accepts a fenced block as a second channel.

Long unattended runs need hard limits. A gauntlet is an orchestration that repeats builder and critic rounds until the work meets a bar the operator wrote. It stops on a spend cap, a wall-clock cap, or a stall, whichever fires first. Every card also has a wait limit.

## The approach

Autonogrammer treats each card as one agent session. The canvas host starts one `omp --mode rpc-ui` process per card session. That process uses a remote procedure call (RPC) mode and exchanges JSON Lines (JSONL) over standard input and output. The product adds no agent loop of its own, so each card has the tools and model providers that omp provides.

Around every card, the product adds prompt uplift, which rewrites the task into a spec before it runs. It also adds shared memory across cards and optional agent-swarm delegation.

Three modes share the same per-card turn and differ only in scheduling. A pipeline runs cards in dependency layers. A swarm runs peers in rounds, then a synthesizer decides. An orchestration runs a tree in which a parent card dispatches work to cards it can see.

The package README states that no other package in the repository is modified, which keeps upstream merges clean. Saved pipelines and roles stay in the project folder, not in a hosted store.

## How does it work?

A run begins when the operator starts a saved canvas. The canvas calls `start()` with the pipeline, the task, and a set of options. The defaults set the main limits:

- At most four cards run at once.
- The wait for a card to finish a turn times out after 30 minutes.
- A question left unanswered waits five minutes by default before the engine moves on.
- A provider rate limit is retried in the same session up to three times, after waits of 20, 40, and 80 seconds.
- Prompt uplift gets up to three attempts per task. After the third failed attempt the card ends, unless the operator chooses to send the original prompt.
- A malformed orchestrator control block is re-requested up to three times.

### Example workflow (illustrative scenario)

This scenario is invented to show the modules in order. It follows the shipped feature-build pipeline for a request to add a retry to an upload client.

1. **Planner.** The pipeline links three cards, planner to architect to coder. The planner has no upstream card, so it runs first in its own layer. Before it sends its prompt, the uplift planner rewrites the task into a spec, with up to three attempts. The uplift planner is a local headless claude-ultrathink process, which the product starts once per card turn.
2. **Prompt.** The prompt is built from the pipeline briefing, the role text, the task, and any upstream output. The planner has no upstream output. The text goes to the planner's omp session, and the engine waits up to 30 minutes for that session to go idle.
3. **Architect.** The architect's prompt includes a section headed with the planner's role and card id. That section carries the planner's plan as text.
4. **Rate limit.** Suppose the provider refuses a turn with a rate limit. The same prompt returns to the same session after 20 seconds, and the engine retries up to three times, waiting 40 and then 80 seconds.
5. **Coder.** The coder card has write, edit, and bash switched on. It can change files, including through shell commands. The shipped template's prompts also say "Do not use tools." The coder's switches contradict that instruction. This review records the mismatch and does not change the template.
6. **Record.** Each prompt, output, and timing is written to a run log in `.openflow/runs`.

## What is the integration and security posture?

This section separates what is signed, what uses keys the operator holds, and what stays on the machine. Every operation described here is off-chain. The code does not read or write a blockchain, and it makes no on-chain assurance.

**What is signed.**

- Swarm assignments. The agent-swarm extension signs each assignment for a specialist with an Ed25519 key, a public-key signature scheme. The swarm refuses to dispatch without that key. The signing runs inside the card's own omp process. [NEEDS CONFIRMATION: the signing call site lives in the external agent-swarm checkout, which this review did not read.]
- Terminal tickets. The terminal host issues a single-use ticket. It is a random nonce plus a keyed hash (HMAC-SHA256) over the session id and that nonce, keyed with a per-launch secret. The host deletes a ticket before checking it, and it expires after a set time.
- No user signature. The code contains no step that asks a person to sign a message, a transaction, or a request with a personal key.

**What uses keys the operator holds.**

- Provider keys, which are environment variables named `*_API_KEY` for application programming interface (API) access. They reach omp cards, because omp resolves model providers from the environment. The interactive terminal does not receive them.
- The swarm signing key. A card whose swarm is on receives the key by value in its environment, and its shell tool can read it. Setting the file-path variable instead passes only the path. In either case, the value is never placed in a command line or in a file the product writes.
- Planner and memory credentials. The uplift planner uses the operator's Claude command-line interface (CLI) login. Optional shared memory reads its credential from host settings or environment.

**What stays on the machine.**

- Pipelines, run logs, and custom roles are written inside the project folder, under `.openflow/`.
- Writes use a temporary file and a rename, so a crash or full disk leaves the whole old file or the whole new one.
- Shared memory is optional. When it is unreachable, the card runs without memory and says so.

**Who can reach the canvas.**

- The request gate answers only requests addressed to localhost, 127.0.0.1, or [::1], unless the operator sets `FLOW_ALLOW_REMOTE=1`. It also refuses cross-origin requests and requires request bodies in JSON format.
- The gate does not authenticate local callers. The package README says nothing authenticates the caller, and the internal audit lists this as accepted debt.
- Permissions default to automatic approval of each tool request. Every decision is written to the run log.

**Accepted risks.** The internal audit lists these among its accepted items: the swarm key passed to swarm cards by value, provider keys reaching every card, project Model Context Protocol (MCP) servers that run commands, and a plaintext configuration file for MCP servers.

## What is the current status?

The repository's history and tests give these maturity signals. The 20 most recent commits are all dated 2026-10-19. The package contains 107 test files. The roadmap marks all seven phases of milestone v1.4.0 complete.

### Implemented

- Pipeline, swarm, and orchestration modes, selected from one run entry point.
- Built-in roles for planner, architect, coder, reviewer, orchestrator, and synthesizer, plus a custom role slot.
- Custom roles saved to the project's `.openflow/roles.json`.
- Prompt uplift with up to three attempts and an operator choice after a failure.
- Separate retry budgets for rate limits and dropped connections.
- Spend, wall-clock, and stall caps for gauntlet runs.
- Verdict parsing for verified runs.
- A loopback request gate.

### In progress

- Milestone close-out: the internal audit records `tech_debt`, with no blockers, for the Omp engine milestone.
- Two read routes have no browser consumer: `GET engine/sessions/active` and `GET uplift/:run/:node`.
- The accepted secret and permission items in the audit remain listed as accepted debt.
- The root README still describes the earlier engine, `opencode serve`.

### Planned

- The roadmap lists no work after phase 7.
- [NEEDS CONFIRMATION: the owner's plan for work after milestone v1.4.0.]

## What outcomes are intended?

Each outcome below is a projection. This review measured none of them.

- **Projected:** a team could leave a long run going and still have it stop at a fixed spend cap or wall-clock limit. Basis: the gauntlet mode has coded spend, time, and stall caps.
- **Projected:** a reviewer could trace each agent decision after the fact. Basis: run logs keep prompts, outputs, and timings, and permission decisions are written to the same log.
- **Projected:** independent cards could finish sooner than the same cards in one long chain. Basis: up to four cards run at once by default, and cards in one layer run together. No timing was measured.

## Frequently asked questions

### Does Autonogrammer run on my machine or on a hosted service?

The canvas host is a process on the operator's machine. It starts one local omp process for each card session and drives it over a local protocol. Model requests go to the provider the operator configured. The request gate limits the canvas to loopback addresses by default.

### Does Autonogrammer use a blockchain or ask me to sign with a wallet?

No. The code has no wallet, Ethereum, or on-chain library, and no step asks a person to sign with a personal key. Two things are cryptographically marked. Swarm assignments are signed with an Ed25519 key the operator provides. Terminal tickets carry a keyed hash (HMAC) made from a secret created at launch. Both happen off-chain, on the operator's machine.

### Do I need a paid API key to try it?

The package README lists a login in the app's own profile as a requirement. The root README describes a free model tier that needs no key, but it refers to the earlier engine. [NEEDS CONFIRMATION: whether that free tier still works on the Omp engine.] Confirm the current setup before you rely on either path.

### Who is responsible for the files the agents change?

Cards work in the project folder the operator selects. Under the default permission mode, each tool request is approved automatically, including shell commands, and every decision is written to the run log. Operators should review the resulting changes with normal version control, because the agents work on real files.

## What is the next step?

To ask for a technical briefing or early access, use the contact page on this site. This case study does not discuss commercial terms, and it stays unpublished until the owner signs off.

## Source notes

Paths marked `autonogrammer-ship` are relative to the Autonogrammer repository. The contact page is in the site repository.

- autonogrammer-ship, README.md
- autonogrammer-ship, packages/flow/README.md
- autonogrammer-ship, FLOW.md
- autonogrammer-ship, packages/flow/src/server/engine.ts
- autonogrammer-ship, packages/flow/src/graph/roles.ts
- autonogrammer-ship, packages/flow/src/graph/prompt.ts
- autonogrammer-ship, packages/flow/src/graph/types.ts
- autonogrammer-ship, packages/flow/src/graph/verdict.ts
- autonogrammer-ship, packages/flow/src/app.tsx
- autonogrammer-ship, packages/flow/lib/store.ts
- autonogrammer-ship, packages/flow/lib/host/gate.ts
- autonogrammer-ship, packages/flow/lib/omp/env.ts
- autonogrammer-ship, packages/flow/lib/omp/launch.ts
- autonogrammer-ship, packages/flow/lib/omp/rpc.ts
- autonogrammer-ship, packages/flow/lib/swarm/preflight.ts
- autonogrammer-ship, packages/flow/lib/terminal/index.ts
- autonogrammer-ship, packages/flow/lib/terminal/policy.ts
- autonogrammer-ship, packages/flow/lib/uplift/index.ts
- autonogrammer-ship, .openflow/pipelines/feature-build.json
- autonogrammer-ship, .planning/ROADMAP.md
- autonogrammer-ship, .planning/STATE.md
- autonogrammer-ship, .planning/v1.4.0-MILESTONE-AUDIT.md
- spectrumwebco-marketing, app/contact/page.tsx
