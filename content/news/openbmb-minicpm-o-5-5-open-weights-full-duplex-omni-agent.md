---
title: "OpenBMB opens MiniCPM-o 5.5, an AI model that watches, listens and uses tools mid-conversation"
seo_title: "OpenBMB releases MiniCPM-o 5.5 open-weights AI model"
summary: "OpenBMB has released the weights for MiniCPM-o 5.5 under the Apache 2.0 licence. The 35B-A3B model processes live video and audio while it speaks, reasons and calls tools, and OpenBMB says an optimised version runs locally on an M4 iPad."
date: 2026-12-30T11:48:03+11:00
category: SI
image: /news/minicpm-o-5-5-benchmarks.png
image_alt: "OpenBMB benchmark table comparing MiniCPM-o 5.5 with GPT-Live-1, Qwen, Doubao and Gemini models"
tags: ["AI", "OpenBMB", "MiniCPM", "Open Weights", "Multimodal AI", "AI Agents", "Local AI"]
sources:
  - title: "MiniCPM-o 5.5 model card (OpenBMB on Hugging Face)"
    url: https://huggingface.co/openbmb/MiniCPM-o-5_5
  - title: "MiniCPM-o 5.5: Native full-duplex omni-modal agent model (OpenBMB)"
    url: https://openbmb.cn/en/model/minicpm-o-5-5
  - title: "MiniCPM-o repository (OpenBMB on GitHub)"
    url: https://github.com/OpenBMB/MiniCPM-o
faq:
  - q: "Is MiniCPM-o 5.5 available to download?"
    a: "Yes. OpenBMB has released MiniCPM-o 5.5 on Hugging Face and ModelScope in BF16, GGUF, GPTQ and AWQ formats. The model weights and code are under the Apache 2.0 licence."
  - q: "Can MiniCPM-o 5.5 run on a local device?"
    a: "OpenBMB says its optimised setup runs the model in real time locally on an M4 iPad, reducing memory use from 42.4 GiB to 7.58 GiB."
  - q: "How does MiniCPM-o 5.5 handle tools during a conversation?"
    a: "It combines perception, speech, reasoning and tool calls on one timeline. It can keep watching and talking while it waits for a tool to return a result, and it can change course if the user interrupts."
---

**OpenBMB** has released the weights for **MiniCPM-o 5.5**, a multimodal AI model that can watch live video and listen to audio while speaking, reasoning and using tools. The weights and code are available under the **Apache 2.0** licence, coming after the launch of the model's API on 23 December. OpenBMB lists the open release on GitHub as taking place on 29 December 2026[[1]](https://huggingface.co/openbmb/MiniCPM-o-5_5)[[2]](https://openbmb.cn/en/model/minicpm-o-5-5)[[3]](https://github.com/OpenBMB/MiniCPM-o).

The model uses a mixture-of-experts architecture that OpenBMB labels **35B-A3B**. OpenBMB describes it as the first native full-duplex omni-modal agent model, meaning a single model can listen and watch while it is speaking and working[[1]](https://huggingface.co/openbmb/MiniCPM-o-5_5)[[2]](https://openbmb.cn/en/model/minicpm-o-5-5).

## Talking while tools run

OpenBMB says many AI systems split this work between a foreground model that talks with the user and a background model that reasons and carries out tasks, with another layer keeping the two in sync. MiniCPM-o 5.5 instead uses a method called **OmniAgent-Flow** to put perception, conversation, reasoning and action on a single timeline[[2]](https://openbmb.cn/en/model/minicpm-o-5-5).

In each time slice, the model generates speech first and then uses the remaining computing time to reason and generate tool calls. Longer reasoning can continue over several slices, and tools return their results asynchronously. According to OpenBMB, the model keeps following the conversation and its surroundings while it waits, and adapts if the user interrupts or changes the request[[1]](https://huggingface.co/openbmb/MiniCPM-o-5_5)[[2]](https://openbmb.cn/en/model/minicpm-o-5-5).

A second feature, **DuFlex**, lets developers choose what an agent monitors through a camera or shared screen, which sounds it pays attention to and when it should speak up. Developers can also set which tools the agent may use and whether it responds aloud, marks something on screen or operates an interface itself[[1]](https://huggingface.co/openbmb/MiniCPM-o-5_5)[[2]](https://openbmb.cn/en/model/minicpm-o-5-5).

For longer jobs, the companion **CPM-o Desktop** application connects MiniCPM-o 5.5 to other agents, including **Codex** and **Claude Code**. The model can assign, update or cancel their background tasks without pausing the live conversation[[1]](https://huggingface.co/openbmb/MiniCPM-o-5_5).

## OpenBMB's benchmark results

In results published by OpenBMB, MiniCPM-o 5.5 scored **76.6** on Omni-StreamingEval, a test of real-time audio and video understanding. The next highest score in its comparison was 61.5 for Doubao-Seed-Realtime-1.0, followed by 48.9 for Gemini 4 Live[[2]](https://openbmb.cn/en/model/minicpm-o-5-5).

On FDB v1.5, which tests full-duplex voice interaction, MiniCPM-o 5.5 averaged **86.4**, compared with 80.1 for GPT-Live-1. OpenBMB notes that GPT-Live-1 does not support omni-modal input, so it compared that model only on audio tests[[2]](https://openbmb.cn/en/model/minicpm-o-5-5).

The margin was narrower on tool use. The model completed **60%** of tasks on its first attempt in FDB v3, a benchmark for multi-step tool use, against 59% for Gemini 4 Live. On OmniLiveAct, where live audio and video trigger tool calls, it succeeded in 35% of tasks on the first attempt. In OpenBMB's benchmark table, Doubao-Seed-Realtime-1.0 scored higher than MiniCPM-o 5.5 on OmniInteract, 65.2 to 54.4[[2]](https://openbmb.cn/en/model/minicpm-o-5-5)[[3]](https://github.com/OpenBMB/MiniCPM-o).

## Running it locally

The original BF16 weights are available on **Hugging Face** and **ModelScope**, along with compressed **GGUF**, **GPTQ** and **AWQ** versions. OpenBMB lists support for vLLM, vLLM-Omni, SGLang-Omni, llama.cpp and llama.cpp-omni, and developers can still use its hosted API[[1]](https://huggingface.co/openbmb/MiniCPM-o-5_5).

OpenBMB says local optimisations, including its **Lookahead Expert Scheduling 2.0** system and quantisation, cut memory use by **82%**, from 42.4 GiB to **7.58 GiB**, allowing real-time full-duplex interaction on an **M4 iPad**. The same changes reduced the 95th-percentile latency of its frame-level decisions from 2.28 seconds to 0.88 seconds[[1]](https://huggingface.co/openbmb/MiniCPM-o-5_5)[[3]](https://github.com/OpenBMB/MiniCPM-o).

OpenBMB also offers **DSpark**, an optional draft model for speculative decoding with MiniCPM-o 5.5. It supports only text and vision, and does not work in full-duplex mode[[1]](https://huggingface.co/openbmb/MiniCPM-o-5_5).

## Why it matters

The release gives developers a permissively licensed model that combines live voice conversation, visual input and autonomous tool use, and OpenBMB's results suggest that optimised versions can run on a tablet[[1]](https://huggingface.co/openbmb/MiniCPM-o-5_5). All of these benchmark and performance figures were published by OpenBMB itself. Its own results also show limits on tool use, with most OmniLiveAct tasks still unsuccessful on the first attempt[[2]](https://openbmb.cn/en/model/minicpm-o-5-5).
