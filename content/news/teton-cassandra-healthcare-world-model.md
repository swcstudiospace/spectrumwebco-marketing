---
title: "Teton's Cassandra is a world model that forecasts falls in care homes"
seo_title: "Teton Cassandra: a world model for care homes"
summary: "Danish care-tech company Teton has introduced Cassandra, a generative world model trained on 140 million real-world behavioral events from care environments. It predicts what residents will do next, flagged elevated fall risk more than three minutes before one example fall, and can simulate how a nap or a fall changes the day that follows."
date: 2026-11-04T18:20:00+11:00
category: SI
tags: ["Teton", "World models", "Healthcare AI", "Physical AI", "Mamba", "Fall prevention"]
image:
  src: /news/teton-cassandra-healthcare-world-model.jpg
  alt: "Teton brand card reading 'The leading AI platform for senior & health care' with the Teton logo on a green background"
  credit: "Teton, official site share image, used with attribution"
sources:
  - title: "Cassandra: A Generative World Model for Healthcare (Teton)"
    url: https://www.teton.ai/blog/cassandra
  - title: "The Anatomy of 2,000 Falls (Teton)"
    url: https://www.teton.ai/blog/the-anatomy-of-2000-falls
  - title: "Scaling Laws for Neural Language Models (Kaplan et al., arXiv)"
    url: https://arxiv.org/abs/2001.08361
  - title: "Mamba: Linear-Time Sequence Modeling with Selective State Spaces (Gu and Dao, arXiv)"
    url: https://arxiv.org/abs/2312.00752
faq:
  - q: "What is Cassandra?"
    a: "Cassandra is a generative world model for healthcare from Teton. It is trained on 140 million real-world behavioral events from care environments and learns residents' routines, behavior and interactions with caregivers, so it can predict what happens next and simulate how a care setting might evolve."
  - q: "Where does the training data come from?"
    a: "From Teton's own spatial AI, which runs locally on its edge devices in care rooms and records resident activities, falls, wellbeing and staff interactions without wearables or manual input. Those observations are turned into compact behavioral tokens rather than raw video frames."
  - q: "What can it actually do today?"
    a: "Fall prediction is the first application. Teton shows an example where Cassandra flagged elevated fall risk more than three minutes before the fall, and demos where moving a walking aid changes the predicted five-minute fall risk, or where adding a two-hour afternoon nap pushes a resident's simulated bedtime 47 minutes later."
  - q: "How is it built?"
    a: "Cassandra is trained to predict the next event and when it will occur, like a language model predicting the next word. It uses Mamba, a state-space architecture that scales linearly with sequence length, plus a dedicated fall-risk head and a dwell-time head that predicts how long until each possible next event."
---
Teton, the Copenhagen company behind AI monitoring for hospitals and care homes, has introduced Cassandra, a generative world model for healthcare trained on 140 million real-world behavioral events[[1]](https://www.teton.ai/blog/cassandra). Instead of simulating roads or game worlds, it learns how residents behave, follow routines and interact with caregivers, so care teams can see problems coming[[1]](https://www.teton.ai/blog/cassandra).

## Seeing a fall coming

Fall prediction is the first use. In one example Teton published, Cassandra flagged elevated fall risk more than three minutes before the fall happened[[1]](https://www.teton.ai/blog/cassandra). Teton says nobody programmed the warning signs in; the model learned on its own which residents are generally at higher risk, and how behaviors such as repeated attempts to get out of bed, changes in gait and "furniture surfing" raise that risk[[1]](https://www.teton.ai/blog/cassandra).

It also picked up that where a walking aid sits matters for some residents. That lines up with Teton's earlier study of 2,000 falls, where two-thirds of falls among walking-aid users happened while the aid wasn't being used[[1]](https://www.teton.ai/blog/cassandra)[[2]](https://www.teton.ai/blog/the-anatomy-of-2000-falls).

## Asking "what if"

Because Cassandra generates future timelines, Teton can test changes before they happen. In one demo, adding a two-hour afternoon nap to a resident's day moved their simulated bedtime from 19:22 to 20:09, with shorter, more fragmented sleep[[1]](https://www.teton.ai/blog/cassandra). In another, inserting a fall with an injury into the previous day produced a next morning with 43 minutes in a wheelchair, a staff visit of more than eight minutes instead of 32 seconds, and four staff-assisted transfers instead of none[[1]](https://www.teton.ai/blog/cassandra).

## How it works

- **Behavioral tokens, not video.** Teton's spatial AI runs locally on edge devices in each room and records activities, falls, wellbeing and staff interactions without wearables. Those observations become compact tokens that can stand for anything from a brief transition to hours of one state, which lets the model learn patterns over days or months[[1]](https://www.teton.ai/blog/cassandra).
- **Next-event prediction.** Like a language model, Cassandra is trained to predict the next event and when it will happen, then samples repeatedly to build long-horizon timelines[[1]](https://www.teton.ai/blog/cassandra).
- **Mamba backbone.** It uses Mamba, a selective state-space model whose cost grows linearly with sequence length, so it can hold far longer histories than full Transformer attention[[1]](https://www.teton.ai/blog/cassandra)[[4]](https://arxiv.org/abs/2312.00752). A dedicated head scores fall risk, and a dwell-time head predicts a distribution over how long until each possible next event[[1]](https://www.teton.ai/blog/cassandra).

## It scales like an LLM, if you have the data

Training on progressively larger datasets, Teton found prediction loss follows a power law with an exponent of −0.099, close to the −0.095 reported in early language-model scaling work[[1]](https://www.teton.ai/blog/cassandra)[[3]](https://arxiv.org/abs/2001.08361). Teton notes the experiments aren't directly comparable, and that more compute alone hit a plateau: what mattered was more behavioral data, which can't be scraped from the internet and needs real deployments[[1]](https://www.teton.ai/blog/cassandra).

## Why it matters

World models are mostly discussed for robots and self-driving cars. Cassandra is a reminder that the same recipe works anywhere you can turn the physical world into a stream of events, and that the moat is the deployed sensors producing that stream. Teton says its goal is to move care from reactive to proactive[[1]](https://www.teton.ai/blog/cassandra). The results so far are the company's own examples, so outside validation of how well the fall warnings hold up across real care homes will be the thing to watch.
