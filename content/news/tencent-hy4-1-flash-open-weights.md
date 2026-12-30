---
title: "Tencent opens Hy4.1 Flash, a 220B multimodal model that uses 12B parameters per token"
seo_title: "Tencent releases open weights for Hy4.1 Flash"
summary: "Tencent has published open weights for Hy4.1 Flash, a text-and-image model with 220B total parameters, 12B active per token and a context window of up to 1M tokens. It ships under the Tencent Hy License, which adds conditions for large model-as-a-service businesses."
date: 2026-12-25T08:00:00+11:00
category: SI
tags: ["Tencent", "Hy4.1 Flash", "Open-weight models", "Multimodal", "Computer use", "China AI"]
image:
  src: /news/tencent-hy4-1-flash-open-weights.png
  alt: "Tencent chart of its internal WorkIndex 2.0 score against cost per task for Hy4.1 Flash and other models"
  credit: "Tencent Hy, official chart from the Hy4.1 Flash model card, used with attribution"
sources:
  - title: "Hy4.1 flash model card (Tencent, Hugging Face)"
    url: https://huggingface.co/tencent/Hy4.1-flash
  - title: "Tencent Hy License, Version 1.0 (Tencent, Hugging Face)"
    url: https://huggingface.co/tencent/Hy4.1-flash/blob/main/LICENSE
faq:
  - q: "How big is Hy4.1 Flash?"
    a: "Tencent lists 220B total parameters, including 64B Engram parameters, with 12B active per token. It takes text and images, generates text and supports up to 1M tokens of context."
  - q: "Where can I download it?"
    a: "Weights are on Hugging Face, ModelScope and AtomGit, with an INT4 quantised version. The model card also links a GGUF repository."
  - q: "What licence does it use?"
    a: "The Tencent Hy License, which is derived from Apache 2.0 but is not Apache 2.0. Some large model-as-a-service businesses need a separate written licence."
  - q: "Can it be served with vLLM or SGLang?"
    a: "Yes. Tencent publishes recipes and prebuilt container images for both."
---

**Tencent** has released open weights for **Hy4.1 Flash**, which it calls its most cost-effective Hy model to date. The model has 220B total parameters, including 64B in its Engram lookup tables, but activates just 12B per token. It accepts text and images, generates text and supports a context window of up to 1M tokens[[1]](https://huggingface.co/tencent/Hy4.1-flash).

## What changed from Hy4

Tencent names three architectural changes. Hybrid attention interleaves sparse and sliding-window layers at a 1:3 ratio. LatentMoE runs routed experts in a smaller latent space, with each token using 16 of 512 routed experts plus one shared expert. An n-gram embedding called Engram retrieves learned two-word and three-word token patterns through hash lookups[[1]](https://huggingface.co/tencent/Hy4.1-flash).

The release also includes a drafter called DFly2.1 for speculative decoding. It reuses the main model's attention cache, so Tencent says it needs no extra cache memory[[1]](https://huggingface.co/tencent/Hy4.1-flash).

## What Tencent claims

The company reports major gains in knowledge work, frontend development and computer use. On OSWorld 2.1, a computer-use benchmark, it reports a 74.9% task success rate, 6.8 points higher than Hy4 Flash. It also says multi-app coordination and specialised professional workflows remain areas to improve. These are Tencent's own results[[1]](https://huggingface.co/tencent/Hy4.1-flash).

## Running it

An INT4 quantised version is published alongside the full instruct model, and the card links a GGUF repository. For production serving Tencent recommends **vLLM** or **SGLang** and provides prebuilt images for both. Support in the Transformers library had not yet been merged at release, so the card points to a pull request build[[1]](https://huggingface.co/tencent/Hy4.1-flash).

## Check the licence

The Tencent Hy License is based on Apache 2.0 with added commercial terms. A business offering model access to third parties needs a separate written licence if its gross revenue exceeds US$50 million over any 12 months, or before using the model in a product with more than 100 million monthly active users. Purely internal use is exempt, provided the model and its outputs are not made available to third parties[[2]](https://huggingface.co/tencent/Hy4.1-flash/blob/main/LICENSE).
