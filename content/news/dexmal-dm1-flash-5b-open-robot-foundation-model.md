---
title: "Dexmal open-sources DM1-Flash, a 5B robot foundation model that runs on one RTX 4090"
seo_title: "Dexmal open-sources DM1-Flash 5B robot model"
summary: "Chinese robotics firm Dexmal has released DM1-Flash, a 5-billion-parameter robot foundation model with Thinking and Non-Thinking modes, under Apache 2.0. Weights and inference code are out now and run on a single RTX 4090, though the benchmark results are Dexmal's own."
date: 2026-12-29T08:20:00+11:00
category: SI
image: /news/dexmal-dm1-flash-header.jpg
image_alt: "Dexmal header graphic reading DM1-Flash: Towards Dexterous Intelligence over a green abstract background"
tags: ["Dexmal", "Robotics", "Open Weights", "Robot Foundation Models", "VLA", "vLLM", "Hugging Face", "Physical AI"]
sources:
  - title: "Dexmal/DM1-Flash model card (Hugging Face)"
    url: https://huggingface.co/Dexmal/DM1-Flash
  - title: "dexmal/opendm repository (GitHub)"
    url: https://github.com/dexmal/opendm
  - title: "Dexmal Open-Sources DM1-Flash, a 5B Robot Model That Trades Accuracy for Speed (The Robot Daily)"
    url: https://therobotdaily.com/dexmal-dm1-flash-5b-open-robot-model-apache
faq:
  - q: "What is DM1-Flash?"
    a: "It is a 5-billion-parameter robot foundation model from Dexmal that combines reasoning and dexterous manipulation in one policy. It can read text in a scene, plan multistep tasks and correct mistakes from visual feedback, and one checkpoint is meant to work across different robot arms."
  - q: "What hardware do I need to run it?"
    a: "Dexmal tested both modes on a single RTX 4090 with 24GB of memory through its Dexinf runtime in Docker. It also supports H100 80GB and RTX PRO 6000 Blackwell, and needs about 20.2GiB of disk and about 21GiB of free host RAM at startup. The RTX 4090 D, H100 PCIe and H200 are listed as unsupported for Dexinf."
  - q: "Can I use it commercially?"
    a: "The OpenDM repository is licensed under Apache 2.0, a permissive licence that allows commercial use. Check the model card before deploying, as training code and fine-tuning recipes for DM1-Flash have not been released yet."
  - q: "How good is it?"
    a: "On RoboChallenge Zero, a real-world zero-shot test of eight tasks, Dexmal reports 35% success, behind the top frontier model at 70% but with the fastest mean time of the 12 models listed. All published results come from Dexmal and have not been independently replicated."
---

**Dexmal** has released **DM1-Flash**, a lightweight 5-billion-parameter robot foundation model, with weights and inference code under the **Apache 2.0** licence[[1]](https://huggingface.co/Dexmal/DM1-Flash)[[2]](https://github.com/dexmal/opendm).

The company announced the release on 28 December, alongside native support in vLLM-Omni, so the model can be served in both of its modes on a single GPU[[2]](https://github.com/dexmal/opendm).

## One model, two modes

DM1-Flash learns "what to do" and "how to move" from robot demonstrations paired with the reasoning behind each action. Dexmal says it can read text in a scene, reason through multistep tasks and correct errors through visual feedback, and that a shared action representation lets it generalise zero-shot across different robot setups[[1]](https://huggingface.co/Dexmal/DM1-Flash).

The same checkpoint has a **Thinking** mode, which reasons explicitly before acting, and a **Non-Thinking** mode for direct, lower-latency action output[[1]](https://huggingface.co/Dexmal/DM1-Flash). Each inference request returns a chunk of 50 action steps; for the bundled PiperX dual-arm example that is 50 steps of 14 values[[1]](https://huggingface.co/Dexmal/DM1-Flash).

## Runs on a consumer GPU

Dexmal serves the model through **Dexinf**, its open-source Rust and CUDA runtime, in Docker. It tested both modes on a single **RTX 4090 (24GB)** and also supports the H100 80GB and RTX PRO 6000 Blackwell. The model takes about 20.2GiB of disk and needs about 21GiB of free host RAM at startup[[1]](https://huggingface.co/Dexmal/DM1-Flash).

The alternative vLLM-Omni route uses a dedicated `vllm/vllm-omni:dm1-flash` image, which Dexmal describes as experimental, with optimised kernels for Hopper GPUs and a fallback for other cards[[1]](https://huggingface.co/Dexmal/DM1-Flash).

## The benchmark picture

Dexmal's results are all its own, and they show a speed-for-accuracy trade[[2]](https://github.com/dexmal/opendm)[[3]](https://therobotdaily.com/dexmal-dm1-flash-5b-open-robot-model-apache):

- **RoboChallenge Zero** (real world, eight tasks): **35.00%** success, against 70.00% for the best frontier model listed, but with a mean time of **166.13 seconds**, the fastest of the 12 models in the table.
- **LIBERO-PRO** (simulation): **75.14%** zero-shot, ahead of the fine-tuned policies Dexmal compared against.
- **RoboLab** (120 tasks): **61.25%** zero-shot.
- **RoboDojo-Sim** (42 tasks): a score of 44.41 zero-shot, behind Claude Fable 5.2 at 64.90.

The Robot Daily notes that Dexmal's headline 62.92% figure comes from its own 178-task real-robot suite and has not been independently replicated, and that training code and fine-tuning recipes are still listed as coming later[[3]](https://therobotdaily.com/dexmal-dm1-flash-5b-open-robot-model-apache).

## Why it matters

Most capable robot policies are either closed or need serious hardware. DM1-Flash gives labs a permissively licensed policy they can test on a single gaming GPU, with a clear trade-off: about half the real-world success of the best frontier models, at a fraction of the size and much faster.
