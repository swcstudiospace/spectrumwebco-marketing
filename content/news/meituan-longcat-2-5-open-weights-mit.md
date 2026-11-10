---
title: "Meituan releases LongCat-2.5 weights under the MIT licence"
seo_title: "Meituan opens LongCat-2.5 weights under MIT licence"
summary: "A week after launching LongCat-2.5 as a hosted model, Meituan has published the 1.6-trillion-parameter multimodal agent model on Hugging Face under the MIT licence, so developers can now download, modify and run it themselves."
date: 2026-11-10T11:20:00+11:00
category: SI
tags: ["Meituan", "LongCat", "Open Weights", "LLM", "Multimodal", "Coding agents"]
sources:
  - title: "LongCat-2.5 model card (Hugging Face)"
    url: https://huggingface.co/meituan-longcat/LongCat-2.5
  - title: "Meituan releases the open weights of its LongCat-2.5 LLM with vision under a permissive MIT License (VentureBeat)"
    url: https://venturebeat.com/technology/meituan-releases-the-open-weights-of-its-longcat-2-5-llm-with-vision-under-a-permissive-mit-license
  - title: "Introducing LongCat-2.5 (LongCat blog)"
    url: https://longcat.ai/blog/longcat-2.5
faq:
  - q: "What did Meituan release?"
    a: "The weights for LongCat-2.5, its native multimodal mixture-of-experts model for long-running agent work. The checkpoint is on Hugging Face under the MIT licence, one week after the model launched on longcat.ai and the LongCat API."
  - q: "How big is LongCat-2.5?"
    a: "Meituan says it has 1.6 trillion total parameters with about 48 billion active per token. The Hugging Face repository metadata shows 1.8T, so teams should size deployments from the actual files."
  - q: "Can I use it commercially?"
    a: "Yes. The MIT licence allows commercial use, modification and redistribution, as long as the licence notice is kept."
  - q: "How does it compare with other models?"
    a: "On Meituan's own tests it scores 88.4 on Terminal Bench v2.1, up from 70.8 for LongCat-2.0, and 64.6 on DeepSWE v1.1, up from 9.7. VentureBeat notes Meituan compared it with older proprietary models such as GPT-5.6 Sol and Claude Opus 5, while newer models post higher Terminal Bench v4.0 scores."
  - q: "What hardware does it run on?"
    a: "Meituan's model card points to an SGLang-FluentLLM guide for NPU deployment, and it uses 4-bit quantisation of expert weights and activations to run natively in INT4 on Chinese AI accelerators."
---
Meituan has published the weights for LongCat-2.5 on Hugging Face under the MIT licence, one week after it introduced the model as a hosted service[[2]](https://venturebeat.com/technology/meituan-releases-the-open-weights-of-its-longcat-2-5-llm-with-vision-under-a-permissive-mit-license). When it launched, the model was only available through longcat.ai and the LongCat API[[3]](https://longcat.ai/blog/longcat-2.5).

## What is in the release

LongCat-2.5 is a native multimodal mixture-of-experts model built for long-horizon agent tasks, with 1.6 trillion total parameters and about 48 billion activated per token[[1]](https://huggingface.co/meituan-longcat/LongCat-2.5). It builds on LongCat-2.0 and combines visual understanding with agentic coding for codebase work, full-project builds, design and 3D tasks[[1]](https://huggingface.co/meituan-longcat/LongCat-2.5).

The model turns native-resolution images into discrete tokens that sit in the same space as text, and it supports both a thinking mode and a faster non-thinking mode[[1]](https://huggingface.co/meituan-longcat/LongCat-2.5). Meituan says expert weights and activations use 4-bit quantisation, which gave 43.3% higher prefill throughput and 42.77% higher decode throughput than an 8-bit baseline in its stress tests[[1]](https://huggingface.co/meituan-longcat/LongCat-2.5).

## How it scores

The biggest jumps are over its predecessor. Meituan reports 88.4 on Terminal Bench v2.1 against 70.8 for LongCat-2.0, 64.6 on DeepSWE v1.1 against 9.7, and 91.9 on BrowseComp against 79.9[[1]](https://huggingface.co/meituan-longcat/LongCat-2.5). Most of those numbers are measured in-house, and Meituan labels them indicative only[[1]](https://huggingface.co/meituan-longcat/LongCat-2.5).

Against rivals the picture is mixed. VentureBeat points out that Meituan compared LongCat-2.5 with GPT-5.6 Sol and Claude Opus 5, whose successors were already out, and that newer models such as GPT-6.1 Sol and Claude Opus 5.5 post higher Terminal Bench v4.0 scores than LongCat's 38.5[[2]](https://venturebeat.com/technology/meituan-releases-the-open-weights-of-its-longcat-2-5-llm-with-vision-under-a-permissive-mit-license).

## Why it matters

The MIT licence lets companies use, modify and redistribute the model commercially[[2]](https://venturebeat.com/technology/meituan-releases-the-open-weights-of-its-longcat-2-5-llm-with-vision-under-a-permissive-mit-license), which makes LongCat-2.5 one of the largest openly licensed multimodal agent models available. Running it is still a serious job: the full checkpoint has to be loaded even though only a slice is active per token, and Meituan's tested setup targets NPUs on Chinese accelerators[[1]](https://huggingface.co/meituan-longcat/LongCat-2.5). For most teams, VentureBeat suggests a hosted trial first, where Meituan's limited-time rate is $0.30 per million input tokens and $1.20 per million output tokens[[2]](https://venturebeat.com/technology/meituan-releases-the-open-weights-of-its-longcat-2-5-llm-with-vision-under-a-permissive-mit-license).
