---
title: "SenseTime open-sources SenseNova Decision 4B, a small model that picks answers instead of writing them"
seo_title: "SenseTime open-sources SenseNova Decision 4B"
summary: "SenseTime has released SenseNova Decision 4B, an Apache 2.0 multimodal model that returns probabilities, bounding boxes or video timestamps from a single forward pass, with 8-bit and 4-bit versions for local use."
date: 2026-12-25T09:05:00+11:00
category: SI
tags: ["SenseTime", "SenseNova", "Open-weight models", "Decision models", "AI Agents", "Multimodal"]
sources:
  - title: "SenseTime Open-Sources SenseNova Decision 4B (SenseTime)"
    url: https://www.sensetime.com/en/news/sensenova-decision-4b-open-source-20261224-1515
  - title: "SenseNova-Decision-4B model card (Hugging Face)"
    url: https://huggingface.co/sensenova/SenseNova-Decision-4B
faq:
  - q: "What is a decision model?"
    a: "One that scores the options you give it rather than writing a free-form answer. SenseNova Decision 4B returns probabilities, expected scores, bounding boxes or event times."
  - q: "What licence is it under?"
    a: "Apache 2.0. The model card lists Qwen3.5-4B as its base model."
  - q: "What hardware does it need?"
    a: "SenseTime says the 8-bit version needs 6.2 GB of GPU memory to load and the 4-bit version 3.24 GB."
  - q: "How fast is it?"
    a: "In SenseTime's local tests on one data centre GPU, median latency was 41 milliseconds for text tasks and 125 milliseconds for vision tasks."
---

**SenseTime** has open-sourced **SenseNova Decision 4B**, a 4-billion-parameter model that reads text, images and video and makes a decision from a natural-language instruction[[1]](https://www.sensetime.com/en/news/sensenova-decision-4b-open-source-20261224-1515). Instead of generating an explanation token by token, it produces its result in a single forward pass[[1]](https://www.sensetime.com/en/news/sensenova-decision-4b-open-source-20261224-1515).

## What it returns

The model card lists multiple choice, true or false, ordinal scoring, object localisation and temporal grounding in video. The output is JSON with probabilities, expected scores, bounding boxes or start and end times. It supports up to 256K tokens of context, with Chinese and English as the primary languages[[2]](https://huggingface.co/sensenova/SenseNova-Decision-4B).

## Where it could fit

One use SenseTime gives is checking an AI agent's command before it runs. If a user asks for old test logs to be cleared and the agent is about to run something that could wipe a database, the model can flag it so the system blocks the command. Other examples include finding moments in long videos and spotting damaged packages[[1]](https://www.sensetime.com/en/news/sensenova-decision-4b-open-source-20261224-1515).

## Claimed performance

SenseTime reports an overall 77.41 on the public benchmarks of Decision Index 0.4.1, and 79.02 on the Vision Public portion, which it says ranks first among models of comparable size. Median latency in its local tests was 41 milliseconds for text and 125 milliseconds for vision on a single data centre GPU. These are the company's own figures[[1]](https://www.sensetime.com/en/news/sensenova-decision-4b-open-source-20261224-1515).

## Getting it

Weights are on Hugging Face under Apache 2.0, built on Qwen3.5-4B, with quantised GGUF downloads[[2]](https://huggingface.co/sensenova/SenseNova-Decision-4B). SenseTime says the 8-bit version needs 6.2 GB of GPU memory to load and the 4-bit version 3.24 GB. It also sells API access to enterprises at US$0.042 per million input tokens[[1]](https://www.sensetime.com/en/news/sensenova-decision-4b-open-source-20261224-1515).
