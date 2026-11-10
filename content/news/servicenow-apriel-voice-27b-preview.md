---
title: "ServiceNow releases Apriel Voice 27B Preview, an open model that listens, reasons and calls tools"
seo_title: "ServiceNow Apriel Voice 27B: open speech and tool-use model"
summary: "ServiceNow AI Research has released Apriel Voice 27B Preview under the MIT licence. Built on Google's Gemma 4 26B-A4B with a Whisper speech encoder, it takes spoken requests and answers with text and tool calls, leaving speech synthesis to a separate engine."
date: 2026-11-03T10:30:00+11:00
category: SI
tags: ["ServiceNow", "Apriel", "Voice AI", "Open Weights", "Speech", "Tool Use", "Gemma 4"]
image:
  src: /news/servicenow-apriel-voice-27b-preview.jpg
  alt: "ServiceNow's Apriel Voice 27B Preview cover art showing a stylised waveform with the words Speech, Reasoning, Tool use"
  credit: "ServiceNow AI Research, official model card image, used with attribution"
sources:
  - title: "Introducing Apriel Voice 27B Preview (ServiceNow AI Research, Apriel Live)"
    url: https://servicenow-ai-apriel.hf.space/blog/apriel-voice-preview
  - title: "ServiceNow-AI/Apriel-Voice-27B-preview model card (Hugging Face)"
    url: https://huggingface.co/ServiceNow-AI/Apriel-Voice-27B-preview
  - title: "Apriel Voice 27B Preview: An Open Model for Speech, Reasoning, and Tool Use (arXiv)"
    url: https://arxiv.org/abs/2610.40738
faq:
  - q: "What is Apriel Voice 27B Preview?"
    a: "It is an open speech-language model from ServiceNow AI Research, released on October 29, 2026. It understands spoken requests, reasons over the conversation and produces text replies and structured tool calls, while still accepting text and image input."
  - q: "What is it built on?"
    a: "It builds on the post-trained Gemma 4 26B-A4B checkpoint, with a Whisper large-v3-turbo speech encoder connected to the backbone through a learned projector."
  - q: "Does it speak back?"
    a: "Not by itself. The model outputs text and tool calls, and a separate speech synthesiser turns the reply into audio. In ServiceNow's Apriel Live demo that synthesiser is Cartesia Sonic 3.6. It does not do native full-duplex speech."
  - q: "How well does it perform?"
    a: "ServiceNow reports 65.51% task success on τ-Voice with 1.91 seconds mean response latency, 51.27% EVA accuracy and 74.13% EVA experience, and word error rates of 2.23% on LibriSpeech test-clean and 5.15% on test-other. Those are English results in thinking mode for the agent benchmarks."
  - q: "Can I run it myself?"
    a: "Yes. The weights are on Hugging Face under the MIT licence, and ServiceNow provides a vLLM image whose reference setup serves the model on four GPUs behind an OpenAI-compatible API."
---
ServiceNow AI Research has released Apriel Voice 27B Preview, an open speech-language model that puts speech understanding, reasoning and tool use into one shared backbone[[1]](https://servicenow-ai-apriel.hf.space/blog/apriel-voice-preview). The weights are on Hugging Face under the MIT licence, alongside a technical report and Apriel Live, a browser demo where people can talk to the model[[2]](https://huggingface.co/ServiceNow-AI/Apriel-Voice-27B-preview)[[3]](https://arxiv.org/abs/2610.40738).

## One model for listening and acting

Most voice assistants chain a speech recogniser into a separate text model. Apriel Voice instead connects a Whisper large-v3-turbo speech encoder to the post-trained Gemma 4 26B-A4B checkpoint through a learned projector, so audio, text, images and tool results all sit in the same conversation context[[2]](https://huggingface.co/ServiceNow-AI/Apriel-Voice-27B-preview). ServiceNow's example is someone reporting a locked account who speaks a code, adds a screenshot and then changes their mind about what should happen next; the model has to connect those details and pick the right action, not just transcribe the sentence[[1]](https://servicenow-ai-apriel.hf.space/blog/apriel-voice-preview).

The model produces text and tool calls, not audio. Speech synthesis is a separate, swappable component, which in Apriel Live is Cartesia Sonic 3.6, so teams can change voices or providers without retraining the reasoning model[[1]](https://servicenow-ai-apriel.hf.space/blog/apriel-voice-preview). Turn-taking is also handled by the application, and the checkpoint does not do native full-duplex speech[[2]](https://huggingface.co/ServiceNow-AI/Apriel-Voice-27B-preview).

## The numbers

In thinking mode ServiceNow reports 65.51% task success on τ-Voice with a mean response latency of 1.91 seconds, 51.27% accuracy and 74.13% experience on EVA, 98.90 on Big Bench Audio and 81.13 on Speech-BFCL[[3]](https://arxiv.org/abs/2610.40738). On LibriSpeech, word error rate is 2.23% on test-clean and 5.15% on test-other[[1]](https://servicenow-ai-apriel.hf.space/blog/apriel-voice-preview). Training happens in two stages: first aligning the speech interface, then adapting the projector and backbone together with supervised fine-tuning, text replay and online distillation from a teacher model[[3]](https://arxiv.org/abs/2610.40738).

Longer audio is split into 30-second chunks, and ServiceNow says it saw good results on continuous recordings up to about 30 minutes[[2]](https://huggingface.co/ServiceNow-AI/Apriel-Voice-27B-preview). For serving, it ships a vLLM image whose reference command runs the model on four GPUs behind an OpenAI-compatible API[[2]](https://huggingface.co/ServiceNow-AI/Apriel-Voice-27B-preview).

## Why it matters

Enterprise voice agents for IT help desks and customer support are exactly ServiceNow's market, and an MIT-licensed model that can hear a request and call a tool directly gives builders an alternative to closed realtime voice APIs. ServiceNow is candid that this is a preview: multilingual quality is uneven, noisy and distant-microphone audio still needs work, and faithfulness in complex workflows is a priority to improve[[1]](https://servicenow-ai-apriel.hf.space/blog/apriel-voice-preview).
