---
title: "Ant Digital open-sources DT-OCR-1.0, a 0.8B model that tops OmniDocBench"
seo_title: "Ant Digital open-sources 0.8B DT-OCR-1.0 OCR model"
summary: "Ant Digital Technologies has released DT-OCR-1.0, a 0.8B-parameter document OCR model under Apache 2.0. Fine-tuned from Qwen3.5, it reads printed text, turns formulas into LaTeX and rebuilds tables, and its makers report 97.83 on OmniDocBench v1.6, first in their comparison, at about 4 pages per second on one GPU."
date: 2026-12-29T15:15:00+11:00
category: SI
tags: ["Ant Group", "Ant Digital Technologies", "OCR", "Document AI", "Open Weights", "Open Source", "Qwen", "vLLM"]
sources:
  - title: "inclusionAI/DT-OCR-1.0 (Hugging Face model card)"
    url: https://huggingface.co/inclusionAI/DT-OCR-1.0
  - title: "ant-research/DT-OCR (GitHub)"
    url: https://github.com/ant-research/DT-OCR
faq:
  - q: "What is DT-OCR-1.0?"
    a: "A 0.8B-parameter document OCR model from Ant Digital Technologies, fine-tuned from Qwen3.5. It recognises printed text, transcribes mathematical formulas into LaTeX and reconstructs complex tables."
  - q: "Is it free to use commercially?"
    a: "The weights are published on Hugging Face under the Apache 2.0 licence, which allows commercial use. A companion GitHub repository handles full-page parsing."
  - q: "How accurate is it?"
    a: "Ant Digital reports 97.83 overall on OmniDocBench v1.6, ranking first in its comparison, and 94.07 on Real5-OmniDocBench, second of 18 models. These are the company's own results, and its technical report is listed as coming soon."
---

**Ant Digital Technologies** has open-sourced **DT-OCR-1.0**, a lightweight **0.8B-parameter** model for reading documents, under the **Apache 2.0** licence[[1]](https://huggingface.co/inclusionAI/DT-OCR-1.0).

The model is fine-tuned from **Qwen3.5**. It recognises printed text, transcribes mathematical formulas into **LaTeX** and reconstructs complex table structures[[1]](https://huggingface.co/inclusionAI/DT-OCR-1.0).

## Small model, top score

Ant Digital reports **97.83 overall on OmniDocBench v1.6**, a 1,651-page document parsing benchmark, which ranks first in its comparison. Formula recognition scored 98.90 and table structure 97.11[[1]](https://huggingface.co/inclusionAI/DT-OCR-1.0).

On **Real5-OmniDocBench**, which uses real-world captures of documents, it scored 94.07, second among 18 models compared. Ant Digital ran DT-OCR-1.0 and PaddleOCR-VL-1.8 on its own setup and took the other 16 scores from the PaddleOCR-VL-1.8 model card[[1]](https://huggingface.co/inclusionAI/DT-OCR-1.0).

## Fast on one GPU

The company says DT-OCR-1.0 averages 95.95 across the two benchmarks while processing **4.09 pages per second** on a single A800 GPU, leading every model it compared on both accuracy and speed. With PaddleX's high stability serving framework, it reaches 6.77 pages per second[[1]](https://huggingface.co/inclusionAI/DT-OCR-1.0).

## How to use it

Developers can run the checkpoint directly on cropped text, table or formula images with Hugging Face Transformers, or serve it at high concurrency through vLLM's OpenAI-compatible server. For whole pages, the companion GitHub repository pairs it with the PP-DocLayoutV4 layout model to find regions and reading order, then exports Markdown and structured JSON[[1]](https://huggingface.co/inclusionAI/DT-OCR-1.0)[[2]](https://github.com/ant-research/DT-OCR).

Tables come out as OTSL markup, which the toolkit converts to HTML. A technical report is listed as coming soon[[1]](https://huggingface.co/inclusionAI/DT-OCR-1.0).

## Why it matters

Turning PDFs and scans into clean text is the first step for search, retrieval and AI agents working with business documents. A sub-1B model with a permissive licence that claims top-tier accuracy is cheap enough to run on modest hardware, which makes it a credible open alternative to paid document parsing APIs.
