---
title: "Sand.ai releases MAGI-2 weights, a 482B video model that generates sound in the same pass"
seo_title: "Sand.ai releases MAGI-2 482B video model weights"
summary: "Sand.ai has published the weights and inference code for MAGI-2, a 482-billion-parameter mixture-of-experts model that generates video and stereo audio together. It is free for non-commercial use, but any for-profit use needs a licence, and it needs eight GPUs with about 240GB of memory each."
date: 2026-12-29T09:05:00+11:00
category: SI
tags: ["Sand.ai", "MAGI-2", "Video Generation", "Open Weights", "Mixture of Experts", "vLLM", "SGLang", "Generative AI"]
sources:
  - title: "sand-ai/MAGI-2 model card (Hugging Face)"
    url: https://huggingface.co/sand-ai/MAGI-2
  - title: "SandAI-org/MAGI-2 inference code (GitHub)"
    url: https://github.com/SandAI-org/MAGI-2
  - title: "MAGI-2 on vLLM-Omni: Day-0 Support (vLLM Blog)"
    url: https://vllm.ai/blog/2026-12-29-magi2-day0
  - title: "SGLang Diffusion and Miles Add Day-0 Support for MAGI-2 (LMSYS Org)"
    url: https://www.lmsys.org/blog/2026-12-29-magi-2-day0-support
  - title: "Sand.ai's MAGI-2 video model is free to download (Sulat)"
    url: https://news.sulat.com/2026/12/29/magi-2-open-weights/
faq:
  - q: "What is MAGI-2?"
    a: "MAGI-2 is Sand.ai's audio-video generation model. It has 482 billion parameters, about 27 billion of them active per token, and generates a clip and its stereo soundtrack in one pass from a text prompt, a prompt plus a first frame, or a prompt plus reference images, videos and audio."
  - q: "Can I use MAGI-2 commercially?"
    a: "Not without a separate written licence. The MAGI Model Community License allows free non-commercial use, but any use by a for-profit organisation, including internal evaluation, and offering it as a hosted service need permission from Sand.ai. Using it or its outputs to train other models also needs written permission."
  - q: "What hardware does it need?"
    a: "Sand.ai's reference code needs eight GPUs with about 240GB of memory each. Each GPU holds about 146GB of the transformer in bf16, so 80GB and 141GB cards cannot hold the weights. The transformer alone is about 965GB, plus a 56GB Qwen3.5-27B text encoder."
  - q: "Is the download the same as Sand.ai's hosted version?"
    a: "Not quite. The open model outputs 540p or 720p at 25 or 12.5 fps. Sulat reports that the hosted version adds a separate stage that lifts video to 1080p, which is not in the download."
---

**Sand.ai** has released the weights and inference code for **MAGI-2**, a 482-billion-parameter model that generates video and its soundtrack together in one pass[[1]](https://huggingface.co/sand-ai/MAGI-2)[[2]](https://github.com/SandAI-org/MAGI-2).

The Beijing startup announced the release on X on 28 December, calling the base model open source, Sulat reports[[5]](https://news.sulat.com/2026/12/29/magi-2-open-weights/). The vLLM and SGLang projects shipped day-zero support the same day[[3]](https://vllm.ai/blog/2026-12-29-magi2-day0)[[4]](https://www.lmsys.org/blog/2026-12-29-magi-2-day0-support).

## Video and sound from one model

MAGI-2 works from a text prompt (text-to-video), a prompt plus a first-frame image (image-to-video), or a prompt plus reference images, videos and audio. It outputs **540p or 720p** at 25 or 12.5 fps with **stereo 44.1kHz audio**, generated directly at that size in **16 denoising steps** without classifier-free guidance[[1]](https://huggingface.co/sand-ai/MAGI-2).

It is a 40-layer mixture-of-experts transformer with **about 27 billion parameters active per token**. Layers 2 to 37 use 256 experts per head with eight active per token, and video, audio and text tokens share one sequence on a common time axis[[1]](https://huggingface.co/sand-ai/MAGI-2). The vLLM team explains that because attention spans both streams, the model can tie a sound, such as a cup hitting a saucer, to the motion on screen[[3]](https://vllm.ai/blog/2026-12-29-magi2-day0).

## You will need a serious cluster

The transformer weights alone are about **965GB** in bf16, plus a 56GB Qwen3.5-27B text encoder and smaller VAE and decoder models[[1]](https://huggingface.co/sand-ai/MAGI-2). Sand.ai's reference code needs **eight GPUs with about 240GB of memory each**. Each GPU holds about 146GB of weights, so 80GB and 141GB cards such as the H100 and H200 cannot run it as shipped[[2]](https://github.com/SandAI-org/MAGI-2).

The serving projects have already brought that down. vLLM-Omni ran a ten-second 720p clip on eight B300s in about 112 to 116 seconds, and switching the routed experts to NVFP4 cut peak memory by 84GiB without changing generation time much[[3]](https://vllm.ai/blog/2026-12-29-magi2-day0). SGLang Diffusion reports a ten-second 720p clip with audio in 115.5 seconds on eight H200s, and also supports AMD MI355X and MI350X GPUs[[4]](https://www.lmsys.org/blog/2026-12-29-magi-2-day0-support).

LMSYS also says MAGI-2 scores about 1,149 to 1,165 Elo on the Artificial Analysis Video Arena and debuted first in image-to-video with audio[[4]](https://www.lmsys.org/blog/2026-12-29-magi-2-day0-support).

## Open, with strings attached

The weights use Sand.ai's own **MAGI Model Community License**, not a standard open-source licence[[1]](https://huggingface.co/sand-ai/MAGI-2):

- **Free for non-commercial use**, including personal projects, non-profit teaching, academic research and non-profit open-source work.
- **Commercial use needs a written licence** at any scale, including internal evaluation by a for-profit company and offering MAGI-2 as a hosted service.
- **No training other models** on MAGI-2 or its outputs without permission, although non-commercial fine-tunes, LoRAs and quantisations of MAGI-2 itself are allowed.

Sulat notes that Sand.ai's earlier MAGI-1 and MAGI-2 Preview models remain under Apache 2.0, which allows business use, and that the hosted MAGI-2 adds a 1080p upscaling stage that is not in the download[[5]](https://news.sulat.com/2026/12/29/magi-2-open-weights/).

## Why it matters

MAGI-2 is one of the largest video generation models to be released with downloadable weights, and it generates synchronised audio natively. The hardware bar and the licence mean most people will use it through the serving projects or research labs rather than at home, but it gives researchers a frontier-scale audio-video model they can study and fine-tune.
