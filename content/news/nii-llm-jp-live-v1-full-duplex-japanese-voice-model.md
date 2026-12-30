---
title: "Japan's NII releases LLM-jp-Live, an open full-duplex Japanese voice model"
seo_title: "NII releases LLM-jp-Live full-duplex voice model"
summary: "Japan's National Institute of Informatics has released LLM-jp-Live-v1 under Apache 2.0, a Japanese voice model that listens and speaks at the same time, handling backchannels and interruptions. Built on LLM-jp-4 8B Instruct, it was preferred over earlier open Japanese full-duplex models in NII's human evaluation."
date: 2026-12-28T14:10:00+11:00
category: SI
tags: ["NII", "LLM-jp", "Voice AI", "Speech", "Full-Duplex", "Open Models", "Japan", "Moshi"]
sources:
  - title: "LLM-jp-Live release announcement (National Institute of Informatics, Japanese)"
    url: https://www.nii.ac.jp/news/release/2026/1225-2.html
  - title: "llm-jp/llm-jp-live-v1 model card (Hugging Face)"
    url: https://huggingface.co/llm-jp/llm-jp-live-v1
  - title: "llm-jp/llm-jp-live-v1 (GitHub)"
    url: https://github.com/llm-jp/llm-jp-live-v1
faq:
  - q: "What is LLM-jp-Live-v1?"
    a: "It is a Japanese full-duplex spoken dialogue model from NII's LLM-jp project. It listens to the user every 80 milliseconds while generating its own text and speech, so it can give backchannels, stop when interrupted and resume when the user goes quiet, all in one model."
  - q: "Can I use it commercially and run it locally?"
    a: "Yes, it is released under Apache 2.0, though the weights include parts initialised from Kyutai's Moshi under CC BY 4.0. The repository holds about 0.96 billion trained parameters (about 1.9GB in BF16), and the inference code fetches the frozen LLM-jp-4 8B Instruct, Whisper large-v3 encoder and Mimi codec on first run."
  - q: "How good is it?"
    a: "In NII's interactive human evaluation it was preferred over LLM-jp-Moshi-v1, LLM-jp-Moshi-v1.1, J-Moshi-ext and Haru-4B, and showed no significant overall difference from the much larger Haru-122B-A10B-Preview. NII says it is still a prototype and its language ability is below the base LLM."
---

Japan's **National Institute of Informatics (NII)** has released **LLM-jp-Live**, a Japanese voice model that listens and talks at the same time, under the commercially usable **Apache 2.0** licence. It comes from the dialogue working group of NII's LLM-jp project[[1]](https://www.nii.ac.jp/news/release/2026/1225-2.html).

## Listening while it talks

LLM-jp-Live-v1 is a full-duplex spoken dialogue model. Every 80 milliseconds it takes in the user's speech while generating its own text and audio. It doesn't need outside cues for turn boundaries: backchannels (the small "mm" and "I see" responses), stopping when interrupted and restarting when the user falls silent are all handled in one model[[2]](https://huggingface.co/llm-jp/llm-jp-live-v1).

NII says earlier voice dialogue models could sound natural but were weak at knowledge-based answers and complex reasoning, and that few open Japanese models suitable for research address this[[1]](https://www.nii.ac.jp/news/release/2026/1225-2.html).

## Built on an 8B Japanese LLM

The model starts from LLM-jp's own **LLM-jp-4 8B Instruct**. It pairs a streaming version of the **Whisper large-v3** encoder for listening with **Moshi's Depth Transformer** and Kyutai's **Mimi** codec for speech output. The LLM and Whisper weights stay frozen, and the team trained LoRA adapters, the audio connector and the speech generator[[1]](https://www.nii.ac.jp/news/release/2026/1225-2.html)[[2]](https://huggingface.co/llm-jp/llm-jp-live-v1).

The repository holds about 0.96 billion trained parameters, around 1.9GB in BF16. The frozen LLM, encoder and codec are downloaded from their own repositories on first run. It doesn't work with Moshi's standard server, so NII points to its own inference code on GitHub[[2]](https://huggingface.co/llm-jp/llm-jp-live-v1)[[3]](https://github.com/llm-jp/llm-jp-live-v1).

## Trained mostly on synthetic dialogue

Training ran in four stages: speech understanding, multi-turn dialogue, speech generation and full-duplex dialogue, finished with reinforcement learning on speaking timing. Data included the ReazonSpeech corpus, 167 hours of real online conversations from LLM-jp-Zoom1, and roughly 50,000 hours of synthetic voice dialogue[[1]](https://www.nii.ac.jp/news/release/2026/1225-2.html)[[2]](https://huggingface.co/llm-jp/llm-jp-live-v1).

The model card says scripts for the synthetic dialogues were written with Gemma 4 31B and voiced with Qwen3-TTS and FireRedTTS-2. The system's voice was then converted to a single fictional speaker, learned from synthesised voices rather than any real person's recordings[[2]](https://huggingface.co/llm-jp/llm-jp-live-v1).

## How it compares

In interactive human evaluations, people preferred LLM-jp-Live over earlier open Japanese full-duplex models: LLM-jp-Moshi-v1, LLM-jp-Moshi-v1.1, Nagoya University's J-Moshi-ext and higurashi's Haru-4B. It scored especially well on response content, speaking style and timing[[1]](https://www.nii.ac.jp/news/release/2026/1225-2.html).

NII adds that despite its 8B scale, overall ratings showed no significant difference from higurashi's 122-billion-parameter **Haru-122B-A10B-Preview**, and it outscored that model on individual items and on Japanese language benchmarks run with spoken input[[1]](https://www.nii.ac.jp/news/release/2026/1225-2.html).

## Limitations

NII calls the model a prototype. Accuracy drops when questions are spoken rather than typed, especially for proper nouns and numbers. Its text-based llm-jp-eval average is 0.442, against 0.519 for the base LLM. It can be slow to reply or cut in too early, the voice can't be changed, and safety tuning is limited[[2]](https://huggingface.co/llm-jp/llm-jp-live-v1).
