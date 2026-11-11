---
title: "Google launches the Gemini Decisions API for fast closed-set calls"
seo_title: "Google launches the Gemini Decisions API"
summary: "On 11 November 2026 Google launched the Gemini Decisions API and Gemini Decision 1, which score closed-set questions in one pass. One multimodal input can carry up to 1,000 yes/no, choice and rubric questions, with probabilities on every answer and no output tokens billed."
date: 2026-11-12T09:30:00+11:00
category: SI
image: /news/gemini-decisions-api-gemini-decision-1.png
image_alt: "The words Gemini Decisions API in white, centred on a blue gradient"
image_credit: "Google"
tags: ["Google", "Gemini", "Gemini Decision 1", "Decisions API", "Google AI Studio"]
sources:
  - title: "Gemini Decisions API: Fast, calibrated multimodal decisions (Google)"
    url: https://blog.google/innovation-and-ai/technology/developers-tools/gemini-decisions-api/
  - title: "Decisions API (Gemini API documentation)"
    url: https://aistudio.google.com/docs/decisions-api
  - title: "Gemini Decision pricing (Gemini API documentation)"
    url: "https://aistudio.google.com/docs/pricing#gemini-decision"
faq:
  - q: "What is the Gemini Decisions API?"
    a: "It is a Gemini API endpoint Google introduced on 11 November 2026, powered by the Gemini Decision 1 model (gemini-decision-1). You send one multimodal input and up to 1,000 independent questions. The model scores the options in a single forward pass and returns probabilities and a confidence score from 0 to 1, with no output tokens generated."
  - q: "What can one request include?"
    a: "Text, images, audio, video and PDFs. The announcement describes a shared input of up to 256K tokens. The developer guide sets the context window at 262,144 tokens, covering that input and every question together. One call can mix yes/no, choice and score questions, and the shared input is billed once."
  - q: "What are noul, choice and score?"
    a: "noul is a yes/no check. The guide keeps its yes probability between 0.01 and 0.99, and you can describe what true and false mean. choice picks from 2 to 255 options and returns the winner plus a normalised probability for each option. score grades an ordered rubric starting at level 0 and returns a continuous weighted score, with a probability for each level."
  - q: "How much does it cost, and how fast is it?"
    a: "Google prices paid input at US$0.10 per million tokens and output at US$0. A no-cost tier in Google AI Studio is for prototyping, and the pricing page lists free-tier input as free of charge. Google reports 150 to 250 ms end to end, and a median of 50 to 100 ms of model compute, for contexts up to 16K tokens, with latency nearly flat from 1 to 100 questions."
  - q: "Where can I use Gemini Decision 1?"
    a: "It is available in Google AI Studio. The guide requires SDK 3.2 or later and documents Python, JavaScript and REST on the v1beta endpoint. Google says integrations are rolling out across OpenRouter, LangChain, Vercel, LiteLLM, Pydantic AI, Pipecat, LiveKit and OpenCode, and that support for Gemini in Google Cloud is coming soon."
---
Google introduced the Gemini Decisions API on 11 November 2026, together with Gemini Decision 1 (`gemini-decision-1`), through the Gemini API in Google AI Studio[[1]](https://blog.google/innovation-and-ai/technology/developers-tools/gemini-decisions-api/). It is built for closed-set decisions: tool selection, policy checks, model routing and context grading. One request takes a single multimodal input, across text, images, audio, video and PDFs, and up to 1,000 independent questions. Gemini Decision 1 scores the options in a single forward pass and returns probabilities and a confidence score from 0 to 1. The call generates no output tokens[[1]](https://blog.google/innovation-and-ai/technology/developers-tools/gemini-decisions-api/).

## What one request returns

The announcement caps that shared input at 256K tokens[[1]](https://blog.google/innovation-and-ai/technology/developers-tools/gemini-decisions-api/). The Decisions API guide, which the `ai.google.dev` docs path now redirects to, sets the context window at 262,144 tokens across the input and every question. Questions run in parallel against that input. They cannot see one another, so adding or removing one leaves the other answers unchanged[[2]](https://aistudio.google.com/docs/decisions-api).

Paid input is US$0.10 per million tokens, and output is US$0. The shared input is billed once per request, and each question adds the tokens for its own instructions and criteria[[1]](https://blog.google/innovation-and-ai/technology/developers-tools/gemini-decisions-api/). The pricing page lists the same rate, treats free-tier input as free of charge, and also counts formatting tokens on each question[[3]](https://aistudio.google.com/docs/pricing#gemini-decision). Google says there is no variable thinking-token bill and no separate charge for audio transcription or OCR. A no-cost tier in Google AI Studio is for prototyping[[1]](https://blog.google/innovation-and-ai/technology/developers-tools/gemini-decisions-api/).

Google reports end-to-end latency of 150 to 250 ms, with median model compute of 50 to 100 ms, for contexts up to 16K tokens, staying nearly flat from 1 to 100 questions[[1]](https://blog.google/innovation-and-ai/technology/developers-tools/gemini-decisions-api/). On a suite covering agent routing, reasoning, ranking and multimodal understanding, Google says Gemini Decision 1 leads, with the lowest calibration error. Across that suite, Google says Gemini Decision 1 on the Decisions API is nearly five times cheaper than Gemini 3.5 Flash-Lite on the Interactions API[[1]](https://blog.google/innovation-and-ai/technology/developers-tools/gemini-decisions-api/).

## Three question types

One request can mix three types[[1]](https://blog.google/innovation-and-ai/technology/developers-tools/gemini-decisions-api/).

- **noul** is yes/no. It estimates the probability that a condition holds, and you can describe what true and false mean. The guide keeps that yes probability between 0.01 and 0.99, so a threshold above 0.99 never matches[[1]](https://blog.google/innovation-and-ai/technology/developers-tools/gemini-decisions-api/)[[2]](https://aistudio.google.com/docs/decisions-api).
- **choice** picks from 2 to 255 options and returns the winner plus a normalised probability for every option. The guide sorts option keys alphabetically before scoring[[1]](https://blog.google/innovation-and-ai/technology/developers-tools/gemini-decisions-api/)[[2]](https://aistudio.google.com/docs/decisions-api).
- **score** grades an ordered rubric whose levels start at 0. The guide allows 2 to 255 non-empty levels and returns a continuous score, the probability-weighted average of the level indices, with a probability per level[[1]](https://blog.google/innovation-and-ai/technology/developers-tools/gemini-decisions-api/)[[2]](https://aistudio.google.com/docs/decisions-api).

Image and video blocks take a resolution of `low`, `medium`, `high` or `ultra_high`, which sets visual detail and token cost. Ultra high applies to images only. Question instructions are text only[[1]](https://blog.google/innovation-and-ai/technology/developers-tools/gemini-decisions-api/)[[2]](https://aistudio.google.com/docs/decisions-api).

## Where Google is already using it

Gemini Notebook uses the API as a real-time router. Google says it classifies intent in milliseconds and serves everyday queries with up to 40% lower latency, reserving deep reasoning models for complex tasks. Stitch's rapid canvas experiment uses it to generate playable wireframes of a product flow in seconds and to apply voice or tap edits almost at once. One click hands the screens to the full Stitch experience. CC, from Google Labs, picks an emoji from more than 200 options in a fraction of a second[[1]](https://blog.google/innovation-and-ai/technology/developers-tools/gemini-decisions-api/). Google Search uses the API as a safety layer for MCP tools, detecting adversarial behaviour and content against adversarial evals. Google says that check has high efficacy within the latency envelope[[1]](https://blog.google/innovation-and-ai/technology/developers-tools/gemini-decisions-api/).

It is in Google AI Studio now, with demos named Doorstep Parcels, Speed Sketch and Find the Zoo Keeper[[1]](https://blog.google/innovation-and-ai/technology/developers-tools/gemini-decisions-api/). The guide requires SDK 3.2 or later and documents Python, JavaScript and REST on the v1beta endpoint[[2]](https://aistudio.google.com/docs/decisions-api). Integrations are rolling out across OpenRouter, LangChain, Vercel, LiteLLM, Pydantic AI, Pipecat, LiveKit and OpenCode, alongside the `google-genai` SDKs. Support for Gemini in Google Cloud is coming soon[[1]](https://blog.google/innovation-and-ai/technology/developers-tools/gemini-decisions-api/). The guide leaves out context caching and the Batch API, and it rejects YouTube URLs and `gs://` URIs. Media has to be a Files API URI, a public or signed HTTPS URL, or inline bytes[[2]](https://aistudio.google.com/docs/decisions-api).

## A call from the announcement

The announcement checks a breakroom photo and a short note against all three question types in one request. The Python below is that example, plus a print of the yes/no probability and its confidence. The model, input blocks and question fields match the guide[[1]](https://blog.google/innovation-and-ai/technology/developers-tools/gemini-decisions-api/)[[2]](https://aistudio.google.com/docs/decisions-api).

```python
from google import genai

client = genai.Client(http_options={"api_version": "v1beta"})

result = client.decisions.create(
    model="gemini-decision-1",
    input=[
        {
            "type": "image",
            "uri": "https://storage.googleapis.com/generativeai-downloads/images/spill.jpg",
            "mime_type": "image/jpeg",
        },
        {
            "type": "text",
            "text": "Breakroom counter check before the 9 AM client meeting.",
        },
    ],
    questions={
        "has_spill": {
            "type": "noul",
            "instructions": "Is there an uncleaned liquid spill on the counter?",
        },
        "next_action": {
            "type": "choice",
            "instructions": "Which cleanup action fits the scene?",
            "criteria": {
                "wipe_with_cloth": "Small counter spill with a cloth or towel already nearby.",
                "dispatch_janitorial": "Large floor hazard, broken glass, or active leak.",
                "ready_for_meeting": "Counter is clean and ready.",
            },
        },
        "severity": {
            "type": "score",
            "instructions": "Rate the severity of the counter mess.",
            "criteria": [
                "Clean and ready.",
                "Minor localized spill.",
                "Major spill or safety hazard.",
            ],
        },
    },
)

spill = result.answers["has_spill"]
print(spill.noul, spill.confidence)
```

The latency band and the cost comparison are Google's measurements on its own suite. Before automating an action, the guide says to set thresholds from labelled examples of your own traffic, weighing a false positive against a false negative[[2]](https://aistudio.google.com/docs/decisions-api).
