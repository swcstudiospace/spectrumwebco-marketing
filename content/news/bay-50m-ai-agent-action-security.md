---
title: "Bay emerges with $50M to check every AI agent action before it runs"
seo_title: "Bay raises $50M to vet AI agent actions before they run"
summary: "Tel Aviv startup Bay has come out of stealth with US$50 million across a seed and a Series A led by Battery Ventures. Its platform inspects each action an AI agent proposes, on the device itself, and blocks anything too risky before it executes."
date: 2026-11-11T09:20:00+11:00
category: SI
image: /news/bay-50m-ai-agent-action-security.jpg
image_alt: "The Bay founding team photographed together"
image_credit: "Bay"
tags: ["Bay", "Funding", "Venture Capital", "AI Agents", "AI Security", "Battery Ventures"]
sources:
  - title: "Bay Emerges From Stealth With $50M After Fortune 100 Companies Used Its Platform to Triple Autonomous AI Agent Use (Business Wire via VentureBeat)"
    url: https://venturebeat.com/business/bay-emerges-from-stealth-with-50m-after-fortune-100-companies-used-its-platform-to-triple-autonomous-ai-agent-use
  - title: "AI security startup Bay launches with $50M to vet agent actions before they run (SiliconANGLE)"
    url: https://siliconangle.com/2026/11/10/ai-security-startup-bay-launches-with-50m-to-vet-agent-actions-before-they-run/
faq:
  - q: "How much has Bay raised?"
    a: "US$50 million in total: a US$37 million Series A led by Battery Ventures and a previously undisclosed US$13 million seed led by YL Ventures and Striker Venture Partners."
  - q: "Who else invested?"
    a: "Micron Ventures, M12 (Microsoft's venture fund) and Wiz CEO Assaf Rappaport joined the Series A."
  - q: "What does Bay actually do?"
    a: "It discovers the AI assistants, coding agents and MCP servers in use across a company, then checks each action an agent proposes against the full session context and blocks or asks for approval on anything risky before it runs."
  - q: "Who uses it?"
    a: "Bay says dozens of enterprises, including Micron, Peloton, ClickUp and Wix, signed on in the nine months since it was founded."
  - q: "Is it available now?"
    a: "Yes. Bay says the platform is available to enterprises today and installs in under five minutes through existing device management or endpoint tools."
---
Bay, a Tel Aviv AI security startup founded nine months ago, has emerged from stealth with US$50 million in funding[[1]](https://venturebeat.com/business/bay-emerges-from-stealth-with-50m-after-fortune-100-companies-used-its-platform-to-triple-autonomous-ai-agent-use). That total combines a US$37 million Series A led by Battery Ventures with a previously undisclosed US$13 million seed led by YL Ventures and Striker Venture Partners[[1]](https://venturebeat.com/business/bay-emerges-from-stealth-with-50m-after-fortune-100-companies-used-its-platform-to-triple-autonomous-ai-agent-use). Micron Ventures, M12 and Wiz CEO Assaf Rappaport also joined the Series A[[1]](https://venturebeat.com/business/bay-emerges-from-stealth-with-50m-after-fortune-100-companies-used-its-platform-to-triple-autonomous-ai-agent-use).

## Checking actions, not prompts

Bay argues that first-generation AI security tools mostly filter prompts and responses, which misses where the damage happens: a harmless-looking prompt can still end with an agent deleting a production database[[2]](https://siliconangle.com/2026/11/10/ai-security-startup-bay-launches-with-50m-to-vet-agent-actions-before-they-run/). The founders hit that problem themselves when one of their coding agents, using legitimate permissions, tried to expose a cloud environment to the internet to finish a test[[1]](https://venturebeat.com/business/bay-emerges-from-stealth-with-50m-after-fortune-100-companies-used-its-platform-to-triple-autonomous-ai-agent-use).

When an agent proposes an action, the AI tool running it passes the request to a local binary called Bay Enforcer through a native hook. The check runs on the machine with the whole session as context and returns a verdict in milliseconds, sometimes as a prompt for the user to approve the step[[2]](https://siliconangle.com/2026/11/10/ai-security-startup-bay-launches-with-50m-to-vet-agent-actions-before-they-run/). Anything judged too risky never runs.

Policies come from a system called Lighthouse, which drafts one per team from the last 30 days of agent activity so security staff do not have to write rules for every new tool. Teams can replay a policy against the previous month to see what it would have stopped, and Bay says false positives run under 1%[[2]](https://siliconangle.com/2026/11/10/ai-security-startup-bay-launches-with-50m-to-vet-agent-actions-before-they-run/).

## Early customers

Bay names Micron, Peloton, ClickUp and Wix among dozens of enterprise customers, and says Fortune 100 companies on the platform tripled their use of autonomous agents in just under 30 days[[1]](https://venturebeat.com/business/bay-emerges-from-stealth-with-50m-after-fortune-100-companies-used-its-platform-to-triple-autonomous-ai-agent-use)[[2]](https://siliconangle.com/2026/11/10/ai-security-startup-bay-launches-with-50m-to-vet-agent-actions-before-they-run/). Micron started as a customer before its venture arm invested[[2]](https://siliconangle.com/2026/11/10/ai-security-startup-bay-launches-with-50m-to-vet-agent-actions-before-they-run/).

"Bay was built to be the one platform that secures every way the enterprise uses AI, so security becomes the reason AI ships faster, not the reason it stalls," co-founder and CEO Yuval Zacharia said[[1]](https://venturebeat.com/business/bay-emerges-from-stealth-with-50m-after-fortune-100-companies-used-its-platform-to-triple-autonomous-ai-agent-use).

Zacharia founded the company with CPO Aner Morag and VP of R&D Boris Danilovich, who previously led a department of 90 engineers at CrowdStrike[[1]](https://venturebeat.com/business/bay-emerges-from-stealth-with-50m-after-fortune-100-companies-used-its-platform-to-triple-autonomous-ai-agent-use). The money will expand product and engineering in Tel Aviv and sales, marketing and customer teams in the US and Europe[[2]](https://siliconangle.com/2026/11/10/ai-security-startup-bay-launches-with-50m-to-vet-agent-actions-before-they-run/).

## Why it matters

As coding agents and assistants gain real permissions on laptops and cloud accounts, the risk moves from what a model says to what it does. Bay is betting that a per-action checkpoint, close to the endpoint and learned from each team's own behaviour, is the control layer enterprises will need before they let agents run unattended.
