---
title: "Fireworks uses its first Forge conference to launch 1,500 token-per-second inference and run its engine on customers' own GPUs"
seo_title: "Fireworks Forge: Ultra-fast inference and Sovereign"
summary: "At its first Forge conference, Fireworks put Ultra-fast inference into public preview at up to 1,500 tokens per second, added a half-price Background Mode and multi-day prompt caching for agents, launched Nexus Desktop, and previewed Fireworks Sovereign for running its inference engine on customer-owned infrastructure."
date: 2026-11-04T10:30:00+11:00
category: SI
tags: ["Fireworks", "Inference", "Open models", "Agents", "NVIDIA", "Fine-tuning", "Enterprise AI"]
image:
  src: /news/fireworks-forge-ultra-fast-sovereign.jpg
  alt: "Fireworks graphic reading Fireworks unveils new products at Forge to help companies build specialized intelligence"
  credit: "Fireworks, announcement image, used with attribution"
sources:
  - title: "Fireworks unveils new products at Forge to help companies build specialized intelligence (Fireworks)"
    url: https://fireworks.ai/blog/fireworks-unveils-new-products-at-forge-to-help-companies-build-specialized-intelligence
  - title: "Fireworks expands European capacity with NVIDIA Vera Rubin and Grace Blackwell platforms (Fireworks)"
    url: https://fireworks.ai/news/fireworks-expands-european-capacity-nvidia-rubin-blackwell
  - title: "Fireworks Announces Faster Agent Inference and Sovereign Deployment (Unite.AI)"
    url: https://www.unite.ai/fireworks-announces-faster-agent-inference-and-sovereign-deployment/
faq:
  - q: "What did Fireworks announce at Forge?"
    a: "On November 3, 2026, at its first annual Forge conference in San Francisco, Fireworks announced Ultra-fast inference in public preview, a half-price Background Mode, multi-day prompt caching, higher serverless rate limits, Nexus Desktop, No Eval for building evaluations from production traces, serverless serving for LoRA adapters, new enterprise governance features and a private preview of Fireworks Sovereign."
  - q: "How fast is Fireworks Ultra-fast?"
    a: "Fireworks says Ultra-fast, running on NVIDIA Blackwell GPUs, reaches up to 1,500 tokens per second, as demonstrated on DeepSeek V4.1 Flash. In its own 30-turn agent benchmark, completion time fell from 1 minute to 8 seconds."
  - q: "What is Fireworks Sovereign?"
    a: "A private preview that brings Fireworks' inference engine into a customer's own cloud, neocloud or data center. Inference and training run inside the customer's environment under its existing security and change-control policies. Fireworks says it already manages more than 25,000 GPUs in customer environments."
  - q: "What does Nexus cost?"
    a: "Nexus, which routes between open and closed models inside tools like the Codex app, Claude Desktop and OpenCode, has new Pro plans from $8 a month and Teams plans from $10 per seat a month. Enterprise plans add SSO, governance, shared budgets and access controls."
  - q: "Is there anything free to try?"
    a: "Yes. Fireworks is offering free training on Muse Glimmer 30B through November 30, covering supervised fine-tuning, direct preference optimization and reinforcement learning."
---
Fireworks, the inference platform for open-weight models, used its first annual Forge conference on November 3 to pitch a simple idea: companies should own the AI that makes them different instead of renting it from a few closed labs. The launches behind that pitch target three problems, slow agents, models that underperform on company-specific work, and enterprise demands for control over cost and infrastructure[[1]](https://fireworks.ai/blog/fireworks-unveils-new-products-at-forge-to-help-companies-build-specialized-intelligence).

## Faster agents, and cheaper ones when speed doesn't matter

The headline is Ultra-fast, now in public preview on NVIDIA Blackwell GPUs. Fireworks says it reaches up to 1,500 tokens per second, as demonstrated on DeepSeek V4.1 Flash, and that in a benchmarked 30-turn agent task completion time dropped from 1 minute to 8 seconds[[1]](https://fireworks.ai/blog/fireworks-unveils-new-products-at-forge-to-help-companies-build-specialized-intelligence). That matters for agents because every model call in a chain adds to the wait.

For work that can wait, Background Mode runs eligible jobs, such as eval data generation or overnight research, at half price. Multi-day prompt caching cuts the cost of agents that resume after a pause and would otherwise reprocess the same context, and higher serverless rate limits plus Elastic Burst, both generally available, let teams run more agents at once[[1]](https://fireworks.ai/blog/fireworks-unveils-new-products-at-forge-to-help-companies-build-specialized-intelligence).

Fireworks also pointed to its own Ember-1 model, which it says used about 40% fewer tokens than Kimi K3 at comparable quality in its evaluations[[1]](https://fireworks.ai/blog/fireworks-unveils-new-products-at-forge-to-help-companies-build-specialized-intelligence).

## Nexus moves beyond the terminal

Nexus, which mixes open and closed models with per-person model selection and central spend tracking, now has a desktop app alongside the Nexus CLI. It runs in the Codex app, Claude Desktop and OpenCode. Pro plans start at $8 a month and Teams plans at $10 per seat a month, with enterprise plans adding SSO, shared budgets and access controls[[1]](https://fireworks.ai/blog/fireworks-unveils-new-products-at-forge-to-help-companies-build-specialized-intelligence).

## Making fine-tuning easier to justify

No Eval, in private preview, turns production traces and product signals into task-specific evaluations, aiming to remove weeks of labeling and grading before a team can tell whether training helped. Specialized Model Inference, in public preview, serves LoRA adapters serverlessly with per-token pricing and no charge while idle, starting with GLM 5.3 Flash. Fireworks is also offering free training on Muse Glimmer 30B through November 30[[1]](https://fireworks.ai/blog/fireworks-unveils-new-products-at-forge-to-help-companies-build-specialized-intelligence).

## Fireworks Sovereign and European capacity

For enterprises, model governance, spending controls and exportable audit logs are now generally available, with regional data controls and customer-managed encryption in preview. The bigger move is Fireworks Sovereign, a private preview that runs Fireworks' inference engine on a customer's own cloud, neocloud or data center, inside their security perimeter. Fireworks says it already manages over 25,000 GPUs in customer environments[[1]](https://fireworks.ai/blog/fireworks-unveils-new-products-at-forge-to-help-companies-build-specialized-intelligence)[[3]](https://www.unite.ai/fireworks-announces-faster-agent-inference-and-sovereign-deployment/).

Separately, Fireworks said it will expand capacity in Europe with NVIDIA Vera Rubin and Grace Blackwell systems, with deployments starting in 2027[[2]](https://fireworks.ai/news/fireworks-expands-european-capacity-nvidia-rubin-blackwell).

## Why it matters

Open-weight models have closed much of the quality gap, so the fight is shifting to speed, cost and control. Fireworks is betting that enterprises will pay for fast agents, cheap background work and the option to keep everything on hardware they govern, rather than depend on a frontier lab's pricing and model retirements. All of the speed and efficiency numbers here are Fireworks' own, so independent benchmarks will be worth watching as the previews open up.
