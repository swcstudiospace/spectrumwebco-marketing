---
title: "OpenAI launches GPT-6.1 Terra, a cheaper model built for computer use"
seo_title: "GPT-6.1 Terra: OpenAI's fast, low-cost computer-use model"
summary: "OpenAI's GPT-6.1 Terra targets everyday computer work such as filling forms, reading technical drawings and editing video. It costs US$1 per million input tokens and US$5 per million output tokens, half the price of GPT-5.6 Terra and GPT-6.1 Sol, and is available in ChatGPT Work, Codex, the API and Amazon Bedrock."
date: 2026-11-02T09:20:00+11:00
category: SI
tags: ["OpenAI", "GPT-6.1 Terra", "Computer use", "AI agents", "LLM"]
sources:
  - title: "Introducing GPT-6.1 Terra (OpenAI)"
    url: https://openai.com/index/introducing-gpt-6-1-terra/
  - title: "GPT-6.1 Terra model page (OpenAI API docs)"
    url: https://developers.openai.com/api/docs/models/gpt-6.1-terra
  - title: "OpenAI GPT-6.1 Terra is now generally available on Amazon Bedrock (AWS)"
    url: https://aws.amazon.com/about-aws/whats-new/2026/10/openai-gpt-6-1-terra-on-amazon-bedrock/
faq:
  - q: "What is GPT-6.1 Terra?"
    a: "GPT-6.1 Terra is OpenAI's fast, efficient model for visual reasoning, computer use and writing, announced on 26 October 2026 (US time). OpenAI positions it as a significant step up from GPT-5.6 Terra for workday tasks such as drafting proposals, interpreting technical drawings, filling out forms and editing videos."
  - q: "How much does it cost?"
    a: "Standard API pricing is US$1 per million input tokens, US$0.05 per million cached input tokens and US$5 per million output tokens. OpenAI says that's 50% lower than GPT-5.6 Terra and GPT-6.1 Sol."
  - q: "Where can I use it?"
    a: "It's available to Plus, Pro, Enterprise and Edu users in ChatGPT Work and Codex, and to developers through the OpenAI API as gpt-6.1-terra. AWS also made it generally available on Amazon Bedrock the same day."
  - q: "What are its technical limits?"
    a: "OpenAI's model page lists a 1,050,000-token context window with up to 922,000 input tokens, 128,000 max output tokens, text and image input, text output and a 1 June 2026 knowledge cutoff. Tool calling requires the Responses API, and reasoning effort runs from none to max."
  - q: "Is it OpenAI's best model?"
    a: "No. OpenAI says GPT-6.1 Sol and GPT-6 Astra remain the better choice for the most complex coding tasks. Terra is pitched on cost, speed and high-volume computer work rather than peak capability."
---
OpenAI has released GPT-6.1 Terra, a fast, lower-cost model that pairs detailed visual reasoning with precise computer use and clearer writing[[1]](https://openai.com/index/introducing-gpt-6-1-terra/). The company pitches it at the tasks that fill a workday, from drafting proposals and reading technical drawings to filling out forms and editing video[[1]](https://openai.com/index/introducing-gpt-6-1-terra/).

## Half the price of Sol

Terra's standard API pricing is US$1 per million input tokens, US$0.05 per million cached input tokens and US$5 per million output tokens[[1]](https://openai.com/index/introducing-gpt-6-1-terra/). OpenAI says that's 50% lower than both GPT-5.6 Terra and GPT-6.1 Sol, and frames it as cheap enough for high-volume automation such as reading incoming invoices and entering them into accounting software[[1]](https://openai.com/index/introducing-gpt-6-1-terra/). In ChatGPT Work and Codex, the same plan allowance covers more tasks with Terra than with Sol or GPT-6 Astra[[1]](https://openai.com/index/introducing-gpt-6-1-terra/).

## The computer-use numbers

On Agents' Last Exam, a benchmark of professional tasks such as turning architectural drawings into a 3D model, OpenAI says Terra at medium reasoning effort scores 15 percentage points higher than GPT-5.6 Terra at about a third of the cost, and performs on par with GPT-6 Astra at a tenth of its price per token[[1]](https://openai.com/index/introducing-gpt-6-1-terra/). At max effort, it says Terra is more than three times as token efficient as Claude Opus 5.5 at a quarter of the price per token, and it separately reports a roughly nine times lower cost per task without showing how that figure is calculated. OpenAI also says Terra finishes tasks more than three times faster than GPT-6 Astra and GPT-6.1 Sol[[1]](https://openai.com/index/introducing-gpt-6-1-terra/). These are OpenAI's own evaluations.

## Fewer errors, better coding

OpenAI says that on its internal set of error-inducing prompts, Terra's error rate at low reasoning effort fell from 53.6% with GPT-5.6 Terra to 16.7%, and to 4.3% at max effort[[1]](https://openai.com/index/introducing-gpt-6-1-terra/). On Terminal-Bench 4.0, Terra solves 50.3% of tasks at max effort, more than double GPT-5.6 Terra's published 21.5%[[1]](https://openai.com/index/introducing-gpt-6-1-terra/). OpenAI still recommends GPT-6.1 Sol and GPT-6 Astra for the hardest coding work[[1]](https://openai.com/index/introducing-gpt-6-1-terra/). The company also says Terra meets the Critical cybersecurity threshold under its Preparedness Framework and keeps the safeguards built for GPT-6 Astra[[1]](https://openai.com/index/introducing-gpt-6-1-terra/).

## Specs and availability

The model page lists a 1,050,000-token context window (922,000 max input), 128,000 max output tokens, text and image input, text output, and a 1 June 2026 knowledge cutoff[[2]](https://developers.openai.com/api/docs/models/gpt-6.1-terra). Tool calling requires the Responses API[[2]](https://developers.openai.com/api/docs/models/gpt-6.1-terra). Terra is live for Plus, Pro, Enterprise and Edu users in ChatGPT Work and Codex and in the API as `gpt-6.1-terra`[[1]](https://openai.com/index/introducing-gpt-6-1-terra/), and AWS made it generally available on Amazon Bedrock the same day[[3]](https://aws.amazon.com/about-aws/whats-new/2026/10/openai-gpt-6-1-terra-on-amazon-bedrock/).

## Why it matters

Computer-use agents have been held back as much by cost and speed as by accuracy, because every screen an agent reads and every click it makes burns tokens. A mid-tier model that OpenAI says matches Astra on professional computer tasks at a tenth of the per-token price makes form-filling, data entry and back-office automation much easier to justify at scale, though teams should test those vendor benchmarks on their own workflows first.
