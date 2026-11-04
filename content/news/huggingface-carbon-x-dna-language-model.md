---
title: "Hugging Face's Carbon-X is an open 14B model you can chat with about DNA"
seo_title: "Hugging Face Carbon-X: open DNA language model"
summary: "Hugging Face, Zhongguancun Academy and the University of Naples Federico II have released Carbon-X, an Apache 2.0, 14.8B-parameter model that reads raw DNA in a chat and answers in English. It averages 66.7% across five DNA benchmarks, close to GPT-6.1 Sol's 67.5% at about 1/1,800 of the cost per problem, and fits on a single 80 GB GPU so sensitive sequences can stay on local hardware."
date: 2026-11-04T13:30:00+11:00
category: SI
tags: ["Hugging Face", "Genomics", "Biology", "Open source", "Open weights", "Qwen3", "Healthcare"]
image:
  src: /news/huggingface-carbon-x-dna-language-model.jpg
  alt: "Carbon-X wordmark with the X drawn as a glowing chromosome on a dark background"
  credit: "Hugging Face, Carbon-X model card banner, used with attribution"
sources:
  - title: "HuggingFaceBio/Carbon-X model card (Hugging Face)"
    url: https://huggingface.co/HuggingFaceBio/Carbon-X
  - title: "Hugging Face's New AI Biology Model Lets You Chat With DNA (WIRED)"
    url: https://www.wired.com/story/hugging-face-new-ai-biology-model-chat-with-dna/
  - title: "HuggingFaceBio/Carbon-X-GGUF (Hugging Face)"
    url: https://huggingface.co/HuggingFaceBio/Carbon-X-GGUF
  - title: "FineDNA training dataset (Hugging Face)"
    url: https://huggingface.co/datasets/HuggingFaceBio/FineDNA
  - title: "huggingface/carbon (GitHub)"
    url: https://github.com/huggingface/carbon
faq:
  - q: "What is Carbon-X?"
    a: "Carbon-X is an open 14.8B-parameter language model from Hugging Face, trained jointly on DNA sequences and English text. You paste raw DNA into an ordinary chat and it answers in English, predicting whether mutations are benign or pathogenic, identifying regulatory regions, classifying sequences by organism group, predicting next bases and explaining its reasoning."
  - q: "How does it read DNA?"
    a: "It starts from Qwen3-14B and adds 5,515 DNA tokens to the vocabulary. DNA is encoded as non-overlapping 6-mers, so one token covers six base pairs, and text and DNA share one token stream in a single decoder with no separate DNA encoder. DNA in a prompt is detected and tagged automatically."
  - q: "How good is it?"
    a: "Across five DNA benchmarks Carbon-X averages 66.7% with thinking disabled, 27 points above Qwen3-14B and ahead of every other open model Hugging Face tested. GPT-6.1 Sol at max reasoning scores 67.5%. Carbon-X leads all tested models on coding-variant effects (74.9%) and next-base prediction (39.4%), but trails frontier models on non-SNV variants and single-base variant effects."
  - q: "Can I run it locally?"
    a: "Yes. The bfloat16 weights fit on a single 80 GB GPU and serve with vLLM or Transformers v5. GGUF quantizations for llama.cpp range from 29.7 GB (BF16) down to 9.6 GB (Q4_K_M), with Q8_0 at 15.8 GB recommended. Hugging Face also ships a ready-made skill for coding agents such as Claude Code and Codex CLI."
  - q: "Is it safe to use for medical decisions?"
    a: "No. Hugging Face says Carbon-X has not been clinically validated and should not be used to make medical decisions. It can miscount bases, hallucinate a sequence's identity, and is weak on splice sites and histone marks. The team told WIRED it has not yet been tested against wet-lab experiments."
  - q: "What license and data does it use?"
    a: "The weights are Apache 2.0. Training data is published as the FineDNA dataset, including 302B tokens of mid-training read from a 514B-token pool, about 204,000 SFT conversations and about 98,000 RL prompts. The team told WIRED it left viruses out of training to avoid potentially dangerous uses."
---
Hugging Face has released Carbon-X, an open model that lets researchers paste raw DNA into a chat and get answers in plain English. The 14.8B-parameter model predicts whether mutations are benign or pathogenic, spots regions that control gene activity and explains its reasoning, and it is small enough to run on a single 80 GB GPU[[1]](https://huggingface.co/HuggingFaceBio/Carbon-X).

Built with researchers at Zhongguancun Academy in China and the Telethon Institute of Genetics and Medicine at the University of Naples Federico II, Carbon-X went public in late October under the Apache 2.0 license[[1]](https://huggingface.co/HuggingFaceBio/Carbon-X)[[2]](https://www.wired.com/story/hugging-face-new-ai-biology-model-chat-with-dna/). Hugging Face senior research scientist Lewis Tunstall described it to WIRED as unlocking the ability to "chat with DNA"[[2]](https://www.wired.com/story/hugging-face-new-ai-biology-model-chat-with-dna/).

## How it reads DNA

Carbon-X starts from Qwen3-14B. The team added 5,515 DNA tokens to its vocabulary, encoding DNA as non-overlapping 6-mers so each token covers six base pairs, and kept the original BPE vocabulary for text. DNA and English share one token stream in a single decoder, with no separate DNA encoder, and DNA in a prompt is tagged automatically[[1]](https://huggingface.co/HuggingFaceBio/Carbon-X).

Training ran in three stages. After a short warm-up that taught only the new DNA embeddings, the full model was trained on 302B tokens: 55% raw DNA from mammals, other vertebrates, invertebrates, plants, fungi, protozoa and prokaryotes, plus English, biology text and instruction data. Supervised fine-tuning and two rounds of reinforcement learning with code-checked rewards followed[[1]](https://huggingface.co/HuggingFaceBio/Carbon-X). The full training data is published as the FineDNA dataset[[4]](https://huggingface.co/datasets/HuggingFaceBio/FineDNA), and the recipes are on GitHub[[5]](https://github.com/huggingface/carbon). Tunstall told WIRED the team left viruses out of training so the model would not be used for potentially dangerous applications[[2]](https://www.wired.com/story/hugging-face-new-ai-biology-model-chat-with-dna/).

## The numbers

Across five DNA benchmarks covering variant effects, sequence understanding and next-base prediction, Carbon-X averages 66.7% with thinking disabled. That is 27 points above Qwen3-14B and close to GPT-6.1 Sol's 67.5% at max reasoning, at about 1/1,800 of the inference cost per problem. It beats every model Hugging Face tested on coding-variant effects (74.9%) and next-base prediction (39.4%), though frontier models stay ahead on non-SNV variants and single-base variant effects[[1]](https://huggingface.co/HuggingFaceBio/Carbon-X).

The cost gap is the headline for researchers. Hugging Face estimates that analysing the 2.4 million variants of uncertain significance in ClinVar would cost about $300 with Carbon-X, versus $32,000 to $4 million with the frontier models it evaluated[[1]](https://huggingface.co/HuggingFaceBio/Carbon-X).

## Built to stay local

Because researchers often cannot upload identifiable patient data to cloud models, the team deliberately kept Carbon-X small enough to run on their own hardware, and Tunstall said no data is sent to Hugging Face or anyone else[[2]](https://www.wired.com/story/hugging-face-new-ai-biology-model-chat-with-dna/). It serves with vLLM on one GPU, and GGUF builds for llama.cpp go down to 9.6 GB, with the 15.8 GB Q8_0 file recommended as matching full-precision scores[[3]](https://huggingface.co/HuggingFaceBio/Carbon-X-GGUF). The model card also ships an agent tool and a ready-made skill so coding agents like Claude Code and Codex CLI can call Carbon-X when a question involves DNA[[1]](https://huggingface.co/HuggingFaceBio/Carbon-X).

## The caveats

Hugging Face is blunt: Carbon-X has not been clinically validated and should not guide medical decisions. It can miscount bases or confuse coordinates, may invent a sequence's identity when context is missing, and remains weak on splice sites (29.8%) and histone marks (34.6%). It reads and explains sequences but was not trained to design new ones[[1]](https://huggingface.co/HuggingFaceBio/Carbon-X). The team told WIRED it has not yet checked the model's predictions against wet-lab experiments, and its training on roughly 50,000-base-pair sequences means users query small parts of a genome at a time rather than whole genomes[[2]](https://www.wired.com/story/hugging-face-new-ai-biology-model-chat-with-dna/).
