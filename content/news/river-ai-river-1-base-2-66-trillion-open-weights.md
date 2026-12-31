---
title: "River AI releases River-1-Base, a 2.66 trillion parameter open-weights model"
seo_title: "River AI releases 2.66T open-weights River-1-Base"
summary: "US company River AI has published the weights of River-1-Base on Hugging Face. The mixture-of-experts model has 2.66 trillion parameters, activates 52.8 billion per token and supports a native one million token context."
date: 2027-01-01T08:50:00+11:00
category: SI
tags: ["Open Weights", "River AI", "River-1", "Mixture of Experts", "Pretraining", "Nvidia", "United States"]
sources:
  - title: "Introducing River-1-Base: Beyond Frontier Efficiency (River AI)"
    url: https://river.ai/river-1-base
  - title: "River-1-Base model card (Hugging Face)"
    url: https://huggingface.co/riverai-org/River-1-Base
  - title: "River-1 Open Model License Agreement (Hugging Face)"
    url: https://huggingface.co/riverai-org/River-1-Base/blob/main/LICENSE
faq:
  - q: "What is River-1-Base?"
    a: "An open-weights mixture-of-experts foundation model from River AI. It has 2.66 trillion parameters in total, activates 52.8 billion per token and has a native context window of 1,048,576 tokens."
  - q: "Can I chat with River-1-Base?"
    a: "Not as a chat assistant out of the box. The model card describes it as a pretrained base checkpoint, not an instruction-tuned or chat model, and recommends raw document or code completion prompts."
  - q: "Can River-1-Base run on a home computer?"
    a: "It is far beyond a typical home setup. The download is 5.32 TB across 254 files, and the model card describes serving it across 16-way expert parallelism with large memory tables offloaded to host RAM."
  - q: "Is River-1-Base free for commercial use?"
    a: "River says its licence permits commercial use. The licence text requires any AI model created or improved using the model or its outputs to begin its name with River-1, and use must comply with River's Acceptable Use Policy."
---

**River AI** has released **River-1-Base**, an open-weights foundation model with **2.66 trillion parameters** and a native context window of **one million tokens**. The US company announced the model on 31 December 2026 and published the weights on Hugging Face[[1]](https://river.ai/river-1-base)[[2]](https://huggingface.co/riverai-org/River-1-Base).

## A very sparse mixture of experts

River-1-Base activates **52.8 billion parameters per token**. Each of its 62 layers has 1,536 routed experts, and a router picks 16 of them for each token, alongside two shared experts. River says that ratio of about 50 to one between total and active parameters is the highest sparsity of any public autoregressive foundation model[[1]](https://river.ai/river-1-base)[[2]](https://huggingface.co/riverai-org/River-1-Base).

The company says a team of **four people** built the project in roughly **60 days**, including a Rust and CUDA training engine written from scratch. It trained the model on **15.42 trillion tokens** using **2,304 Nvidia GB300 GPUs**, sustaining 57.3% model FLOP utilisation, a measure of how efficiently the hardware's computing capacity is used[[1]](https://river.ai/river-1-base).

River estimates the run used about 1.38 million GPU-hours. At an example market rate of US$5.45 per hour, it puts the cost at roughly **US$7.5 million**[[1]](https://river.ai/river-1-base).

## River's benchmark results

River claims the model outperforms base and post-trained models built with two to ten times more pretraining compute. In its own comparison against **DeepSeek-V4-Pro-Base**, which was trained on 33 trillion tokens, River-1-Base scores[[1]](https://river.ai/river-1-base):

- **59.91%** versus 44.40% on a 232-task execution subset of SWE-bench Verified.
- **82.18%** versus 71.24% on MATH.
- **57.07%** versus 51.52% on GPQA Diamond.
- **50.50%** versus 47.71% on LongBench-v2, tested at 256K tokens[[1]](https://river.ai/river-1-base).

These are the company's own evaluations. River also lists trade-offs: because training focused on code, science and long documents, the model trails DeepSeek-V4-Pro-Base on the SimpleQA and TriviaQA tests of factual recall, as well as on broad recall of non-English web content[[1]](https://river.ai/river-1-base).

## Built for further training, in a data centre

The model card is explicit that this is a **pretrained base checkpoint**, not an instruction-tuned or chat model. River suggests using raw document or code completion prompts, and offers post-training through the River API for teams that want to specialise it[[1]](https://river.ai/river-1-base)[[2]](https://huggingface.co/riverai-org/River-1-Base).

The download is **5.32 TB** across 254 safetensors files. The card's serving design splits experts across 16-way parallelism and keeps two large memory tables, about 469 GB combined, in host CPU memory, leaving roughly 1.88 TB of lower-precision weights in GPU memory[[2]](https://huggingface.co/riverai-org/River-1-Base).

## Read the licence itself

River describes the licence as permitting commercial use, research, fine-tuning and redistribution. Its blog says downstream models only need to carry "River" in their name[[1]](https://river.ai/river-1-base). The licence text on Hugging Face is more specific: any AI model created, trained, fine-tuned or otherwise improved using River-1 or its outputs must have a name that **begins with "River-1"**. Redistribution also requires retaining the licence terms and an attribution notice, and use must comply with River's Acceptable Use Policy[[3]](https://huggingface.co/riverai-org/River-1-Base/blob/main/LICENSE).

## Why it matters

River-1-Base is an argument that a small team can pretrain a trillion-parameter model efficiently by making it extremely sparse. For organisations that want to own and adapt their own models, the weights offer a starting point for coding and scientific work. The hardware requirements, and the stricter naming rule in the licence, are the two practical constraints to check first.
