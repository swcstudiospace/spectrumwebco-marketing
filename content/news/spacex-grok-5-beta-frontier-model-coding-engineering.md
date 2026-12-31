---
title: "SpaceX launches Grok 5 in beta, a 1.8 trillion parameter model for coding and engineering"
seo_title: "SpaceX launches Grok 5 beta with discounted API pricing"
summary: "SpaceX Super Intelligence has opened a beta of Grok 5, a 1.8 trillion parameter looped transformer trained on 100 trillion tokens. The company is targeting coding, engineering and knowledge work, with API prices halved during the beta."
date: 2027-01-01T08:50:00+11:00
category: SI
tags: ["Grok", "Grok 5", "SpaceX", "Tesla", "Frontier Models", "Coding Agents", "Nvidia"]
sources:
  - title: "Introducing Grok 5 (SpaceX Super Intelligence)"
    url: https://spacexsi.com/news/grok-5
  - title: "SpaceX launches Grok 5 beta, here's who can try it now (9to5Mac)"
    url: https://9to5mac.com/2026/12/31/grok-5-beta-access/
faq:
  - q: "What is Grok 5?"
    a: "Grok 5 is SpaceX Super Intelligence's new frontier AI model for coding, engineering and knowledge work. The company describes it as a 1.8 trillion parameter looped transformer trained on 100 trillion tokens."
  - q: "How can I try Grok 5?"
    a: "SpaceX is inviting people willing to give feedback to apply for the beta. 9to5Mac reports that Ultra subscribers already have access."
  - q: "How much does the Grok 5 API cost?"
    a: "Standard pricing is US$2 per million input tokens, US$6 per million output tokens and US$0.20 per million cached tokens. API pricing is 50% off during the beta. After the beta, the one million token long-context option will cost three times the standard price."
  - q: "Is Grok 5 the best model on every benchmark?"
    a: "No. SpaceX says it leads on internal SpaceX and Tesla engineering tests. In the company's own table, it scores 60 on the Artificial Analysis Intelligence Index, behind Claude Opus 5.6 on 65 and GPT-6.3 Astra on 61."
---

**SpaceX Super Intelligence** has launched **Grok 5** in beta, a new frontier model built for coding, engineering and knowledge work. The company announced the release on 31 December 2026 and said API pricing is **50% off**, with substantially higher usage limits, while the beta lasts[[1]](https://spacexsi.com/news/grok-5).

## From chip design to flight software

SpaceX is pitching Grok 5 at hard problems in engineering, maths and science, including chip design, flight software and vehicle simulation. It says the model was trained on navigation and control fundamentals for aerospace, safety-critical control systems and robotics[[1]](https://spacexsi.com/news/grok-5).

The headline numbers are mixed. In SpaceX's comparison table, Grok 5 Beta scores **60** on the Artificial Analysis Intelligence Index v5.1.1, up from 34 for Grok 4.7. That puts it just ahead of Google's Gemini 4 Neon on 59, but behind OpenAI's GPT-6.3 Astra on 61 and Anthropic's Claude Opus 5.6 on 65[[1]](https://spacexsi.com/news/grok-5).

- On **TeslaBench**, which tests work on embedded vehicle and Optimus software, Grok 5 scores **85.3%**, ahead of Claude Opus 5.6 on 82.7%.
- On **CodeBench 4.1**, it scores **67.5%**, narrowly behind GPT-6.3 Astra on 67.7%.
- On **Terminal-Bench 4.1**, it scores **67.7%**, behind Claude Opus 5.6 on 73.7%[[1]](https://spacexsi.com/news/grok-5).

These figures come from SpaceX's own announcement. The company also published demos, including a playable recreation of Manhattan built from photos, lidar and city data covering more than **45,000 buildings**[[1]](https://spacexsi.com/news/grok-5).

## Trained on a new C++ stack

Grok 5 is a **1.8 trillion parameter looped transformer** trained on **100 trillion tokens**. SpaceX says it is the first model built with its new in-house C++ training stack, and that it trained on **220,000 Nvidia GPUs in 11 days**. The architecture was designed for Nvidia GB300 NVL72 racks[[1]](https://spacexsi.com/news/grok-5).

The company also rewrote its reinforcement learning stack and built a new inference engine. It says its fleet now serves **five times more tokens per GPU** than with Grok 4.7. In early Grok Bot results, SpaceX reports that Grok 5 is roughly **25% to 40% faster per turn**, and that the first response arrives about **60% faster**[[1]](https://spacexsi.com/news/grok-5).

Before the beta, Grok 5 went through safety testing covering biological risk, cybersecurity, child safety and self-harm, with independent external evaluators involved in some high-risk domains. SpaceX says it will share more detail in an upcoming model card[[1]](https://spacexsi.com/news/grok-5).

## Pricing and access

Standard API pricing is **US$2 per million input tokens**, **US$6 per million output tokens** and **US$0.20 per million cached tokens**, before the beta discount. After the beta, using the **one million token** long-context option will cost three times the standard price[[1]](https://spacexsi.com/news/grok-5).

Users who want to join the beta and share feedback can apply. According to 9to5Mac, Ultra subscribers already have access, and beta testers can also use the model in Grok Build[[2]](https://9to5mac.com/2026/12/31/grok-5-beta-access/).

## Why it matters

Grok 5 does not top every general benchmark in SpaceX's own table, but the company is competing hard on engineering work and on price. A discounted beta gives developers a cheap way to test those claims before the model leaves beta, particularly for long coding and agentic tasks where inference costs add up.
