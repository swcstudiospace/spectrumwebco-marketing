---
title: "Grok Voice 3.0 tops the speech-to-speech index at the same price"
summary: "SpaceXSI has released Grok Voice 3.0, a speech-to-speech model for real-time voice agents that ranks first on Artificial Analysis's index with under one second of latency, at the same $0.08 a minute. Here is what changed and what it means for teams running phone agents."
date: 2026-10-16T16:30:00+11:00
category: SI
tags: ["SpaceXSI", "Grok", "Voice agents", "Customer support"]
image:
  src: https://media.x.ai/v1/website/og-grok-voice-3-0-b281361b.webp
  alt: "SpaceXSI's Grok Voice 3.0 announcement graphic, the words Grok Voice 3.0 in white over a purple and pink gradient"
  credit: "SpaceXSI, official announcement graphic, used with attribution"
  href: https://x.ai/news/grok-voice-3
  width: 2400
  height: 1260
sources:
  - title: "Introducing Grok Voice 3.0 (SpaceXSI)"
    url: https://x.ai/news/grok-voice-3
  - title: "Release notes: Grok Voice 3.0 is available (SpaceXSI Docs)"
    url: https://docs.x.ai/developers/release-notes
  - title: "Grok Voice 3.0 from SpaceXSI outscores OpenAI and Google on speech-to-speech index (SiliconANGLE)"
    url: https://siliconangle.com/2026/10/14/grok-voice-3-0-from-spacexsi-outscores-openai-and-google-on-speech-to-speech-index/
faq:
  - q: "What is Grok Voice 3.0?"
    a: "Grok Voice 3.0 is a speech-to-speech model from SpaceXSI, the company formerly called xAI, released on 14 October 2026 (US time). It listens and replies in audio directly, for real-time voice agents such as customer support and sales lines, and it is the model behind the Voice Agent API."
  - q: "How much does Grok Voice 3.0 cost?"
    a: "It costs US$0.08 a minute, or US$4.80 an hour, in the Voice Agent API, the same price as Grok Voice 2.0."
  - q: "Do I need to change my code to use Grok Voice 3.0?"
    a: "Not if your agent uses the grok-voice-latest alias, which SpaceXSI has already pointed at grok-voice-3.0. The API is unchanged. If you pinned grok-voice-2.0, which is now deprecated, set the model to grok-voice-3.0 or grok-voice-latest."
  - q: "How does Grok Voice 3.0 compare with OpenAI and Google?"
    a: "In Artificial Analysis's testing published on 13 October 2026, Grok Voice 3.0 scored 86.9 on the Speech-to-Speech Index, ahead of OpenAI's GPT-Live-1 at 83.2 and Google's Gemini 3.8 Live at 82.6. On the tau-Voice support-call test it scored 71.6%, slightly behind GPT-Live-1 at 74.5%, but SpaceXSI says it responds with about 40% lower latency."
  - q: "Who is using Grok Voice 3.0 in production?"
    a: "SpaceXSI says it handles millions of conversations a day in Tesla vehicles and powers Starlink call centres that take 20,000 calls a day across several languages. It says about 70% of those Starlink calls are resolved with no human involved. These are the company's own figures."
---
SpaceXSI, the company formerly known as xAI, has released Grok Voice 3.0, a speech-to-speech model for real-time voice agents[[1]](https://x.ai/news/grok-voice-3)[[3]](https://siliconangle.com/2026/10/14/grok-voice-3-0-from-spacexsi-outscores-openai-and-google-on-speech-to-speech-index/). It ranks first on Artificial Analysis's Speech-to-Speech Index, answers in under a second, and costs the same US$0.08 a minute as the model it replaces[[1]](https://x.ai/news/grok-voice-3).

## The numbers

In Artificial Analysis's testing, Grok Voice 3.0 scored 86.9 on the Speech-to-Speech Index, which combines spoken reasoning, a support-call test called τ-Voice, and preference and task success from blind head-to-head calls[[1]](https://x.ai/news/grok-voice-3). OpenAI's GPT-Live-1 scored 83.2 and Google's Gemini 3.8 Live 82.6[[1]](https://x.ai/news/grok-voice-3)[[3]](https://siliconangle.com/2026/10/14/grok-voice-3-0-from-spacexsi-outscores-openai-and-google-on-speech-to-speech-index/). It also scored 97% on Full Duplex Bench, which measures how naturally a model handles pauses, turn-taking and interruptions[[1]](https://x.ai/news/grok-voice-3).

It is not first on everything. On τ-Voice, which tests support calls with accents, background noise and interruptions, it scored 71.6% against GPT-Live-1's 74.5%; SpaceXSI's argument is that it gets there with about 40% lower latency[[1]](https://x.ai/news/grok-voice-3). Artificial Analysis also puts its cost per task on Big Bench Audio at about US$0.025, against US$0.030 for GPT-Live-1[[1]](https://x.ai/news/grok-voice-3).

## Already on the phones

SpaceXSI says the model handles millions of conversations a day in Tesla vehicles and runs Starlink's call centres, which take 20,000 calls a day[[1]](https://x.ai/news/grok-voice-3). It says about 70% of those calls finish with no human involved, and one in four sales calls ends in a purchase before the caller hangs up[[1]](https://x.ai/news/grok-voice-3). Those are the company's own figures.

## No migration work

Agents using the grok-voice-latest alias were moved to the new model automatically, and the API is unchanged[[2]](https://docs.x.ai/developers/release-notes). Grok Voice 2.0 is now deprecated, so anyone who pinned it should switch the model name to grok-voice-3.0[[2]](https://docs.x.ai/developers/release-notes).

## What it changes for shipping teams

Voice agents have mostly been held back by two things: the awkward pause before an answer, and the cost of a model smart enough to finish the task. A sub-second model that resolves most routine calls at under five dollars an hour makes an after-hours line or a first-line support agent a realistic project for a small business. Start with the calls you already have scripts for, keep a clean hand-off to a person, and measure resolution on your own calls rather than on benchmark scores.
