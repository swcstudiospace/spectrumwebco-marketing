---
title: "London lab Continuous Intelligence releases ci-proto forecasting models"
seo_title: "London lab releases ci-proto forecasting models"
summary: "London-based Continuous Intelligence has released ci-proto, a family of five time series foundation models it says are ready to use now. The company ranks the largest, ci-proto XL, first on its fev-bench table. TSFM.ai's MASE view of that benchmark ranks ci-proto second."
date: 2026-11-13T13:40:00+11:00
category: SI
image: /news/continuous-intelligence-ci-proto-time-series.jpg
image_alt: "Dark teal card reading Introducing ci-proto, by Continuous Intelligence, above pale waveform lines and a red vertical marker"
image_credit: "Continuous Intelligence"
tags: ["AI", "Open Weights", "Time Series", "Foundation Models", "Forecasting"]
sources:
  - title: "Introducing ci-proto (Continuous Intelligence, 12 Nov 2026)"
    url: https://www.continuousintelligence.co.uk/news/ci-proto/
  - title: "ci-proto model card (Hugging Face)"
    url: https://huggingface.co/ContinuousIntelligence/ci-proto
  - title: "ci repository (GitHub, continuousintelligence/ci)"
    url: https://github.com/continuousintelligence/ci
  - title: "FEV Bench Leaderboard (TSFM.ai)"
    url: https://tsfm.ai/benchmarks/fev-bench
  - title: "SPRIND Next Frontier AI Challenge award news (Continuous Intelligence, 20 Jul 2026)"
    url: https://www.continuousintelligence.co.uk/news/
faq:
  - q: "What is ci-proto?"
    a: "ci-proto is the debut family of time series foundation models from London-based Continuous Intelligence, released on 12 November 2026. The company says there are five models, that the largest, ci-proto XL, has 167 million parameters, and that it is still only a prototype. It says the models are available to use now, including for commercial use."
  - q: "How do you run a forecast?"
    a: "Install the Python package with pip install continuousintelligence. The model card and the repository support Python 3.10 to 3.14 and say the same API runs locally on a CPU or a GPU. A forecast can take one or more target series, with optional past and future covariates, timestamps and related series, and it returns nine quantiles from 0.1 to 0.9."
  - q: "Is ci-proto first on fev-bench?"
    a: "Continuous Intelligence says ci-proto XL is the number one foundation model on fev-bench, with an SQL skill score of 51.5 across 100 tasks, in a table that excludes closed API models and is dated 11 November 2026. TSFM.ai's FEV Bench view, ordered by MASE skill score across published results, ranks ci-proto second at 40.80, behind TimeRSI-1.5 at 41.44. That view also lists a much shorter inference time for ci-proto, 0.53 seconds per 100 against 523.95."
  - q: "What licence covers the weights?"
    a: "The model card and the repository release the weights under the ci-proto Code and Model Licence, and the repository uses the same licence for the code. The licence file is based on Apache 2.0 and adds attribution and notification requirements for redistribution and for external products. It is a custom licence, not a standard open-source licence. Its summary says research and commercial use are free subject to those rules, and that purely internal use is exempt."
  - q: "How much history can the model use?"
    a: "The company says ci-proto can recall patterns from more than 2 million observations ago, with a context window 64 times larger than any other time series foundation model, and 64 times the window of Timestral, from Mistral. Histories up to 16,384 steps use model.ckpt. Longer histories use model-long.ckpt, which the software selects automatically. The company says an attention-free time mixer keeps the compute growing linearly with the length of the history."
---

Continuous Intelligence, which its news list calls a London-based lab[[5]](https://www.continuousintelligence.co.uk/news/), released ci-proto on 12 November 2026. The company calls it the debut family of time series foundation models and says it is available to use now[[1]](https://www.continuousintelligence.co.uk/news/ci-proto/)[[5]](https://www.continuousintelligence.co.uk/news/). The list says the models were built in the company's first few months[[5]](https://www.continuousintelligence.co.uk/news/). There are five. The largest, ci-proto XL, has 167 million parameters, and the company says it is still only a prototype[[1]](https://www.continuousintelligence.co.uk/news/ci-proto/).

## Where it ranks

Continuous Intelligence says ci-proto XL is the number one foundation model on fev-bench, a benchmark for multivariate forecasting with time series foundation models. Its table gives ci-proto XL an SQL skill score of 51.5 across 100 tasks. On that page, SQL is the name for scaled quantile loss. Closed API models are excluded, and the table is dated 11 November 2026[[1]](https://www.continuousintelligence.co.uk/news/ci-proto/). TimeH2O-v1 follows at 50.8, then Timestral-209M at 50.4, t0-gamma at 49.4, TimesFM-3 at 49.0 and Chronos-2 at 47.3[[1]](https://www.continuousintelligence.co.uk/news/ci-proto/). The company says the five models form the Pareto frontier for forecast error against model size and runtime, and that no other public time series foundation model forecasts more accurately for the same size or speed. It also says ci-proto is available for commercial use[[1]](https://www.continuousintelligence.co.uk/news/ci-proto/).

TSFM.ai orders every published FEV Bench result by MASE skill score, pretrained models and task-specific models together. On that list a row named ci-proto is second at 40.80, behind TimeRSI-1.5 at 41.44. Inference time is 0.53 seconds per 100 for ci-proto and 523.95 for TimeRSI-1.5[[4]](https://tsfm.ai/benchmarks/fev-bench). TSFM.ai says the official interactive leaderboard can change which models appear and can sort by pairwise win rate. The company's first place is an SQL skill score for ci-proto XL, with closed API models excluded[[1]](https://www.continuousintelligence.co.uk/news/ci-proto/)[[4]](https://tsfm.ai/benchmarks/fev-bench).

## History in a straight line

The company says ci-proto can recall patterns from more than 2 million observations ago, with a context window 64 times larger than any other time series foundation model's, and 64 times as long as Timestral's, from Mistral[[1]](https://www.continuousintelligence.co.uk/news/ci-proto/). The model card and the repository both put the window above 2 million steps[[2]](https://huggingface.co/ContinuousIntelligence/ci-proto)[[3]](https://github.com/continuousintelligence/ci).

The company says most models in the class use Transformer attention, whose cost grows quadratically with the number of past observations. ci-proto uses an attention-free time mixer, so the computation grows linearly with the length of the history, which the company says makes the longer window practical[[1]](https://www.continuousintelligence.co.uk/news/ci-proto/).

The example is a scheduled power outage, labelled as simulated data. With 23 days of history the forecast misses the drop in electricity use. With 4 years of history it captures the drop. Both forecasts receive the same future power outage schedule. The figure is one eight-hour window from the long-context checkpoint[[1]](https://www.continuousintelligence.co.uk/news/ci-proto/).

## What a run returns

The model card calls ci-proto a pretrained model for zero-shot probabilistic forecasting, developed by Continuous Intelligence Limited[[2]](https://huggingface.co/ContinuousIntelligence/ci-proto). The announcement says it can forecast on unseen datasets straight away, without extra training[[1]](https://www.continuousintelligence.co.uk/news/ci-proto/). Training used a large corpus of real-world and synthetic time series. Evaluation was zero-shot on all 100 fev-bench tasks, with the released preprocessing and calibration in `tta.json`, scored by scaled quantile loss[[2]](https://huggingface.co/ContinuousIntelligence/ci-proto).

Inputs are one or more target series, plus optional past and future covariates, timestamps and related series. The model returns nine quantiles from 0.1 to 0.9, in steps of 0.1, for each target and each step[[2]](https://huggingface.co/ContinuousIntelligence/ci-proto)[[3]](https://github.com/continuousintelligence/ci). `model.ckpt` covers histories up to 16,384 steps. Longer histories use `model-long.ckpt`, and the package selects it automatically[[2]](https://huggingface.co/ContinuousIntelligence/ci-proto)[[3]](https://github.com/continuousintelligence/ci). The install command is `pip install continuousintelligence`, for Python 3.10 to 3.14, and the same API runs locally on CPU or GPU[[2]](https://huggingface.co/ContinuousIntelligence/ci-proto)[[3]](https://github.com/continuousintelligence/ci).

## A custom licence, and the lab behind it

The weights, and the code in the repository, are under the ci-proto Code and Model Licence[[2]](https://huggingface.co/ContinuousIntelligence/ci-proto)[[3]](https://github.com/continuousintelligence/ci). The licence file, version 1.0 and dated 10 November 2026, is based on Apache 2.0 and adds attribution and notification rules. Research and commercial use are free on its summary, subject to those rules. Redistribution, and use in an external product or service, need a public attribution and a one-time notice to Continuous Intelligence. Purely internal use is exempt. It is a custom licence, not a standard open-source licence[[3]](https://github.com/continuousintelligence/ci).

Bigger models with new capabilities for real-world data are what the company says comes next[[1]](https://www.continuousintelligence.co.uk/news/ci-proto/). The model card and the repository both link a waitlist, and the repository also links a design partner programme[[2]](https://huggingface.co/ContinuousIntelligence/ci-proto)[[3]](https://github.com/continuousintelligence/ci).

On 20 July 2026 the news list said this London lab had been awarded up to €3 million as one of ten Stage 1 teams in SPRIND's €125 million Next Frontier AI Challenge. The funding, it says, will go to models that learn directly from real-world data as it unfolds in continuous time[[5]](https://www.continuousintelligence.co.uk/news/). The same list says the team co-authors six papers at NeurIPS 2026, including the inaugural company paper Time Flies When You Parallelise, which it says advances the frontier of accurate and computationally efficient time series foundation models[[5]](https://www.continuousintelligence.co.uk/news/). A 25 September 2026 item names Benjamin Walker and says he shared the company's progress at SPRIND's conference in Berlin[[5]](https://www.continuousintelligence.co.uk/news/).

## Why it matters

The company ranks a 167 million parameter prototype first on its SQL table and says the context window is 64 times longer than other time series foundation models[[1]](https://www.continuousintelligence.co.uk/news/ci-proto/). TSFM.ai's MASE table places ci-proto second, behind TimeRSI-1.5, at a much shorter inference time[[4]](https://tsfm.ai/benchmarks/fev-bench).

The weights run locally on CPU or GPU[[2]](https://huggingface.co/ContinuousIntelligence/ci-proto)[[3]](https://github.com/continuousintelligence/ci). Commercial use is allowed under the ci-proto Code and Model Licence[[1]](https://www.continuousintelligence.co.uk/news/ci-proto/)[[3]](https://github.com/continuousintelligence/ci). Larger models are next, with a waitlist and a design partner programme already open[[1]](https://www.continuousintelligence.co.uk/news/ci-proto/)[[2]](https://huggingface.co/ContinuousIntelligence/ci-proto)[[3]](https://github.com/continuousintelligence/ci).
