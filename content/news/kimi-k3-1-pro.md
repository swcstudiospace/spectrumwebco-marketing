---
title: "Kimi K3.1 Pro is live, with open weights due by 4 November"
summary: "Moonshot says Kimi K3.1 Pro, a post-trained Kimi K3 with a 1-million-token context, is available now, with weights due by 4 November 2026. Moonshot scores it at 65.7% on Terminal-Bench 4.0, just behind Claude Opus 5.5, while Artificial Analysis scores that test at 67% and ranks the model fourth on its Intelligence Index."
date: 2026-10-26T10:50:00+11:00
category: SI
tags: ["Kimi", "Moonshot", "K3.1 Pro", "Open weights", "Coding"]
image:
  src: https://kimi-img.kimi.ai/pub/slides/kimi-fs/managed-assets/9558f8d5-08fc-42de-8e4e-339076e03895.webp
  alt: "Kimi announcement graphic with the words Kimi K3.1 Pro and Advancing Open Intelligence beside a crescent moon"
  credit: "Moonshot, official announcement graphic, used with attribution"
  href: https://www.kimi.ai/blog/kimi-k3-1-pro
  width: 1200
  height: 630
sources:
  - title: "Kimi K3.1 Pro Tech Blog: Advancing Open Intelligence (Kimi)"
    url: https://www.kimi.ai/blog/kimi-k3-1-pro
  - title: "Kimi API Platform (Moonshot)"
    url: https://platform.kimi.ai/
  - title: "Kimi K3.1 Pro (Kimi API Platform)"
    url: https://platform.kimi.ai/docs/guide/kimi-k3-1-pro-quickstart
  - title: "Model Inference Pricing Explanation (Kimi API Platform)"
    url: https://platform.kimi.ai/docs/pricing/chat
  - title: "Kimi K3.1 Pro launches at 4th on the Intelligence Index (Artificial Analysis)"
    url: https://artificialanalysis.ai/articles/kimi-k3-1-pro-launch-benchmarks
faq:
  - q: "What is Kimi K3.1 Pro, and are the weights out?"
    a: "Moonshot's tech blog calls Kimi K3.1 Pro the first model in its K3.1 series and its most capable 3T-class open-weight model, with a 1-million-token context window. It says the model is a post-trained version of Kimi K3 and is available now on Kimi.ai, Kimi Work, Kimi Code and the Kimi API, alongside a Highspeed variant. The same post says the full weights will be released by 4 November 2026. They are not in the post."
  - q: "How much does the API cost?"
    a: "The Kimi API site lists kimi-k3.1-pro at US$2.00 per million input tokens, US$10.00 per million output tokens, US$2.00 per million cache writes and US$0.20 per million cache hits. Kimi K3 on the same page is US$3.00, US$15.00, US$3.00 and US$0.30. Highspeed is US$4.00, US$20.00 and US$4.00 on the first three of those rates, and the cache hit stays US$0.20. The pricing guide says every K3-series model supports a 1,048,576-token context window."
  - q: "How does Moonshot say it compares with Claude and GPT?"
    a: "On Terminal-Bench 4.0, the tech blog says K3.1 Pro scores 65.7%, ahead of GPT-6 Astra at 58.2% and narrowly behind Claude Opus 5.5 at 66.4%. The K3.1 Pro run used the Claude Code harness. The comparison scores are the highest figure Moonshot took from a lab's blog or the official leaderboard. On BenchCAD with tools, the post says 92.7%, against 96.2% for Opus 5.5 and 95.9% for GPT-6 Astra. It calls 64.4 on OfficeQA Pro v2 state of the art."
  - q: "Why is Artificial Analysis's Terminal-Bench number different?"
    a: "Artificial Analysis, in a note dated 23 October 2026, says K3.1 Pro scores 67% on Terminal-Bench 4.0, up from 13% for Kimi K3, ahead of Claude Sonnet 5.5 at 64%, and the highest score of any model on that test. That note does not mention the Opus 5.5 figure in Moonshot's post, and it does not describe the harness. Moonshot's figure is 65.7%. The two write-ups are separate measurements."
  - q: "What did Moonshot remove before the open-weight release?"
    a: "The tech blog says that for the open-weight release it removed cyber-related data from mid-training and from the reinforcement-learning mix, and kept general-purpose coding tasks. On its internal xdev-bench-hard, it says a checkpoint without those removals solves 90.5% of problems at pass@3 and the final model reaches 81.0%. It says that result stays behind frontier proprietary models that have been public for at least three months. The chart on the post labels Kimi K3 at 33.3 on the same bench."
  - q: "Where can people use it today?"
    a: "The blog says the Kimi apps on iOS, Android and HarmonyOS, Kimi Work 3.1.0 or later for Windows and Apple silicon Macs, Kimi Code, and the API model ids kimi-k3.1-pro and kimi-k3.1-pro-highspeed. Zero Data Retention is available for API customers. Kimi Enterprise administrators can enable the model, and access is off by default at launch. The API guide says reasoning is always on, with a reasoning effort of low, high or max, and max as the default."
---
Moonshot has published Kimi K3.1 Pro, which it calls the first model in a new K3.1 series and its most capable 3T-class open-weight model, with a 1-million-token context window[[1]](https://www.kimi.ai/blog/kimi-k3-1-pro). The same post says Kimi K3.1 Pro Highspeed delivers 2–3× the speed, and that both are available on Kimi.ai, Kimi Work, Kimi Code and the Kimi API. The availability section says the full model weights will be released by 4 November 2026[[1]](https://www.kimi.ai/blog/kimi-k3-1-pro).

Artificial Analysis dated its launch note 23 October 2026[[5]](https://artificialanalysis.ai/articles/kimi-k3-1-pro-launch-benchmarks). The tech blog's structured data records a modified date of 24 October 2026. Several of its benchmark charts are stored under a path dated 20261023[[1]](https://www.kimi.ai/blog/kimi-k3-1-pro).

## A post-train of Kimi K3

The blog says K3.1 Pro is a post-trained version of Kimi K3, with substantially larger post-training compute, including joint reinforcement learning across hundreds of domains[[1]](https://www.kimi.ai/blog/kimi-k3-1-pro). The API site describes K3 as a 2.8-trillion-parameter model. It describes K3.1 Pro as 3T-class, with native visual understanding, and it does not print a separate parameter count for K3.1 Pro[[2]](https://platform.kimi.ai/). Artificial Analysis lists K3.1 Pro as 2.8 trillion total parameters and 104 billion active, taking text and image input[[5]](https://artificialanalysis.ai/articles/kimi-k3-1-pro-launch-benchmarks). That size is Artificial Analysis's listing. It is not a sentence in the tech blog[[1]](https://www.kimi.ai/blog/kimi-k3-1-pro).

## Two Terminal-Bench figures

On Terminal-Bench 4.0, Moonshot says K3.1 Pro scores 65.7%, ahead of GPT-6 Astra at 58.2% and narrowly behind Claude Opus 5.5 at 66.4%[[1]](https://www.kimi.ai/blog/kimi-k3-1-pro). A footnote says the K3.1 Pro run used the Claude Code harness, and that the other scores are the maximum value reported in a lab's blog or on the official Terminal-Bench 4.0 leaderboard. Unless the post says otherwise, its K3.1 Pro results use reasoning effort set to max, temperature 1.0 and top-p 0.95[[1]](https://www.kimi.ai/blog/kimi-k3-1-pro).

Artificial Analysis says K3.1 Pro scores 67% on Terminal-Bench 4.0, up from 13% for Kimi K3, ahead of Claude Sonnet 5.5 at 64%, and the highest score of any model on that test[[5]](https://artificialanalysis.ai/articles/kimi-k3-1-pro-launch-benchmarks). The note does not mention the Opus 5.5 figure in Moonshot's post, and it does not describe a harness. Moonshot's printed score for its own model is 65.7%[[1]](https://www.kimi.ai/blog/kimi-k3-1-pro). These are two reported measurements.

On Artificial Analysis's Intelligence Index, K3.1 Pro scores 55, an 11-point gain on Kimi K3 at 44. It trails Claude Opus 5.5 at 58, Claude Sonnet 5.5 at 56 and Muse Wonder Full at 56. The note marks the Opus and Sonnet settings as max with fallback, and Muse Wonder Full as max[[5]](https://artificialanalysis.ai/articles/kimi-k3-1-pro-launch-benchmarks). Artificial Analysis says that once the weights are released, K3.1 Pro would be the highest-scoring open-weights model on that index, and the gap between the leading open-weights model and the leading proprietary model would narrow from 12 points to 3[[5]](https://artificialanalysis.ai/articles/kimi-k3-1-pro-launch-benchmarks). Moonshot's post still has the weights ahead of it, on 4 November 2026[[1]](https://www.kimi.ai/blog/kimi-k3-1-pro).

The same Artificial Analysis note gives further scores: third on GDPval-AA at 1,846 Elo, up 312 Elo from Kimi K3, behind Opus 5.5 at 1,866 and Muse Wonder Full at 1,857; AutomationBench-AA from 58% to 73%; Humanity's Last Exam from 47% to 52%; CritPt from 23% to 25%; SciCode from 59% to 61%. Its AA-Omniscience Index rises from 20 to 30, with the hallucination rate on that index falling from 53% to 44% and accuracy rising from 48% to 51%[[5]](https://artificialanalysis.ai/articles/kimi-k3-1-pro-launch-benchmarks). Moonshot's footnote says its own GDPval-AA, AA-Briefcase and AutomationBench-AA numbers are cited from Artificial Analysis[[1]](https://www.kimi.ai/blog/kimi-k3-1-pro).

## What the tech blog prints in prose

Kimi Code Bench 3.0 Long-horizon, which Moonshot describes as an internal test of multi-step coding, is 61.2% for K3.1 Pro and 55.95% for K3[[1]](https://www.kimi.ai/blog/kimi-k3-1-pro). On BenchCAD with tools, the post says 92.7%, approaching Claude Opus 5.5 at 96.2% and GPT-6 Astra at 95.9%. The chart on the page is labeled with a without-tools run: K3.1 Pro at 72.8 and Opus 5.5 at 73.0, with Claude Fable 5.1 at 60.6 and DeepSeek-V4.1-Flash-1017 at 41.2[[1]](https://www.kimi.ai/blog/kimi-k3-1-pro). A footnote says the open models on BenchCAD were run by Moonshot on a 1,000-case subset of a 17,900-case set, and that the Opus 5.5 and Fable 5.1 scores are taken from the Claude Opus 5.5 system card[[1]](https://www.kimi.ai/blog/kimi-k3-1-pro).

On OfficeQA Pro v2, the post says 64.4 and calls the result state of the art. The finance chart on the page labels Frontier Finance at 58.6. Against K3, the internal chart labels Financial Modeling at 57.6 versus 50.4, Financial Research at 70.4 versus 58.8, and Business Operation at 37 versus 8.9. The prose calls those gains 7.2 points, 11.6 points, and about 4.2 times K3[[1]](https://www.kimi.ai/blog/kimi-k3-1-pro).

The post also describes one internal coding run: a walking-dynamics simulator built on human-atlas, which it calls an open-source anatomical model with 296 skeletal components and 402 muscle components. Across 167 missions and 420 independent reviews, it says the simulated human went from collapsing within seconds to walking with alternating strides for 11.2 seconds, after the model corrected 36 errors in shoulder-muscle moment-arm calculations[[1]](https://www.kimi.ai/blog/kimi-k3-1-pro). That is Moonshot's account of the run.

## The API guide does not repeat the blog's numbers

The API guide's paragraph on factual accuracy describes an evaluation of de-identified conversations in which users had flagged factual errors. It says the claim-level hallucination rate fell from 23.35% for K3 to 6.85%, and that the share of responses with at least one factual error was 46.4% of the predecessor's rate[[3]](https://platform.kimi.ai/docs/guide/kimi-k3-1-pro-quickstart). The tech blog's Kimi Hallu Bench Hard paragraph says the claim-level rate fell from 23.4% for K3 to 8.3%, and that the share of responses with at least one factual error was 42.4% of K3's rate. It says the set is a stress test and does not represent everyday error rates[[1]](https://www.kimi.ai/blog/kimi-k3-1-pro). The hallucination chart on the blog is labeled with a without-tools rate of 5.4% for K3.1 Pro, against 4.2% for GPT-6 Astra, and a hard-with-tools rate of 8.3%, against 5.5% for Astra[[1]](https://www.kimi.ai/blog/kimi-k3-1-pro). The 6.85% figure and the 8.3% figure are on different Moonshot pages. This story does not merge them.

The API guide's Terminal-Bench 4.0 sentence still has bracketed placeholders where a score would go. The 65.7% in this story is the figure printed in the tech blog[[3]](https://platform.kimi.ai/docs/guide/kimi-k3-1-pro-quickstart)[[1]](https://www.kimi.ai/blog/kimi-k3-1-pro). The API guide says K3.1 Pro achieves state-of-the-art results on SpreadsheetBench v2 and does not print a score there. The tech blog does not mention SpreadsheetBench[[3]](https://platform.kimi.ai/docs/guide/kimi-k3-1-pro-quickstart)[[1]](https://www.kimi.ai/blog/kimi-k3-1-pro).

## Price, speed and access

On the API site, kimi-k3.1-pro is US$2.00 per million input tokens, US$10.00 per million output tokens, US$2.00 per million cache writes and US$0.20 per million cache hits. K3 on the same page is US$3.00, US$15.00, US$3.00 and US$0.30[[2]](https://platform.kimi.ai/). Artificial Analysis describes the input, output and cache-hit rates as US$2, US$10 and US$0.20, 33% lower than K3 on all three, and says a typical Intelligence Index task costs about US$1.98 because K3.1 Pro uses 55,000 output tokens per task, 14% more than K3's 48,000[[5]](https://artificialanalysis.ai/articles/kimi-k3-1-pro-launch-benchmarks).

Highspeed is listed at US$4.00 input, US$20.00 output and US$4.00 cache writes, with the cache hit still at US$0.20[[2]](https://platform.kimi.ai/). The API site calls it the same intelligence at roughly 3× the speed[[2]](https://platform.kimi.ai/). The tech blog says 2–3×[[1]](https://www.kimi.ai/blog/kimi-k3-1-pro). The pricing guide says every K3-series model supports a 1,048,576-token context window, and that context-cache billing is on by default with a 5-minute time to live. Cache writes for the series are billed separately for a 5-minute or a 1-hour time to live[[4]](https://platform.kimi.ai/docs/pricing/chat).

The API guide says reasoning is always on. The request field is reasoning_effort, with low, high and max, and max is the default[[3]](https://platform.kimi.ai/docs/guide/kimi-k3-1-pro-quickstart). The blog's product list is the Kimi apps on iOS, Android and HarmonyOS, Kimi Work version 3.1.0 or later for Windows and Apple silicon Macs, Kimi Code through the /model command, and the API ids kimi-k3.1-pro and kimi-k3.1-pro-highspeed. It says Zero Data Retention is available for API customers. For Kimi Enterprise, administrators can enable the model, and access is off by default at launch[[1]](https://www.kimi.ai/blog/kimi-k3-1-pro). The post also says 3D Make is live on kimi.ai and the Kimi app, for previewing and editing models in the browser[[1]](https://www.kimi.ai/blog/kimi-k3-1-pro).

## What the open-weight release withholds

Moonshot says that for the open-weight release it identified and removed cyber-related data from mid-training and from the reinforcement-learning mix, and that it kept the general-purpose coding tasks[[1]](https://www.kimi.ai/blog/kimi-k3-1-pro). On xdev-bench-hard, its in-house benchmark, it says the checkpoint without those removals solves 90.5% of problems at pass@3 and the final K3.1 Pro reaches 81.0%. It says the final model still improves substantially over K3, and that its offensive cyber capability remains behind frontier proprietary models that have been public for at least three months[[1]](https://www.kimi.ai/blog/kimi-k3-1-pro). The chart on the post labels Kimi K3 at 33.3 on that bench[[1]](https://www.kimi.ai/blog/kimi-k3-1-pro).

The post says the company aims not to release open weights that would extend the absolute frontier of cyber capability, and that it intends to raise the cyber capability available in open weights over time[[1]](https://www.kimi.ai/blog/kimi-k3-1-pro). The weights themselves are not in the post. Artificial Analysis says they are not published[[1]](https://www.kimi.ai/blog/kimi-k3-1-pro)[[5]](https://artificialanalysis.ai/articles/kimi-k3-1-pro-launch-benchmarks).

## Why it matters

K3.1 Pro is on sale before the file that would make it an open-weight model exists. Moonshot's account is a post-train of K3 that, on its own terminal-coding run, sits just behind the Opus 5.5 score it cites, at a listed input, output and cache-hit price below K3[[1]](https://www.kimi.ai/blog/kimi-k3-1-pro)[[2]](https://platform.kimi.ai/). Artificial Analysis's account is a fourth-place Intelligence Index score, a Terminal-Bench figure of 67%, and an open-weights lead that it places after the weights ship[[5]](https://artificialanalysis.ai/articles/kimi-k3-1-pro-launch-benchmarks). The API guide's benchmark paragraph still has placeholders where the tech blog has numbers, and the two Moonshot pages do not share one hallucination rate[[3]](https://platform.kimi.ai/docs/guide/kimi-k3-1-pro-quickstart)[[1]](https://www.kimi.ai/blog/kimi-k3-1-pro). The date Moonshot prints for the weights is 4 November 2026[[1]](https://www.kimi.ai/blog/kimi-k3-1-pro).
