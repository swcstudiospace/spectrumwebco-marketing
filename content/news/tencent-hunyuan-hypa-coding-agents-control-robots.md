---
title: "Tencent's Hypa lets coding agents like Claude Code and Codex control robots"
seo_title: "Tencent's Hypa turns coding agents into robot agents"
summary: "Tencent Hunyuan has unveiled Hypa, a research framework that connects unmodified coding agents such as Claude Code and Codex to robots through five simple tools, and Hy4-Hypa, a model trained for it that nearly doubled average success on simulated tasks at lower cost. Real-robot tests are still to come."
date: 2026-12-29T10:10:00+11:00
category: SI
tags: ["Tencent", "Hunyuan", "Robotics", "AI Agents", "Claude Code", "Codex", "Simulation", "Physical AI"]
sources:
  - title: "Hypa: Scaling Agents to the Physical World (Tencent Hunyuan)"
    url: https://hy.tencent.ai/research/hypa?langVersion=en
  - title: "腾讯混元发布物理世界智能体 Hypa (IT之家)"
    url: https://www.ithome.com/1/048/787.htm
  - title: "Tencent's Hypa lets coding agents control robots in simulation (Automatica Press)"
    url: https://www.automaticapress.com/articles/tencents-hypa-lets-coding-agents-control-robots-in-simulation-my7q7psf
faq:
  - q: "What is Hypa?"
    a: "Hypa, short for Hunyuan Physical Agent, is Tencent's research framework for robot-use agents. It keeps existing coding agent harnesses such as Claude Code and Codex unchanged and connects them to a robot through five tools: /spec, /status, /observe, /act and /finish."
  - q: "What is Hy4-Hypa?"
    a: "A version of Tencent's Hy4 base model post-trained on 300,000 general agent trajectories (coding, office work and computer use) and 100,000 robot-use trajectories, with tasks matching the test sets excluded."
  - q: "How much better is it?"
    a: "Averaged across the RoboDojo and RoboTwin 2.0 simulation benchmarks, Tencent says success rose from 34.0% for Hy4 to 64.7% for Hy4-Hypa, while mean cost per task fell from US$1.28 to US$0.52. These are Tencent's own simulation results."
  - q: "Has it been tested on real robots?"
    a: "Not yet. Tencent says real-robot validation is a next step, along with a larger task set and large-scale reinforcement learning."
---

**Tencent Hunyuan** has unveiled **Hypa** (Hunyuan Physical Agent), a research framework that lets general-purpose coding agents operate robots, along with **Hy4-Hypa**, a model trained to use it[[1]](https://hy.tencent.ai/research/hypa?langVersion=en)[[2]](https://www.ithome.com/1/048/787.htm).

The team's central bet is that acting in the physical world "requires no separate form of intelligence". Coding and computer-use agents already reason, plan, use tools and carry out long tasks, so Tencent builds what it calls **robot-use agents** directly on top of them[[1]](https://hy.tencent.ai/research/hypa?langVersion=en).

## Five tools, unchanged harness

Hypa keeps established agent harnesses such as **Claude Code** and **Codex** as they are and connects them to robots entirely through tools. Tencent defines just five endpoints[[1]](https://hy.tencent.ai/research/hypa?langVersion=en):

- **/spec**: a fixed description of the robot, including arms, degrees of freedom, cameras, action types and budgets.
- **/status**: the current state, such as end-effector poses, joint angles and gripper openings.
- **/observe**: camera images with calibration data and depth maps.
- **/act**: executes a batch of motion commands and returns the results or the first error.
- **/finish**: lets the agent end the episode and say whether it succeeded, failed or gave up.

The agent gets no privileged simulator data, such as true object positions or task-completion signals, so it has to judge progress from what it sees. Tencent says this common interface is meant to let the community compare foundation models fairly on physical tasks, and that it aims to offer Hypa as a minimal open-source framework[[1]](https://hy.tencent.ai/research/hypa?langVersion=en).

## Hy4-Hypa nearly doubles success

Tencent post-trained its Hy4 base model on **300,000** general agent trajectories, covering coding, office work and computer use, plus **100,000** robot-use trajectories, excluding tasks that matched the test sets[[2]](https://www.ithome.com/1/048/787.htm).

Averaged across the **RoboDojo** and **RoboTwin 2.0** simulation benchmarks of two-armed tabletop work, Tencent reports[[1]](https://hy.tencent.ai/research/hypa?langVersion=en):

- Success up from **34.0% to 64.7%**.
- Mean tokens per scene down from 14.03 million to 4.76 million, about 66% fewer.
- Mean cost per task down from **US$1.28 to US$0.52**, about 59% less.

On **RoboCasa365** kitchen tasks with a mobile single-arm robot the model was never trained on, overall success rose from **23% to 46%**, and performance on general agent tasks stayed comparable to Hy4[[1]](https://hy.tencent.ai/research/hypa?langVersion=en).

## Simulation first

All of these results are Tencent's own and come from simulation. The company says its next steps are real-robot validation, scaling up its AutoRoboTask set of training tasks and large-scale reinforcement learning[[2]](https://www.ithome.com/1/048/787.htm)[[3]](https://www.automaticapress.com/articles/tencents-hypa-lets-coding-agents-control-robots-in-simulation-my7q7psf).

## Why it matters

If robots can be driven by the same agents that already write code and use computers, every improvement in those agents could carry straight into robotics. Hypa is an early test of that idea, with a simple, shared interface that others can use to benchmark models on physical tasks.
