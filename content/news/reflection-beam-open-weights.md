---
title: "Reflection releases Beam, a 501B Apache 2.0 model for coding agents"
summary: "Reflection has published the weights for Beam, a 501B-parameter mixture-of-experts model with 23B active and a 1M-token context, under the Apache 2.0 licence. It ships with an open-source agent harness, day-one support in vLLM and SGLang, and availability on more than 20 clouds and inference providers."
date: 2026-10-19T08:00:00+11:00
category: SI
tags: ["Reflection", "Beam", "Open weights", "Agents"]
image:
  src: https://cdn.sanity.io/images/sp40emik/production/37175c28e561d381092b671c59496c17b6f134e2-5424x3048.png?w=1600
  alt: "Reflection's Beam launch artwork, a series of dark green dotted and solid circles growing in size from a single point on a cream background"
  credit: "Reflection, official announcement artwork, used with attribution"
  href: https://reflection.ai/blog/beam-is-available
  width: 1600
  height: 899
sources:
  - title: "Beam is now available (Reflection)"
    url: https://reflection.ai/blog/beam-is-available
  - title: "Welcome Beam: a 501B open model you can own, customize, and scale (Hugging Face)"
    url: https://huggingface.co/blog/reflection-beam
  - title: "Introducing Beam: Reflection's 501B open-weight model (Reflection)"
    url: https://www.reflection.ai/blog/introducing-beam
faq:
  - q: "What is Beam?"
    a: "Beam is Reflection's first open-weight model. It is a sparse mixture-of-experts model with 501 billion total parameters and 23 billion active per token, built for coding, reasoning and agent work. It takes text only and supports a 1 million token context window."
  - q: "When were Beam's weights released, and under what licence?"
    a: "Reflection announced Beam on 5 October 2026 and released the weights on Hugging Face on 16 October 2026 (US time). They are under the Apache 2.0 licence, which allows commercial use and modification."
  - q: "What hardware does Beam need?"
    a: "All 256 experts stay in memory, so you need room for the full 501B model. Hugging Face says the BF16 checkpoint is about 1 TB and the NVFP4 checkpoint about 280 GB. It suggests four B200 GPUs for comfortable serving, and shows the NVFP4 build on four B300s and the BF16 build across two 8x H200 nodes with vLLM."
  - q: "Where can I use Beam without self-hosting?"
    a: "Reflection's own API at platform.reflection.ai is in public beta and free to start. Beam is also available through partners including Amazon Web Services, Google Cloud, Microsoft Foundry, Cloudflare, Databricks, Fireworks AI, Together AI, OpenRouter, Ollama, LM Studio and Vercel, and Dell and HPE offer it for on-premises and air-gapped setups."
  - q: "What is Mirror CLI?"
    a: "Mirror is Reflection's open-source coding agent harness, which Beam was trained alongside. It runs from a terminal, supports resumable conversations, parallel agents in separate worktrees, skills, MCP connections and Python extensions, and uses a Rust agent core with a Python frontend. Beam has also been tested with Pi, OpenCode and Hermes."
  - q: "How good is Beam at coding?"
    a: "Reflection reports 80.9 on SWE-bench Verified and 80.1 on Terminal Bench 2.1. Its own table also shows Kimi K3 and DeepSeek V4.1 Flash ahead on DeepSWE v1.1 and Terminal Bench 2.1, and Reflection says Beam's advantage is efficiency rather than raw capability. These are Reflection's figures, so test it on your own work."
---
Reflection has released the weights for Beam, its first open-weight model, on Hugging Face under the Apache 2.0 licence[[1]](https://reflection.ai/blog/beam-is-available). Beam is a sparse mixture-of-experts model with 501 billion total parameters and 23 billion active per token, built for coding, reasoning and long-running agent work, with a 1 million token context window[[1]](https://reflection.ai/blog/beam-is-available)[[2]](https://huggingface.co/blog/reflection-beam).

## Built with a lot of reinforcement learning

Reflection pretrained Beam on 23.8 trillion tokens, then ran more than 100 million reinforcement learning rollouts on 10,500 NVIDIA GB300 GPUs over four weeks[[3]](https://www.reflection.ai/blog/introducing-beam). Training and grading used about 1.3 billion sandboxes, and Reflection says capabilities were still climbing as it added compute[[3]](https://www.reflection.ai/blog/introducing-beam). The model is text only and has 52 layers with 256 experts, eight of which run for each token[[2]](https://huggingface.co/blog/reflection-beam).

## How it scores, by Reflection's numbers

Reflection reports 80.9 on SWE-bench Verified, 80.1 on Terminal Bench 2.1 and 90.5 on GPQA Diamond[[3]](https://www.reflection.ai/blog/introducing-beam). Its own comparison is candid: Kimi K3 scores higher on most tests, and DeepSeek V4.1 Flash leads it on DeepSWE v1.1 (74.2 against 44.4) and Terminal Bench 2.1 (90.6 against 80.1)[[3]](https://www.reflection.ai/blog/introducing-beam). Reflection's pitch is efficiency instead, saying Beam matches GLM-5.2 on advanced reasoning tests with three to four times less inference compute[[3]](https://www.reflection.ai/blog/introducing-beam).

## An agent stack, not just weights

Beam ships with Mirror CLI, an open-source coding harness Reflection trained the model alongside[[1]](https://reflection.ai/blog/beam-is-available). Mirror runs from a terminal, lets you approve tool calls, resume conversations and run parallel agents in separate worktrees, and supports skills, MCP connections and Python extensions[[1]](https://reflection.ai/blog/beam-is-available). Beam has also been tested in Pi, OpenCode and Hermes[[1]](https://reflection.ai/blog/beam-is-available).

Weights come in BF16, FP8 and NVFP4 with a speculative decoding drafter, and Transformers, vLLM, SGLang, Unsloth, Axolotl, TokenSpeed and NVIDIA Dynamo support it from day one[[1]](https://reflection.ai/blog/beam-is-available). Hugging Face puts the BF16 checkpoint at about 1 TB and the NVFP4 one at about 280 GB, and suggests four B200 GPUs to leave room for long contexts[[2]](https://huggingface.co/blog/reflection-beam).

## Where to run it

Reflection's own API at platform.reflection.ai is in public beta and free to start[[1]](https://reflection.ai/blog/beam-is-available). Beam is also on AWS, Google Cloud, Microsoft Foundry, Cloudflare, Databricks, Fireworks AI, Together AI, OpenRouter, Ollama, LM Studio, Vercel and others, and Dell and HPE deliver it for on-premises and air-gapped sites[[1]](https://reflection.ai/blog/beam-is-available).

## What it changes for shipping teams

Beam is not the strongest open model on coding benchmarks, and Reflection says so. Its case is the licence and the package: Apache 2.0 weights from a US lab, a matching open-source harness, and fine-tuning and RL recipes ready to use. If your team needs a model it can legally modify, host behind its own firewall and post-train on internal code, Beam is worth a trial on a hosted endpoint before you commit GPUs.
