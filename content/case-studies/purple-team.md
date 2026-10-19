---
title: "Purple Team: authorized multi-agent security testing with an existing coding agent"
product: "Purple Team"
summary: "Purple Team is a multi-agent offensive-security framework for authorized testing. It runs a recon, exploit, and report kill chain driven by an AI coding agent the operator is already signed into, from a browser War Room or the CLI."
problem: "Offensive security work sits behind years of practice and expensive tooling. Purple Team is designed to put authorized bug-hunting within reach of people who have not had that access."
seoTitle: "Purple Team: authorized AI-agent security testing"
seoDescription: "Purple Team is an offensive-security framework for authorized testing. A connected local AI coding agent drives recon, exploit and report."
modified: "2026-10-19"
tags:
  - "offensive security"
  - "authorized testing"
  - "multi-agent"
  - "AI coding agents"
sources:
  - title: "Purple Team README"
    path: "swcstudiospace/purple-team, README.md"
  - title: "Purple Team SECURITY.md"
    path: "swcstudiospace/purple-team, SECURITY.md"
faq:
  - q: "Does Purple Team need its own API key?"
    a: "The README's quick start is keyless. After you connect a local agent in Settings (Claude Code, Codex, Hermes, OpenCode, or Oh My Pi), no key is required for the mission engine. You can instead set a provider key and skip the connect step."
  - q: "Can it run without a hosted model?"
    a: "Yes. The README describes running fully offline on a local model. It defaults to Ollama and can point at any OpenAI-compatible server, such as LM Studio, vLLM, or llama.cpp."
  - q: "Can Purple Team be pointed at any target?"
    a: "No. The README says to point it only at systems you own or have explicit, written permission to test, and SECURITY.md asks for explicit written authorization from the system owner before use."
published: true
---

## The problem

Offensive security work, in the README's account, sits behind years of practice and expensive tooling. Purple Team's stated bet is that a coordinated agent swarm can put real bug-hunting within reach of people who have never had that access, across web apps, CTFs, smart contracts, source code, and embedded or robotics open-source projects. The README says its status sections separate what already works from what is still a bet.

## How it works

The README introduces Purple Team as "a multi-agent offensive-security framework, built to turn the AI coding agent you already run into a zero-day hunter." Pointed at an authorized target, the kill chain runs as recon → exploit → report. It runs from a browser War Room or from the CLI, and it is driven by the agent the operator is already signed into: Claude Code, Codex, Hermes, OpenCode, or Oh My Pi. The README describes the keyless path as "No new API keys, no cloud tenant, no second bill," and describes the connected agent as the brain, with Purple Team as the framework bolted around it.

In the War Room, the operator opens **Settings**, connects a local agent, and describes a target to **Op Admiral** in plain English before launching. The README states that the agent connected this way is the brain and that no key is required.

The README's architecture diagram places Mission Control, a Target Model, and an Arsenal of tools around an agent cell of eight operators: Recon, Scanner, Exploiter, Infiltrator, Exfiltrator, Ghost, Coordinator, and Analyst. Below the cell it lists an Evidence Vault, a Credential Store, and a Findings Ledger, above an OPSEC layer, a comms channel, and an LLM backbone. The operator table maps each operator to a MITRE ATT&CK tactic and a function:

- **Recon** covers OSINT, network discovery, and asset enumeration.
- **Scanner** covers vulnerability scanning and service fingerprinting.
- **Exploiter** covers exploitation and payload delivery.
- **Infiltrator** covers post-exploitation and privilege escalation.
- **Exfiltrator** covers data extraction and credential harvesting.
- **Ghost** covers persistence, stealth, and cleanup.
- **Coordinator** covers mission control and orchestration.
- **Analyst** covers pattern analysis and reporting.

The Arsenal is the tool layer. Built-in tools are available by default, and an opt-in full set adds adapters. The README says the dangerous and catalog-only drivers, such as metasploit, hydra, pacu, and frida, sit "behind narrow approved paths rather than generic execution."

## Operational flow

1. **Confirm written permission for each target.** The README says to point Purple Team "only at systems you own or have explicit, written permission to test." SECURITY.md asks the operator to obtain explicit written authorization from the system owner and to define clear scope and rules of engagement.
2. **Connect a local agent or set a provider key.** In **Settings**, connect Claude Code, Codex, Hermes, OpenCode, or Oh My Pi. Alternatively, set `OPENROUTER_API_KEY`, `VENICE_API_KEY`, `ANTHROPIC_API_KEY`, or `OPENAI_API_KEY` and skip the connect step.
3. **Describe the target and launch.** Describe the target to Op Admiral in plain English and launch. The README states the kill chain can be run from a browser War Room or from the CLI.
4. **Recon.** The recon engine "drives nmap / DNS / HTTP / fingerprinting; every finding traces to real tool output."
5. **Exploit and post-exploitation.** Exploiter, Infiltrator, Exfiltrator, and Ghost run the same tool-backed ReAct loop as recon. The README states that coordinated swarm exploitation across these operators is not yet proven.
6. **Scope check during the run.** Once a mission target is set, built-in networked tools refuse off-scope public hosts and report `SCOPE DENIED`. The README says this containment is on by default and that the refusal does not apply to the target and its subdomains, or to loopback and private addresses.
7. **Report.** The Analyst operator covers pattern analysis and reporting. The README says the coordinated-disclosure pipeline produces drafts only, and a human sends them.
8. **Record results in the Findings Ledger.** Each discovered mission finding is mirrored into a persistent findings ledger. Mirroring deduplicates by title and target, so a finding re-emitted across ticks updates in place. Read-only API views, such as blue coverage gaps and hardening plans, read from the stored ledger.

## Agents and models

The keyless path works with five local agents named in the README: Claude Code, Codex, Hermes, OpenCode, and Oh My Pi. Slow local agents can be given more time through `T3MP3ST_LOCAL_AGENT_TIMEOUT_MS` for each CLI call, `T3MP3ST_TASK_TIMEOUT_MS` for mission tasks, and `T3MP3ST_GENERAL_TIMEOUT_MS` for planning requests, all in milliseconds.

Claude Code session reuse is disabled by default. The README gives the reason: a resumed session "may retain provider-side context and ambient tool authority outside the Arsenal receipt boundary." An operator who trusts the local Claude Code configuration can set `T3MP3ST_TRUST_CLAUDE_SESSION=1`. The README adds that this choice "must not be treated as an Arsenal-enforced sandbox."

Hosted providers use keys. The README lists OpenRouter, Venice, Anthropic, and OpenAI keys, and also names `XAI_API_KEY` for Grok Build (`grok-build-0.1`) and `NOVITA_API_KEY` for Novita AI. The README describes Novita as an opt-in third-party hosted provider: requests send the selected model id, prompts and context, generated output, and request metadata to Novita. It advises reviewing Novita's privacy policy and terms before sending sensitive target data, and states that Purple Team does not claim independent assurance for sensitive workloads.

For a fully offline run, the README says to use your own model. It defaults to Ollama and can point at any OpenAI-compatible server, such as LM Studio, vLLM, or llama.cpp. After `npm run build` from a git clone, the README's setup is `npx tempest`, then "Change default provider," then local. The README says tool-calling is driven over text, so the Arsenal runs even on models without native function-calling.

## Coverage and status

The table below repeats the status words from the README's "What ships today" table. The README's "Coverage by domain" table uses its own labels, and this page does not merge the two. Benchmark results are not repeated here.

| Component | Status |
|---|---|
| Recon engine | Stable |
| Mission engine, War Room, and Op Admiral | Stable, keyless through a connected local agent |
| Arsenal, MCP server, and HTTP API | Stable |
| Egress-scope containment | Stable, on by default |
| Coordinated-disclosure pipeline | Stable, drafts only |
| White-box source analysis | Experimental |
| DeFi (Damn Vulnerable DeFi) | Experimental, reproduces known exploit classes |
| Exploiter, Infiltrator, Exfiltrator, Ghost | Experimental |
| Advanced modules (cloud, persistence, swarm, cognition) | Planned, interface-only |
| Self-improvement loop | Research |

The README's "Coverage by domain" table lists the following:

| Domain | Status |
|---|---|
| Network / Infra | Recon: Stable (live nmap, DNS and HTTP engine). Lateral and privilege escalation: Experimental. |
| Blockchain, smart contracts | Reproduction only, not novel discovery |
| Cloud | In development |
| Mobile | In development |
| Identity / AD | In development |
| Binary / RE | In development, needs specialized tooling |

On the swarm, the README is direct: "The engine is real; the swarm is the part still earning its stripes." Each downstream operator runs the same tool-backed loop as recon, but the README says end-to-end swarm exploitation is unbenchmarked and still unreliable.

## Authorized use

The README opens its authorized-use section by describing Purple Team as "an **offensive** security tool, built for **authorized** testing, research, and education." It says to point the tool "only" at systems you own or have explicit, written permission to test, and it places responsibility on the operator: "you alone are responsible for how you use this software and for staying inside the law and your rules of engagement." The software is provided "as-is under the MIT license, with no warranty and no liability" for any damage, loss, or misuse.

SECURITY.md describes Purple Team as designed for "authorized penetration testing and red team operations only." Before use, it asks the operator to obtain explicit written authorization from the system owner, define clear scope and rules of engagement, ensure compliance with applicable laws and regulations, and document all testing activities. It also states the following:

- Test only against authorized targets, and never exceed authorized scope.
- Use test or dummy data for demonstrations, and do not exfiltrate real sensitive data.
- SECURITY.md points to `docs/SCOPE_AND_AUTHORIZATION.md` as the working model for the API and UI. The file describes human intent, scope receipts, tool gates, evidence, findings, retests, and accepted memory.
