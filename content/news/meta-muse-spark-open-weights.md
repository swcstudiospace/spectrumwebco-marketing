---
title: "Meta opens Muse Spark weights, and it runs on two Mac Studios"
summary: "Meta has released the weights for Muse Spark Open, an 816B-parameter coding and agent model with a 1M-token context that runs locally on two Apple M5 Ultra Mac Studios. Here is what it means for teams deciding between hosted and self-run models."
date: 2026-10-16T09:00:00+11:00
category: SI
tags: ["Meta", "Open weights", "Agents", "Apple MLX"]
image:
  src: https://research.meta.ai/articles/muse-spark-open/social/muse-spark-1-2-open-weights-social-v2.webp
  alt: "Meta's Muse Spark Open Weights announcement artwork, blue lines flowing across a pale surface with the caption 'The most capable US open-weight model to date'"
  credit: "Meta AI Research, official announcement artwork, used with attribution"
  href: https://research.meta.ai/blog/muse-spark-open
  width: 1200
  height: 630
sources:
  - title: "Introducing Muse Spark Open, the most capable US open-weight model to date (Meta AI Research)"
    url: https://research.meta.ai/blog/muse-spark-open
  - title: "Muse Spark Open model collection on Hugging Face"
    url: https://huggingface.co/collections/meta-models/muse-spark-open
  - title: "Apple and Meta team up to make Muse AI model run on Mac computers (CNBC)"
    url: https://www.cnbc.com/2026/10/15/apple-meta-partner-ai.html
faq:
  - q: "What is Muse Spark Open?"
    a: "Muse Spark Open is the open-weight version of Meta's Muse Spark model, released on 15 October 2026 (US time). It is natively multimodal, has 816 billion total parameters with 42 billion active per token, and supports a 1 million token context window. Meta built it for coding, long-horizon agent work and multi-step reasoning."
  - q: "Can Muse Spark Open really run on a Mac?"
    a: "Yes, but not on one. Meta says it runs on two Apple M5 Ultra Mac Studios using Apple's MLX framework, because each Mac Studio's GPU can use up to 512 GB of unified memory. CNBC reports customers can pair between two and four Mac Studios."
  - q: "Where can developers get Muse Spark Open?"
    a: "Hosted access is available through Baseten, Fireworks AI, Groq, Modal, Nebius, OpenRouter and Together AI. The weights can be downloaded from Hugging Face, Amazon SageMaker AI, Google Cloud Model Garden and Microsoft Foundry Models."
  - q: "Is Muse Spark Open free for commercial use?"
    a: "Not without limits. Meta is releasing it under the Muse Model License, which it describes as having limited commercial terms that let many developers use the model for free. Teams should read the licence before building a paid product on it."
  - q: "Which inference engines support Muse Spark Open?"
    a: "Meta lists SGLang, vLLM, TensorRT-LLM, Hugging Face Transformers, Apple MLX, llama.cpp and Unsloth, with optimisations for AMD, Apple, Intel and NVIDIA hardware. It also ships custom Helion GPU kernels in SGLang."
  - q: "Is Muse Spark Open safe to deploy?"
    a: "Meta says the model received additional safety post-training because open weights carry extra risk, and that it met the release thresholds in its Meta Superintelligence Scaling Framework. Detailed results are in the model card, with a full evaluation report still to come."
---
Meta has released the weights for Muse Spark Open, which it calls the most capable US open-weight model to date[[1]](https://research.meta.ai/blog/muse-spark-open). It is a natively multimodal model with 816 billion total parameters, 42 billion active, and a 1 million token context window, built for coding and agent work[[1]](https://research.meta.ai/blog/muse-spark-open).

## Frontier-class weights you can download

The weights are on Hugging Face, Amazon SageMaker AI, Google Cloud Model Garden and Microsoft Foundry Models, and hosted APIs are live at Baseten, Fireworks AI, Groq, Modal, Nebius, OpenRouter and Together AI[[1]](https://research.meta.ai/blog/muse-spark-open)[[2]](https://huggingface.co/collections/meta-models/muse-spark-open). Meta says it runs on SGLang, vLLM, TensorRT-LLM, Hugging Face Transformers, Apple MLX, llama.cpp and Unsloth, and it ships custom Helion GPU kernels in SGLang that Meta measured at 1.03 to 3.95 times faster at kernel level on NVIDIA and AMD GPUs[[1]](https://research.meta.ai/blog/muse-spark-open).

## Two Mac Studios instead of a data centre

The headline trick is local deployment. Each Apple M5 Ultra Mac Studio can give its GPU up to 512 GB of unified memory, so two machines hold the whole model, and Meta says the pair behaves like one machine with a terabyte of memory[[1]](https://research.meta.ai/blog/muse-spark-open). CNBC reports customers can link two to four Mac Studios, and that Apple published benchmarks and documentation on splitting open models across machines with MLX[[3]](https://www.cnbc.com/2026/10/15/apple-meta-partner-ai.html).

Meta tested agent workflows running entirely on-device, including shipping real iOS changes to the open-source Mastodon client Ice Cubes and driving DaVinci Resolve to find and crop video highlights[[1]](https://research.meta.ai/blog/muse-spark-open).

## The licence is the fine print

Muse Spark Open is released under the Muse Model License, which Meta describes as having limited commercial terms that allow many developers to use it free[[1]](https://research.meta.ai/blog/muse-spark-open). That is not the same as a permissive open-source licence, so check it before you build a paid product on top.

Meta also says the model had extra safety post-training and met the release thresholds in its Meta Superintelligence Scaling Framework, with a full evaluation report still to come[[1]](https://research.meta.ai/blog/muse-spark-open).

## What it changes for shipping teams

If your team has been blocked from frontier-grade coding agents because code or customer data cannot leave your network, this is a real option: a model in this class on hardware that sits on a desk. The trade-off is cost and setup. Two top-spec Mac Studios are a serious purchase, and hosted endpoints from the listed providers will still be the faster way to evaluate it. Start with a hosted trial on your own repos, then decide whether self-hosting pays for itself.
