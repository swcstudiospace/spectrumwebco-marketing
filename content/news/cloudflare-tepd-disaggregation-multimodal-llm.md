---
title: "Cloudflare splits multimodal LLM serving into four stages to cut time to first token on Workers AI"
seo_title: "Cloudflare TEPD speeds up multimodal LLMs on Workers AI"
summary: "Cloudflare has detailed TEPD, a serving design that separates tokenising, image encoding, prefill and decode. In production on DeepSeek-V4.1-Flash-1214 it cut p95 time to first token by 51.9 per cent while processing 24.2 per cent more prompt tokens per second."
date: 2026-12-24T12:05:00+11:00
category: Tech
image: /news/cloudflare-tepd-disaggregation-multimodal-llm.png
image_alt: "Cloudflare Blog title card showing stacked blocks beside the headline about TEPD disaggregation"
image_credit: "Cloudflare"
tags: ["Cloudflare", "Workers AI", "Inference", "vLLM", "Multimodal AI"]
sources:
  - title: "Beyond prefill-decode: scaling open-weight multimodal LLMs with TEPD disaggregation (Cloudflare)"
    url: https://blog.cloudflare.com/tepd-disaggregation/
faq:
  - q: "What is TEPD disaggregation?"
    a: "Tokenise-encode-prefill-decode. It extends the usual prefill-decode split so tokenising runs on CPU-only replicas and image encoding runs on its own GPUs, ahead of prefill and decode."
  - q: "How much faster is it in production?"
    a: "Cloudflare reports that on DeepSeek-V4.1-Flash-1214, p50 time to first token fell below one second and p95 fell 51.9 per cent, from 10.31 seconds to 4.96 seconds. It notes that traffic mix and fleet size varied between the two windows compared."
  - q: "Why do images make serving harder?"
    a: "Each image has to be preprocessed and run through a vision encoder. Those caches sit on individual pods, so a follow-up request sent to a different pod could repeat the work even when the conversation was already cached."
  - q: "Can other teams use this?"
    a: "Cloudflare says it is working on upstream patches to vLLM and with the SGLang team to upstream the changes needed to enable TEPD there."
---

**Cloudflare** has detailed how it serves open-weight multimodal models on Workers AI, splitting the work into separate tokenise, encode, prefill and decode stages it calls **TEPD disaggregation**. In production on DeepSeek-V4.1-Flash-1214, the company says p95 time to first token fell 51.9 per cent[[1]](https://blog.cloudflare.com/tepd-disaggregation/).

## The problem

Most serving stacks already separate prefill, which processes the input, from decode, which generates the reply. Images add preprocessing and a vision encoder, and Cloudflare says those caches were local to individual pods. A request routed elsewhere could pay to process the same image again, even when the conversation history sat in its distributed cache. Running tokenisation, encoding and prefill on one pod also let large requests queue behind each other and forced the vision encoder to compete for GPU memory[[1]](https://blog.cloudflare.com/tepd-disaggregation/).

## What changed

The vision encoder now runs on dedicated GPUs using vLLM's encoder-only mode, and sends embeddings straight to the chosen prefill pod's GPU memory. Images already covered by a reusable cached prefix are not encoded again. Tokenising moves to CPU-only replicas, so the router knows the token IDs before it picks a GPU[[1]](https://blog.cloudflare.com/tepd-disaggregation/).

That routing relies on **KV Lookup**, a Rust service that tracks which cached pages sit on each GPU and in Mooncake, the distributed cache Cloudflare uses. During rollout, each replica tracked about 745 million keys in roughly 10 GiB of memory, with a p95 lookup latency of 5 ms[[1]](https://blog.cloudflare.com/tepd-disaggregation/).

## The numbers

In a benchmark of 512 document questions, each with four to six pages, TEPD delivered 2.3 times the request throughput of the prefill-decode baseline at four concurrent requests and 4.2 times at 32, or 3.1 times per active GPU. At 32, p90 time to first token fell from 3.16 seconds to 0.49 seconds[[1]](https://blog.cloudflare.com/tepd-disaggregation/).

A separate routing test raised the GPU cache hit rate from 58.2 per cent to 87.3 per cent[[1]](https://blog.cloudflare.com/tepd-disaggregation/).

In production, Cloudflare reports[[1]](https://blog.cloudflare.com/tepd-disaggregation/):

- p50 time to first token below one second.
- p95 time to first token down from 10.31 to 4.96 seconds.
- 24.2 per cent more prompt tokens processed per second.
- p99 prefill queue wait down from 4.43 to 2.20 seconds.
- 92.36 per cent of image encodings skipped for multimodal requests with cached prefixes.

The company cautions that traffic mix and fleet size varied between the production windows it compared, so those figures are not a controlled test[[1]](https://blog.cloudflare.com/tepd-disaggregation/).

## What comes next

Cloudflare plans to disaggregate tokenisation and, where relevant, encoding for the rest of its model catalogue over the coming weeks[[1]](https://blog.cloudflare.com/tepd-disaggregation/).
