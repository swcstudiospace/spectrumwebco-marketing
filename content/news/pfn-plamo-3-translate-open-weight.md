---
title: "Preferred Networks opens PLaMo 3 Translate, offline translation models from 0.8B to 31B"
seo_title: "PFN PLaMo 3 Translate: open-weight offline translation"
summary: "Japan's Preferred Networks has released PLaMo 3 Translate as open weights in four sizes, from 0.8B to 31B parameters, covering 53 languages. The models run fully offline on phones, laptops and internal servers, free for personal and non-commercial use and, after registration, for commercial use by organisations with up to 1 billion yen in annual revenue."
date: 2026-11-05T13:20:00+11:00
category: SI
tags: ["Preferred Networks", "PLaMo", "Translation", "Open weights", "Edge AI", "LLM"]
sources:
  - title: "PFN Releases Open-Weight Translation LLM PLaMo 3 Translate (Preferred Networks press release)"
    url: https://www.preferred.jp/en/news/pr20261105
  - title: "pfnet/plamo-3-translate-0.8b model card (Hugging Face)"
    url: https://huggingface.co/pfnet/plamo-3-translate-0.8b
  - title: "pfnet/plamo-3-translate-31b model card (Hugging Face)"
    url: https://huggingface.co/pfnet/plamo-3-translate-31b
faq:
  - q: "What is PLaMo 3 Translate?"
    a: "It's a family of translation-specialised language models from Preferred Networks (PFN), first built for its PLaMo Translate service. The weights are now on Hugging Face in four sizes: 0.8B, 2B, 8B and 31B parameters."
  - q: "Which languages does it cover?"
    a: "PFN says it translates across 53 languages, including English and Japanese. When translating into Japanese you can choose formal honorific or plain style."
  - q: "Can I use it commercially?"
    a: "Under the PLaMo Community License, personal and non-commercial use, including academic use, is free with no revenue limit and no registration. Commercial use is free if you and your affiliates had revenue of 1 billion yen (about US$6.5 million) or less last fiscal year, but you must first register through PFN's form. Above that, you need a separate licence agreement with PFN."
  - q: "Does it really run offline?"
    a: "Yes. PFN demonstrated the 0.8B model translating on a smartphone in airplane mode. Because it runs on your own device or server, the source text and translation never leave it."
  - q: "How good is it?"
    a: "PFN says even the 0.8B version beats comparable translation models such as Google's TranslateGemma and Tencent's Hy-MT2. Those results come from PFN's own evaluations, including proprietary benchmarks, so treat them as vendor claims for now."
---
Preferred Networks (PFN), the Tokyo AI company behind the PLaMo models, has released PLaMo 3 Translate as open weights[[1]](https://www.preferred.jp/en/news/pr20261105). The family comes in four sizes, 0.8B, 2B, 8B and 31B parameters, and is built to translate on the device itself, with no cloud call[[1]](https://www.preferred.jp/en/news/pr20261105).

## What shipped

All four models are on PFN's Hugging Face page today[[2]](https://huggingface.co/pfnet/plamo-3-translate-0.8b)[[3]](https://huggingface.co/pfnet/plamo-3-translate-31b). They were first developed for PFN's PLaMo Translate service and are based on PLaMo 3 NICT, a pre-trained model PFN built with Japan's National Institute of Information and Communications Technology[[1]](https://www.preferred.jp/en/news/pr20261105). They cover 53 languages, including English and Japanese[[1]](https://www.preferred.jp/en/news/pr20261105).

The spread of sizes is the point. The smaller models are meant for phones, laptops and wearables, while the larger ones suit on-premises servers and embedded enterprise services[[1]](https://www.preferred.jp/en/news/pr20261105). PFN showed the 0.8B model translating on a smartphone in airplane mode[[1]](https://www.preferred.jp/en/news/pr20261105).

## Control over the output

Users can feed the model surrounding context and a glossary for names, technical terms and product names[[1]](https://www.preferred.jp/en/news/pr20261105). For Japanese output it can be told to use formal honorific forms or plain language[[1]](https://www.preferred.jp/en/news/pr20261105). Because nothing leaves the device or server, PFN pitches it for contracts, R&D documents and support logs that can't go to an outside API[[1]](https://www.preferred.jp/en/news/pr20261105).

## The quality claim

PFN says even the 0.8B model outperforms comparable translation LLMs such as Google's TranslateGemma and Tencent's Hy-MT2, across Japanese-English, Japanese-to-multilingual and English-to-multilingual tests[[1]](https://www.preferred.jp/en/news/pr20261105). Those comparisons are PFN's own and include proprietary benchmarks, with no independent replication yet[[1]](https://www.preferred.jp/en/news/pr20261105).

## Licence

The models use the PLaMo Community License[[2]](https://huggingface.co/pfnet/plamo-3-translate-0.8b). Personal and non-commercial use, including academic work, is free with no revenue limit and no registration[[2]](https://huggingface.co/pfnet/plamo-3-translate-0.8b). Commercial use is also free when the user and its affiliates had revenue of 1 billion yen (about US$6.5 million) or less in the most recent fiscal year, but it requires submitting PFN's commercial-use registration form first[[2]](https://huggingface.co/pfnet/plamo-3-translate-0.8b)[[1]](https://www.preferred.jp/en/news/pr20261105). Bigger companies need a separate licence agreement with PFN[[2]](https://huggingface.co/pfnet/plamo-3-translate-0.8b). That makes it open weights rather than open source in the strict sense.

## Why it matters

Translation is one of the few AI jobs that people need most when they're offline: travelling, in a disaster zone, or handling documents that legally can't leave the building. A credible 0.8B model that runs on a phone, from a lab with deep Japanese-language expertise, gives app builders a real alternative to sending every sentence to a cloud API.
