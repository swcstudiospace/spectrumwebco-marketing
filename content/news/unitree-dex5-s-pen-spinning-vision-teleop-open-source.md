---
title: "Unitree open-sources pen spinning and camera teleoperation for its Dex5-S robot hand"
seo_title: "Unitree open-sources Dex5-S pen spinning skill"
summary: "Unitree has open-sourced two projects for its 22-joint Dex5-S dexterous hand: a pen-spinning policy trained with SuperMimic world-model reinforcement learning, and a teleoperation system that drives the hand from an ordinary USB camera."
date: 2026-12-29T08:30:00+11:00
category: SI
tags: ["Unitree", "Robotics", "Dexterous Hands", "Reinforcement Learning", "World Models", "Teleoperation", "Open Source", "Isaac Lab"]
sources:
  - title: "unitreerobotics/unitree_dex5s_pen_spin (GitHub)"
    url: https://github.com/unitreerobotics/unitree_dex5s_pen_spin
  - title: "Dex5s Pen Spin Evaluation (GitHub)"
    url: https://github.com/unitreerobotics/unitree_dex5s_pen_spin/blob/main/docs/RESULTS.md
  - title: "unitreerobotics/unitree_dex5s_vision_teleop (GitHub)"
    url: https://github.com/unitreerobotics/unitree_dex5s_vision_teleop
  - title: "宇树全开源 Unitree Dex5-S 转笔与遥操新技能 (IT之家)"
    url: https://www.ithome.com/1/048/648.htm
faq:
  - q: "What did Unitree release?"
    a: "Two open-source projects for its Dex5-S hand: Unitree Dex5s Pen Spin, with simulation training, evaluation and real-robot deployment code for a pen-spinning skill, and Unitree Dex5-S Vision Teleop, which controls the hand from a single USB camera."
  - q: "How was the pen-spinning skill trained?"
    a: "With SuperMimic, a reinforcement learning pipeline in which a differentiable world model learns from GPU-accelerated Isaac Lab and Newton simulations to predict both hand motion and hand-pen contact, which is then used to optimise the policy to mimic human pen-spinning motions."
  - q: "How reliable is it?"
    a: "In Unitree's simulation tests across 10 motions it succeeded in 1,195 of 1,280 trials (93.4%) without extra disturbances and 1,105 of 1,280 (86.3%) with forces, joint freezes and pose perturbations added. Those are simulation figures, not real-world success rates."
  - q: "Do I need a data glove for the teleoperation system?"
    a: "No. It tracks a bare hand with a standard USB camera, without a depth camera or gloves, and maps it to the hand's 22 joints. Unitree recommends a 720p or better camera at 30 Hz or more, and an NVIDIA GPU for the HaMeR hand model."
---

**Unitree** has open-sourced two new skills for its **Dex5-S** dexterous robot hand: a pen-spinning policy and a system that teleoperates the hand from an ordinary camera[[1]](https://github.com/unitreerobotics/unitree_dex5s_pen_spin)[[3]](https://github.com/unitreerobotics/unitree_dex5s_vision_teleop).

The company announced both releases on 28 December, IT之家 reports, pitching the pen-spinning project as a platform for learning and testing dexterous manipulation[[4]](https://www.ithome.com/1/048/648.htm).

## Pen spinning with a world model

The pen-spinning policy uses reinforcement learning to make the 22-joint hand mimic human pen-spinning motions. It is built on Unitree's **SuperMimic** pipeline, in which a differentiable world model learns from GPU-accelerated Isaac Lab and Newton simulation rollouts to predict both the hand's motion and its contacts with the pen, and that model is used for policy optimisation[[1]](https://github.com/unitreerobotics/unitree_dex5s_pen_spin).

Unitree says the policy reaches peak joint speeds of **7.02 rad/s (402 degrees per second)**, fast enough for the rapid contact switches spinning needs. The release also includes a system-identified Dex5-S model with calibrated per-joint dynamics and friction to narrow the gap between simulation and the real hand[[1]](https://github.com/unitreerobotics/unitree_dex5s_pen_spin).

On the real robot, the setup uses marker-free RGB-D perception: an Intel RealSense D435 camera with SAM and FoundationPose to track the pen[[1]](https://github.com/unitreerobotics/unitree_dex5s_pen_spin). Training needs Linux, Python 3.12 and an NVIDIA GPU with a CUDA 13.0-compatible driver[[1]](https://github.com/unitreerobotics/unitree_dex5s_pen_spin).

## The numbers are from simulation

Unitree evaluated its pretrained policy in simulation on all 10 reference motions, with 128 randomised trials per clip[[2]](https://github.com/unitreerobotics/unitree_dex5s_pen_spin/blob/main/docs/RESULTS.md):

- **No extra disturbances:** 1,195 of 1,280 trials succeeded (**93.4%**).
- **With training disturbances** (forces on the pen and fingertips, joint freezes and pose perturbations): 1,105 of 1,280 (**86.3%**).

A trial only counted as a success if the hand finished the clip without dropping the pen or letting it drift more than 5.5cm or tilt more than 65 degrees. The weakest clip managed 96 of 128 without disturbances[[2]](https://github.com/unitreerobotics/unitree_dex5s_pen_spin/blob/main/docs/RESULTS.md). Unitree has not published a real-world success rate.

## Teleoperation without gloves

The second project, **Dex5-S Vision Teleop**, tracks a bare hand with a standard USB camera, with no depth camera or data gloves, and retargets it to the Dex5-S in real time. Unitree says its fingertip retargeting reproduces opening and closing the hand as well as fine pinches[[3]](https://github.com/unitreerobotics/unitree_dex5s_vision_teleop), and IT之家 reports tracking at up to 30 fps[[4]](https://www.ithome.com/1/048/648.htm).

New operators or cameras are calibrated with five on-screen gestures, a web console shows the tracked hand next to a live simulation, and physical control needs an explicit connect-and-start confirmation, holds its pose if tracking is lost and stops after a timeout[[3]](https://github.com/unitreerobotics/unitree_dex5s_vision_teleop).

## Why it matters

Dexterous in-hand manipulation is one of the hardest problems in robotics, and pen spinning is a popular stress test for it. Publishing the training code, a calibrated hand model and deployment code gives Dex5-S owners and researchers a working baseline to reproduce rather than just a demo video.
