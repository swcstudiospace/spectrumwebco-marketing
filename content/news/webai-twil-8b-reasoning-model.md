---
title: "webAI releases TwIL-8B, an 8.8B reasoning model that runs on a laptop"
seo_title: "webAI TwIL-8B: 8.8B open-weights reasoning model"
summary: "webAI has released TwIL-8B, an 8.8B reasoning model post-trained from IBM's Granite 4.2 8B for maths, code and instruction following. It posts 98.2 on MATH-500 and 81.6 on LiveCodeBench, ships a 4.98 GiB quantised build for local use, and comes under a non-commercial licence."
date: 2026-11-05T12:20:00+11:00
category: SI
tags: ["webAI", "TwIL-8B", "Open weights", "Reasoning models", "IBM Granite", "Local AI", "LLM"]
sources:
  - title: "webAI-Official/TwIL-8B model card (Hugging Face)"
    url: https://huggingface.co/webAI-Official/TwIL-8B
  - title: "webAI Releases TwIL-8B, an 8.8B Reasoning Model Scoring 98.2 on MATH-500 (MarkTechPost)"
    url: https://www.marktechpost.com/2026/11/04/webai-twil-8b-reasoning-model/
  - title: "webAI changelog"
    url: https://developers.webai.com/changelogs/webai_changelog
faq:
  - q: "What is TwIL-8B?"
    a: "It's an 8.79B-parameter dense reasoning model from webAI, post-trained from IBM's Granite 4.2 8B with full-parameter supervised fine-tuning and GRPO/DAPO reinforcement learning. It targets contest maths, code and instruction following, and thinks in a reasoning block before it answers."
  - q: "How does it score?"
    a: "webAI reports 98.2 on MATH-500 and 88.3 on AIME 2025, plus 81.6 on LiveCodeBench and 74.4 on IFBench for the verbose variant, all at high effort with thinking on. It trails on knowledge-heavy tests, with 70.2 on GPQA Diamond, well behind Qwen3.5-9B."
  - q: "Can I run it locally?"
    a: "Yes. The full bf16 weights are 16.38 GiB, and there's a 4.98 GiB Q4_K_M GGUF build for llama.cpp that fits on a CPU or a modest GPU. It has a 131,072-token context window."
  - q: "Can I use it commercially?"
    a: "No. The weights are under the webAI Non-Commercial License 1.0, even though the Granite base model is Apache 2.0."
---
webAI has released TwIL-8B, an 8.8B-parameter reasoning model aimed at maths, code and instruction following, with open weights on Hugging Face[[1]](https://huggingface.co/webAI-Official/TwIL-8B). It's post-trained from IBM's Granite 4.2 8B, and webAI pitches it on cost per task rather than raw size[[2]](https://www.marktechpost.com/2026/11/04/webai-twil-8b-reasoning-model/).

## How it was built

TwIL-8B went through full-parameter supervised fine-tuning, then GRPO/DAPO reinforcement learning, then a final length-aware RL stage that trims how long it thinks[[1]](https://huggingface.co/webAI-Official/TwIL-8B). That produces two variants sharing one architecture and tokenizer: "balanced", the default, and "verbose", which thinks longer[[1]](https://huggingface.co/webAI-Official/TwIL-8B). It's a 40-layer dense decoder with a 131,072-token context window inherited from Granite, English text in and out[[1]](https://huggingface.co/webAI-Official/TwIL-8B).

## Benchmarks

In webAI's comparison against open models of similar size and up to 3.5 times larger, TwIL-8B has the top MATH-500 score at 98.2, against 96.6 for Qwen3.5-9B, and the top LiveCodeBench score at 81.6, against 80.0 for Gemma 4 31B[[1]](https://huggingface.co/webAI-Official/TwIL-8B). It scores 74.4 on IFBench, 9.9 points above Qwen3.5-9B[[1]](https://huggingface.co/webAI-Official/TwIL-8B). The LiveCodeBench and IFBench figures were measured on the longer-thinking verbose variant, not the default balanced one[[1]](https://huggingface.co/webAI-Official/TwIL-8B). The balanced variant also uses about 19.5k output tokens per AIME 2026 problem, 38% fewer than Qwen3.5-9B's 31.2k[[1]](https://huggingface.co/webAI-Official/TwIL-8B).

The weak spot is knowledge. TwIL-8B gets 70.2 on GPQA Diamond, 11.5 points behind Qwen3.5-9B, and 12.6 on Humanity's Last Exam with the verbose variant[[2]](https://www.marktechpost.com/2026/11/04/webai-twil-8b-reasoning-model/). The competitor numbers were taken from public sources rather than re-run, so treat the comparison as webAI's own[[1]](https://huggingface.co/webAI-Official/TwIL-8B).

## Running it

The full bf16 checkpoint is 16.38 GiB, and a 4.98 GiB Q4_K_M GGUF build is sized for CPUs or modest-VRAM GPUs through llama.cpp[[2]](https://www.marktechpost.com/2026/11/04/webai-twil-8b-reasoning-model/). The model needs a big generation budget: the card's example sets 32,768 new tokens, and short budgets cut its reasoning off and hurt scores[[2]](https://www.marktechpost.com/2026/11/04/webai-twil-8b-reasoning-model/). The licence is the webAI Non-Commercial License 1.0, so it's for research and personal use rather than products[[1]](https://huggingface.co/webAI-Official/TwIL-8B).

webAI already ships smaller TwIL models in its local desktop app, where TwIL 3B Pro is the default on 8 GB Macs[[3]](https://developers.webai.com/changelogs/webai_changelog).

## Why it matters

Small reasoning models often get the right answer but spend tens of thousands of tokens getting there, which is slow on local hardware. TwIL-8B's length-aware training is a direct attack on that, and a 5 GB model that scores near frontier systems on maths and code makes local reasoning more practical, as long as you don't need it commercially or for knowledge-heavy questions.
