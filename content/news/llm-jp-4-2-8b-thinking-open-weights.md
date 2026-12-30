---
title: "Japan's NII releases LLM-jp-4.2 8B, an Apache 2.0 reasoning model"
seo_title: "NII releases LLM-jp-4.2 8B open model"
summary: "The National Institute of Informatics has released llm-jp-4.2-8b-thinking, an 8.6B-parameter model trained with reinforcement learning. NII says its overall score rose from 55.45 to 67.14, close to Qwen3.5-9B, and FP8 and GGUF versions are available."
date: 2026-12-25T16:00:00+11:00
category: SI
tags: ["LLM-jp", "NII", "Open-weight models", "Japanese language models", "Reinforcement learning", "Local AI", "Apache 2.0"]
sources:
  - title: "LLM-jp-4.2 model release (NII Research and Development Center for Large Language Models, in Japanese)"
    url: https://llmc.nii.ac.jp/llm-jp/blog/llm-jp-4-2-8b/
  - title: "LLM-jp-4.2 series 8B model released (NII LLMC announcement, in Japanese)"
    url: https://llmc.nii.ac.jp/topics/llm-jp-4-2-8b/
  - title: "llm-jp-4.2-8b-thinking model card (Hugging Face)"
    url: https://huggingface.co/llm-jp/llm-jp-4.2-8b-thinking
faq:
  - q: "What licence is LLM-jp-4.2 8B released under?"
    a: "The model card on Hugging Face lists the Apache License, Version 2.0. The FP8 and GGUF versions are also listed as Apache 2.0."
  - q: "How does LLM-jp-4.2 8B compare with other models?"
    a: "In NII's own evaluation, its overall score across five areas was 67.14, up from 55.45 for LLM-jp-4.1 8B. NII reports 67.02 for Qwen3.5-9B and 65.16 for its previous 33B model."
  - q: "Are larger LLM-jp-4.2 models coming?"
    a: "NII says only the 8B model is out for now, and that 32B-A3B and 33B models will be released once they are ready."
  - q: "Can I run LLM-jp-4.2 8B locally?"
    a: "Yes. NII has published FP8 and GGUF versions alongside the main model, plus an EAGLE-3 draft model for speculative decoding."
---

Japan's **National Institute of Informatics** (**NII**) has released **llm-jp-4.2-8b-thinking**, the first model in its LLM-jp-4.2 series. It is a dense model of about 8.6 billion parameters, and NII says reinforcement learning and much larger training datasets improved its reasoning on maths and science problems and its ability to carry out multi-step tasks with tools[[1]](https://llmc.nii.ac.jp/topics/llm-jp-4-2-8b/).

The model card on Hugging Face lists the **Apache License, Version 2.0**[[2]](https://huggingface.co/llm-jp/llm-jp-4.2-8b-thinking).

## What changed since LLM-jp-4.1

The 8B model starts from the same pretrained model as the 8B model in LLM-jp-4.1, which NII released in September. The changes are all in post-training[[1]](https://llmc.nii.ac.jp/topics/llm-jp-4-2-8b/).

NII describes three stages. First, supervised fine-tuning and direct preference optimisation, using general instructions and records of agents operating a terminal or fixing software bugs. Second, separate reinforcement learning runs in three areas, maths, competitive programming and software bug fixing, rewarded on whether answers were correct or tests passed. Third, the three specialist models were combined with task arithmetic, then their strengths were distilled into a single model[[3]](https://llmc.nii.ac.jp/llm-jp/blog/llm-jp-4-2-8b/).

NII says it prepared about 35 billion tokens of supervised fine-tuning data, about three times as much as for LLM-jp-4.1, and about 530,000 answer pairs for preference optimisation, about 1.7 times as many as for the LLM-jp-4.1 8B model[[1]](https://llmc.nii.ac.jp/topics/llm-jp-4-2-8b/).

## Benchmark results

NII evaluated models across five areas: knowledge, reasoning, coding, instruction following and agents. It reports an overall score of **67.14** for llm-jp-4.2-8b-thinking, up from 55.45 for llm-jp-4.1-8b-thinking. It says the new model beat the previous 8B model in all five areas, with the smallest gain in knowledge[[3]](https://llmc.nii.ac.jp/llm-jp/blog/llm-jp-4-2-8b/).

NII puts Qwen3.5-9B at 67.02, which it describes as roughly the same level, and its own previous flagship, llm-jp-4.1-33b-thinking, at 65.16. It notes that the 8B model still trails high-performing models of 27B parameters and above, and that reasoning benchmarks such as GPQA and AIME remain a weak spot compared with granite-4.2-8b and Qwen3.5-9B[[3]](https://llmc.nii.ac.jp/llm-jp/blog/llm-jp-4-2-8b/). All of these figures come from NII's own evaluation.

## Downloads and data

Alongside the main model, NII has published FP8 and GGUF versions and an EAGLE-3 draft model for speculative decoding. It has also released the supervised fine-tuning, preference optimisation and reinforcement learning data used in training, limited to the parts that licensing and usage terms allow it to publish[[1]](https://llmc.nii.ac.jp/topics/llm-jp-4-2-8b/).

The model card lists a context length of 65,536 tokens and 8,590,200,832 total parameters[[2]](https://huggingface.co/llm-jp/llm-jp-4.2-8b-thinking). NII says 32B-A3B and 33B models in the series will follow once they are ready[[1]](https://llmc.nii.ac.jp/topics/llm-jp-4-2-8b/).
