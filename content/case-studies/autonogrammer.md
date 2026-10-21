---
title: "Autonogrammer: a visual builder for multi-agent AI workflows that run on your machine"
product: "Autonogrammer"
summary: "Autonogrammer is a visual builder for multi-agent AI workflows. Operators draw role cards on a canvas, wire them into a pipeline, swarm, or orchestration, and run them on their own machine with their own provider keys."
problem: "Running several AI coding agents on one codebase raises questions about order, instructions, and records. Autonogrammer keeps those answers on a canvas that saves to the project and writes a run log for each run."
seoTitle: "Autonogrammer: local multi-agent AI workflows"
seoDescription: "Autonogrammer is a visual builder for multi-agent AI workflows. Draw role cards, wire a pipeline, and run the agents on your own machine with your own keys."
modified: "2026-10-19"
published_on: "2026-10-19"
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
    a: "The Omp engine in Autonogrammer uses the provider credentials the operator configures in the app profile. A free model tier may be available depending on the provider; confirm against the current Omp engine README before assuming no key is required."
  - q: "Does Autonogrammer have a free tier on the Omp engine?"
    a: "The root README mentions a free model tier that needs no key, but it refers to the earlier opencode serve engine. The current Omp engine requires a login in the app's profile. Confirm whether the free tier still applies on the Omp engine you ship."
  - q: "Who is responsible for the files the agents change?"
    a: "Cards work in the project folder the operator selects. Under the default permission mode, each tool request is approved automatically, including shell commands, and every decision is written to the run log. Operators should review the resulting changes with normal version control, because the agents work on real files."
published: true
---

# Autonogrammer: a visual builder for multi-agent AI workflows that run on your machine

## What is Autonogrammer, and who is it for?

Autonogrammer is a visual builder for multi-agent AI workflows. It is for engineering teams that want several AI agents to work on one repository, on the o
… omitted 11633 chars …
s. Terminal tickets carry a keyed hash (HMAC) made from a secret created at launch. Both happen off-chain, on the operator's machine.

### Do I need a paid API key to try it?

The package README lists a login in the app's own profile as a requirement. The root README describes a free model tier that needs no key, but it refers to the earlier engine. We have not confirmed whether the free tier still works on the current engine. Confirm the current setup before you rely on either path.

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
