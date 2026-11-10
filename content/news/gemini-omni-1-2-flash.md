---
title: "Google ships Gemini Omni 1.2 Flash with 15-second video and a 30% price cut"
seo_title: "Gemini Omni 1.2 Flash: 15s video, 30% cheaper"
summary: "Google DeepMind has made Gemini Omni 1.2 Flash generally available on the Gemini API and Google Cloud. Clips stretch to 15 seconds, multi-turn conversational editing is in, and 720p generation drops 30% to $0.07 per second."
date: 2026-11-06T08:20:00+11:00
category: SI
tags: ["Google", "DeepMind", "Gemini Omni", "Video generation", "Gemini API"]
image: /news/gemini-omni-1-2-flash.png
image_alt: "Gemini Omni 1.2 Flash announcement art from Google"
image_credit: "Google"
sources:
  - title: "Gemini Omni 1.2 Flash: 15-second video and lower pricing (Google Blog)"
    url: https://blog.google/innovation-and-ai/technology/developers-tools/introducing-gemini-omni-1-2-flash/
  - title: "Create longer AI videos with Omni 1.2 in Google Vids (Google Blog)"
    url: https://blog.google/products-and-platforms/products/workspace/omni-1-2-flash-google-vids/
  - title: "Gemini API documentation"
    url: https://ai.google.dev/gemini-api/docs
faq:
  - q: "What is Gemini Omni 1.2 Flash?"
    a: "It is Google DeepMind's latest generative video model in the Omni family. Version 1.2 Flash adds native 15-second clips, stronger reference following, multi-turn conversational editing, more natural speech, and a 30% price cut versus Omni 1.1."
  - q: "How long can clips be, and what does it cost?"
    a: "You can generate and edit videos from 3 to 15 seconds in one-second steps, up from a 10-second cap on Omni 1.1. 720p generation is $0.07 per second, 30% less than 1.1. You can draft at 360p or 720p, edit in follow-up turns, then upscale keepers to 1080p or 4K."
  - q: "Where can I use it?"
    a: "It is generally available on the Gemini API and Google Cloud for developers and enterprises, with Provisioned Throughput and SynthID watermarks on outputs. Google Vids users with a Google account or Workspace subscription get up to three free 15-second clips a month. It is also rolling into Flow, the Gemini app for Ultra subscribers, and Google Ads."
  - q: "What improved besides length and price?"
    a: "Google says character, product and scene consistency hold better across camera moves, references can mix stills, short motion clips and audio, multi-turn edits can swap backgrounds or products without regenerating from scratch, speech lip-sync is clearer, and continuous camera moves such as FPV flythroughs produce fewer jump cuts."
---
Google DeepMind has released Gemini Omni 1.2 Flash and made it generally available on the Gemini API and Google Cloud[[1]](https://blog.google/innovation-and-ai/technology/developers-tools/introducing-gemini-omni-1-2-flash/). The update stretches native video generation to 15 seconds, adds multi-turn conversational editing, and cuts 720p pricing by 30% to $0.07 per second versus Omni 1.1[[1]](https://blog.google/innovation-and-ai/technology/developers-tools/introducing-gemini-omni-1-2-flash/).

## Longer clips, cheaper runs

Creators can set duration in one-second steps from 3 to 15 seconds, up from a 10-second ceiling on Omni 1.1[[1]](https://blog.google/innovation-and-ai/technology/developers-tools/introducing-gemini-omni-1-2-flash/). Google pitches a draft-cheap workflow: generate at 360p or 720p, fix a detail in a follow-up edit instead of regenerating the whole clip, then upscale the keepers to 1080p or 4K[[1]](https://blog.google/innovation-and-ai/technology/developers-tools/introducing-gemini-omni-1-2-flash/).

## Consistency and editing

Omni 1.2 Flash accepts character, product or style images, short motion clips up to three seconds, and audio cues, and Google says faces, garments, packaging type and brand colours hold across camera angles[[1]](https://blog.google/innovation-and-ai/technology/developers-tools/introducing-gemini-omni-1-2-flash/). Multi-turn conversational editing lets you swap a product or background, change lighting or weather, or switch aspect ratio without starting over, across the full 15-second length[[1]](https://blog.google/innovation-and-ai/technology/developers-tools/introducing-gemini-omni-1-2-flash/). Speech is more natural with clearer lip-sync and distinct multi-speaker conditioning, and continuous camera moves such as FPV flythroughs and orbits are meant to produce fewer jump cuts[[1]](https://blog.google/innovation-and-ai/technology/developers-tools/introducing-gemini-omni-1-2-flash/).

## Where it ships

Enterprise and developer traffic runs on Google Cloud with Provisioned Throughput; outputs carry an imperceptible SynthID watermark[[1]](https://blog.google/innovation-and-ai/technology/developers-tools/introducing-gemini-omni-1-2-flash/). On the consumer side, Google Vids now runs on Omni 1.2 Flash and gives anyone with a Google account or Workspace subscription up to three free 15-second videos a month[[2]](https://blog.google/products-and-platforms/products/workspace/omni-1-2-flash-google-vids/). The model is also rolling into Flow, the Gemini app for Google AI Ultra subscribers, and Google Ads campaign tools[[1]](https://blog.google/innovation-and-ai/technology/developers-tools/introducing-gemini-omni-1-2-flash/).

## Why it matters

Fifteen seconds is long enough for a full social ad or product explainer in one pass, and a 30% price cut plus conversational edits makes iteration cheaper than regenerating every variant. Putting the same model behind the API, Cloud, Vids and Ads also means the creative loop and the production loop finally share one generator[[1]](https://blog.google/innovation-and-ai/technology/developers-tools/introducing-gemini-omni-1-2-flash/)[[2]](https://blog.google/products-and-platforms/products/workspace/omni-1-2-flash-google-vids/).
