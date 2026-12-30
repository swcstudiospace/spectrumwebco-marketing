---
title: "Ant's inclusionAI ships Duo 1.2, an open video-call model that listens, watches and talks back at once"
seo_title: "inclusionAI Duo 1.2: open full-duplex video-call model"
summary: "Ant Group's inclusionAI has published Duo 1.2 weights on Hugging Face. Duo takes in camera and microphone input continuously while generating a talking video character, and the team claims it can now run indefinitely without visual degradation. The weights carry the MiniMax H3 licence, which excludes the US, EU, UK and South Korea."
date: 2026-12-29T17:05:00+11:00
category: SI
tags: ["Open Weights", "inclusionAI", "Ant Group", "Duo", "Multimodal", "Video Generation", "Avatars", "World Models", "China"]
sources:
  - title: "Duo: A Reciprocal World Model for Full-Duplex Interaction (inclusionAI on GitHub)"
    url: https://github.com/inclusionAI/Duo
  - title: "Duo-1.2-causal-base model card (Hugging Face)"
    url: https://huggingface.co/inclusionAI/Duo-1.2-causal-base
  - title: "Duo-1.2-distill model card (Hugging Face)"
    url: https://huggingface.co/inclusionAI/Duo-1.2-distill
  - title: "MiniMax H3 Community License Agreement, as shipped with Duo 1.2 (Hugging Face)"
    url: https://huggingface.co/inclusionAI/Duo-1.2-causal-base/blob/main/LICENSE
  - title: "Duo 1.2 Weights: 157 GB, and the License Excludes the US (OpenLux)"
    url: https://www.openlux.ai/ai-news/1193
  - title: "Duo paper (arXiv 2611.15131)"
    url: https://arxiv.org/abs/2611.15131
faq:
  - q: "What is Duo?"
    a: "A full-duplex audio-visual model from inclusionAI, Ant Group's open-model organisation. It continuously watches and listens through your camera and microphone while generating a talking video character, so you can interrupt it and it can decide when to speak or stay quiet."
  - q: "Can I use Duo 1.2 in Australia?"
    a: "The weights are released under the MiniMax H3 Community License, whose 'Applicable Territory' is worldwide except the European Union, the United Kingdom, South Korea and the United States. Australia is not on that excluded list, but check the full terms, including the acceptable use policy, before using it."
  - q: "Isn't the project Apache 2.0?"
    a: "The GitHub repository shows an Apache 2.0 badge, but the model cards say the weights were initialised from MiniMax H3 and point to the MiniMax H3 licence and NOTICE files, which govern the weights."
  - q: "How much hardware does it need?"
    a: "A lot. OpenLux measured the base bundle at about 154 GB, with the distilled add-on bringing the download to about 157 GB. It reports the README asks for two CUDA GPUs for offline use and that the live example deployment targets eight GPUs for a single session."
---

**inclusionAI**, Ant Group's open-model organisation, has released the weights for **Duo 1.2**, a model built for live video calls rather than chat[[1]](https://github.com/inclusionAI/Duo).

Duo continuously takes in audio and video while responding in real time, which the team says enables "full-duplex conversations with natural turn-taking and interruptions". It calls the design a "Reciprocal World Model"[[1]](https://github.com/inclusionAI/Duo).

## What is new in 1.2

The weights landed on 28 December in base, four-step distilled and quantised versions[[1]](https://github.com/inclusionAI/Duo). According to the team's README, version 1.2:

- **Runs indefinitely.** Duo "can generate video indefinitely without losing visual detail over time". The team shows four frames from a single three-hour session in which the speaker and background stay consistent[[1]](https://github.com/inclusionAI/Duo).
- **Looks better**, with what the team calls dramatically improved video quality[[1]](https://github.com/inclusionAI/Duo).
- **Talks more naturally.** It can improvise, knows when to stop speaking and answers questions about what it sees, such as how many people are in the frame[[1]](https://github.com/inclusionAI/Duo).
- **Plays more characters**, from lifelike humans to talking animals, mythical creatures and everyday objects[[1]](https://github.com/inclusionAI/Duo).
- **Hears better**, with more accurate speech recognition and a redesigned web interface[[1]](https://github.com/inclusionAI/Duo).

These are the developer's own claims. OpenLux, which read the repositories and serving guides but did not run the model, notes the README gives no benchmark scores for 1.2, and that the live serving guide keeps only a limited window of recent conversation and ends a call when that runs out[[5]](https://www.openlux.ai/ai-news/1193).

## How it works

Duo splits the job in two. An **Intent** model works out what is happening and what to say, and a **Realization** model turns that into matching sound and pictures. Both run on one shared timeline in short chunks, with attention masks that stop either module from seeing future input[[1]](https://github.com/inclusionAI/Duo). The approach was introduced in the team's November paper[[6]](https://arxiv.org/abs/2611.15131).

The base bundle packages the Realization weights and backbone, the Intent model and adapter, video and audio codecs, a speech recogniser and a forced aligner[[2]](https://huggingface.co/inclusionAI/Duo-1.2-causal-base). The distilled add-on cuts sampling from 50 steps to four, but still depends on the base bundle[[3]](https://huggingface.co/inclusionAI/Duo-1.2-distill).

## Big downloads, and a licence with borders

This is not a laptop model. OpenLux measured the base bundle at about **154 GB**, or about **157 GB** with the distilled add-on, and reports that the live demo's example deployment targets **eight GPUs for one conversation**[[5]](https://www.openlux.ai/ai-news/1193).

The licence matters too. The GitHub page carries an Apache 2.0 badge[[1]](https://github.com/inclusionAI/Duo), but the model cards say the weights were initialised from **MiniMax H3** and point to its licence[[2]](https://huggingface.co/inclusionAI/Duo-1.2-causal-base). That licence covers the world except the **European Union, the United Kingdom, South Korea and the United States**[[4]](https://huggingface.co/inclusionAI/Duo-1.2-causal-base/blob/main/LICENSE). Australia is not excluded.

## Why it matters

Most open models still wait for you to finish before they answer. Duo is an open option for avatars, tutors, game characters and video assistants that react while you are still talking, though its hardware bill and territorial licence will limit who can deploy it.
