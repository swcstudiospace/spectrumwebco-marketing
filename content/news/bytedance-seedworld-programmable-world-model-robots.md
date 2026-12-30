---
title: "ByteDance launches SeedWorld, a programmable world model that also trains robots"
seo_title: "ByteDance launches SeedWorld programmable world model"
summary: "ByteDance's Seed team has launched SeedWorld, a world model that generates interactive 4D scenes with native sound and lets users control layout, motion, camera and events separately. SeedWorld 1.0 Preview is open to invited enterprise partners, with a waitlist for everyone else."
date: 2026-12-30T13:10:00+11:00
category: SI
image: /news/bytedance-seedworld-header.jpg
image_alt: "Official SeedWorld artwork showing a flat coastal photo extending into a three-dimensional beach scene on a grid"
tags: ["ByteDance", "SeedWorld", "World Models", "Robotics", "Generative AI", "VLA"]
sources:
  - title: "World Model SeedWorld Launch (ByteDance Seed)"
    url: https://seed.bytedance.com/en/blog/world-model-seedworld-launch
  - title: "SeedWorld model page (ByteDance Seed)"
    url: https://seed.bytedance.com/en/seedworld
  - title: "Doubao-Seed-World-1.0 integration guide (Volcano Engine)"
    url: https://docs.volcengine.com/docs/ark/seed-world-1-0?lang=zh
faq:
  - q: "What is SeedWorld?"
    a: "SeedWorld is a world model from ByteDance's Seed team. It generates interactive scenes with native audio and lets users separately control spatial layout, object motion, camera viewpoints and event logic."
  - q: "Can I use SeedWorld now?"
    a: "Not publicly. SeedWorld 1.0 Preview is available to invited enterprise partners, and ByteDance has opened a waitlist. Volcano Engine's guide says API access is invitation-only through an account manager."
  - q: "How does SeedWorld help robots?"
    a: "ByteDance used a robotics-adapted SeedWorld as a simulator for reinforcement learning of vision-language-action (VLA) policies. It says the trained policies succeeded more often on physical robots than the starting policy."
  - q: "Is SeedWorld open source?"
    a: "No. ByteDance has not released weights. Access is through its preview programme and the Volcano Engine API."
---

**ByteDance's Seed team** has launched **SeedWorld**, a world model that turns a prompt, image, video, sketch or 3D layout into an interactive world with natively generated sound. ByteDance announced it on 29 December and framed it as a shift from prompted world models to **programmable** ones, where users control a scene's layout, object motion, camera and events independently[[1]](https://seed.bytedance.com/en/blog/world-model-seedworld-launch)[[2]](https://seed.bytedance.com/en/seedworld).

**SeedWorld 1.0 Preview** is available to invited enterprise partners, and ByteDance says it will widen access based on feedback. Everyone else can join a waitlist[[1]](https://seed.bytedance.com/en/blog/world-model-seedworld-launch).

## Programmable rather than prompted

ByteDance says SeedWorld can link several static scenes into a 4D world that unfolds over time, given a 3D layout and motion trajectories. Given a video and a camera path, it can render the scene from viewpoints the original footage never showed, filling in what was hidden. It can also freeze time mid-action while the camera keeps moving, for a bullet-time effect[[1]](https://seed.bytedance.com/en/blog/world-model-seedworld-launch).

Interaction mixes inputs. In a single session, a user can steer a character with the keyboard and then give it a natural-language instruction, or drag an on-screen object along a path and let the model work out how the rest of the scene reacts. ByteDance says the model simulates gravity, inertia and collisions on its own, keeps off-screen objects consistent during long sessions and generates ambient sound, dialogue and music alongside the video[[1]](https://seed.bytedance.com/en/blog/world-model-seedworld-launch).

## Benchmarks are ByteDance's own

ByteDance says SeedWorld 1.0 Preview beat the previous best published results on five public benchmarks covering physical prediction, audio-visual physics, camera control, interactive navigation and long-horizon simulation, with data as of 15 December 2026. Those results have not been independently verified[[1]](https://seed.bytedance.com/en/blog/world-model-seedworld-launch).

## Training robots inside the world

The robotics angle is the most practical claim. ByteDance adapted SeedWorld as an interactive simulator for **vision-language-action (VLA)** policies: after the policy picked an action, SeedWorld predicted how the environment would change, and the accumulated trajectories were used for reinforcement learning. ByteDance says the trained policies beat the starting policy on physical robots, with success rates rising steadily as training compute scaled from 1x to 64x[[1]](https://seed.bytedance.com/en/blog/world-model-seedworld-launch).

## Access through Volcano Engine

On ByteDance's Volcano Engine cloud, the model appears as **Doubao-Seed-World-1.0**, described as a real-time interactive world model with synchronised audio and video. The developer guide says it supports keyboard and mouse control, natural-language commands and drag-to-draw trajectories, and that API calls require invitation-only access through an account manager[[3]](https://docs.volcengine.com/docs/ark/seed-world-1-0?lang=zh).

## Why it matters

World models are becoming a contest between AI labs for both games and robot training. Separating control over space, motion, camera and events targets a weakness of prompt-only video models, which struggle to follow precise rules. SeedWorld is still a closed, invitation-only preview, so developers will have to wait for wider access to test ByteDance's claims[[1]](https://seed.bytedance.com/en/blog/world-model-seedworld-launch)[[3]](https://docs.volcengine.com/docs/ark/seed-world-1-0?lang=zh).
