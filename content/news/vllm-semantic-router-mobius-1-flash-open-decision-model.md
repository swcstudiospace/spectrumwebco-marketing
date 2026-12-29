---
title: "vLLM Semantic Router open-sources MOBIUS-1 Flash, a 9B model built to make decisions"
seo_title: "vLLM-SR releases MOBIUS-1 Flash 9B decision model"
summary: "The vLLM Semantic Router team has released MOBIUS-1 Flash, an Apache 2.0 open-weight model of about 9B parameters that answers structured questions about text, images, PDFs and video with a probability attached. It loops its middle layers twice, fits a 12 GB card in INT4, and its makers report 93.1% on their Decision Bench."
date: 2026-12-29T13:15:00+11:00
category: SI
tags: ["vLLM", "Semantic Router", "Open Weights", "Open Source", "Loop Transformer", "Classification", "Multimodal", "AMD"]
sources:
  - title: "vllm-sr/mobius-1-flash (Hugging Face model card)"
    url: https://huggingface.co/vllm-sr/mobius-1-flash
  - title: "MOBIUS-1 Flash in Engine mode (vLLM-SR Recipes)"
    url: https://recipes.vllm-sr.ai/e/mobius-1-flash/
faq:
  - q: "What is MOBIUS-1 Flash?"
    a: "An open-weight decision model from the vLLM Semantic Router project. Instead of writing free text, it answers structured questions such as multiple choice, yes or no, a score, a value to extract or a box around an object, and gives a probability with each answer."
  - q: "Can I run it locally?"
    a: "Yes. The weights are on Hugging Face under Apache 2.0. The BF16 weights are 15.7 GiB and fit a 24 GB card, FP8 fits 16 GB and INT4 fits a 12 GB card. It works with Transformers today, and the team recommends serving it with vLLM Semantic Router for the advertised speeds."
  - q: "How good is it?"
    a: "Its makers report 93.1% on Decision Bench in their own run, ahead of Claude Sonnet 5, GPT-5.6 Luna and GLM-5.3-Flash. These are self-reported results, not independent tests."
---

The **vLLM Semantic Router** team has released **MOBIUS-1 Flash**, an open-weight "decision model" that answers structured questions about text, images, PDFs and video and says how sure it is[[1]](https://huggingface.co/vllm-sr/mobius-1-flash).

The weights are on Hugging Face under the **Apache 2.0** licence[[1]](https://huggingface.co/vllm-sr/mobius-1-flash). The project's recipe page lists it at **8.39B parameters**, which the team rounds to a 9B model[[2]](https://recipes.vllm-sr.ai/e/mobius-1-flash/).

## Built to decide, not to chat

Rather than generating free-form text, MOBIUS-1 Flash returns a structured answer with a probability. It handles nine kinds of question: choice, yes or no, score, extract, span, verify, relation, box and track. That covers routing a support ticket, pulling the total off an invoice PDF, checking whether an answer is backed by its source, or following an object through a video[[1]](https://huggingface.co/vllm-sr/mobius-1-flash).

The model card says that when it reports 92% confidence on Decision Bench, it is right 93% of the time. That lets developers set a threshold, accept answers above it and send the rest to a person[[1]](https://huggingface.co/vllm-sr/mobius-1-flash).

## Deeper, not bigger

MOBIUS-1 Flash is a **loop transformer**. Its middle twelve layers run a second time, with the same weights, over what they have just processed, giving 44 layers of depth from a 32-layer model[[1]](https://huggingface.co/vllm-sr/mobius-1-flash).

Questions about the same input share a single read of it. The team reports 64 questions answered in 222 ms and up to 4,096 questions in one request, measured in FP8 on one AMD Instinct MI325X with a roughly 2,000-token text[[1]](https://huggingface.co/vllm-sr/mobius-1-flash).

## Benchmarks and hardware

The makers report **93.1% on Decision Bench** in their own BF16 run, above Claude Sonnet 5, GPT-5.6 Luna and GLM-5.3-Flash, with FP8 at 92.8% and INT4 at 92.3%. They publish all 37 benchmark results in the repository, but these are self-reported numbers[[1]](https://huggingface.co/vllm-sr/mobius-1-flash).

It is small enough for one consumer card. BF16 weights are 15.7 GiB and fit 24 GB, FP8 is 9.2 GiB for 16 GB cards, and INT4 is 6.4 GiB for a 12 GB card. The team says FP8 and INT4 give the same answer as BF16 99 times in 100[[1]](https://huggingface.co/vllm-sr/mobius-1-flash).

## How to run it

It loads today through Hugging Face Transformers. For the advertised speeds, the team recommends serving it with **vLLM Semantic Router**, and its recipe was verified on AMD's MI325X[[1]](https://huggingface.co/vllm-sr/mobius-1-flash)[[2]](https://recipes.vllm-sr.ai/e/mobius-1-flash/). Native support in vLLM, SGLang, Ollama, llama.cpp and Transformers is listed as next[[1]](https://huggingface.co/vllm-sr/mobius-1-flash).

## Why it matters

Much of the AI work inside products is classification, routing and checking, not writing. A small, permissively licensed model that answers those questions fast, on one card, with confidence scores could replace calls to much larger frontier models for that work.
