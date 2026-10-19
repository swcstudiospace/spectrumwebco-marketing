---
title: "OpenCode Console breach exposed some users' OpenAI, Anthropic and Google keys"
summary: "OpenCode says a breach tied to a large-scale distillation attack hit 1.4% of its hosted Console users, the ones who had linked their own model provider accounts. Anthropic says it has revoked Claude API keys it believes were affected. If you saved a provider key in OpenCode Console, rotate it and check your bills."
date: 2026-10-19T15:30:00+11:00
category: SI
tags: ["OpenCode", "Security", "API keys", "AI coding agents", "Anthropic", "OpenAI"]
sources:
  - title: "OpenCode's breach disclosure (OpenCode on X)"
    url: https://x.com/opencode/status/2111519637049319818
  - title: "Anthropic has revoked Claude API keys it believes were affected (Lydia Hallie, Claude Code at Anthropic, on X)"
    url: https://x.com/lydiahallie/status/2111563956666110287
  - title: "This is the OpenCode Console, not OpenCode itself (Dax Raad on X)"
    url: https://x.com/thdxr/status/2111572618340188393
  - title: "Attacks on OpenCode's systems for the past 48 hours (Dax Raad on X)"
    url: https://x.com/thdxr/status/2111790511409258796
  - title: "OpenCode says breach tied to distillation attack exposed users' AI provider keys (The Latent)"
    url: https://thelatent.co/models/opencode-says-breach-tied-to-distillation-attack-exposed-users-ai-provider-keys
faq:
  - q: "What happened at OpenCode?"
    a: "OpenCode, the open-source AI coding agent, said on X on 17 October 2026 (UTC) that it had a security breach the night before, related to a large-scale distillation attack, affecting 1.4% of OpenCode Console users. It says the affected users were a subset who had linked external model providers, and that it emailed all of them."
  - q: "Is the OpenCode app itself affected?"
    a: "OpenCode says no. Dax Raad of OpenCode wrote that this is the OpenCode Console, the company's hosted service, and not OpenCode itself, adding that keys used in the open-source tool 'never come to us'. The disclosure concerns provider keys saved in Console workspaces."
  - q: "How do I know if I was affected?"
    a: "OpenCode says it emailed every affected user and that if you did not get an email, you were not impacted. The email, as reported by The Latent, had the subject 'Action Required: Potential provider key breach'."
  - q: "What should I do if I saved keys in OpenCode Console?"
    a: "If you got the email, revoke and replace every provider key you linked to Console in each provider's own dashboard, update anything that uses the old keys, and review usage and billing for activity you don't recognise. Anthropic says it has already revoked Claude API keys it believes were affected and suggests creating a new key if you saved one in OpenCode."
  - q: "What does a distillation attack have to do with stolen keys?"
    a: "OpenCode hasn't explained the link. In general, distillation means training one model on the outputs of another, which takes a lot of paid model calls. Some users reported unexpected charges on keys they only used with OpenCode, from a few hundred dollars up to about US$1,700, which The Latent said it could not independently verify."
  - q: "Will users be reimbursed?"
    a: "OpenCode hasn't said. It also hasn't disclosed how many accounts 1.4% represents, how the attacker got in, or the total cost of the unauthorised usage. It says the incident is ongoing."
---
OpenCode says a breach of its hosted Console service exposed model provider keys belonging to some of its users, and the company is working with Anthropic, OpenAI and Google to clean it up[[1]](https://x.com/opencode/status/2111519637049319818).

## What OpenCode said

In a post on X on 17 October (UTC), OpenCode said it "had a security breach last night related to a large scale distillation attack that impacted 1.4% of OpenCode Console users"[[1]](https://x.com/opencode/status/2111519637049319818). It says it emailed all of them that morning, that the affected group was a subset of users who had linked external providers, and that anyone who didn't get an email wasn't impacted. Because the incident is ongoing, it says it can't share more details yet[[1]](https://x.com/opencode/status/2111519637049319818).

The email to affected users, as reported by The Latent, said someone had gained "unauthorized access to a legacy system that we were in the process of decommissioning" and that provider keys saved in a workspace "may have been exposed"[[5]](https://thelatent.co/models/opencode-says-breach-tied-to-distillation-attack-exposed-users-ai-provider-keys).

## Console, not the coding agent

The breach is about OpenCode Console, the company's hosted service, where workspace admins can connect their own OpenAI, Anthropic or Google accounts and Console stores those keys on its servers[[5]](https://thelatent.co/models/opencode-says-breach-tied-to-distillation-attack-exposed-users-ai-provider-keys). OpenCode's Dax Raad stressed the distinction: "this is the OpenCode Console, not OpenCode itself, those keys never come to us"[[3]](https://x.com/thdxr/status/2111572618340188393).

So if you only run the open-source agent locally with your own keys, OpenCode's account is that those keys weren't part of this.

## Providers are already revoking keys

Anthropic moved quickly. Lydia Hallie, who works on Claude Code at Anthropic, posted that Anthropic has been working with OpenCode on the breach "and have revoked Claude API keys we believe were affected", and suggested anyone who saved a key in OpenCode create a new one to be safe[[2]](https://x.com/lydiahallie/status/2111563956666110287).

Before OpenCode said anything publicly, some users were already noticing charges they didn't make. The Latent collected reports of keys used only in OpenCode suddenly racking up hundreds of dollars on OpenAI and Anthropic, with one user putting his losses at US$1,700; it said it couldn't independently verify them[[5]](https://thelatent.co/models/opencode-says-breach-tied-to-distillation-attack-exposed-users-ai-provider-keys).

The pressure hasn't stopped. A day later Raad wrote that attackers had been "non stop trying to attack our systems for the past 48 hours", adding that everything was getting hardened as a result[[4]](https://x.com/thdxr/status/2111790511409258796).

## What to do now

If you use OpenCode Console with your own provider keys:

- Check your inbox and spam folder for OpenCode's email from 17 October[[1]](https://x.com/opencode/status/2111519637049319818).
- If you got it, revoke and replace every key you linked, in each provider's own dashboard, then update any apps or scripts that use them[[5]](https://thelatent.co/models/opencode-says-breach-tied-to-distillation-attack-exposed-users-ai-provider-keys).
- Review recent usage and billing on each provider account, and turn on spending limits or alerts where you can.
- Even without the email, rotating a key costs nothing, which is Anthropic's advice too[[2]](https://x.com/lydiahallie/status/2111563956666110287).

## What we still don't know

OpenCode hasn't said how many accounts 1.4% represents, how the attacker got in, how the breach connects to the distillation attack it describes, or whether it will reimburse anyone for stolen usage[[5]](https://thelatent.co/models/opencode-says-breach-tied-to-distillation-attack-exposed-users-ai-provider-keys).

## Why it matters

Coding agents increasingly sit between developers and several paid model providers at once, and hosted dashboards that hold those keys become a single place to steal many of them. Long-lived provider keys are also exactly what someone needs to pull large volumes of frontier-model output cheaply. The practical lesson is the boring one: give each tool its own key, cap its spend, and rotate it the moment a vendor says anything about a breach.
