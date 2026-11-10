---
title: "Grok API now watermarks text by default ahead of EU AI Act deadline"
seo_title: "Grok API turns on text watermarking by default"
summary: "Since 7 November, text from seven Grok models on the xAI API carries an invisible statistical watermark by default, flagged by an x-watermark response header, with opt-out limited to team admins per model."
date: 2026-11-09T08:35:00+11:00
category: SI
tags: ["xAI", "Grok", "Watermarking", "EUAIAct"]
sources:
  - title: "Output Watermarking (xAI developer docs)"
    url: https://docs.x.ai/developers/advanced-api-usage/watermarking
  - title: "Grok API Now Watermarks Text by Default, and Only Team Admins Can Switch It Off (WebProNews)"
    url: https://www.webpronews.com/grok-api-text-watermarking-default/
  - title: "Grok API Watermarking: x-watermark Header and Opt-Out (FreeAnswers)"
    url: https://www.freeanswers.io/grok-api-watermarking/
  - title: "DeAI Daily Brief, 8 November 2026 (DeAI)"
    url: https://www.deai.org/news/daily-brief-2026-11-08
faq:
  - q: "Which models are watermarked?"
    a: "grok-4.7, grok-4.6, grok-4.5, grok-4.3, grok-4.20-reasoning, grok-4.20-non-reasoning and grok-4.20-multi-agent, from 7 November 2026."
  - q: "Do developers need to change their code?"
    a: "No. There is no request parameter and the response format is unchanged apart from a new x-watermark header."
  - q: "How can I tell if a response was watermarked?"
    a: "Read the x-watermark header on a Responses API or Chat Completions API response. A value of true means that output was watermarked; any other value or no header means it was not."
  - q: "Does the watermark add hidden characters?"
    a: "No. It slightly shapes which tokens the model picks during generation, so no characters, markup or hidden text are added. Detection is statistical and stronger on longer text."
  - q: "Can it be turned off?"
    a: "Team admins can opt out per model in the console, and reporting says opting out requires confirming a legal exception."
---
Text generated through the xAI API now carries an invisible watermark by default. xAI's developer documentation says that from 7 November 2026, text responses from seven Grok models are watermarked, and it names compliance with the EU AI Act as the reason[[1]](https://docs.x.ai/developers/advanced-api-usage/watermarking).

## What is covered

The models are grok-4.7, grok-4.6, grok-4.5, grok-4.3 and three grok-4.20 variants: reasoning, non-reasoning and multi-agent[[1]](https://docs.x.ai/developers/advanced-api-usage/watermarking). Watermarking is on across every API endpoint, including the global api.x.ai endpoint and regional endpoints, and applies to both the Responses API and the Chat Completions API[[1]](https://docs.x.ai/developers/advanced-api-usage/watermarking). It covers ordinary text, structured outputs and tool call arguments[[1]](https://docs.x.ai/developers/advanced-api-usage/watermarking)[[2]](https://www.webpronews.com/grok-api-text-watermarking-default/).

## How it works

The watermark is applied during generation by slightly shaping which tokens the model picks, so it adds no characters, markup or hidden text[[1]](https://docs.x.ai/developers/advanced-api-usage/watermarking). Detection is statistical: xAI scores a passage and reports it as watermarked, not watermarked or uncertain, with longer text giving a stronger signal[[1]](https://docs.x.ai/developers/advanced-api-usage/watermarking). Reporting says access to the detection API is granted by application[[2]](https://www.webpronews.com/grok-api-text-watermarking-default/)[[3]](https://www.freeanswers.io/grok-api-watermarking/).

Developers do not need to change their requests. A new x-watermark header shows whether a given response was marked, with true meaning it was[[1]](https://docs.x.ai/developers/advanced-api-usage/watermarking).

## Who can opt out

Watermarking is controlled per model for a whole team, not per key or request, and team admins can opt out in the console[[1]](https://docs.x.ai/developers/advanced-api-usage/watermarking). Coverage of the change says opting out also requires confirming a legal exception[[2]](https://www.webpronews.com/grok-api-text-watermarking-default/)[[4]](https://www.deai.org/news/daily-brief-2026-11-08).

## Why it matters

DeAI notes the change lands about three weeks before the 2 December marking deadline under Article 50(2) of the EU AI Act, and calls this the first confirmed default-on text watermark at a major frontier API, giving an early answer to how providers will meet that deadline[[4]](https://www.deai.org/news/daily-brief-2026-11-08). For anyone publishing or reselling Grok output, provenance is now built in unless an admin actively switches it off[[1]](https://docs.x.ai/developers/advanced-api-usage/watermarking).
