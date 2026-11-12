---
title: "NVIDIA releases Alpamayo 2 Edge weights for in-vehicle driving"
seo_title: "NVIDIA releases Alpamayo 2 Edge open weights"
summary: "On 10 November 2026 NVIDIA published the Alpamayo 2 Edge weights on Hugging Face, a reasoning model for in-vehicle driving on DRIVE AGX Thor. The weights are under the OpenMDW-1.1 licence and the inference code is under Apache 2.0. NVIDIA says a TensorRT Edge-LLM recipe reaches 160 to 190 milliseconds from camera pixels to a trajectory on DRIVE AGX Thor, and that a deployment still needs further testing."
date: 2026-11-12T15:00:00+11:00
category: SI
image: /news/nvidia-alpamayo-2-edge-open-weights.png
image_alt: "A diagram titled Alpamayo 2 Edge. Ego-motion history, multi-resolution multi-camera video, navigation instructions and optional visual-question text feed a Cosmos 3 Edge Reasoner, with motion, video and language encoders, an optional draft model and an action expert. Outputs are adaptive causal reasoning, a trajectory and an optional visual-question answer."
image_credit: "NVIDIA"
tags: ["Robotics", "Autonomous Driving", "NVIDIA", "Alpamayo", "Open Weights"]
sources:
  - title: "Alpamayo 2 Edge (NVIDIA on Hugging Face)"
    url: https://huggingface.co/nvidia/Alpamayo2-Edge
  - title: "alpamayo2-edge (NVIDIA on GitHub)"
    url: https://github.com/NVlabs/alpamayo2-edge
  - title: "Running AV Reasoning Models Within Onboard Compute and Latency Limits (NVIDIA Technical Blog)"
    url: https://developer.nvidia.com/blog/running-av-reasoning-models-within-onboard-compute-and-latency-limits/
  - title: "European Mobility Leaders Build Safe Vehicles and Robotaxi Fleets on NVIDIA Hyperion (NVIDIA Newsroom)"
    url: https://nvidianews.nvidia.com/news/european-mobility-leaders-build-safe-vehicles-and-robotaxi-fleets-on-nvidia-hyperion
  - title: "NVIDIA Open Models Advance Europe's Sovereign Intelligence Across Industries (NVIDIA Blog)"
    url: https://blogs.nvidia.com/blog/open-models-europe-industry/
  - title: "Open Models for Robotaxis and Autonomous Vehicles (NVIDIA)"
    url: https://www.nvidia.com/en-us/solutions/autonomous-vehicles/alpamayo/
  - title: "TIER IV unveils end-to-end autonomous driving adaptable to map information and sensor configurations (TIER IV)"
    url: https://tier4.co.jp/en/updates/press-release/20261111-tieriv-unveils-e2e-autonomous-driving
faq:
  - q: "What is Alpamayo 2 Edge?"
    a: "Alpamayo 2 Edge is a reasoning vision-language-action model whose weights NVIDIA published on Hugging Face on 10 November 2026. NVIDIA describes it as a 2 billion parameter model for in-vehicle driving on DRIVE AGX Thor, built on the Nemotron-based backbone of Cosmos 3 Edge with a diffusion action expert. It produces driving trajectories and Chain-of-Causation explanations, and it can answer questions about a driving scene."
  - q: "What licences cover the weights and the code?"
    a: "NVIDIA releases the model weights under the OpenMDW-1.1 licence. The inference source code, in the NVlabs repository alpamayo2-edge, is under the Apache 2.0 licence. The repository is a PyTorch path for the released checkpoint, including examples that load clips from NVIDIA's PhysicalAI-Autonomous-Vehicles dataset."
  - q: "How many parameters does the model card list?"
    a: "NVIDIA calls Alpamayo 2 Edge a 2 billion parameter model. The model card also lists a backbone of 2.45 billion parameters: 1.96 billion in the language model, 0.41 billion in a SigLIP2 vision encoder and 0.08 billion in a projector, plus an action expert of 0.2 billion parameters. The published weights are BF16."
  - q: "What latency does NVIDIA report on DRIVE AGX Thor?"
    a: "NVIDIA's TensorRT Edge-LLM recipe, measured on DRIVE AGX Thor-X with DRIVE OS 7.2.7.0, CUDA 13.4 and TensorRT 11.3.1.9, reports a pixel-to-trajectory latency of 160 to 190 milliseconds, depending on how much reasoning the model generates. That path adds FP8 calibration, ONNX export and a DFlash2 drafter on top of the downloaded BF16 PyTorch weights. In October, NVIDIA said the model is designed to run at 10 Hz."
  - q: "Does NVIDIA say a deployment needs further testing?"
    a: "Yes. The model card says integrating the model, or a fine-tune of it, into a system requires additional testing on data for that use, at unit and system level, before deployment. NVIDIA presents the checkpoint as a starting point for fine-tuning and for in-vehicle deployment, and says real-time use on DRIVE AGX Thor needs the separate inference recipe."
---

On 10 November 2026, NVIDIA published the weights for Alpamayo 2 Edge on Hugging Face[[1]](https://huggingface.co/nvidia/Alpamayo2-Edge). NVIDIA calls it a reasoning vision-language-action model with 2 billion parameters, built on the Nemotron-based backbone of Cosmos 3 Edge, for fine-tuning and in-vehicle use on DRIVE AGX Thor[[1]](https://huggingface.co/nvidia/Alpamayo2-Edge). It generates navigation-conditioned trajectories and causal explanations, and it can answer questions about a driving scene[[1]](https://huggingface.co/nvidia/Alpamayo2-Edge). The weights are under the OpenMDW-1.1 licence. The inference code, in the NVlabs repository alpamayo2-edge, is under the Apache 2.0 licence[[1]](https://huggingface.co/nvidia/Alpamayo2-Edge)[[2]](https://github.com/NVlabs/alpamayo2-edge).

## A compact reasoning model

The model card lists a finer count beside that 2 billion parameter description. The backbone is 2.45 billion parameters: 1.96 billion in the language model, 0.41 billion in a SigLIP2 vision encoder and 0.08 billion in a projector. A separate action expert has 0.2 billion parameters. The released weights are BF16[[1]](https://huggingface.co/nvidia/Alpamayo2-Edge).

NVIDIA's technical blog the same day, by Marco Pavone and Boris Ivanovic, calls the action piece a diffusion action expert. It takes surround-camera video, recent ego motion and a navigation instruction, and it produces Chain-of-Causation reasoning and a future trajectory[[3]](https://developer.nvidia.com/blog/running-av-reasoning-models-within-onboard-compute-and-latency-limits/). The model card says the expert predicts acceleration and curvature at each step, which a unicycle model turns into 64 waypoints from 0.1 seconds to 6.4 seconds, each with a position and a rotation[[1]](https://huggingface.co/nvidia/Alpamayo2-Edge)[[2]](https://github.com/NVlabs/alpamayo2-edge).

The documented driving input is six cameras and 22 frames, a navigation instruction, and 20 historical ego poses from 1.9 seconds before the query to the query time. The two front cameras supply five frames each, and the other four supply three[[1]](https://huggingface.co/nvidia/Alpamayo2-Edge)[[2]](https://github.com/NVlabs/alpamayo2-edge). NVIDIA says the model writes a reasoning trace only when it needs one, so routine driving generates less text[[3]](https://developer.nvidia.com/blog/running-av-reasoning-models-within-onboard-compute-and-latency-limits/). The blog also describes offline distillation on Chain-of-Causation labels generated by Alpamayo 2 Super[[3]](https://developer.nvidia.com/blog/running-av-reasoning-models-within-onboard-compute-and-latency-limits/). The PyTorch examples were tested on one H100 with 80 GB of memory. NVIDIA says other GPUs have not been validated, and recommends at least 16 GB for those examples[[1]](https://huggingface.co/nvidia/Alpamayo2-Edge)[[2]](https://github.com/NVlabs/alpamayo2-edge).

## Training data and reported scores

NVIDIA says the training set comprises roughly 115,000 hours of multi-camera driving video, with ego-motion and trajectory annotations, and roughly 3.7 million Chain-of-Causation traces. The card says that driving data comes from cameras, inertial measurement units and GPS, and that the reasoning traces are synthetic. The traces are in English and link a driving decision to the causes they name[[1]](https://huggingface.co/nvidia/Alpamayo2-Edge).

On the card's benchmarks, open-loop minimum average displacement error (minADE_6) is 0.52 metres at five seconds, on 1,392 samples from PhysicalAI-AV. In AlpaSim, NVIDIA reports 15.15 kilometres driven per at-fault incident, with a standard deviation of 0.04 kilometres across three rollout sets, on 875 scenarios from PhysicalAI-AV-NuRec. An at-fault incident means leaving the road or an at-fault collision. Lingo-Judge scores LingoQA at 75.2[[1]](https://huggingface.co/nvidia/Alpamayo2-Edge).

The blog says closed-loop reinforcement learning in AlpaGym improved closed-loop driving performance by 48.9% on top of the best checkpoint without that post-training[[3]](https://developer.nvidia.com/blog/running-av-reasoning-models-within-onboard-compute-and-latency-limits/). NVIDIA gives that percentage without naming the score behind it. In the same post, NVIDIA compares the model with Qwen-Drive-1.0 and says Alpamayo 2 Edge achieves about 60 times the distance between at-fault incidents in AlpaSim[[3]](https://developer.nvidia.com/blog/running-av-reasoning-models-within-onboard-compute-and-latency-limits/).

AlpaJudge is the human-calibrated critic NVIDIA says it used to score reasoning traces, select training examples and supply a post-training reward[[3]](https://developer.nvidia.com/blog/running-av-reasoning-models-within-onboard-compute-and-latency-limits/). The 21 October announcement described it as a way to score driving explanations, filter weak annotations and reduce manual review[[4]](https://nvidianews.nvidia.com/news/european-mobility-leaders-build-safe-vehicles-and-robotaxi-fleets-on-nvidia-hyperion). The November post points to two Hugging Face checkpoints. AlpaJudge-RB compares a candidate answer with a reference, using text only. AlpaJudge-RF reads front-camera frames, meta-actions and a candidate rationale[[3]](https://developer.nvidia.com/blog/running-av-reasoning-models-within-onboard-compute-and-latency-limits/).

## Latency on DRIVE AGX Thor

The BF16 weights run as a PyTorch model. NVIDIA says real-time use on DRIVE AGX Thor needs a further recipe: a DFlash2 drafter, FP8 calibration, ONNX export and TensorRT engines built with TensorRT Edge-LLM plugins[[3]](https://developer.nvidia.com/blog/running-av-reasoning-models-within-onboard-compute-and-latency-limits/). On DRIVE AGX Thor-X, with DRIVE OS 7.2.7.0, CUDA 13.4 and TensorRT 11.3.1.9, NVIDIA reports a pixel-to-trajectory latency of 160 to 190 milliseconds, depending on how much reasoning the model writes[[3]](https://developer.nvidia.com/blog/running-av-reasoning-models-within-onboard-compute-and-latency-limits/). The October announcement described a 10 Hz design for in-vehicle scene understanding and motion planning[[4]](https://nvidianews.nvidia.com/news/european-mobility-leaders-build-safe-vehicles-and-robotaxi-fleets-on-nvidia-hyperion). The model card says a deployment still needs further testing on data for that use, at unit and system level, before the model is integrated into a system[[1]](https://huggingface.co/nvidia/Alpamayo2-Edge).

## Announced with Hyperion

NVIDIA announced Alpamayo 2 Edge on 21 October 2026 with the Hyperion computing platform at GTC Berlin, calling it a 2 billion parameter reasoning model built on Cosmos and optimised for DRIVE AGX Thor[[4]](https://nvidianews.nvidia.com/news/european-mobility-leaders-build-safe-vehicles-and-robotaxi-fleets-on-nvidia-hyperion). An NVIDIA blog the same day said the weights would be posted on GitHub and Hugging Face later that month[[5]](https://blogs.nvidia.com/blog/open-models-europe-industry/). The Alpamayo product page now lists the model as available[[6]](https://www.nvidia.com/en-us/solutions/autonomous-vehicles/alpamayo/).

On 11 November 2026, TIER IV said it has integrated Alpamayo 2 Edge with Autoware and is adapting the model to real vehicles. In that release, TIER IV described AutoE2E as lighter than Alpamayo 2 Edge, at 79.9 million parameters[[7]](https://tier4.co.jp/en/updates/press-release/20261111-tieriv-unveils-e2e-autonomous-driving). The AutoE2E release is reported in [Autoware Foundation releases AutoE2E, an open-source driving model](/news/autoware-autoe2e-open-source-driving-model).

## Why it matters

Developers can run, fine-tune and score a compact driving model, and NVIDIA has published a Thor recipe with a measured latency. The model card still treats a vehicle deployment as further work: the checkpoint is a starting point, and a system that uses it needs testing on that system's own data.
