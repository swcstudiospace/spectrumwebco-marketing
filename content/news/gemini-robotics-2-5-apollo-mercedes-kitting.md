---
title: "Gemini Robotics 2.5 hits 96% on Mercedes-Benz kitting with Apptronik's Apollo 2"
seo_title: "Gemini Robotics 2.5 hits 96% in Mercedes-Benz pilot"
summary: "Google DeepMind has released Gemini Robotics 2.5, its most capable vision-language-action model so far. In a proof of concept on live Mercedes-Benz production lines, Apptronik's Apollo 2 humanoid used it to sort automotive parts with a 96% success rate."
date: 2026-11-11T08:45:00+11:00
category: SI
tags: ["Google DeepMind", "Gemini Robotics", "Robotics", "Humanoids", "Apptronik", "Mercedes-Benz"]
image: /news/gemini-robotics-2-5-apollo-mercedes-kitting.jpg
image_alt: "Google DeepMind graphic for Gemini Robotics 2.5 showing an Apollo humanoid robot at a kitchen bench"
image_credit: "Google DeepMind"
sources:
  - title: "Gemini Robotics 2.5 accelerates real-world general dexterity (Google DeepMind)"
    url: https://deepmind.google/blog/gemini-robotics-2-5-accelerates-real-world-physical-intelligence/
  - title: "Gemini Robotics 2.5 Puts Apollo 2 on Mercedes-Benz Lines as Argon Speeds Up Training (Humanoids Daily)"
    url: https://www.humanoidsdaily.com/news/gemini-robotics-2-5-apollo-2-mercedes-benz-argon
  - title: "Apollo 2 Humanoids Hit 96% in Mercedes-Benz Sorting Proof of Concept (Unite.AI)"
    url: https://www.unite.ai/apollo-2-humanoids-hit-96-in-mercedes-benz-sorting-proof-of-concept/
faq:
  - q: "What is Gemini Robotics 2.5?"
    a: "Google DeepMind's newest vision-language-action (VLA) model, which turns what a robot sees and is told into arm and hand movements. DeepMind calls it its most capable VLA model to date."
  - q: "What happened at Mercedes-Benz?"
    a: "In a proof of concept on active production lines in Kecskemét, Hungary, and Sindelfingen, Germany, Apptronik's Apollo 2 humanoid sorted metal brackets from bulk bins into sequencing trays with a 96% success rate."
  - q: "How much better is it than the previous model?"
    a: "DeepMind says it succeeds 30% to 100% more often than earlier baselines, depending on task type, and finishes tasks 20% to 30% faster, across more than 200 tasks."
  - q: "Can developers use it?"
    a: "Not yet. DeepMind says it is rolling out to its robotics partners, and no API access or pricing has been announced."
  - q: "What is ASIMOV-Jailbreak?"
    a: "A new open-source benchmark of hundreds of prompts that disguise unsafe requests to robots across dozens of scenes. DeepMind says Gemini 4 Argon resisted 99.5% of them, up from 82% for Gemini Robotics ER 2."
---
Google DeepMind has introduced Gemini Robotics 2.5, which it calls its most capable vision-language-action (VLA) model to date[[1]](https://deepmind.google/blog/gemini-robotics-2-5-accelerates-real-world-physical-intelligence/). The headline result is not a lab demo: on live Mercedes-Benz production lines, Apptronik's Apollo 2 humanoid used the model to pick and pack automotive parts with a 96% success rate[[1]](https://deepmind.google/blog/gemini-robotics-2-5-accelerates-real-world-physical-intelligence/).

## The factory test

The pilot ran at Mercedes-Benz plants in Kecskemét, Hungary, and Sindelfingen, Germany[[1]](https://deepmind.google/blog/gemini-robotics-2-5-accelerates-real-world-physical-intelligence/). The job was automotive kitting: pulling metal brackets out of bulk bins and placing them into sequencing containers in the exact order each vehicle needs. DeepMind split the work across two models. Gemini Robotics ER tracked the workflow, while Gemini Robotics 2.5 drove the hands and arms and corrected for gaps[[1]](https://deepmind.google/blog/gemini-robotics-2-5-accelerates-real-world-physical-intelligence/). The Apollo 2 used Sharpa's five-finger SharpaWave hand with 22 degrees of freedom[[3]](https://www.unite.ai/apollo-2-humanoids-hit-96-in-mercedes-benz-sorting-proof-of-concept/).

"Pairing Apollo 2 with Gemini Robotics, we saw the models improve dramatically in just a few weeks of post-training and carry over to Mercedes-Benz production with very little drop-off," said Apptronik co-founder and CEO Jeff Cardenas[[1]](https://deepmind.google/blog/gemini-robotics-2-5-accelerates-real-world-physical-intelligence/).

The 96% figure has limits. DeepMind does not say how many picks it covers, how long the pilot ran, or how the robots' cycle time compared with a human worker's[[2]](https://www.humanoidsdaily.com/news/gemini-robotics-2-5-apollo-2-mercedes-benz-argon).

## Broader gains

Across more than 200 tasks, from serving food with tongs to tying a bow on a gift box and pipetting liquid, DeepMind reports a 30% to 100% higher success rate than previous baselines, depending on task type, and 20% to 30% faster completion[[1]](https://deepmind.google/blog/gemini-robotics-2-5-accelerates-real-world-physical-intelligence/). It works on different bodies, including the Franka Duo platform with two-fingered grippers[[1]](https://deepmind.google/blog/gemini-robotics-2-5-accelerates-real-world-physical-intelligence/).

DeepMind credits Gemini 4 Argon with speeding up development. Argon generated thousands of simulated practice runs from real camera scenes, built digital twins, and helped researchers work out why tasks failed from video footage[[1]](https://deepmind.google/blog/gemini-robotics-2-5-accelerates-real-world-physical-intelligence/).

## Safety

Inference-time reasoning guidance lifted safe task completion around obstacles by 33% and around nearby people by 43%, according to DeepMind[[1]](https://deepmind.google/blog/gemini-robotics-2-5-accelerates-real-world-physical-intelligence/). It is also releasing ASIMOV-Jailbreak, an open-source benchmark of disguised unsafe requests, on which Gemini 4 Argon scored 99.5% jailbreak resistance versus 82% for Gemini Robotics ER 2[[1]](https://deepmind.google/blog/gemini-robotics-2-5-accelerates-real-world-physical-intelligence/).

## Availability

Gemini Robotics 2.5 is rolling out to DeepMind's robotics partners only[[1]](https://deepmind.google/blog/gemini-robotics-2-5-accelerates-real-world-physical-intelligence/). Google has not announced API access or pricing[[2]](https://www.humanoidsdaily.com/news/gemini-robotics-2-5-apollo-2-mercedes-benz-argon).
