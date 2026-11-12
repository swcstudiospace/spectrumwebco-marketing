---
title: "Poland's Bielik 11B v3.1 expands to 56 languages and adds agent tools"
seo_title: "Bielik 11B v3.1 expands to 56 languages and adds tools"
summary: "The SpeakLeash Foundation and ACK Cyfronet AGH have released Bielik 11B v3.1, an Apache 2.0 open-weight model that now covers 56 languages and adds function calling, structured output and a reasoning mode. A speculative decoding draft model and four Bielik-One decision models follow this week."
date: 2026-11-11T15:20:00+11:00
category: SI
image: /news/bielik-11b-v3-1-56-languages-agents.jpg
image_alt: "Bielik 11B v3.1 launch graphic with the orange Bielik eagle logo and labels for DFlash and Bielik-One on a dark background"
image_credit: "SpeakLeash Foundation"
tags: ["Bielik", "SpeakLeash", "Open Weights", "LLM", "Multilingual", "AI Agents", "Europe", "Open Source"]
sources:
  - title: "Launching Bielik 11B v3.1, DFlash and the Bielik-One family (Bielik.ai)"
    url: https://www.bielik.ai/en/blog/launching-bielik-11b-v31-dflash-and-the-bielik-one-family
  - title: "speakleash/Bielik-11B-v3.1-Instruct (Hugging Face)"
    url: https://huggingface.co/speakleash/Bielik-11B-v3.1-Instruct
  - title: "SpeakLeash models (Hugging Face)"
    url: https://huggingface.co/speakleash
faq:
  - q: "What is Bielik 11B v3.1?"
    a: "It is the latest version of Bielik, the Polish-developed open-weight language model from the SpeakLeash Foundation and ACK Cyfronet AGH. Version 3.1 adds languages, tool use and a reasoning mode to the 11 billion parameter model."
  - q: "How many languages does it support?"
    a: "56, up from 32 in version 3.0, after training on an additional 500 billion tokens. That covers every official EU language plus Arabic, Chinese, Japanese, Korean, Armenian, Azerbaijani and Georgian."
  - q: "What agent features were added?"
    a: "Function calling, structured output and an explicit reasoning mode that it can also use while calling tools. SpeakLeash says Bielik 3.1 scores 16 to 45 percentage points higher than version 3.0 on tau2-bench, depending on the scenario."
  - q: "Is it open source, and where can I get it?"
    a: "The weights are on Hugging Face under the Apache 2.0 licence. The main repository is gated, so you accept access terms first, and quantised builds such as GGUF, AWQ, FP8, NVFP4 and MLX are also published."
  - q: "What are DFlash and Bielik-One?"
    a: "DFlash is a smaller draft model for speculative decoding that speeds up Bielik's responses without changing output quality, due on 11 November. Bielik-One is a family of four decision models for classification and scoring tasks, due on 12 November."
---
Poland's open-weight language model has grown up. The SpeakLeash Foundation and ACK Cyfronet AGH released Bielik 11B v3.1 on 10 November, expanding it from 32 to 56 languages and adding the tool use features needed for agents[[1]](https://www.bielik.ai/en/blog/launching-bielik-11b-v31-dflash-and-the-bielik-one-family).

## 56 languages without losing Polish

SpeakLeash trained version 3.1 on an extra 500 billion tokens. The model now covers every official EU language and, for the first time, languages from outside Europe, including Arabic, Chinese, Japanese and Korean, plus Armenian, Azerbaijani and Georgian[[1]](https://www.bielik.ai/en/blog/launching-bielik-11b-v31-dflash-and-the-bielik-one-family). The foundation reports gains of 8 percentage points on the Belebele reading comprehension benchmark and 5 points on INCLUDE, which tests knowledge and reasoning across 44 languages[[1]](https://www.bielik.ai/en/blog/launching-bielik-11b-v31-dflash-and-the-bielik-one-family).

"We want Bielik to become the model of first choice in Europe, and in time beyond it as well," said Sebastian Kondracki, president of the SpeakLeash Foundation board[[1]](https://www.bielik.ai/en/blog/launching-bielik-11b-v31-dflash-and-the-bielik-one-family).

## Built to act, not just answer

The headline change is agentic capability. Bielik 3.1 combines function calling, structured output and an explicit reasoning mode, and it can reason while choosing which tools to call[[1]](https://www.bielik.ai/en/blog/launching-bielik-11b-v31-dflash-and-the-bielik-one-family). On tau2-bench, which simulates airline, retail and telecom customer service cases that must be resolved with tools and rules, SpeakLeash says version 3.1 scores 16 to 45 percentage points higher than 3.0 depending on the scenario[[1]](https://www.bielik.ai/en/blog/launching-bielik-11b-v31-dflash-and-the-bielik-one-family). These are the developer's own figures and have not been independently reproduced.

## Weights you can download today

The instruct model is on Hugging Face under the Apache 2.0 licence, as a gated repository that asks users to accept access terms[[2]](https://huggingface.co/speakleash/Bielik-11B-v3.1-Instruct). SpeakLeash has also published quantised versions in GGUF, AWQ, FP8, NVFP4 and MLX formats for local and edge deployment[[3]](https://huggingface.co/speakleash).

## Two more launches this week

The release is the first of three in three days. Bielik 11B v3.1 DFlash, a lighter draft model that proposes tokens for the main model to verify through speculative decoding, is scheduled for 11 November. Bielik-One, a family of four decision models in different sizes built to classify and score inputs rather than generate text, follows on 12 November[[1]](https://www.bielik.ai/en/blog/launching-bielik-11b-v31-dflash-and-the-bielik-one-family). At the time of writing, the DFlash repository was not yet public on SpeakLeash's Hugging Face page[[3]](https://huggingface.co/speakleash).

## Why it matters

Bielik is one of Europe's most visible sovereign model projects, and permissive licensing plus agent features make it a practical option for teams that want a small multilingual model they can run themselves. The Bielik-One decision models also point to a trend worth watching: small, purpose-built classifiers that sit alongside large generators in production pipelines.
