---
title: "Ant's inclusionAI open-sources LLaDA3.0-Air-Preview, a 100B+ vision model that drafts with diffusion"
seo_title: "LLaDA3.0-Air-Preview: Ant's open diffusion vision model"
summary: "Ant Group's inclusionAI has published LLaDA3.0-Air-Preview on Hugging Face under the MIT licence. The 124B-parameter mixture-of-experts vision-language model drafts tokens in parallel with block diffusion, then checks them in one autoregressive pass, and the team reports roughly 2.4x to 3.3x speedups over plain autoregressive decoding."
date: 2026-12-31T18:05:00+11:00
category: SI
tags: ["Open Weights", "inclusionAI", "Ant Group", "LLaDA", "Diffusion Language Models", "Multimodal", "Mixture of Experts", "China"]
sources:
  - title: "LLaDA3.0-Air-Preview model card (Hugging Face)"
    url: https://huggingface.co/inclusionAI/LLaDA3.0-Air-Preview
  - title: "LLaDA3.0-Air-Preview tech blog (inclusionAI)"
    url: https://www.inclusion-ai.org/LLaDA3.0/
  - title: "Ling-3.2-Air base model (Hugging Face)"
    url: https://huggingface.co/inclusionAI/Ling-3.2-air
  - title: "LLaDA3.0-Air-Preview LICENSE (Hugging Face)"
    url: https://huggingface.co/inclusionAI/LLaDA3.0-Air-Preview/blob/main/LICENSE
  - title: "SGLang asahi/llada3_moe branch (GitHub)"
    url: https://github.com/AsaHIXx/sglang/tree/asahi/llada3_moe
faq:
  - q: "What is LLaDA3.0-Air-Preview?"
    a: "An open-weights vision-language model from inclusionAI, Ant Group's open-model organisation. It has over 100 billion parameters and is built on Ling-3.2-Air, a 124B-parameter mixture-of-experts model that activates about 5.5B parameters per token."
  - q: "What is self-speculative decoding?"
    a: "The model drafts several tokens at once using block diffusion, then verifies them with a single autoregressive pass of the same model. Because one model does both jobs, no separate draft model is needed."
  - q: "How much faster is it?"
    a: "inclusionAI reports end-to-end speedups over autoregressive decoding on the same model of 3.27x on general tasks and 2.58x on vision-language tasks, plus 2.44x per model step on agentic tasks. It notes that speedups vary with workload, hardware and serving settings."
  - q: "What do I need to run it?"
    a: "The model card asks for Linux with four GPUs that support BF16 and FlashAttention-3, a custom SGLang branch, and about 233 GiB of disk for the full snapshot. The default setup serves one request at a time."
  - q: "Can I use it commercially?"
    a: "The weights are released under the MIT licence, which permits commercial use. The repository also includes third-party notices for the base model and accompanying code, so check those before you ship."
---

**inclusionAI**, Ant Group's open-model organisation, has published **LLaDA3.0-Air-Preview** on Hugging Face, a vision-language model with more than 100 billion parameters released under the **MIT licence**[[1]](https://huggingface.co/inclusionAI/LLaDA3.0-Air-Preview).

The interesting part is how it writes. Most large language models generate one token at a time. LLaDA3.0-Air-Preview uses what the team calls **self-speculative decoding**: it drafts a block of tokens in parallel using block diffusion, then verifies them with a single autoregressive pass of the same model, so no separate draft model is required[[1]](https://huggingface.co/inclusionAI/LLaDA3.0-Air-Preview).

## What's under the hood

The model is built on **Ling-3.2-Air**, a 124B-parameter mixture-of-experts model that activates about 5.5B parameters per token and uses hybrid attention[[3]](https://huggingface.co/inclusionAI/Ling-3.2-air). inclusionAI kept training it on two goals at once: ordinary next-token prediction and reconstructing masked blocks of text[[1]](https://huggingface.co/inclusionAI/LLaDA3.0-Air-Preview).

A few pieces make that work, according to the model card[[1]](https://huggingface.co/inclusionAI/LLaDA3.0-Air-Preview):

- **BiKDA** lets tokens look both ways inside a block while keeping causal order between blocks.
- **SOLDIFF** learns which masked tokens to reveal first during training.
- A **correction head** rescores later draft tokens without another pass through the full model.

Context is 262,144 tokens natively, with an optional YaRN setting that stretches it to about 1M tokens, though the team says multimodal accuracy near that limit is unverified[[1]](https://huggingface.co/inclusionAI/LLaDA3.0-Air-Preview).

## The numbers

Against plain autoregressive decoding on the same model, inclusionAI reports end-to-end speedups of **3.27x** on general tasks and **2.58x** on vision-language tasks, plus **2.44x** per model step on agentic tasks[[1]](https://huggingface.co/inclusionAI/LLaDA3.0-Air-Preview).

On quality, the team's own benchmark table lists **93.33** on AIME 2026, **86.11** on GPQA Diamond, **73.03** on Terminal-Bench 2.1, **51.98** on SWE-bench Pro and **90.82** on OmniDocBench 1.5[[1]](https://huggingface.co/inclusionAI/LLaDA3.0-Air-Preview). These are vendor-run results, and the card notes that settings vary across the comparison models.

The project's tech blog shows demos including Python simulations, SVG posters and small web apps generated by the model[[2]](https://www.inclusion-ai.org/LLaDA3.0/).

## Not a laptop model

The full snapshot is about **233 GiB**. The quick start calls for Linux with **four GPUs** that support BF16 and FlashAttention-3, running a custom SGLang branch with four-way tensor parallelism and one active request[[1]](https://huggingface.co/inclusionAI/LLaDA3.0-Air-Preview)[[5]](https://github.com/AsaHIXx/sglang/tree/asahi/llada3_moe).

The weights themselves are MIT-licensed, with separate notices for the base model and bundled code[[4]](https://huggingface.co/inclusionAI/LLaDA3.0-Air-Preview/blob/main/LICENSE).

## Why it matters

Diffusion-style text generation has mostly lived in research papers and smaller models. Putting it inside a 100B-plus open vision model, and pairing it with an autoregressive check so quality does not have to drop, is a serious test of whether parallel drafting can cut inference costs at scale. As a preview with a custom serving stack, it is one for teams with real GPUs to try first.
