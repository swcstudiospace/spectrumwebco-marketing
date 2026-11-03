---
title: "Flower Labs' Endeavor 1.1 adds image input, EU-only inference and full thinking traces"
seo_title: "Flower Labs Endeavor 1.1 adds EU inference and vision"
summary: "Flower Labs has released Endeavor 1.1, its frontier-class model for reasoning, coding and agents. It adds image input and inference on EU-located GPUs, and lets customers read raw thinking traces and train their own models on the outputs. Access is still by request."
date: 2026-11-03T16:30:00+11:00
category: SI
tags: ["Flower Labs", "Endeavor", "Frontier Models", "EU", "Sovereign AI", "Agents"]
image:
  src: /news/flower-endeavor-1-1-frontier-model.jpg
  alt: "Flower Labs' Endeavor 1.1 banner: a geometric hexagon logo beside the words Endeavor 1.1, Frontier AI, under your control"
  credit: "Flower Labs, official announcement image, used with attribution"
sources:
  - title: "Introducing Endeavor 1.1 (Flower Labs blog)"
    url: https://flower.ai/blog/2026-11-03-introducing-endeavor-1.1
  - title: "Endeavor 1.1 model page (Flower Labs)"
    url: https://flower.ai/models/endeavor
  - title: "Endeavor (Flower Model documentation)"
    url: https://flower.ai/docs/model/endeavor.html
  - title: "Introducing Endeavor 1.0 from Flower Labs"
    url: https://flower.ai/blog/2026-09-01-introducing-endeavor-1.0
faq:
  - q: "What is Endeavor 1.1?"
    a: "Flower Labs' frontier-class generalist model for reasoning, coding and long-horizon agent work. It follows Endeavor 1.0 from September and Lizzy, a 7B model built for UK use, making it Flower's third model release of 2026."
  - q: "What's new compared with Endeavor 1.0?"
    a: "Image input alongside text, an inference option on GPUs located in the European Union, and stronger reasoning and coding. Flower reports GPQA rising from 92.0 to 94.4 and HumanEval from 98.2 to 99.9."
  - q: "Is it really better than OpenAI and Anthropic's models?"
    a: "Flower says Endeavor 1.1 scores highest on its own composite, which weights GPQA, AIME 2026, HumanEval and IFEval equally. Those are Flower's self-reported numbers on a benchmark mix it chose, and they haven't been independently replicated."
  - q: "What does Flower mean by owning your outputs?"
    a: "Customers can read the model's raw thinking traces, keep all inference outputs and traces, and use them to fine-tune or train their own models. Flower contrasts this with OpenAI exposing only reasoning summaries and with both OpenAI and Anthropic restricting training of competing models on outputs."
  - q: "How can I use it?"
    a: "Access is by request. Endeavor runs as a Flower-managed API (global or EU GPUs) or as a private deployment in your own cloud or on premises. The docs list the model name flwrlabs/endeavor-1.1 and a maximum context of 1M tokens, with deployment-specific limits confirmed during onboarding."
---
Flower Labs has released Endeavor 1.1, an update to its frontier-class model that adds image understanding, an EU-only inference option and stronger reasoning for agent work[[1]](https://flower.ai/blog/2026-11-03-introducing-endeavor-1.1). It is Flower's third model this year, after Lizzy, a 7B model built for UK use, and Endeavor 1.0, which arrived in September as an invite-only preview[[2]](https://flower.ai/models/endeavor)[[4]](https://flower.ai/blog/2026-09-01-introducing-endeavor-1.0).

## What changed

Endeavor 1.1 now accepts images as well as text[[1]](https://flower.ai/blog/2026-11-03-introducing-endeavor-1.1). Flower reports GPQA rising from 92.0 to 94.4 and HumanEval from 98.2 to 99.9 over version 1.0, and says the GPQA gain works out to about 30% fewer errors[[1]](https://flower.ai/blog/2026-11-03-introducing-endeavor-1.1). It claims the top score on its own intelligence composite, which gives equal weight to GPQA, AIME 2026, HumanEval and IFEval, ahead of leading OpenAI and Anthropic models[[1]](https://flower.ai/blog/2026-11-03-introducing-endeavor-1.1). Those are Flower's self-reported results on a mix of benchmarks it picked, so they're worth testing on your own workloads before taking at face value.

The documentation lists the model as `flwrlabs/endeavor-1.1` on the managed API at `api.flower.ai/v1`, with support for up to a 1M-token context window, though the effective limit depends on the deployment and is confirmed during onboarding[[3]](https://flower.ai/docs/model/endeavor.html).

## Inference that stays in the EU

The headline for European buyers is location. Customers can now choose Flower's global service or inference on GPUs located in the EU, backed by service-level agreements[[1]](https://flower.ai/blog/2026-11-03-introducing-endeavor-1.1). Flower argues that global frontier APIs don't guarantee where a request runs, and points to Azure's UK-only per-token offering still being limited to GPT-4o and GPT-4.1 mini[[1]](https://flower.ai/blog/2026-11-03-introducing-endeavor-1.1). It plans UK-only inference next, followed by regional options in the Middle East, Asia and Africa[[1]](https://flower.ai/blog/2026-11-03-introducing-endeavor-1.1).

## Traces you can read and reuse

Flower is also selling openness about the model's reasoning. Endeavor exposes readable thinking traces, and customers own every output and trace they generate and may use them to fine-tune or train their own models, including smaller specialists for recurring tasks[[1]](https://flower.ai/blog/2026-11-03-introducing-endeavor-1.1). Flower contrasts that with OpenAI showing only summaries of its thinking, Anthropic usually withholding raw traces, and both restricting the use of outputs to train competing models[[1]](https://flower.ai/blog/2026-11-03-introducing-endeavor-1.1).

## How to get it

Endeavor 1.1 is still available by request rather than self-serve[[3]](https://flower.ai/docs/model/endeavor.html). It runs either as a Flower-managed service or as a private deployment in a customer's own cloud or on premises, where the customer decides when to upgrade[[2]](https://flower.ai/models/endeavor). Model artifacts are distributed privately, with formats confirmed at onboarding, so this isn't an open-weights download[[3]](https://flower.ai/docs/model/endeavor.html).

## Why it matters

Most "sovereign AI" offerings so far have meant smaller local models or older frontier models in a regional data centre. Flower is pitching a current frontier-class model that can run in the EU or behind a company's own firewall, with the reasoning visible and the outputs reusable for training. If its benchmark claims hold up under independent testing, that's a meaningful option for regulated European teams that can't send prompts to US-hosted APIs.
