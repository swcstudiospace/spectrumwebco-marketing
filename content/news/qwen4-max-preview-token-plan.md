---
title: "Alibaba opens Qwen4-Max-Preview on Token Plan through 25 November"
seo_title: "Qwen4-Max-Preview opens on Token Plan until 25 Nov"
summary: "QwenCloud listed Qwen4-Max-Preview on 11 November 2026 as a Token Plan-only preview, and says the model will be retired after 24:00 on 25 November (UTC+8). The model page lists a 1 million token context and text, image and video input, and it gives no benchmark scores, parameter count or open weights."
date: 2026-11-12T16:05:00+11:00
category: SI
tags: ["Qwen", "Alibaba", "QwenCloud", "Models", "Token Plan"]
sources:
  - title: "Latest model: Qwen4-Max-Preview (QwenCloud)"
    url: https://docs.qwencloud.com/developer-guides/getting-started/latest-model
  - title: "Model releases (QwenCloud changelog)"
    url: https://docs.qwencloud.com/changelog/models
  - title: "qwen4-max-preview (Alibaba Cloud Model Studio)"
    url: https://www.alibabacloud.com/help/zh/model-studio/qwen4-max-preview
  - title: "Alibaba Launches Qwen4-Max Preview, Restricted to Token Plan Until November 25 (Neural Brew)"
    url: https://neuralbrew.ai/en/articles/2026/11/alibaba-qwen4-max-preview-token-plan-november-25/
  - title: "Alibaba's QwenCloud opens Qwen4-Max-Preview through November 25 (AI.info)"
    url: https://ai.info/news/alibaba-qwen4-max-limited-preview
  - title: "Token Plan Individual (QwenCloud)"
    url: https://docs.qwencloud.com/token-plan/personal/token-plan-personal-overview
faq:
  - q: "When does the Qwen4-Max-Preview window run in Australia?"
    a: "QwenCloud says the preview runs from 10:00 on 11 November 2026 to 24:00 on 25 November 2026 (UTC+8). In Australian Eastern Daylight Time (UTC+11) that is 13:00 on 11 November to 03:00 on 26 November. The same page says the model will not be changed during the window and will be retired after it ends."
  - q: "How do developers get access, and what does Token Plan cost?"
    a: "QwenCloud says pay-as-you-go is not supported. Access is a Token Plan Individual or Team key, with the model ID qwen4-max-preview. On the Individual page, Lite is US$6 a month for 20,000 Credits, with a limited-time new-user price of US$3. Essential is US$10, or US$5 for new users, Standard is US$18 and Pro is US$43. The overview does not state an end date for the new-user prices."
  - q: "What inputs and output limits does the model page list?"
    a: "The page says the model accepts text, images and video and generates text, with a 1 million token context. Maximum output is 393,216 tokens, shared by thinking and the final answer. Thinking is on by default, at low, medium or xhigh, and xhigh is the default."
  - q: "Did Alibaba publish benchmarks, a parameter count or open weights?"
    a: "The QwenCloud model page, the 11 November changelog entry and the Alibaba Cloud page do not publish benchmark scores, a parameter count or an open-weights download. Neural Brew reports that the announcement also lacks a model card and licensing details, and that open-weights availability has not been announced."
  - q: "What happens to the model after 25 November?"
    a: "QwenCloud says it will retire the model after the preview ends at 24:00 on 25 November 2026 (UTC+8), which is 03:00 on 26 November AEDT. The model page does not give a date for a later general release or a pay-as-you-go price. Neural Brew reports that those follow-on plans have not been announced."
---
QwenCloud listed Qwen4-Max-Preview on 11 November 2026. The model changelog carries that date, and the model page calls it the next-generation flagship multimodal model in the Qwen family, with model ID `qwen4-max-preview`[[1]](https://docs.qwencloud.com/developer-guides/getting-started/latest-model)[[2]](https://docs.qwencloud.com/changelog/models). The preview is available through Token Plan only. QwenCloud says pay-as-you-go access is not supported[[1]](https://docs.qwencloud.com/developer-guides/getting-started/latest-model).

The documented window runs from 10:00 on 11 November 2026 to 24:00 on 25 November 2026 (UTC+8). QwenCloud says it will make no changes during that period, and that it will retire the model after the preview ends[[1]](https://docs.qwencloud.com/developer-guides/getting-started/latest-model)[[3]](https://www.alibabacloud.com/help/zh/model-studio/qwen4-max-preview). In Australian Eastern Daylight Time (UTC+11) the window is 13:00 on 11 November to 03:00 on 26 November. On the QwenCloud model changelog, `qwen4-max-preview` is the only Qwen4 model listed[[2]](https://docs.qwencloud.com/changelog/models).

Neural Brew reports that the official Qwen account on X announced the preview at 03:01 Paris time on 11 November, and that the post offered early access in QwenWork, Qoder, the Qwen app and QwenStudio. Paris was on UTC+1 that day, so the time Neural Brew gives is 13:01 AEDT. Neural Brew calls this the first model in the Qwen4 generation, and says the announcement does not explain how to select the model in each app[[4]](https://neuralbrew.ai/en/articles/2026/11/alibaba-qwen4-max-preview-token-plan-november-25/).

## What the model page says it accepts

The page says the model accepts text, images and video, including screenshot analysis, document understanding and video analysis, and that it generates text[[1]](https://docs.qwencloud.com/developer-guides/getting-started/latest-model). Alibaba Cloud's Model Studio page describes the same inputs[[3]](https://www.alibabacloud.com/help/zh/model-studio/qwen4-max-preview). AI.info reports that the model returns text[[5]](https://ai.info/news/alibaba-qwen4-max-limited-preview).

Context length is 1 million tokens. Maximum output is 393,216 tokens, shared by thinking and the final answer[[1]](https://docs.qwencloud.com/developer-guides/getting-started/latest-model)[[3]](https://www.alibabacloud.com/help/zh/model-studio/qwen4-max-preview). Thinking is enabled by default. The page says developers choose `reasoning_effort` of `low`, `medium` or `xhigh`, with `xhigh` as the default, and that `reasoning_effort` and `thinking_budget` must not be set together[[1]](https://docs.qwencloud.com/developer-guides/getting-started/latest-model).

It lists function calling, web search and built-in tools, plus structured outputs as JSON Object or JSON Schema. It says the API is compatible with OpenAI Chat Completions, OpenAI Responses and Anthropic Messages[[1]](https://docs.qwencloud.com/developer-guides/getting-started/latest-model)[[3]](https://www.alibabacloud.com/help/zh/model-studio/qwen4-max-preview). From this model, QwenCloud says `max_tokens` and `max_completion_tokens` both cap the combined tokens for thinking and the answer, so a limit sized for the answer alone can cut the reply short. It says earlier Qwen models keep their previous behaviour[[1]](https://docs.qwencloud.com/developer-guides/getting-started/latest-model).

QwenCloud says the model is designed for coding, office productivity, frontend design and complex agentic tasks[[1]](https://docs.qwencloud.com/developer-guides/getting-started/latest-model). That is the description on the page.

## Two base URLs, and an alias on the bill

The quick start on both the QwenCloud page and the Alibaba Cloud page says to take a dedicated API key from Token Plan Individual or Token Plan Team, and to set the model ID to `qwen4-max-preview`[[1]](https://docs.qwencloud.com/developer-guides/getting-started/latest-model)[[3]](https://www.alibabacloud.com/help/zh/model-studio/qwen4-max-preview). The base URLs on those pages differ. QwenCloud gives `https://token-plan.maas.qwencloudapi.com`[[1]](https://docs.qwencloud.com/developer-guides/getting-started/latest-model). Alibaba Cloud's Chinese Model Studio page gives `https://token-plan.ap-southeast-1.maas.aliyuncs.com`[[3]](https://www.alibabacloud.com/help/zh/model-studio/qwen4-max-preview).

The Token Plan Individual page says the alias of `qwen4-max-preview` is `qwen4.0-max-preview`, that both IDs work, and that bills show `qwen4.0-max-preview`[[6]](https://docs.qwencloud.com/token-plan/personal/token-plan-personal-overview). AI.info reports the same alias[[5]](https://ai.info/news/alibaba-qwen4-max-limited-preview).

## What an Individual plan costs

The Individual page lists Lite at US$6 a month for 20,000 Credits, with a limited-time new-user price of US$3. Essential is US$10 a month, or US$5 for new users, for 45,000 Credits. Standard is US$18 a month for 80,000 Credits. Pro is US$43 a month for 200,000 Credits. A Credit Pack is US$15 for 20,000 Credits, up to five at a time, and it requires an active subscription[[6]](https://docs.qwencloud.com/token-plan/personal/token-plan-personal-overview). The page calls the Lite and Essential new-user prices limited-time, and it gives no end date for them.

For this preview, that page says Credits use during the promotion is as low as 20% of the standard rate, which it calls 5x usage. Calls from 22:00 to 08:00 (UTC+8) get an additional 60% off, which the page says is 8% of the standard rate[[6]](https://docs.qwencloud.com/token-plan/personal/token-plan-personal-overview). Those hours are 01:00 to 11:00 AEDT. AI.info reports the same 20% and 8% figures[[5]](https://ai.info/news/alibaba-qwen4-max-limited-preview). Neural Brew reports 4% for that overnight window[[4]](https://neuralbrew.ai/en/articles/2026/11/alibaba-qwen4-max-preview-token-plan-november-25/). The Individual page says the Credits for one request depend on the model, token use, thinking mode and tool calls, and it points to the Token Plan usage view for the actual charge. It does not print a standard Credits price for one Qwen4-Max-Preview call, and it says QwenCloud may change the promotion[[6]](https://docs.qwencloud.com/token-plan/personal/token-plan-personal-overview).

The Individual terms limit use to interactive sessions inside programming and agent tools. The examples named on the page are Claude Code, Cursor, Qwen Code, Qoder and OpenClaw. The terms exclude automation scripts, custom application backends and non-interactive batch calls. They also say the only Token Plan region is Singapore, with Global deployment, so prompts and model outputs cross borders[[6]](https://docs.qwencloud.com/token-plan/personal/token-plan-personal-overview). When the monthly quota is used up and no Credit Pack Credits remain, the page says the service pauses until the next subscription month. Unused quota does not carry into the next cycle[[6]](https://docs.qwencloud.com/token-plan/personal/token-plan-personal-overview).

## What the documents leave out

The QwenCloud model page, the 11 November changelog entry and the Alibaba Cloud page give no benchmark scores and no parameter count, and they do not announce an open-weights download[[1]](https://docs.qwencloud.com/developer-guides/getting-started/latest-model)[[2]](https://docs.qwencloud.com/changelog/models)[[3]](https://www.alibabacloud.com/help/zh/model-studio/qwen4-max-preview). Neural Brew reports that the announcement includes no model card and no licensing details, and that open-weights availability, a pay-as-you-go price and any further Qwen4 sizes have not been announced[[4]](https://neuralbrew.ai/en/articles/2026/11/alibaba-qwen4-max-preview-token-plan-november-25/). The model page gives no date for a general release. The date it does publish is the retirement of this preview[[1]](https://docs.qwencloud.com/developer-guides/getting-started/latest-model).

## Why it matters

QwenCloud says this build stays unchanged until 24:00 on 25 November 2026 (UTC+8), 03:00 on 26 November AEDT, and is then retired[[1]](https://docs.qwencloud.com/developer-guides/getting-started/latest-model). Calling it requires a Token Plan. Individual plans on that page start at US$6 a month, with a new-user price of US$3 on Lite, and the page describes a temporary cut in Credits use for the preview[[6]](https://docs.qwencloud.com/token-plan/personal/token-plan-personal-overview). QwenCloud calls the model its next-generation flagship. The model page leaves out a benchmark score, a parameter count and an open-weights release[[1]](https://docs.qwencloud.com/developer-guides/getting-started/latest-model)[[4]](https://neuralbrew.ai/en/articles/2026/11/alibaba-qwen4-max-preview-token-plan-november-25/).
