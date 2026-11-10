---
title: "Traversal raises $120M at a $1B valuation for AI that finds why production breaks"
seo_title: "Traversal raises $120M Series B for its AI SRE"
summary: "Traversal, the New York startup whose AI agents investigate software outages, has raised a $120 million Series B at a $1 billion valuation, co-led by Kleiner Perkins, Redpoint Ventures and Khosla Ventures. It says monthly investigations grew from 513 to nearly 73,000 this year as AI-written code piles more load on production."
date: 2026-11-05T13:25:00+11:00
category: Tech
tags: ["Traversal", "AI SRE", "Funding", "Series B", "Observability", "AI agents"]
sources:
  - title: "We've Raised $120M to Close the Outer Loop of the SDLC with a Superintelligent AI SRE (Traversal blog)"
    url: https://www.traversal.com/blog/traversal-series-b-120-million-ai-sre
  - title: "Traversal raises $120M at a $1B valuation to fix what AI code breaks (The Next Web)"
    url: https://thenextweb.com/news/traversal-120m-series-b-1b-valuation-ai-sre
  - title: "Goodwin Advises Traversal on $120 Million Series B (Goodwin)"
    url: https://www.goodwinlaw.com/en/news-and-events/news/2026/11/announcements-technology-goodwin-advises-traversal-120-million-series-b
faq:
  - q: "What does Traversal do?"
    a: "It builds an AI site reliability engineer: agents that investigate why software in production has failed, test possible causes, and help drive the fix. Its customers include PepsiCo and Nubank, according to The Next Web."
  - q: "Who led the round?"
    a: "Kleiner Perkins, Redpoint Ventures and Khosla Ventures co-led the $120 million Series B, with Sequoia and Battery Ventures also taking part. Kleiner Perkins and Sequoia both increased their stakes."
  - q: "How much has Traversal raised in total?"
    a: "About $173 million, including $48 million when it came out of stealth in June 2025, according to The Next Web."
  - q: "What will the money be used for?"
    a: "Hiring across research, engineering and go-to-market, and pushing its product from incident investigation toward what it calls self-driving production, where systems detect, diagnose, fix and verify issues on their own."
---
Traversal, a New York startup whose AI agents work out why company software breaks, has raised $120 million in Series B funding at a $1 billion valuation[[1]](https://www.traversal.com/blog/traversal-series-b-120-million-ai-sre). Kleiner Perkins, Redpoint Ventures and Khosla Ventures co-led the round, with Sequoia and Battery Ventures also participating, and Kleiner Perkins and Sequoia both added to earlier bets[[1]](https://www.traversal.com/blog/traversal-series-b-120-million-ai-sre)[[3]](https://www.goodwinlaw.com/en/news-and-events/news/2026/11/announcements-technology-goodwin-advises-traversal-120-million-series-b). The company has now raised about $173 million in total[[2]](https://thenextweb.com/news/traversal-120m-series-b-1b-valuation-ai-sre).

## The pitch: AI writes the code, someone has to keep it running

Traversal's argument is that coding agents have sped up writing software but made running it harder. It cites a survey in which 42% of developers now use AI to write most of their code, up from 12% a year earlier, while 52% say they spend more time debugging that code once it reaches production[[1]](https://www.traversal.com/blog/traversal-series-b-120-million-ai-sre). The founders, three of whom came from causal machine learning and reinforcement learning research at MIT, Berkeley, Columbia and Cornell, frame incident response as a cause-and-effect problem that plain language models handle badly, because they confuse correlation with cause[[1]](https://www.traversal.com/blog/traversal-series-b-120-million-ai-sre).

## How it works

Two pieces sit under the product, both introduced in March 2026. The Production World Model turns telemetry, code, deployment history and team knowledge into a continuously updated map of production that an AI can read[[1]](https://www.traversal.com/blog/traversal-series-b-120-million-ai-sre). The Causal Search Engine lets agents test thousands of hypotheses in parallel and follow causal links across systems to an evidence-backed root cause[[1]](https://www.traversal.com/blog/traversal-series-b-120-million-ai-sre). Traversal Workers start investigating as soon as an alert fires, and Traversal MCP passes what the system learns about production back to coding agents so they can avoid causing the next incident[[2]](https://thenextweb.com/news/traversal-120m-series-b-1b-valuation-ai-sre).

## Traction

Monthly investigations grew more than 100-fold this year, from 513 to nearly 73,000, the company says[[1]](https://www.traversal.com/blog/traversal-series-b-120-million-ai-sre). About two-thirds of usage now goes beyond root cause analysis into alert triage, release risk, configuration database checks, security and production support questions[[1]](https://www.traversal.com/blog/traversal-series-b-120-million-ai-sre). The Next Web reports that annual recurring revenue grew nine times this year, with customers such as PepsiCo and Nubank widening their use[[2]](https://thenextweb.com/news/traversal-120m-series-b-1b-valuation-ai-sre).

## What's next

The money goes to hiring across research, engineering and go-to-market[[1]](https://www.traversal.com/blog/traversal-series-b-120-million-ai-sre). The stated goal is "self-driving production": systems that detect issues, find their causes, take corrective action, check that it worked, and prevent repeats[[1]](https://www.traversal.com/blog/traversal-series-b-120-million-ai-sre).

## Why it matters

Most AI money in software has gone to the tools that write code. Traversal's unicorn round is a bet that the bigger bill now sits on the other side, in outages and on-call time, and that the same agents flooding codebases will need agents of their own to keep production standing.
