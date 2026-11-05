---
title: "Ricursive's Ripple-65B Preview is a 65B open model that beats far bigger US rivals at agentic coding"
seo_title: "Ricursive releases Ripple-65B Preview open-weight coding model"
summary: "Ricursive Intelligence has released Ripple-65B Preview, a dense 65-billion-parameter model trained from scratch on 12 trillion tokens and published under Apache 2.0. It scores 80.52 on TerminalBench 2.1, ahead of several much larger US open-weight models, and is small enough to run on an NVIDIA DGX Spark."
date: 2026-11-05T11:20:00+11:00
category: SI
tags: ["Ricursive Intelligence", "Ripple-65B", "Open weights", "Open source", "Agentic coding", "LLM", "Apache 2.0", "NVIDIA"]
sources:
  - title: "Introducing Ripple-65B Preview, a Frontier Open-Weight Model (Ricursive Intelligence)"
    url: https://www.ricursive.com/ripple
  - title: "ricursiveAI/Ripple-65B-Preview model card (Hugging Face)"
    url: https://huggingface.co/ricursiveAI/Ripple-65B-Preview
  - title: "Ripple-65B Preview: Apache 2.0, a 1M Claim, a 16K API (OrcaRouter)"
    url: https://www.orcarouter.ai/blog/ripple-65b-preview-launch-review
  - title: "Ricursive Releases Ripple-65B Preview, an Open 65-Billion Parameter Model Built for Agentic Code (Neural Brew)"
    url: https://neuralbrew.ai/en/articles/2026/11/ricursive-ripple-65b-preview-open-model-agentic-code/
faq:
  - q: "What is Ripple-65B Preview?"
    a: "A 65-billion-parameter dense language model from Ricursive Intelligence, pretrained from scratch on 12 trillion tokens of mostly English text and code, with support for up to 1M tokens of context. It is a general-purpose variant of the model behind Ricursive's chip design platform."
  - q: "How good is it at coding?"
    a: "Ricursive reports 80.52 on TerminalBench 2.1, which it says is the best score among US open-weight models, ahead of Reflection Beam 501B (80.1), Meta Muse Spark Open 816B (76.4) and NVIDIA Nemotron 3 Ultra 550B (56.4). These are the company's own numbers."
  - q: "What's the license and where can I get it?"
    a: "All checkpoints are Apache 2.0. The weights are on Hugging Face, and the model is hosted on Together AI, GMI Cloud and OpenRouter, with Fireworks following."
  - q: "Can I run it locally?"
    a: "Ricursive says it fits on consumer hardware such as the NVIDIA DGX Spark and ships an experimental NVFP4 checkpoint of about 57 GB to help. The full BF16 instruct model is about 130 GB."
---
Ricursive Intelligence has released Ripple-65B Preview, an open-weight model it trained from scratch and says sets a new US open-weight high on agentic coding[[1]](https://www.ricursive.com/ripple). It's a 65-billion-parameter dense model pretrained on 12 trillion tokens, supports up to 1M tokens of context, and ships under Apache 2.0[[2]](https://huggingface.co/ricursiveAI/Ripple-65B-Preview).

## The benchmark claim

Ricursive reports a TerminalBench 2.1 score of 80.52, ahead of much larger US open-weight models including Reflection Beam 501B (80.1), Meta Muse Spark Open 816B (76.4), Thinking Machines Inkling 975B (63.8) and NVIDIA Nemotron 3 Ultra 550B (56.4)[[1]](https://www.ricursive.com/ripple). These are vendor-run results and haven't been independently verified yet[[4]](https://neuralbrew.ai/en/articles/2026/11/ricursive-ripple-65b-preview-open-model-agentic-code/).

The model is a general-purpose variant of the proprietary model that powers Ricursive's AI chip design platform[[1]](https://www.ricursive.com/ripple). The company says the Preview has had "relatively light posttraining, with a focus on agentic coding"[[2]](https://huggingface.co/ricursiveAI/Ripple-65B-Preview).

## A dense model from a tiny team

Rather than a mixture-of-experts design, Ricursive chose a modernised dense Transformer to keep training and serving simple[[2]](https://huggingface.co/ricursiveAI/Ripple-65B-Preview). It uses a thin-and-deep shape, with a narrow 5,120-wide hidden size and 80 layers, plus gated attention, activation clipping and value residuals[[2]](https://huggingface.co/ricursiveAI/Ripple-65B-Preview). Starting from an Olmo 3 baseline, the team says it improved compute efficiency on code by 16x across its model ladder, and it held about 40% hardware utilisation with no custom kernels while growing from one to five people[[2]](https://huggingface.co/ricursiveAI/Ripple-65B-Preview). Neural Brew reports that Ricursive puts the model's total research and development cost at $32 million[[4]](https://neuralbrew.ai/en/articles/2026/11/ricursive-ripple-65b-preview-open-model-agentic-code/).

## What you can download

Four repositories went up on Hugging Face: the BF16 instruct model at about 130 GB, an experimental NVFP4 build at about 57 GB, a pretrain-only base model, and a 4B draft model for speculative decoding[[3]](https://www.orcarouter.ai/blog/ripple-65b-preview-launch-review). Ricursive says the model fits on an NVIDIA DGX Spark and reaches 250 tokens a second on two B200 GPUs before quantisation[[2]](https://huggingface.co/ricursiveAI/Ripple-65B-Preview). It's also hosted on Together AI, GMI Cloud and OpenRouter, with Fireworks to follow[[1]](https://www.ricursive.com/ripple). One catch worth knowing: OrcaRouter notes the first commercial endpoint advertises a 16,384-token context, far short of the 1M the weights support[[3]](https://www.orcarouter.ai/blog/ripple-65b-preview-launch-review).

## Why it matters

Most of the strongest US open-weight models are now hundreds of billions of parameters. A 65B dense model that competes with them on agentic coding, under a permissive license and small enough for a desktop AI box, gives teams a realistic option for running a capable coding agent on their own hardware.
