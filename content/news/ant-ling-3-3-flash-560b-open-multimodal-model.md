---
title: "Ant Group's Ling-3.3-flash: 560B open multimodal model, MIT licence"
seo_title: "Ant's Ling-3.3-flash: 560B open model with 1M context"
summary: "Ant Group's inclusionAI team has published open weights for Ling-3.3-flash, a native multimodal mixture-of-experts model with 560B total and 25B active parameters, a 1M-token context window and an MIT licence. It scores 41 on the Artificial Analysis Intelligence Index, up from 30."
date: 2026-12-28T08:05:00+11:00
category: SI
tags: ["Ant Group", "inclusionAI", "Ling", "Open weights", "Multimodal", "Mixture of experts", "China"]
sources:
  - title: "Ling-3.3-flash model card (inclusionAI on Hugging Face)"
    url: https://huggingface.co/inclusionAI/Ling-3.3-flash
  - title: "Ling-3.3-flash cookbook (SGLang)"
    url: https://docs.sglang.io/cookbook/autoregressive/InclusionAI/Ling-3.3-flash
faq:
  - q: "What is Ling-3.3-flash?"
    a: "It is an open-weight, native multimodal mixture-of-experts model from Ant Group's inclusionAI team. It has 560B total parameters with 25B active per token, accepts text, image and video input, and supports a 1M-token context window."
  - q: "What licence does Ling-3.3-flash use?"
    a: "The Hugging Face repository lists the MIT licence."
  - q: "How much hardware does it need?"
    a: "inclusionAI's serving examples use eight 141GB-class GPUs such as H200 or B200 for the full 1M context, or four Blackwell GPUs such as GB300. The weights are published in FP8."
---

Ant Group's **inclusionAI** team has published open weights for **Ling-3.3-flash**, a native multimodal mixture-of-experts (MoE) model with **560B total parameters** and **25B active per token**. It accepts text, image and video input in a **1M-token context window**, and the Hugging Face repository lists the **MIT licence**[[1]](https://huggingface.co/inclusionAI/Ling-3.3-flash).

## Benchmarks

At the same parameter scale as Ling-3.2-flash, inclusionAI says the new model scores **41** on the Artificial Analysis Intelligence Index v5.1.1, up 11 points from 30[[1]](https://huggingface.co/inclusionAI/Ling-3.3-flash).

The model card reports bigger gains in scientific reasoning, with Terminal-Bench-Science 0.1 rising from 19.1% to 39.0% and HLE Diamond from 18.5 to 37.1. On AutomationBench-AA, which tests multi-step workflow automation, the score climbs from 64.4 to 78.7[[1]](https://huggingface.co/inclusionAI/Ling-3.3-flash).

inclusionAI also reports progress on document understanding and factual reliability. On GDP.pdf the model meets every requirement on 38.0% of tasks, up from 24.8%, and on AA-Omniscience the hallucination rate falls by 40%, from 34.7% to 20.8%, while accuracy rises from 31.8% to 34.0%[[1]](https://huggingface.co/inclusionAI/Ling-3.3-flash). These are the company's own reported figures, and several coding benchmarks on the card were run using Claude Code as the agent harness.

## Architecture

The card describes a hybrid-linear MoE with 72 transformer layers. Attention is split 7:1 between 63 KDA layers and 9 CSA layers, and the model routes each token to 8 of 512 experts plus one shared expert. The vocabulary has 157,184 tokens[[1]](https://huggingface.co/inclusionAI/Ling-3.3-flash).

## Running it

inclusionAI provides SGLang and vLLM recipes. Its standard SGLang example serves the native 1M context on eight 141GB-class GPUs such as H200 or B200, and it says four GB300 GPUs also work. A separate draft model, **Ling-3.3-flash-dspark**, enables DSpark speculative decoding for faster generation[[1]](https://huggingface.co/inclusionAI/Ling-3.3-flash)[[2]](https://docs.sglang.io/cookbook/autoregressive/InclusionAI/Ling-3.3-flash).

Thinking is on by default and can be switched off per request through the chat template. The recommended sampling settings are a temperature of 1.0, top_p of 0.95 and top_k of 20[[1]](https://huggingface.co/inclusionAI/Ling-3.3-flash).
