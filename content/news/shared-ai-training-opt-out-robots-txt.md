---
title: "Google, Microsoft, OpenAI and Anthropic back one robots.txt line to opt out of AI training"
seo_title: "One robots.txt line to opt out of AI training at 4 labs"
summary: "Google, Microsoft and OpenAI said on 30 October they will honour a shared robots.txt policy token, __usage_ai-training, that lets a site state one AI training preference for every participating provider, and the Anthropic engineer who wrote the IETF draft says Anthropic has started implementing it. Microsoft starts on 1 February 2027, Google targets 2027, and OpenAI says the coming months."
date: 2026-11-02T12:15:00+11:00
category: SI
tags: ["OpenAI", "Google", "Microsoft", "Anthropic", "robots.txt", "IETF", "AI training", "Publishers"]
sources:
  - title: "Making it easier for websites to express AI training preferences (OpenAI)"
    url: https://openai.com/index/helping-websites-express-ai-training-preferences/
  - title: "Supporting a shared AI training control for websites (Google Search Central Blog)"
    url: https://developers.google.com/search/blog/2026/10/ai-training-control
  - title: "Your content, your choice: clearer preferences for training and grounding (Microsoft Bing Blog)"
    url: https://blogs.bing.com/search/2026/10/your-content-your-choice-clearer-preferences-for-training-and-grounding/
  - title: "draft-kelley-aipref-training-preference-signal (IETF Datatracker)"
    url: https://datatracker.ietf.org/doc/draft-kelley-aipref-training-preference-signal/
  - title: "Google, Microsoft, OpenAI and Anthropic back one AI training opt-out (PPC Land)"
    url: https://ppc.land/google-microsoft-openai-and-anthropic-back-one-ai-training-opt-out/
faq:
  - q: "What do I put in robots.txt to opt out of AI training?"
    a: "A normal robots.txt group whose User-Agent line names the policy token __usage_ai-training. The draft's example is 'User-Agent: __usage_ai-training', 'Disallow: /', 'Allow: /press-kit/', which states a preference against AI training everywhere except /press-kit/. Path matching follows the existing Robots Exclusion Protocol, RFC 9309."
  - q: "Does my existing 'User-agent: *' block count?"
    a: "No. The draft says wildcard groups must not be read as matching the policy token, so a file that never names __usage_ai-training expresses no training preference at all under this mechanism."
  - q: "When do the companies start honouring it?"
    a: "Microsoft says it will honour the new preferences as it crawls from 1 February 2027. Google says it aims to support the control in 2027. OpenAI says it aims to implement the signal in the coming months. Anthropic's Kevin Kelley, the draft's author, told the IETF working group that Anthropic has already started implementing support, without giving a date."
  - q: "Will opting out hurt my search rankings?"
    a: "Microsoft says the preferences don't change eligibility for Bing search results, and Google says Google-Extended doesn't affect inclusion in Google Search. At Google, though, a shared-token opt-out is treated as a Google-Extended disallow, and Google says only sites that allow Google-Extended can appear via grounding in Gemini Apps."
  - q: "Is this an official internet standard?"
    a: "Not yet. It is an individual Internet-Draft, which the IETF says is not endorsed and has no formal standing in the standards process. Version 00 is dated 30 October 2026 and expires on 3 May 2027 unless revised."
---
Google, Microsoft and OpenAI each said on 30 October that they will honour one shared robots.txt signal that lets a website state its preference about generative AI training for every participating provider at once[[1]](https://openai.com/index/helping-websites-express-ai-training-preferences/)[[2]](https://developers.google.com/search/blog/2026/10/ai-training-control)[[3]](https://blogs.bing.com/search/2026/10/your-content-your-choice-clearer-preferences-for-training-and-grounding/). The mechanism comes from an Internet-Draft written by Anthropic's Kevin Kelley, who told the IETF's AI Preferences (AIPREF) working group the same day that Anthropic has already started implementing support[[4]](https://datatracker.ietf.org/doc/draft-kelley-aipref-training-preference-signal/)[[5]](https://ppc.land/google-microsoft-openai-and-anthropic-back-one-ai-training-opt-out/).

## One token instead of a list of crawlers

Until now, opting out meant writing separate rules for each AI company's crawler or control. OpenAI says operators had to "identify individual crawlers and maintain separate rules for each and every provider"[[1]](https://openai.com/index/helping-websites-express-ai-training-preferences/), and Google says site owners will no longer be managing separate instructions for every AI developer[[2]](https://developers.google.com/search/blog/2026/10/ai-training-control).

The draft adds no new syntax. A site writes an ordinary robots.txt group whose User-Agent line names a policy token, `__usage_ai-training`, and uses Disallow and Allow to state a preference against or in favour of training on each path[[5]](https://ppc.land/google-microsoft-openai-and-anthropic-back-one-ai-training-opt-out/). The draft's own example opts a whole site out except `/press-kit/`[[5]](https://ppc.land/google-microsoft-openai-and-anthropic-back-one-ai-training-opt-out/). Two details matter: a `User-agent: *` group does not count as a training preference, and the token states how content may be used, not whether a crawler may fetch it[[5]](https://ppc.land/google-microsoft-openai-and-anthropic-back-one-ai-training-opt-out/).

## Different dates, different side effects

Microsoft is the only company with a firm date. It will honour the new preferences as it crawls from 1 February 2027, adds a page-level training override and a separate page-level grounding preference, and is retiring `NoArchive` and `NoCache` as its AI controls[[3]](https://blogs.bing.com/search/2026/10/your-content-your-choice-clearer-preferences-for-training-and-grounding/). A new `DisallowExtended` grounding value keeps content in Microsoft's own AI experiences such as Copilot while excluding grounding services Microsoft sells to third parties[[3]](https://blogs.bing.com/search/2026/10/your-content-your-choice-clearer-preferences-for-training-and-grounding/). Microsoft also says plainly that neither choice guarantees inclusion, traffic or payment[[3]](https://blogs.bing.com/search/2026/10/your-content-your-choice-clearer-preferences-for-training-and-grounding/).

Google aims to support the control in 2027 and will treat a shared-token opt-out as if the site had disallowed Google-Extended, unless Google-Extended is set explicitly[[2]](https://developers.google.com/search/blog/2026/10/ai-training-control). That has a knock-on effect: Google says sites that allow Google-Extended are eligible to appear via grounding in Gemini Apps, so a blanket opt-out at Google also reaches Gemini answers, not just training[[2]](https://developers.google.com/search/blog/2026/10/ai-training-control)[[5]](https://ppc.land/google-microsoft-openai-and-anthropic-back-one-ai-training-opt-out/).

OpenAI says it aims to implement the signal "in the coming months", that its existing crawler controls stay in place, and that it encourages other providers to honour it[[1]](https://openai.com/index/helping-websites-express-ai-training-preferences/).

## Still a draft

The IETF Datatracker lists the document as an individual submission that is not endorsed by the IETF and has no formal standing in its standards process[[4]](https://datatracker.ietf.org/doc/draft-kelley-aipref-training-preference-signal/). Version 00 expires on 3 May 2027 unless revised[[5]](https://ppc.land/google-microsoft-openai-and-anthropic-back-one-ai-training-opt-out/). Meta, Amazon and Apple are not among the companies that committed to read it[[5]](https://ppc.land/google-microsoft-openai-and-anthropic-back-one-ai-training-opt-out/).

## Why it matters

For publishers this turns a growing, vendor-by-vendor robots.txt list into one line, and for the first time the biggest consumers of web text have committed to read the same one. The catch is that "training" and "being cited in AI answers" are handled differently at each company: Microsoft splits them, while Google ties a shared opt-out to Gemini grounding. Anyone who wants to stay visible in AI answers but out of training sets should read each provider's rules before adding the token.
