---
title: "NVIDIA releases Nemotron-Labs Dory2.0, a looped 4B open model that trades compute for accuracy"
seo_title: "NVIDIA Dory2.0: a looped 4B open-weight model"
summary: "NVIDIA has released Nemotron-Labs Dory2.0 4B, a language model that reruns a shared block of layers up to four times per token. One checkpoint can serve different compute budgets, with AIME25 rising from 74.8 at one loop to 94.6 at four in NVIDIA's tests."
date: 2026-12-24T15:05:00+11:00
category: SI
image: /news/nvidia-nemotron-labs-dory-2-looped-4b-model.png
image_alt: "NVIDIA diagram of the Dory2.0 architecture with a shared 24-layer block that loops between input and output blocks"
image_credit: "NVIDIA"
tags: ["NVIDIA", "Nemotron", "Open Weights", "LocalLLaMA", "Small Models"]
sources:
  - title: "Dory2.0 4B: A Looped Language Model That Teaches Itself (NVIDIA)"
    url: https://research.nvidia.com/labs/nemotron/dory2.0/
  - title: "NVIDIA-Nemotron-Labs-Dory2.0-4B-GGUF model card (Hugging Face)"
    url: https://huggingface.co/nvidia/NVIDIA-Nemotron-Labs-Dory2.0-4B-GGUF
faq:
  - q: "What is a looped language model?"
    a: "One that runs a shared block of layers more than once for each token. Dory2.0 supports one to four loops with the same weights, so extra loops add compute but no parameters."
  - q: "What licence is Dory2.0 released under?"
    a: "The OpenMDW License Agreement, version 1.1. NVIDIA says the model is ready for commercial or non-commercial use."
  - q: "Which formats are available?"
    a: "BF16, NVFP4 and GGUF, with a context window of up to 256K tokens. The supported language is English."
  - q: "Does it run in llama.cpp today?"
    a: "Support is in an open llama.cpp pull request. Until it lands in a release, the model card says to build from the Dory2.0 enabled branch."
---

**NVIDIA** has released **Nemotron-Labs Dory2.0 4B**, an open-weight model that can think harder about each token when asked. It reruns a shared block of layers up to four times before predicting the next token, so a single checkpoint can serve several compute budgets[[1]](https://research.nvidia.com/labs/nemotron/dory2.0/)[[2]](https://huggingface.co/nvidia/NVIDIA-Nemotron-Labs-Dory2.0-4B-GGUF).

## How the looping works

Dory2.0 mixes attention layers with Gated DeltaProduct layers, which carry a fixed-size state whose memory does not grow with context length[[1]](https://research.nvidia.com/labs/nemotron/dory2.0/). The loop count is chosen per request, from one to four. NVIDIA says that at one loop it costs the same to serve as a standard 4B model[[1]](https://research.nvidia.com/labs/nemotron/dory2.0/).

## What NVIDIA reports

Going from one loop to four, AIME25 rises from 74.8 to 94.6 and SWE-bench Verified from 47.1 to 65.5. The average across 13 benchmarks climbs from 43.3 to 58.6, with most of the gain arriving at the second loop[[1]](https://research.nvidia.com/labs/nemotron/dory2.0/).

NVIDIA says four-loop Dory2.0 has the highest average of the models it evaluated, which include open models up to 35B total parameters[[1]](https://research.nvidia.com/labs/nemotron/dory2.0/). It does not win everything: in the published table, Qwen3.6 35B-A3B stays ahead on Terminal-Bench 2.1, at 43.4 against a best of 30.8, and on Humanity's Last Exam[[2]](https://huggingface.co/nvidia/NVIDIA-Nemotron-Labs-Dory2.0-4B-GGUF). These are NVIDIA's own measurements.

## Cost and memory

More loops mean more compute per token, but shorter answers. Output tokens fall 34 per cent at two loops and 44 per cent at four compared with one. NVIDIA estimates two loops is cheaper per solved task than one loop on 10 of 13 benchmarks, while four loops is cheaper on six[[1]](https://research.nvidia.com/labs/nemotron/dory2.0/).

Two other features matter for local use. **Last-loop KV caching** keeps attention cache memory at its one-loop size whatever the loop count, and **self-speculative decoding** drafts at one loop and verifies at a higher one, for up to 1.78 times faster decoding without a separate draft model[[1]](https://research.nvidia.com/labs/nemotron/dory2.0/).

## Getting it running

Weights are available in BF16, NVFP4 and GGUF under OpenMDW 1.1. For llama.cpp users, Dory2.0 support is still in a pull request, so it needs a build from the enabled branch until a release includes it[[2]](https://huggingface.co/nvidia/NVIDIA-Nemotron-Labs-Dory2.0-4B-GGUF).
