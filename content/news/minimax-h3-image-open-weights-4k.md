---
title: "MiniMax open-sources H3-Image, a 4K image model that renders in under 10 seconds"
seo_title: "MiniMax H3-Image: open 4K image model in under 10s"
summary: "MiniMax has released H3-Image, an open-weight 33.1 billion parameter model for text-to-image generation and image editing that it says produces 4096 x 4096 images in under 10 seconds. The weights are on Hugging Face under a community licence that excludes the US, EU, UK and South Korea."
date: 2026-11-11T16:20:00+11:00
category: SI
tags: ["MiniMax", "H3-Image", "Open Weights", "Image Generation", "Diffusion", "Open Source", "China"]
sources:
  - title: "MiniMax H3-Image: Bringing 4K Image Generation into the 10-Second Era (MiniMax)"
    url: https://www.minimax.io/blog/minimax-h3-image
  - title: "MiniMaxAI/MiniMax-H3-Image (Hugging Face)"
    url: https://huggingface.co/MiniMaxAI/MiniMax-H3-Image
  - title: "MiniMax-H3-Image Community License Agreement (Hugging Face)"
    url: https://huggingface.co/MiniMaxAI/MiniMax-H3-Image/blob/main/LICENSE
faq:
  - q: "What is MiniMax H3-Image?"
    a: "It is an open-weight image model from Chinese AI company MiniMax, built on its H3 model family. One checkpoint handles text-to-image generation, generation from reference images and image editing."
  - q: "How fast is it?"
    a: "MiniMax says it generates a full 4096 x 4096 (16 megapixel) image in under 10 seconds, up to five times faster than mainstream alternatives. The model is distilled to six sampling steps with no classifier-free guidance. These are MiniMax's own figures."
  - q: "How big is the model?"
    a: "The diffusion transformer has 33.1 billion parameters in BF16, and its folder alone is about 66 GB. It also loads the MiniMax-H3 text encoder, a separate 66.7 GB download, so it is a data centre GPU model rather than a laptop one."
  - q: "Can I use it commercially in Australia?"
    a: "The community licence applies worldwide except the European Union, the United Kingdom, South Korea and the United States, so Australia is covered. Organisations with more than US$1 million in annualised revenue, or anyone offering it as a hosted service, need prior written authorisation from MiniMax."
  - q: "Is there a hosted version?"
    a: "Yes. H3-Image is available through the MiniMax API Platform, MiniMax Code and Hailuo AI, with 50% off 4K and higher requests during launch week."
---
MiniMax has released the weights for H3-Image, an image generation and editing model that it says can produce a 4K image in under 10 seconds[[1]](https://www.minimax.io/blog/minimax-h3-image).

## 4K without the upscaler

Most image models output 1K or 2K images and rely on upscaling for anything larger. MiniMax says H3-Image generates native 4096 x 4096 (16 megapixel) images in under 10 seconds, at up to five times the speed of mainstream alternatives[[1]](https://www.minimax.io/blog/minimax-h3-image). According to the model card, the diffusion transformer is distilled to six sampling steps with no classifier-free guidance, which is where much of that speed comes from[[2]](https://huggingface.co/MiniMaxAI/MiniMax-H3-Image).

The same checkpoint handles text-to-image generation and editing of one or more reference images, and MiniMax says it can work with up to 16 reference images[[1]](https://www.minimax.io/blog/minimax-h3-image). The company claims state-of-the-art prompt adherence among open-weight models[[1]](https://www.minimax.io/blog/minimax-h3-image). The speed and quality figures are MiniMax's own and have not been independently reproduced.

## A big model to self-host

H3-Image is not a hobbyist download. Its diffusion transformer has 33.1 billion parameters stored in BF16, with a transformer folder of about 66 GB, and it loads the text encoder from MiniMax-H3, a further 66.7 GB if you do not already have it[[2]](https://huggingface.co/MiniMaxAI/MiniMax-H3-Image). The model card includes serving instructions for SGLang and vLLM-Omni on a single GPU, or split across several GPUs for lower latency[[2]](https://huggingface.co/MiniMaxAI/MiniMax-H3-Image).

## Read the licence first

The weights ship under the MiniMax-H3-Image Community License, not a standard open source licence. It applies worldwide except the European Union, the United Kingdom, South Korea and the United States[[3]](https://huggingface.co/MiniMaxAI/MiniMax-H3-Image/blob/main/LICENSE). Inside the covered territories, which include Australia, organisations with more than US$1 million in annualised revenue, or anyone offering the model as a hosted service to third parties, must get prior written authorisation from MiniMax. Commercial products must also display "MiniMax-H3-Image" in their interface[[3]](https://huggingface.co/MiniMaxAI/MiniMax-H3-Image/blob/main/LICENSE).

## Hosted access and pricing

For teams that would rather not run it themselves, H3-Image is available through the MiniMax API Platform, MiniMax Code and Hailuo AI. MiniMax says its Standard mode runs 1.5 to 2 times as fast as mainstream alternatives, Highspeed mode 3 to 4 times as fast, and pricing sits at 50 to 70% of comparable offerings, with 50% off 4K and higher requests during launch week[[1]](https://www.minimax.io/blog/minimax-h3-image).

## Why it matters

Open-weight image models have trailed proprietary ones on resolution and prompt adherence. A fast native 4K model with downloadable weights gives studios and developers in covered regions a self-hostable option, but the territorial carve-outs and revenue cap mean it is open in a narrower sense than Apache or MIT licensed releases.
