---
title: "Fermion Research squeezes a 26B reasoning model into 4.8 GB with Neutrino-2"
seo_title: "Neutrino-2 fits a 26B reasoning model in 4.8 GB"
summary: "Fermion Research has released Neutrino-2, a compressed 26.4B-parameter looped reasoning model built on Thinking Machines Lab's Inkling-2-Mini. The company says it keeps 98.8% of the official release's average benchmark accuracy."
date: 2026-12-25T12:00:00+11:00
category: SI
tags: ["Fermion Research", "Neutrino-2", "Quantisation", "Local AI", "Open-weight models", "Reasoning models"]
image:
  src: /news/fermion-neutrino-2-26b-reasoning-4-8gb.jpg
  alt: "Fermion Research announcement graphic for the Neutrino-2 model"
  credit: "Fermion Research, official image from the Neutrino-2 announcement, used with attribution"
sources:
  - title: "Neutrino-2: Frontier 26B Reasoning in 4.8 GB (Fermion Research)"
    url: https://www.fermionresearch.com/research/neutrino-2/
faq:
  - q: "What is Neutrino-2?"
    a: "A 26.4B-parameter looped reasoning model compressed to 4.8 GB, built on Inkling-2-Mini by Thinking Machines Lab."
  - q: "What hardware does it need?"
    a: "Fermion lists Apple silicon Macs, plus Linux and Windows machines with an NVIDIA GPU that is Turing or newer with at least 8 GB."
  - q: "How much accuracy is lost?"
    a: "Fermion reports an 86.97% average across nine benchmarks against 88.01% for the 19.5 GB official release. These are the company's own results."
  - q: "Is it free to use commercially?"
    a: "Only for some. The weights are under the Fermion Community License 1.1, which is free for research, personal use and companies under US$1 million in both revenue and funding."
---

**Fermion Research** has released **Neutrino-2**, a 26.4B-parameter reasoning model that fits in a **4.8 GB** file. It is a compressed version of **Inkling-2-Mini** from Thinking Machines Lab, small enough to run on a fanless laptop[[1]](https://www.fermionresearch.com/research/neutrino-2/).

## What Fermion reports

Across nine reasoning, maths, coding and tool-use benchmarks, Neutrino-2 averaged 86.97%, against 88.01% for the 19.5 GB official release, or 98.8% of its score[[1]](https://www.fermionresearch.com/research/neutrino-2/).

The loss is uneven. It tied on MATH-500 and edged ahead on HumanEval+ and function calling, but scored 78.79% on GPQA-Diamond against 85.61% for the official release. All figures are Fermion's own[[1]](https://www.fermionresearch.com/research/neutrino-2/).

## Speed and memory

On a 16 GB M5 MacBook Air, the company reports up to 102.1 tokens per second sustained. On a single NVIDIA H100 it reports 2,073 tokens per second at a batch size of 288. A new cache compression method, Fermion-KV, fits the full 131,072-token context in 6.3 GB of RAM[[1]](https://www.fermionresearch.com/research/neutrino-2/).

The model uses a looped design, in which part of the network runs repeatedly for each token. That makes compression harder, because errors can feed back and compound over long reasoning chains[[1]](https://www.fermionresearch.com/research/neutrino-2/).

## Licence and availability

Weights are on Hugging Face. The **Fermion Community License 1.1** is free for research, education and personal use, and for companies under US$1 million in annual revenue and funding after registration. Larger companies need a commercial licence. The accompanying command-line agent, Fermion Collider, is open source under Apache 2.0[[1]](https://www.fermionresearch.com/research/neutrino-2/).
