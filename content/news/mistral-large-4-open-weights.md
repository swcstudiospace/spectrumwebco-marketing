---
title: "Mistral releases the open weights of Mistral Large 4"
summary: "Mistral has published the weights of Mistral Large 4, its 1-trillion-parameter multimodal model nicknamed Le Chonk, on Hugging Face. It says three more weeks of reinforcement learning since the October preview made it the strongest open-weight model for agentic coding and defensive cybersecurity."
date: 2026-10-30T16:30:00+11:00
category: SI
tags: ["Mistral", "Mistral Large 4", "Open weights", "Coding agents", "Cybersecurity"]
sources:
  - title: "Mistral Large 4 (Le Chonk) is now open weight (Mistral)"
    url: https://mistral.ai/news/mistral-large-4-oss/
  - title: "mistralai/Mistral-Large-4-1T-A52B model card (Hugging Face)"
    url: https://huggingface.co/mistralai/Mistral-Large-4-1T-A52B
  - title: "Mistral Ecosystem Open-Weight License (Hugging Face)"
    url: https://huggingface.co/mistralai/Mistral-Large-4-1T-A52B/raw/main/LICENSE
  - title: "Welcome Le Chonk: Mistral Large 4 on Hugging Face (Hugging Face blog)"
    url: https://huggingface.co/blog/mistral-large4
  - title: "Mistral releases weights for its trillion-parameter AI model, targeting cybersecurity (TechCrunch)"
    url: https://techcrunch.com/2026/10/29/mistral-releases-weights-for-its-trillion-parameter-ai-model-targeting-cybersecurity/
  - title: "Mistral releases open weights for its 1 trillion-parameter Large 4 model (The Next Web)"
    url: https://thenextweb.com/news/mistral-large-4-open-weights-release
  - title: "Mistral releases open weights for Mistral Large 4, providing sovereign control for the company's 'Le Chonk' AI model (SiliconANGLE)"
    url: https://siliconangle.com/2026/10/29/mistral-releases-open-weights-for-mistral-large-4-providing-sovereign-control-for-the-companys-le-chonk-ai-model/
faq:
  - q: "What is Mistral Large 4?"
    a: "Mistral Large 4, nicknamed Le Chonk, is Mistral's largest model to date. The model card describes a natively multimodal Mixture-of-Experts model with about 1 trillion total parameters and 49 billion active per token, or 52 billion counting embeddings and output layers. It takes text and images as input, returns text, and has a 1 million token context window."
  - q: "Where can I download it?"
    a: "The weights are on Hugging Face as mistralai/Mistral-Large-4-1T-A52B. Hugging Face says there are two official variants, FP8 and NVFP4, plus GGUF builds from Unsloth and the llama.cpp team, with day-zero support in transformers, vLLM and llama.cpp. Mistral also serves it through its API as mistral-large-4, in Mistral Studio and on OpenRouter."
  - q: "Is it really open source?"
    a: "It is open weight under the Mistral Ecosystem Open-Weight License, a modified MIT license. You can use, modify, fine-tune, distribute and sell products built on it. The one condition is that a business operating a Model-as-a-Service offering, meaning giving third parties meaningful control of the model through an API or hosted endpoint, needs a separate commercial license from Mistral. Internal use and end-user products that embed the model in specific features are exempt."
  - q: "How much does the API cost?"
    a: "Mistral says Mistral Large 4 is priced at $0.70 per million input tokens, $0.07 per million cached input tokens and $2.10 per million output tokens."
  - q: "What changed since the preview?"
    a: "Mistral says three extra weeks of reinforcement learning, guided by preview feedback, improved coding and defensive cybersecurity. Its Terminal-Bench 4.0 score rose 13 points to 41% while using 30% fewer output tokens, and the model now has three reasoning modes: low, medium and high, with high as the default."
  - q: "What hardware does it need?"
    a: "The Next Web reports that the quantised version runs on four Nvidia B200 or B300 GPUs. The model card says the NVFP4 checkpoint targets Blackwell GPUs and works with vLLM and SGLang."
---
Mistral has released the weights of Mistral Large 4, the 1-trillion-parameter model nicknamed Le Chonk that it put into public preview earlier this month[[1]](https://mistral.ai/news/mistral-large-4-oss/). The company says three more weeks of reinforcement learning since the preview have brought "massive improvements in coding and defensive cybersecurity", and that the released model is the best open-weight model for coding[[1]](https://mistral.ai/news/mistral-large-4-oss/). TechCrunch dated the release 29 October 2026, US time[[5]](https://techcrunch.com/2026/10/29/mistral-releases-weights-for-its-trillion-parameter-ai-model-targeting-cybersecurity/).

## What the model is

The Hugging Face model card describes a natively multimodal Mixture-of-Experts model with about 1 trillion parameters, 49 billion of them active per token, or 52 billion counting embeddings and output layers[[2]](https://huggingface.co/mistralai/Mistral-Large-4-1T-A52B). It uses 128 routed experts with 4 active per token plus one shared expert, takes text and image input, returns text, and has a 1 million token context window[[2]](https://huggingface.co/mistralai/Mistral-Large-4-1T-A52B). Mistral says it was trained from scratch on 3,800 NVIDIA Grace Blackwell GPUs in its own European datacenters, and that it is natively fluent in more than 160 languages, including every official EU language[[2]](https://huggingface.co/mistralai/Mistral-Large-4-1T-A52B).

One set of weights covers instruction following, reasoning, coding and agentic work[[2]](https://huggingface.co/mistralai/Mistral-Large-4-1T-A52B). The released version adds three reasoning modes, low, medium and high, with high as the default and low replacing the old "None" mode[[1]](https://mistral.ai/news/mistral-large-4-oss/).

## The coding numbers

Mistral's headline claim is agentic coding. On Terminal-Bench 4.0 it says the model improved by 13 percentage points to 41% compared with the preview, taking the lead among open-weight models while cutting output tokens by 30%[[1]](https://mistral.ai/news/mistral-large-4-oss/). The Next Web puts that just ahead of GLM-5.3 at 40%[[6]](https://thenextweb.com/news/mistral-large-4-open-weights-release).

On the Artificial Analysis Coding Agent Index, Mistral says the model scores 48%, effectively tied with GLM-5.3, while using 47% fewer tokens per task on average[[1]](https://mistral.ai/news/mistral-large-4-oss/). It also reports a leading 19.7% on Cognition's private FrontierCode 2.0 benchmark, which judges whether a maintainer would merge the agent's change, and says blind human raters in Surge's code evaluation preferred it over GLM-5.3, Kimi K3 and DeepSeek V4.1 Flash, ranking it behind only Claude Opus 5.5[[1]](https://mistral.ai/news/mistral-large-4-oss/). These are Mistral's figures; a full technical report is "coming soon"[[1]](https://mistral.ai/news/mistral-large-4-oss/).

## Pitched at defenders

The other half of the launch is defensive security. Mistral says the model scores 51% on the Artificial Analysis Cyber Index, which tests finding, reproducing and patching vulnerabilities, and refuses 96.6% of malicious cyber requests on average across the cyber prompts of JailbreakBench, StrongREJECT and AgentHarm[[1]](https://mistral.ai/news/mistral-large-4-oss/). It quotes Booz Allen, Cisco, Cloudflare, Rubrik and Zscaler in support[[1]](https://mistral.ai/news/mistral-large-4-oss/).

Mistral is also candid about a risk. It says that while monitoring live traffic since the preview, it saw the model refuse black-box attacks against live targets, but "a potential for uplift to conduct real attacks", and that it is changing its guardrails and will keep updating them[[1]](https://mistral.ai/news/mistral-large-4-oss/). A separate variant tuned for penetration testing and red-teaming is going only to vetted enterprise partners such as Orange Cyberdefense, under contract and restricted to authorised systems[[1]](https://mistral.ai/news/mistral-large-4-oss/).

## How to run it

The weights are on Hugging Face in two official variants, FP8 and NVFP4, with GGUF builds from Unsloth and the llama.cpp team and day-zero support in transformers, vLLM and llama.cpp[[4]](https://huggingface.co/blog/mistral-large4). The model card says the checkpoint ships with an embedded speculative decoding draft head, and that the NVFP4 version targets Blackwell GPUs[[2]](https://huggingface.co/mistralai/Mistral-Large-4-1T-A52B). The Next Web reports the quantised version runs on four Nvidia B200 or B300 GPUs[[6]](https://thenextweb.com/news/mistral-large-4-open-weights-release).

For hosted use, Mistral offers it in Mistral Studio, through its API as `mistral-large-4`, on OpenRouter, in Vibe Code, as an NVIDIA NIM container and through Microsoft Foundry[[1]](https://mistral.ai/news/mistral-large-4-oss/)[[2]](https://huggingface.co/mistralai/Mistral-Large-4-1T-A52B). API pricing is $0.70 per million input tokens, $0.07 per million cached input tokens and $2.10 per million output tokens[[1]](https://mistral.ai/news/mistral-large-4-oss/).

## The license

The model ships under the Mistral Ecosystem Open-Weight License, a modified MIT license[[3]](https://huggingface.co/mistralai/Mistral-Large-4-1T-A52B/raw/main/LICENSE). It allows use, modification, fine-tuning, distribution and sale. The one condition is that a company operating a Model-as-a-Service business, defined as giving third parties meaningful control over the model's inputs, parameters or training data through an API or hosted endpoint, must sign a separate commercial license with Mistral before using it commercially[[3]](https://huggingface.co/mistralai/Mistral-Large-4-1T-A52B/raw/main/LICENSE). Internal use, products that embed the model in specific features, and use through Mistral's own products are exempt[[3]](https://huggingface.co/mistralai/Mistral-Large-4-1T-A52B/raw/main/LICENSE).

## Why it matters

SiliconANGLE frames Mistral Large 4 as a Western-developed option for companies that want to self-host, in a market crowded with very large Chinese coding models such as Zhipu's GLM family and Moonshot's Kimi family[[7]](https://siliconangle.com/2026/10/29/mistral-releases-open-weights-for-mistral-large-4-providing-sovereign-control-for-the-companys-le-chonk-ai-model/). For teams running coding agents for hours at a time, the token-efficiency claim matters as much as the scores: Mistral says the model matches GLM-5.3 on the Coding Agent Index while using 47% fewer tokens per task, though actual running cost also depends on each provider's token prices and hardware[[1]](https://mistral.ai/news/mistral-large-4-oss/). The caveats are that the benchmarks are Mistral's own until the technical report and independent tests land, and that hosting providers selling access need Mistral's commercial license[[3]](https://huggingface.co/mistralai/Mistral-Large-4-1T-A52B/raw/main/LICENSE).
