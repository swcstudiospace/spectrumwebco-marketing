---
title: "Figure AI puts 400 humanoid robots in one facility for fleet-scale real-world reinforcement learning"
seo_title: "Figure AI launches The Loop with 400 humanoid robots"
summary: "Figure AI has unveiled The Loop, a dedicated robotics research facility where 400 humanoid robots operate continuously at home-style sink and dishwasher stations. Every five minutes, the fleet uploads both successes and failures to fine-tune Figure's largest models before receiving updated policies over the air."
date: 2026-12-24T09:58:00+11:00
category: Tech
image: /news/figure-ai-the-loop-400-humanoid-robots-fleet-rl.png
image_alt: "Rows of Figure humanoid robots standing beside home-style kitchen sinks and dishwasher stations inside The Loop research facility"
image_credit: "Figure AI"
tags: ["Robotics", "Humanoids", "Figure AI", "Reinforcement Learning", "Physical AI"]
sources:
  - title: "Introducing The Loop: Real-World Reinforcement Learning at Fleet Scale (Figure AI)"
    url: https://www.figure.ai/news/introducing-the-loop-real-world-reinforcement-learning-at-fleet-scale
faq:
  - q: "What is Figure AI's The Loop?"
    a: "Announced on 22 December 2026, The Loop is a dedicated research facility built by Figure AI to study real-world reinforcement learning at fleet scale. Figure describes it as the largest facility of its kind, housing 400 humanoid robots running continuously on household dishwashing and dishwasher-loading tasks."
  - q: "How does the five-minute learning cycle work?"
    a: "Every five minutes, all 400 robots inside The Loop upload their real-world experience — both successes and failures — to a shared system. Figure uses that pooled data to fine-tune its largest models and then pushes updated policies back to the entire fleet over the air, repeating the cycle continuously."
  - q: "Why does Figure AI run 400 robots under one roof instead of smaller tests?"
    a: "Operating hundreds of robots under similar physical conditions lets Figure split the fleet into experimental groups, test different learning algorithms in parallel, and vary reward designs. The company says this provides enough statistical power to isolate individual variables and separate genuine model improvements from noise."
  - q: "What did Figure AI not disclose about The Loop?"
    a: "Figure's 22 December 2026 announcement does not disclose the facility's location, capital or operating cost, training compute footprint, task success rates, throughput metrics, or a commercial timeline for deploying humanoids into customer homes."
---

Figure AI has unveiled **The Loop**, a dedicated research facility where 400 humanoid robots work around the clock at home-style sink and dishwasher stations to study real-world reinforcement learning at fleet scale[[1]](https://www.figure.ai/news/introducing-the-loop-real-world-reinforcement-learning-at-fleet-scale). Announced on 22 December 2026, the company describes the site as the largest research facility of its kind built specifically to test how humanoid fleets can learn continuously from physical trial and error[[1]](https://www.figure.ai/news/introducing-the-loop-real-world-reinforcement-learning-at-fleet-scale).

## How the five-minute fleet learning cycle works

Rather than relying solely on simulation or teleoperated demonstrations, Figure designed The Loop around a continuous closed-loop update cycle[[1]](https://www.figure.ai/news/introducing-the-loop-real-world-reinforcement-learning-at-fleet-scale):

- **Continuous household task execution:** All 400 robots run continuously on a single domestic workflow — washing dishes and loading dishwashers at rows of home-style kitchen stations[[1]](https://www.figure.ai/news/introducing-the-loop-real-world-reinforcement-learning-at-fleet-scale).
- **Five-minute experience uploads:** Every five minutes, the entire fleet uploads its physical interaction data, capturing both successful executions and failures in one shared repository[[1]](https://www.figure.ai/news/introducing-the-loop-real-world-reinforcement-learning-at-fleet-scale).
- **Model fine-tuning and over-the-air updates:** Figure uses the pooled fleet data to fine-tune its largest models and then deploys updated policies straight back to all 400 robots over the air, repeating the cycle continuously[[1]](https://www.figure.ai/news/introducing-the-loop-real-world-reinforcement-learning-at-fleet-scale).

Figure frames pooled fleet experience as a structural advantage humanoid robots hold over humans: while people learn new physical skills individually through trial and error, a connected robot fleet can aggregate experience across every unit so that each robot benefits from what the rest of the fleet has encountered[[1]](https://www.figure.ai/news/introducing-the-loop-real-world-reinforcement-learning-at-fleet-scale).

## Controlled experiments at fleet scale

A central problem in physical reinforcement learning is experimental noise: small robot cohorts make it difficult to tell whether a policy change genuinely improved performance or simply reflected environmental variation. Figure says putting 400 robots under one roof under similar physical conditions allows its researchers to run large, controlled real-world experiments with enough statistical power to separate real gains from noise[[1]](https://www.figure.ai/news/introducing-the-loop-real-world-reinforcement-learning-at-fleet-scale).

Inside The Loop, the team can divide the 400-robot fleet into parallel cohorts, evaluate competing learning algorithms side by side, adjust how specific behaviours are rewarded and isolate individual variables to iterate faster on the underlying training recipe[[1]](https://www.figure.ai/news/introducing-the-loop-real-world-reinforcement-learning-at-fleet-scale).

## From one building to domestic fleets — and what remains undisclosed

Figure's long-term thesis is that getting the fleet learning recipe right for 400 robots in one controlled building could transfer to 400 robots operating across 400 separate homes, and eventually to millions of deployed humanoids that continuously improve from shared real-world experience[[1]](https://www.figure.ai/news/introducing-the-loop-real-world-reinforcement-learning-at-fleet-scale).

At the same time, the 22 December announcement is brief on operational and technical specifics. Figure does not disclose the location of The Loop, the capital or energy cost of running 400 humanoids around the clock, the size or architecture of the models being fine-tuned, current task completion or breakage rates, human intervention rates at the sink stations, or a commercial schedule for home deployments[[1]](https://www.figure.ai/news/introducing-the-loop-real-world-reinforcement-learning-at-fleet-scale).
