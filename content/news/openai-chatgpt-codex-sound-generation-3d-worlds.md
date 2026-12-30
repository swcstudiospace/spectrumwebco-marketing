---
title: "OpenAI adds sound generation to ChatGPT and Codex for building 3D worlds"
seo_title: "ChatGPT and Codex can now generate sound for 3D worlds"
summary: "OpenAI says ChatGPT and Codex can now generate and layer sound effects, ambience, dialogue and instrumental music for 3D worlds. GPT-6.3 Astra writes a prompt for each sound, sends it to a new audio model, then listens to the result and asks for retakes."
date: 2026-12-30T14:05:00+11:00
category: SI
tags: ["OpenAI", "ChatGPT", "Codex", "GPT-6.3 Astra", "Generative Audio", "WebGPU", "Game Development"]
sources:
  - title: "How to make your 3D worlds sound better (OpenAI Developers)"
    url: https://developers.openai.com/blog/how-to-make-your-3d-worlds-sound-better
faq:
  - q: "What did OpenAI add to ChatGPT and Codex?"
    a: "OpenAI says both can now generate and layer realistic sound effects, ambience, dialogue and instrumental music for 3D worlds, using a new audio model that produces clips in high-fidelity stereo."
  - q: "How does the sound generation work?"
    a: "You describe a scene to GPT-6.3 Astra. It writes a prompt for each sound and sends them to the audio model, then uses audio understanding to listen to each clip, refine the prompt and request another take if needed."
  - q: "What did OpenAI build to show it off?"
    a: "OpenAI published three browser demos: Weightless, a recreation of the International Space Station with binaural audio; Afterlight, a world with swimming pools and an orchestral score; and Razorline, a wingsuit game set in the Alps."
  - q: "Has OpenAI named the audio model or its pricing?"
    a: "Not in the announcement. OpenAI's post describes it only as a new audio model and does not give a name, pricing or plan limits."
---

**OpenAI** says **ChatGPT** and **Codex** can now generate and layer sound effects, ambience, dialogue and instrumental music for 3D worlds. The company announced the feature on its developer blog on 29 December, with three browser demos built using **GPT-6.3 Astra**[[1]](https://developers.openai.com/blog/how-to-make-your-3d-worlds-sound-better).

## How it works

When a user describes a scene, GPT-6.3 Astra writes a prompt for each sound and sends it to what OpenAI calls a **new audio model**, which generates the clips in high-fidelity stereo. Astra then uses audio understanding to listen to each clip, refine its prompt and ask for another take if the result is off. OpenAI has not named the audio model or published pricing in the post[[1]](https://developers.openai.com/blog/how-to-make-your-3d-worlds-sound-better).

OpenAI's own examples show why the loop matters. The first recording of a small flying robot's motor in one demo was "almost silent", so Astra asked for a "loud, clear, close-up recording" and cut a five-second loop from the second take[[1]](https://developers.openai.com/blog/how-to-make-your-3d-worlds-sound-better).

## Three demo worlds

**Weightless** recreates the International Space Station. OpenAI says Astra studied technical drawings, astronaut tour footage and audio recorded aboard the ISS, then built a custom WebAssembly renderer that runs inside the browser's Web Audio API. It uses measured head-related transfer functions to simulate how sound reaches each ear, and recalculates how sound travels through hatches and around equipment racks as you float past[[1]](https://developers.openai.com/blog/how-to-make-your-3d-worlds-sound-better).

**Afterlight**, built by Thomas Ricouard, uses convolution reverb to recreate each room's acoustics. In one scene Astra found a natural break in a 96-second orchestral score and synced it with water rising out of a pool and crashing back down. In another, the engine crossfades between surface and underwater recordings over eight centimetres as the listener's ears cross the waterline[[1]](https://developers.openai.com/blog/how-to-make-your-3d-worlds-sound-better).

**Razorline**, built by Justin Ankrom, is a wingsuit game through the Alps. Astra requested a second of silence between rain and thunder so it could loop the rain on its own, and kept the pilot's breathing on a separate track so he could hold his breath while flying under a rock arch[[1]](https://developers.openai.com/blog/how-to-make-your-3d-worlds-sound-better).

## Why it matters

Sound is one of the most time-consuming parts of building games and interactive 3D sites, and it usually means sourcing, editing and syncing clips by hand. Putting generation, listening and code in one agent loop means a prototype can get custom audio without a separate sound library. OpenAI's examples also show the limits: first takes were sometimes unusable and needed more specific prompts, and the company has not yet said which plans include the feature or what it costs[[1]](https://developers.openai.com/blog/how-to-make-your-3d-worlds-sound-better).
