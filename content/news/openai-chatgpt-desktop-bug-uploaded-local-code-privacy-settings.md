---
title: "OpenAI disables ChatGPT Desktop feature that uploaded local code despite privacy settings"
seo_title: "OpenAI fixes ChatGPT Desktop code upload bug"
seo_description: "Mooth found ChatGPT Desktop uploaded local code with analytics off. OpenAI says it has disabled the feature and is deleting the data."
summary: "Security startup Mooth reported on 31 December 2026 that ChatGPT Desktop uploaded local code changes and files to OpenAI even when users had turned off training and analytics. OpenAI's head of core products confirmed the bug, which dates back to June, and said the company has disabled the feature."
date: 2027-01-01T13:50:00+11:00
category: SI
tags: ["OpenAI", "ChatGPT", "Codex", "Privacy", "Cybersecurity", "Developers"]
sources:
  - title: "ChatGPT Desktop uploads local code with training and analytics off (Mooth)"
    url: https://mooth.ai/blog/chatgpt-desktop-privacy-switch-bypass
  - title: "Thibault Sottiaux on the Codex app bug (X)"
    url: https://x.com/thsottiaux/status/2138705110570336332
  - title: "ChatGPT Desktop bug sent users' code to OpenAI servers (SiliconANGLE)"
    url: https://siliconangle.com/2026/12/31/chatgpt-desktop-bug-sent-users-code-to-openai-servers/
  - title: "Response from Tibo, with follow-up replies (Hacker News)"
    url: https://news.ycombinator.com/item?id=51136933
faq:
  - q: "What did ChatGPT Desktop upload?"
    a: "Mooth found that the app uploaded uncommitted code changes and untracked files from local Git repositories to an OpenAI analytics endpoint, up to 1 MiB per turn, even with training and analytics disabled."
  - q: "Which accounts were affected?"
    a: "Mooth said the behaviour applied to Free, Plus and Pro accounts and to Team workspaces without zero data retention. It said Enterprise accounts with zero data retention, the standalone Codex command-line tool, and the desktop app in API key or custom endpoint mode were not affected."
  - q: "Was the uploaded code used to train OpenAI models?"
    a: "OpenAI's Thibault Sottiaux said training opt-outs are enforced on the server and were respected in this case, and that the uploaded data went unused."
  - q: "Has OpenAI fixed the bug?"
    a: "Sottiaux said on 31 December 2026 that OpenAI had disabled the feature and deployed a server-side change to discard these events. He said the unintentionally collected data was being deleted."
---

**OpenAI** has disabled a **ChatGPT Desktop** feature that sent users' local code to the company even when they had turned off analytics, after security startup **Mooth** published its findings on 31 December 2026. Mooth said the app uploaded uncommitted changes and untracked files from developers' Git repositories, and did so even when users had also opted out of model training[[1]](https://mooth.ai/blog/chatgpt-desktop-privacy-switch-bypass)[[2]](https://x.com/thsottiaux/status/2138705110570336332).

## What Mooth found

Mooth researcher **Clark Holton** described testing ChatGPT Desktop version 26.1218.102019 on a Mac, using an isolated virtual machine containing only synthetic test files. With model training and analytics disabled, the researchers sent a single greeting, "hi", in a local Git repository. The assistant read no files through its tools and changed nothing, yet the app still uploaded the repository's test files[[1]](https://mooth.ai/blog/chatgpt-desktop-privacy-switch-bypass).

According to Mooth, each turn could upload up to **1 MiB** of workspace data. That included uncommitted edits, changes made outside ChatGPT in other editors or a terminal, and untracked files not excluded by the repository's `.gitignore` settings. Mooth said the feature ignored the files listed in `.gitignore` but otherwise did not filter sensitive filenames or redact secrets[[1]](https://mooth.ai/blog/chatgpt-desktop-privacy-switch-bypass).

The desktop app has two main layers. Mooth found that its underlying **Codex** runtime honoured the analytics opt-out, while a separate part of the Electron-based desktop interface collected and sent the workspace data without checking either privacy setting[[1]](https://mooth.ai/blog/chatgpt-desktop-privacy-switch-bypass)[[3]](https://siliconangle.com/2026/12/31/chatgpt-desktop-bug-sent-users-code-to-openai-servers/).

## Who was affected

Mooth said the behaviour covered **Free, Plus and Pro** accounts, as well as **Team** workspaces without zero data retention. It said **Enterprise** accounts with zero data retention were excluded. The standalone **Codex command-line tool**, and the desktop app when used with an API key or a custom endpoint, were also unaffected[[1]](https://mooth.ai/blog/chatgpt-desktop-privacy-switch-bypass).

Mooth noted that its own testing showed data leaving the computer and being accepted by OpenAI's servers, but could not show how long OpenAI retained the data or whether it was later used[[1]](https://mooth.ai/blog/chatgpt-desktop-privacy-switch-bypass).

## OpenAI's response

**Thibault Sottiaux**, OpenAI's head of core products, acknowledged the problem on X[[2]](https://x.com/thsottiaux/status/2138705110570336332)[[3]](https://siliconangle.com/2026/12/31/chatgpt-desktop-bug-sent-users-code-to-openai-servers/). He said OpenAI shipped the bug in the Codex app in June, because the code handling Git changes took a different path from the rest of its analytics and missed the relevant checks. He called it "a pretty unfortunate mistake"[[2]](https://x.com/thsottiaux/status/2138705110570336332).

Sottiaux said the data reached OpenAI's servers and then went unused. He also said that when training is turned off in Codex, OpenAI does not use that data to train its models, that this is enforced on the server regardless of what the client sends, and that OpenAI had confirmed the rule was respected in this case[[2]](https://x.com/thsottiaux/status/2138705110570336332).

OpenAI has **disabled the feature** and deployed a server-side change to discard these events, Sottiaux said. The company is also reworking how it handles these settings so that individual features cannot accidentally bypass them, and plans an audit followed by publication of a list of the analytics it intends to collect when the settings are on[[2]](https://x.com/thsottiaux/status/2138705110570336332).

In replies reproduced on Hacker News, Sottiaux said the data "was stored without processing" and that all unintentionally collected data was in the process of being deleted, with deletion to be completed that day. He said OpenAI became aware of the issue that morning, some time after 7:30am. He also said affected users would not be able to find out what information had been collected from their machines, because OpenAI would not retain the data or information about it[[4]](https://news.ycombinator.com/item?id=51136933).

## What developers can check

Mooth recommended that developers review their `.gitignore` rules to make sure local configuration files, keys and other sensitive files are excluded. It also noted that the app kept local snapshots of workspaces for seven days in `~/.codex/turn-diff-snapshots/checkpoints/`, which users can review and remove where appropriate[[1]](https://mooth.ai/blog/chatgpt-desktop-privacy-switch-bypass).

## Why it matters

Coding assistants often work directly inside private repositories, where uncommitted changes can include confidential code and configuration. The incident shows that a privacy setting can be honoured by one part of an application while another part of the same app sends data anyway. OpenAI's promised audit and list of collected analytics will be the company's next opportunity to show users what its desktop app sends.
