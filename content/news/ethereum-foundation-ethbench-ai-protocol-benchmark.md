---
title: "Ethereum Foundation launches EthBench to test how well AI coding agents handle protocol changes"
seo_title: "Ethereum Foundation launches EthBench for AI agents"
summary: "The Ethereum Foundation has released EthBench, a benchmark that measures how well AI coding agents implement new Ethereum protocol specifications in clients. It tested 17 models across five clients on 195 custom specifications, and GPT-6.3 Astra leads the EthBench Index at 68.5, just ahead of Claude Fable 5.2 at 67.1."
date: 2026-12-24T08:15:00+11:00
category: Web3
image: /news/ethereum-foundation-ethbench-ai-protocol-benchmark.png
image_alt: "EthBench logo, a pixel-art robot head beside the EthBench wordmark on a teal background"
image_credit: "Ethereum Foundation, EthBench announcement"
tags: ["Ethereum", "Benchmarks", "AI Agents", "Coding Agents", "Ethereum Foundation"]
sources:
  - title: "EthBench: how well does AI understand Ethereum? (Ethereum Foundation Blog)"
    url: https://blog.ethereum.org/2026/12/23/ethbench
  - title: "EthBench leaderboard and results data (Ethereum Foundation)"
    url: https://ethbench.ai/
  - title: "EthBench results snapshot (ethbench.ai data)"
    url: https://ethbench.ai/data/results.json
faq:
  - q: "What is EthBench?"
    a: "A research benchmark from the Ethereum Foundation, released on 23 December 2026, designed to measure how well AI systems understand Ethereum. The first suite measures how well coding agents implement new Ethereum protocol specifications in clients."
  - q: "What did EthBench test?"
    a: "The Ethereum Foundation says it tested 17 widely used models across five major execution and consensus clients, Geth, Reth, Nethermind, Prysm and Lighthouse, on 195 custom protocol specifications. The tasks cover execution, consensus and cross-layer changes across three difficulty tiers: 75 Small, 75 Medium and 45 Large tasks."
  - q: "Which model leads EthBench?"
    a: "On the EthBench Index published at ethbench.ai, GPT-6.3 Astra leads at 68.5, followed by Claude Fable 5.2 at 67.1, GPT-6.2 Astra at 62.8 and Gemini 4 Carbon at 62.6. No model solved every task."
  - q: "Why does EthBench use custom specifications?"
    a: "The Ethereum Foundation says historical EIPs and client pull requests are already in model training data, so testing models on past forks mostly measures recall. Each task instead specifies a custom BenchFork upgrade, and 51,612 hidden verification checks stay private to prevent contamination."
  - q: "When is a task counted as solved?"
    a: "Only when the build, the client's own tests and every hidden test across every component pass. The Index scores every supported Medium task with a weight of 1 and every Large task with a weight of 2, while Small tasks carry zero weight in the Index."
---

The Ethereum Foundation has released EthBench, which it describes as "a research benchmark designed to measure how well AI systems understand Ethereum"[[1]](https://blog.ethereum.org/2026/12/23/ethbench). The announcement, posted by Giulio Rebuffo of the foundation's EF x AI team on 23 December 2026, says the initial suite "measures how well coding agents implement new Ethereum protocol specifications in clients"[[1]](https://blog.ethereum.org/2026/12/23/ethbench).

## What was tested

The foundation says it tested 17 widely used models across five major execution and consensus clients: Geth, Reth, Nethermind, Prysm and Lighthouse[[1]](https://blog.ethereum.org/2026/12/23/ethbench). The models faced 195 custom protocol specifications covering execution, consensus and cross-layer changes, split into three difficulty tiers of 75 Small, 75 Medium and 45 Large tasks[[1]](https://blog.ethereum.org/2026/12/23/ethbench).

## Why the tasks are custom

The foundation argues that historical EIPs and client pull requests are already in model training data, so testing models on past forks mostly measures recall[[1]](https://blog.ethereum.org/2026/12/23/ethbench). Every task instead specifies a custom BenchFork upgrade that activates after the current baseline forks, spanning both synthetic changes and unshipped roadmap proposals that are not present in production clients[[1]](https://blog.ethereum.org/2026/12/23/ethbench). Clients start from pinned upstream commits with no-op fork scaffolds pre-applied, so agents spend their time on protocol logic rather than fork boilerplate[[1]](https://blog.ethereum.org/2026/12/23/ethbench).

Task statements and client scaffolds are public[[1]](https://blog.ethereum.org/2026/12/23/ethbench). The verification fixtures, 51,612 hidden checks spanning state transitions, Hive vectors, Engine API pairing, RPC, differential fuzzing, performance, and adversarial and multi-node tests, stay private to prevent contamination[[1]](https://blog.ethereum.org/2026/12/23/ethbench).

## How scoring works

A task is solved only when the build, the client's own tests and every hidden test across every component pass[[1]](https://blog.ethereum.org/2026/12/23/ethbench). The EthBench Index scores every supported Medium task with a weight of 1 and every Large task with a weight of 2[[1]](https://blog.ethereum.org/2026/12/23/ethbench). Small tasks carry zero weight in the Index, but they are used alongside Medium and Large runs in a statistical model that estimates unrun pairs[[1]](https://blog.ethereum.org/2026/12/23/ethbench). All leaderboard runs are zero-hint, and all models ran at medium effort[[1]](https://blog.ethereum.org/2026/12/23/ethbench).

## The leaderboard

The results published at ethbench.ai put OpenAI's GPT-6.3 Astra first on the Index at 68.5, narrowly ahead of Anthropic's Claude Fable 5.2 at 67.1[[2]](https://ethbench.ai/)[[3]](https://ethbench.ai/data/results.json). No model solved every task.

| Rank | Model | EthBench Index |
| --- | --- | --- |
| 1 | GPT-6.3 Astra | 68.5 |
| 2 | Claude Fable 5.2 | 67.1 |
| 3 | GPT-6.2 Astra | 62.8 |
| 4 | Gemini 4 Carbon | 62.6 |
| 5 | GPT-6.2 Sol | 56.4 |
| 6 | Claude Opus 5.5 | 55.3 |
| 7 | Gemini 4 Neon | 44.3 |
| 8 | DeepSeek V4.1 Flash (v1214) | 38.5 |
| 9 | Claude Sonnet 5.5 | 37.0 |
| 10 | Ergo | 26.8 |

The remaining seven models score between 23.2 for DeepSeek V4.1 Flash and 6.1 for GPT-6 Luna[[3]](https://ethbench.ai/data/results.json). Gemini 4 Carbon and Gemini 4 Neon have some estimated cells, and the leaderboard shows a 90% interval for them: 60.1 to 64.9 for Gemini 4 Carbon and 42.1 to 46.3 for Gemini 4 Neon[[3]](https://ethbench.ai/data/results.json).

## What comes next

The foundation calls this release a first step, saying client implementations are only one slice of Ethereum engineering[[1]](https://blog.ethereum.org/2026/12/23/ethbench). It says the platform is built to expand across the stack into formal verification, protocol security, post-quantum cryptography, general Ethereum knowledge and beyond, "tracking capability rather than recall"[[1]](https://blog.ethereum.org/2026/12/23/ethbench).

The foundation frames EthBench as one part of a broader set of projects it is building "in the AI age", alongside public autoresearch, confidential and unlinkable inference, and open models[[1]](https://blog.ethereum.org/2026/12/23/ethbench). The EthBench site lists the task specifications under CC0 1.0[[2]](https://ethbench.ai/).

## Why it matters

Protocol changes to Ethereum are implemented independently by several client teams, and mistakes can split the network. A benchmark that asks agents to implement new specifications and checks the result against hidden tests gives client developers and AI labs a shared measure of whether coding agents can be trusted with that work. The early results suggest the strongest models can handle much of it, with the top two above 67, while smaller and older models trail far behind[[3]](https://ethbench.ai/data/results.json).
