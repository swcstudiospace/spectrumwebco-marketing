---
title: "StepFun opens Step 5 Preview weights, a 600B agent model"
summary: "StepFun has published the weights for Step 5 Preview, a 600B-parameter mixture-of-experts model with 27B active and a 1M-token context, built for coding and long-running agent work. Here is what it takes to run it and what the licence lets you do."
date: 2026-10-16T16:30:00+11:00
category: SI
tags: ["StepFun", "Step 5", "Open weights", "Agents"]
image:
  src: https://cdn-uploads.huggingface.co/production/uploads/65dc9de42a6348b052a3286e/mfY2eltwq9TlXWlK6lx7K.png
  alt: "StepFun's Step 5 Preview benchmark chart comparing it with Kimi K3, GLM-5.3, GPT-6 Astra and Claude Opus 5 on DeepSWE, ProgramBench, Terminal-Bench, FrontierFinance and other tests"
  credit: "StepFun, official model card graphic, used with attribution"
  href: https://huggingface.co/stepfun-ai/Step-5-Preview
  width: 1892
  height: 1518
sources:
  - title: "Step 5 Preview model card (StepFun on Hugging Face)"
    url: https://huggingface.co/stepfun-ai/Step-5-Preview
  - title: "Step 5 Preview documentation (StepFun Open Platform)"
    url: https://platform.stepfun.ai/docs/en/guides/models/step-5-preview
  - title: "Pricing and rate limits (StepFun Open Platform)"
    url: https://platform.stepfun.ai/docs/en/guides/pricing/details
  - title: "StepFun Model License 1.0 (Hugging Face)"
    url: https://huggingface.co/stepfun-ai/Step-5-Preview/blob/main/LICENSE.txt
faq:
  - q: "What is Step 5 Preview?"
    a: "Step 5 Preview is StepFun's flagship model for agentic work. It is a sparse mixture-of-experts model with 600 billion total parameters and 27 billion active per token, a context window of up to 1 million tokens, and text, image and video input. StepFun says it is aimed at software engineering, long-running agent tasks and professional knowledge work, with particular strength in finance."
  - q: "Where can I download Step 5 Preview?"
    a: "StepFun published the weights on Hugging Face and ModelScope on 15 October 2026. There are three checkpoints on Hugging Face: FP8 (stepfun-ai/Step-5-Preview), BF16 (stepfun-ai/Step-5-Preview-BF16) and NVFP4 for Blackwell GPUs (stepfun-ai/Step-5-Preview-NVFP4)."
  - q: "What hardware do I need to run Step 5 Preview?"
    a: "This is data centre hardware, not a desktop model. StepFun's model card lists the FP8 checkpoint on one node of 4 B300 GPUs or 8 H200 GPUs with vLLM or SGLang, and BF16 on 8 B300 GPUs or two nodes of 8 H200 GPUs. It also warns that these setups do not guarantee enough memory for a full 1M-token request, because the KV cache needs room too."
  - q: "How much does the Step 5 Preview API cost?"
    a: "On the StepFun Open Platform, step-5-preview costs US$1.00 per million input tokens on a cache miss, US$0.10 on a cache hit, and US$2.70 per million output tokens, with reasoning tokens counted as output. The hosted API caps output at 64K tokens."
  - q: "Can I use Step 5 Preview commercially?"
    a: "Mostly yes. The StepFun Model License 1.0 is Apache-2.0 style, but it adds conditions. Products with more than 100 million monthly active users or more than US$20 million in monthly revenue must display 'Powered by StepFun AI'. Hardware makers shipping it in devices such as phones, cars or robots, and model-as-a-service businesses with more than US$20 million in yearly revenue, need a separate commercial licence."
---
StepFun has published the weights for Step 5 Preview, its flagship model for agent work, on Hugging Face and ModelScope[[1]](https://huggingface.co/stepfun-ai/Step-5-Preview). It is a sparse mixture-of-experts model with 600 billion total parameters, 27 billion active per token and up to 1 million tokens of context, and it takes text, images and video as input[[1]](https://huggingface.co/stepfun-ai/Step-5-Preview)[[2]](https://platform.stepfun.ai/docs/en/guides/models/step-5-preview).

## Three checkpoints, data centre sized

StepFun ships FP8, BF16 and NVFP4 builds, with ready-made recipes for vLLM, SGLang and a standalone Transformers implementation[[1]](https://huggingface.co/stepfun-ai/Step-5-Preview). The smallest setup on the model card is the FP8 checkpoint on one node of four B300 GPUs; on Hopper it needs eight H200s, and BF16 doubles that to two H200 nodes[[1]](https://huggingface.co/stepfun-ai/Step-5-Preview). StepFun warns that even these configurations do not guarantee memory for a full 1M-token request once the KV cache is counted[[1]](https://huggingface.co/stepfun-ai/Step-5-Preview). Speculative decoding through multi-token prediction and dedicated reasoning and tool-call parsers are built into the serving commands[[1]](https://huggingface.co/stepfun-ai/Step-5-Preview).

## How it scores

On StepFun's own chart, Step 5 Preview on its High reasoning setting leads Kimi K3 and GLM-5.3 on DeepSWE v1.1 (67.7), ProgramBench (80.5) and FrontierFinance (66.4), but trails GPT-6 Astra and Claude Opus 5 on most coding tests, and GLM-5.3 on Terminal-Bench v4 (33.3 against 41.9)[[1]](https://huggingface.co/stepfun-ai/Step-5-Preview). Those are StepFun's numbers, except its GDPval-AA score, which comes from Artificial Analysis[[1]](https://huggingface.co/stepfun-ai/Step-5-Preview). Treat it as a strong open model rather than a frontier replacement, and test it on your own repositories.

## Hosted, if you would rather not rack GPUs

The same model runs on StepFun's API as step-5-preview at US$1.00 per million input tokens, US$0.10 on a cache hit and US$2.70 per million output tokens[[3]](https://platform.stepfun.ai/docs/en/guides/pricing/details). The hosted version accepts up to 1M tokens in and 64K out, and supports tool calling, JSON Schema output, prompt caching and three reasoning-effort levels[[2]](https://platform.stepfun.ai/docs/en/guides/models/step-5-preview).

## Read the licence before you ship

The StepFun Model License 1.0 is Apache-2.0 style with extra conditions[[4]](https://huggingface.co/stepfun-ai/Step-5-Preview/blob/main/LICENSE.txt). Very large products must credit "Powered by StepFun AI", and device makers or model-hosting businesses above US$20 million in yearly revenue need a separate commercial licence[[4]](https://huggingface.co/stepfun-ai/Step-5-Preview/blob/main/LICENSE.txt).

## What it changes for shipping teams

For most small teams the weights matter less than the option they create. You can build an agent against the cheap hosted API today and know that, if data residency or cost later forces you to self-host, the same model is downloadable and runs on standard serving stacks. If you sell hardware, especially anything in a car, a phone or a robot, talk to StepFun before you build on it.
