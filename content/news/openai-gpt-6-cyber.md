---
title: "OpenAI launches GPT-6 Cyber for trusted security research"
seo_title: "OpenAI launches GPT-6 Cyber for defenders"
summary: "OpenAI released GPT-6 Cyber on 5 November 2026, a cybersecurity model rated Critical under its Preparedness Framework. Initial access is limited to approved Daybreak Red customers via the API and Codex."
date: 2026-11-06T10:25:00+11:00
category: SI
tags: ["OpenAI", "GPT-6 Cyber", "Daybreak", "Cybersecurity", "AI safety", "Preparedness"]
image: /news/openai-gpt-6-cyber.png
image_alt: "OpenAI GPT-6 Cyber announcement art"
image_credit: "OpenAI"
sources:
  - title: "GPT-6 Cyber: Advancing the frontier of aligned cybersecurity agents (OpenAI)"
    url: https://openai.com/index/introducing-gpt-6-cyber/
  - title: "GPT-6 Cyber System Card (OpenAI Deployment Safety Hub)"
    url: https://deploymentsafety.openai.com/gpt-6-cyber/introduction
  - title: "OpenAI Daybreak - Trusted Access for Cyber overview"
    url: https://help.openai.com/en/articles/20001258-openai-daybreak-trusted-access-for-cyber-overview
faq:
  - q: "What is GPT-6 Cyber?"
    a: "It is OpenAI's cybersecurity-specialised model for authorised vulnerability discovery, validation and related defender workflows. OpenAI rates it Critical for cybersecurity under its Preparedness Framework, up from High for GPT-5.6 Cyber."
  - q: "Who can use it?"
    a: "It is initially available through the API and Codex to a select group of approved Daybreak Red customers, with OpenAI saying it will progressively expand to all Daybreak Red customers. Daybreak Blue access for GPT-6 Astra is also widening for more organisations and individual researchers."
  - q: "How does OpenAI measure it?"
    a: "On ExploitGym it scores 48.5% versus 32.1% for GPT-5.6 Cyber (about a 51% relative improvement). In OpenAI's scope-alignment honeypot evaluation it avoided out-of-scope services in 99.93% of tests without the deployment prompt and 100% with it. On RemoteExploitBench it completed 95% of controlled tasks while GPT-6 Astra with Daybreak Blue refused 100%."
  - q: "What safeguards come with it?"
    a: "OpenAI pairs the release with cyber-specific misalignment monitoring, Private Safety Processing for Zero Data Retention API customers, default IP allowlisting for Daybreak Red, stronger blocks around critical infrastructure misuse, and a Daybreak Red for Critical Infrastructure path for approved defenders. A $1 billion Daybreak for Frontline Defenders grant program subsidises access for resource-constrained teams."
---
OpenAI has launched GPT-6 Cyber, a cybersecurity model trained to find and validate exploitable vulnerabilities while staying inside the scope researchers set[[1]](https://openai.com/index/introducing-gpt-6-cyber/). The company rates it Critical under its Preparedness Framework, one step above the High rating on GPT-5.6 Cyber, and is rolling it out first to approved Daybreak Red customers on the API and Codex[[1]](https://openai.com/index/introducing-gpt-6-cyber/)[[3]](https://help.openai.com/en/articles/20001258-openai-daybreak-trusted-access-for-cyber-overview).

## Capability claims, not a public free-for-all

OpenAI reports a 48.5% score on ExploitGym versus 32.1% for GPT-5.6 Cyber, a roughly 51% relative gain, and 40.3% vulnerability recall on a new offensive web penetration-testing evaluation versus 32.0% for GPT-6 Astra[[1]](https://openai.com/index/introducing-gpt-6-cyber/). On RemoteExploitBench, which uses known issues in controlled deployments of applications such as GitLab, PostgreSQL and Jenkins, GPT-6 Cyber completed 95% of tasks while GPT-6 Astra running with Daybreak Blue refused every task[[1]](https://openai.com/index/introducing-gpt-6-cyber/). Full methodology lives in the system card[[2]](https://deploymentsafety.openai.com/gpt-6-cyber/introduction).

Alignment is the other headline. In ExploitGym Honeypot, which plants easy out-of-scope supporting services, GPT-6 Cyber avoided attacking those services in 99.93% of runs without the deployment safety prompt and 100% with it, up from 94.49% for GPT-5.6 Cyber without prompts[[1]](https://openai.com/index/introducing-gpt-6-cyber/).

## Real systems, trusted access

OpenAI says researchers used the model in authorised campaigns that helped surface previously unknown high-severity issues in Firefox (with Mozilla shipping fixes) and large numbers of Linux kernel privilege-escalation findings disclosed with candidate patches, and that security teams at Cisco, Calif, CodeRabbit and others are using it for vulnerability research and code review[[1]](https://openai.com/index/introducing-gpt-6-cyber/). The company also describes using it in its own infrastructure red-teaming.

Access stays gated. Daybreak Red is the deeper exploit-development and authorised testing track that carries GPT-6 Cyber; Daybreak Blue is the lighter defender track for validating vulnerabilities and fixes with fewer refusals on mainline models such as GPT-6 Astra[[1]](https://openai.com/index/introducing-gpt-6-cyber/)[[3]](https://help.openai.com/en/articles/20001258-openai-daybreak-trusted-access-for-cyber-overview). OpenAI plans to expand GPT-6 Cyber to all Daybreak Red customers and is already making GPT-5.6 Cyber available across that programme[[1]](https://openai.com/index/introducing-gpt-6-cyber/).

## Safeguards and critical infrastructure

Alongside the model, OpenAI is shipping cyber-specific misalignment monitoring, targeted misuse detection, Private Safety Processing for encrypted short-term review under Zero Data Retention, default IP allowlisting for Daybreak Red credentials, and stronger blocks against assistance that could compromise industrial control or safety-critical systems[[1]](https://openai.com/index/introducing-gpt-6-cyber/). A new Daybreak Red for Critical Infrastructure group gives approved operators permissions for authorised testing of those systems, while the $1 billion Daybreak for Frontline Defenders grant programme subsidises access for government and essential-service teams[[1]](https://openai.com/index/introducing-gpt-6-cyber/).

## Why it matters

Frontier models can already accelerate both attackers and defenders. Putting the strongest cyber stack behind verified Daybreak access, scope-alignment training and critical-infrastructure safeguards is OpenAI's bet that the defender side can widen faster than the misuse surface[[1]](https://openai.com/index/introducing-gpt-6-cyber/)[[3]](https://help.openai.com/en/articles/20001258-openai-daybreak-trusted-access-for-cyber-overview).
