---
title: "Ant Group's inclusionAI releases Agent-Venus open-weight agent models with 6B and 3B active parameters"
seo_title: "Agent-Venus: Ant Group's open-weight agent models"
summary: "inclusionAI has published two multimodal mixture-of-experts agent models on Hugging Face, Agent-Venus-125BA6B and Agent-Venus-35BA3B, built to work with tools, files, browsers and desktop apps. The smaller model is Apache 2.0; the larger uses the Qwen Community License 1.0."
date: 2026-12-24T13:55:00+11:00
category: SI
tags: ["inclusionAI", "Ant Group", "Open Weights", "AI Agents", "LocalLLaMA"]
sources:
  - title: "Agent-Venus-125BA6B model card (Hugging Face)"
    url: https://huggingface.co/inclusionAI/Agent-Venus-125BA6B
  - title: "inclusionAI/Agent-Venus (GitHub)"
    url: https://github.com/inclusionAI/Agent-Venus
  - title: "Qwen Community License 1.0 for Agent-Venus-125BA6B"
    url: https://huggingface.co/inclusionAI/Agent-Venus-125BA6B/raw/main/LICENSE
faq:
  - q: "What is Agent-Venus?"
    a: "A family of multimodal mixture-of-experts agent models from Ant Group's Venus Team, trained to work with tools, files, browsers and desktop applications."
  - q: "What sizes are available?"
    a: "Agent-Venus-125BA6B has 125 billion total and 6 billion active parameters. Agent-Venus-35BA3B has 35 billion total and 3 billion active parameters."
  - q: "Can I use them commercially?"
    a: "The 35B model is released under Apache 2.0. The 125B model uses the Qwen Community License 1.0, which adds conditions, including a separate licence from Qwen for model-as-a-service or AI work assistant businesses before commercial use."
  - q: "Are the benchmark results independently verified?"
    a: "They are the developer's own published results. Test them on your own tasks before relying on them."
---

Ant Group's **inclusionAI** has released **Agent-Venus**, two open-weight multimodal mixture-of-experts models built to act as agents across tools, files, browsers and desktop applications. The Venus Team says they are trained to finish tasks efficiently while staying within the scope of the user's request[[1]](https://huggingface.co/inclusionAI/Agent-Venus-125BA6B)[[2]](https://github.com/inclusionAI/Agent-Venus).

## The two models

| Model | Base model | Total / active parameters | Licence |
| --- | --- | --- | --- |
| Agent-Venus-125BA6B | Qwen3.8-Flash-Next | 125B / 6B | Qwen Community License 1.0 |
| Agent-Venus-35BA3B | Qwen4-35B-A3B | 35B / 3B | Apache 2.0 |

The model card shows how to serve the larger model with vLLM on four GPUs with a 256K context window[[1]](https://huggingface.co/inclusionAI/Agent-Venus-125BA6B). The GitHub README notes that its serving examples are based on configuration checks and that end-to-end GPU inference has not been verified[[2]](https://github.com/inclusionAI/Agent-Venus).

## What inclusionAI reports

Across 20 capability benchmarks, the developer reports a mean of 68.2 per cent for the 125B model and 64.3 for the 35B model, against 64.7 for DeepSeek-V4.1-Flash-1017, the best of the other models in its table, and 57.3 for the Qwen4-35B-A3B base[[1]](https://huggingface.co/inclusionAI/Agent-Venus-125BA6B). The 125B model ranks first outright on 17 of the 20 and shares first on one more[[1]](https://huggingface.co/inclusionAI/Agent-Venus-125BA6B).

It does not lead everywhere. DeepSeek-V4.1-Flash-1017 stays ahead on Terminal-Bench 4.1, at 39.4 per cent against 34.3, and on ALE-CLI[[1]](https://huggingface.co/inclusionAI/Agent-Venus-125BA6B).

On behavioural safety, a mean of ten benchmarks, the two models score 85.6 and 81.6, above the best comparison model at 80.5. One trade-off shows in the OR-Bench-AA compliance measure, where the 125B model scores 39.7, lower than the other models listed[[1]](https://huggingface.co/inclusionAI/Agent-Venus-125BA6B).

The team also reports that, against its backbone on the same harness, the 125B model improved scores on all 16 efficiency benchmarks and generated fewer tokens on 12[[1]](https://huggingface.co/inclusionAI/Agent-Venus-125BA6B).

## Check the licence before shipping

The 125B model's Qwen Community License 1.0 requires a separate licence from Qwen for commercial use by model-as-a-service or AI work assistant businesses, and requires very large products to display the model name prominently. Internal use is exempt from the separate-licence requirement on terms set out in the licence[[3]](https://huggingface.co/inclusionAI/Agent-Venus-125BA6B/raw/main/LICENSE). Teams that want the fewest restrictions can start with the Apache 2.0 35B model[[1]](https://huggingface.co/inclusionAI/Agent-Venus-125BA6B).
