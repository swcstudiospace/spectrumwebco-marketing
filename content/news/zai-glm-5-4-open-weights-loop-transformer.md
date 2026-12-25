---
title: "Z.ai releases open weights for GLM-5.4, its 754B Loop Transformer model"
seo_title: "Z.ai releases open weights for 754B GLM-5.4"
summary: "Z.ai has published the weights for GLM-5.4, its first flagship model built on a Loop Transformer architecture, on Hugging Face. The roughly 754 billion parameter model is released under Z.ai's own licence, and the revenue threshold that triggers a Z.ai security review for model-as-a-service businesses was lowered from US$10 billion to US$1 billion about four hours after the upload."
date: 2026-12-24T08:15:00+11:00
category: SI
image: /news/zai-glm-5-4-open-weights-loop-transformer.png
image_alt: "Diagram of the GLM-5.4 Loop Transformer architecture, showing a prelude, two loop passes with damp gates, a per-layer cache and a coda"
image_credit: "Z.ai, GLM-5.4 model card"
tags: ["Open Weights", "Z.ai", "GLM", "LLM", "LocalLLaMA"]
sources:
  - title: "zai-org/GLM-5.4 model card (Hugging Face)"
    url: https://huggingface.co/zai-org/GLM-5.4
  - title: "GLM-5.4: Toward Generalized Coding with Our First Loop Transformer (Z.ai)"
    url: https://z.ai/blog/glm-5.4
  - title: "GLM-5.4 License, current version (Hugging Face)"
    url: https://huggingface.co/zai-org/GLM-5.4/blob/main/LICENSE
  - title: "GLM-5.4 License, initial commit of 23 December 2026 (Hugging Face)"
    url: https://huggingface.co/zai-org/GLM-5.4/blob/cd20088dd857fdd2f08cf7a040e7d82a1133e32c/LICENSE
  - title: "zai-org/GLM-5.4 commit history (Hugging Face)"
    url: https://huggingface.co/zai-org/GLM-5.4/commits/main
faq:
  - q: "When did Z.ai release the GLM-5.4 weights?"
    a: "The zai-org/GLM-5.4 repository on Hugging Face records its initial commit at 11:21 UTC on 23 December 2026, which is 22:21 AEDT that day. A second commit, titled Update LICENSE, followed at 15:32 UTC, or 02:32 AEDT on 24 December."
  - q: "How big is GLM-5.4?"
    a: "The safetensors metadata on Hugging Face lists 753,985,860,610 parameters, about 754 billion, most of them stored in FP8. The repository files total about 780GB. Z.ai's blog describes the design as looping 28 layers of the GLM-5 base model for two iterations."
  - q: "What is a Loop Transformer?"
    a: "In a standard Transformer each layer runs once per forward pass. In a Loop Transformer a group of weight-shared layers runs for multiple iterations, refining the hidden states from the previous pass, which gives a deeper network without adding parameters. Z.ai says it adapted an already pre-trained base model into a Loop Transformer through continued training rather than pre-training from scratch."
  - q: "What licence are the GLM-5.4 weights under?"
    a: "Z.ai's own GLM-5.4 License, which Hugging Face lists as other. It grants broad rights to use, copy, modify, distribute, sell and fine-tune the model, but a licensee or its affiliates that run a model-as-a-service business with aggregate revenue above US$1 billion in any consecutive 12 months must pass Z.ai's security review before using the model or its derivatives for any commercial purpose. The initial upload set that threshold at US$10 billion."
  - q: "What does Z.ai claim about GLM-5.4's ability?"
    a: "Z.ai says GLM-5.4 reaches intelligence levels comparable to 2T to 3T parameter models, and that it marks the start of what it calls Generalized Coding. Z.ai also says the model tends to get caught in overly long marathon thinking loops. These are the company's own claims."
---

Z.ai has released the weights for GLM-5.4, the model it calls its first flagship built on a Loop Transformer architecture[[1]](https://huggingface.co/zai-org/GLM-5.4). The initial commit to the zai-org/GLM-5.4 repository on Hugging Face is timestamped 11:21 UTC on 23 December 2026, or 22:21 AEDT[[5]](https://huggingface.co/zai-org/GLM-5.4/commits/main).

The release follows Z.ai's GLM-5.4 blog post of 23 November 2026, which described the hosted model and said the company planned to "open-source the model weights responsibly after completing necessary safety hardening"[[2]](https://z.ai/blog/glm-5.4). The model card now also points to GLM-5.4 API services on the Z.ai API Platform[[1]](https://huggingface.co/zai-org/GLM-5.4).

## What Z.ai says the model can do

The model card says GLM-5.4 is "our first flagship model built on the Loop Transformer architecture, reaching intelligence levels comparable to 2T-3T parameter models"[[1]](https://huggingface.co/zai-org/GLM-5.4). It adds that GLM-5.4 "marks the start of Generalized Coding, where code becomes the foundation for solving a much wider range of tasks"[[1]](https://huggingface.co/zai-org/GLM-5.4).

Z.ai's blog shows the model writing code to generate and edit video, build complete games, and handle 3D modelling and mechanical design, including a six-axis robotic arm modelled in FreeCAD[[2]](https://z.ai/blog/glm-5.4). It also acknowledges a limitation: the model "tends to get caught in overly long 'marathon thinking' loops", although Z.ai says this prolonged reflection and self-correction consistently improves accuracy beyond its parameter count[[2]](https://z.ai/blog/glm-5.4). These are Z.ai's own claims, and the sources do not include independent benchmark results for the released weights.

## How the loop works

In a standard Transformer, each layer runs once per forward pass. In a Loop Transformer, a group of weight-shared layers runs for multiple iterations, refining the hidden states from the previous pass, which gives a deeper network without increasing the parameter count[[2]](https://z.ai/blog/glm-5.4). Z.ai says looping a model trained from scratch still lags behind unshared models under the same pre-training budget, so it instead adapted an already pre-trained base model into a Loop Transformer through continued training[[2]](https://z.ai/blog/glm-5.4).

According to Z.ai, GLM-5.4 loops 28 layers of the GLM-5 base model for two iterations[[2]](https://z.ai/blog/glm-5.4). To balance gains against deployment costs at what it calls the 750B scale, Z.ai describes three changes[[2]](https://z.ai/blog/glm-5.4):

- Gated progressive updates, where independent per-token gates for each iteration control how much of each pass is written back into the residual stream[[2]](https://z.ai/blog/glm-5.4).
- A hybrid KV cache that combines global sharing with an independent sliding window, so an extra loop only costs one sliding window of KV cache rather than a full context cache[[2]](https://z.ai/blog/glm-5.4).
- Sparse attention index reuse, where the second loop reuses the attention indices generated by the first loop's indexer, adding no indexing overhead[[2]](https://z.ai/blog/glm-5.4).

Z.ai says it validated the design across 1B, 4B, 30B and 750B base models[[2]](https://z.ai/blog/glm-5.4). In a controlled comparison on a 30B model with identical parameter counts and about 10% more total training compute, it reports clear gains for the looped version, with the largest gains in maths, scientific reasoning and long-context tasks, and average output length dropping by 10% to 14% on most benchmarks such as GPQA-Diamond and MMLU-Pro[[2]](https://z.ai/blog/glm-5.4).

## Size and serving

The safetensors metadata on Hugging Face lists 753,985,860,610 parameters in total, about 754 billion, of which 751,226,191,872 are stored in FP8[[1]](https://huggingface.co/zai-org/GLM-5.4). The repository files add up to about 780GB[[1]](https://huggingface.co/zai-org/GLM-5.4). The card lists local deployment through SGLang, vLLM, TokenSpeed and Transformers[[1]](https://huggingface.co/zai-org/GLM-5.4).

Z.ai's November blog said the hosted model reaches up to 200 tokens a second during off-peak hours and maintains 70 to 80 tokens a second at peak load[[2]](https://z.ai/blog/glm-5.4). Those figures describe Z.ai's own service, not local deployments.

## The licence, and a threshold that changed

The weights are released under Z.ai's own GLM-5.4 License, which Hugging Face records as "other"[[1]](https://huggingface.co/zai-org/GLM-5.4)[[3]](https://huggingface.co/zai-org/GLM-5.4/blob/main/LICENSE). The licence grants rights to use, copy, modify, merge, publish, distribute, sublicense and sell the software, and to run, deploy, fine-tune or otherwise modify it and create derivative works, on condition that the copyright and permission notice is kept and that use complies with applicable laws[[3]](https://huggingface.co/zai-org/GLM-5.4/blob/main/LICENSE).

It adds one commercial condition. If a licensee or its affiliates operate a model-as-a-service business and their aggregate revenue exceeds a set amount in any consecutive 12 months, they must pass Z.ai's security review before using the software or its derivative works for any commercial purpose, with the scope and method of the review reasonably determined by Z.ai[[3]](https://huggingface.co/zai-org/GLM-5.4/blob/main/LICENSE). The licence defines model as a service as giving a third party access to language model inference or fine-tuning, such as through an API, in a way that lets them exercise meaningful control over the inputs, parameters or training data[[3]](https://huggingface.co/zai-org/GLM-5.4/blob/main/LICENSE).

That threshold changed within hours of the release. The licence in the initial commit set it at US$10 billion[[4]](https://huggingface.co/zai-org/GLM-5.4/blob/cd20088dd857fdd2f08cf7a040e7d82a1133e32c/LICENSE). The "Update LICENSE" commit at 15:32 UTC on 23 December, about four hours later, lowered it to US$1 billion, which is the current text[[5]](https://huggingface.co/zai-org/GLM-5.4/commits/main)[[3]](https://huggingface.co/zai-org/GLM-5.4/blob/main/LICENSE). Z.ai has not explained the change in the sources reviewed here.

## Why it matters

GLM-5.4 puts a frontier-scale model that Z.ai compares with 2T to 3T parameter systems into the hands of anyone who can host about 780GB of weights[[1]](https://huggingface.co/zai-org/GLM-5.4). The loop design is Z.ai's bet that extra computation at inference time can lift a model beyond what its parameter count would suggest[[2]](https://z.ai/blog/glm-5.4). For hosting providers, the licence revision matters too: the group of model-as-a-service businesses that need Z.ai's security review is now defined by a US$1 billion revenue line rather than US$10 billion[[3]](https://huggingface.co/zai-org/GLM-5.4/blob/main/LICENSE)[[4]](https://huggingface.co/zai-org/GLM-5.4/blob/cd20088dd857fdd2f08cf7a040e7d82a1133e32c/LICENSE).
