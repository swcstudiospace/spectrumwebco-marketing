---
title: "OpenAI's GPT-Rosalind-6 brings its flagship GPT-6 Astra to vetted biology labs, with fewer refusals"
seo_title: "GPT-Rosalind-6: OpenAI's trusted-access biology model explained"
summary: "OpenAI's GPT-Rosalind-6 is a life sciences deployment of GPT-6 Astra's weights, offered only to vetted scientists, institutes, companies and governments. It answers more dual-use biology questions than public models, and OpenAI says it beats GPT-Rosalind-5.5 on medicinal chemistry, genomics and applied research benchmarks."
date: 2026-11-03T18:40:00+11:00
category: SI
tags: ["OpenAI", "GPT-Rosalind-6", "GPT-6 Astra", "Life sciences", "AI safety", "Biosecurity"]
sources:
  - title: "GPT-Rosalind-6 System Card Addendum (OpenAI Deployment Safety Hub)"
    url: https://deploymentsafety.openai.com/gpt-rosalind-6
  - title: "GPT-Rosalind-6 System Card Addendum, PDF (OpenAI)"
    url: https://deploymentsafety.openai.com/gpt-rosalind-6/gpt-rosalind-6.pdf
  - title: "GPT-Rosalind-6 biological and chemical evaluations and safeguards (OpenAI Deployment Safety Hub)"
    url: https://deploymentsafety.openai.com/gpt-rosalind-6/biological-and-chemical
  - title: "OpenAI publishes GPT-Rosalind-6 system card; model shares GPT-6 Astra weights and is trusted-access only (New Runtime)"
    url: https://newruntime.com/posts/openai-publishes-gpt-rosalind-6-system-card-model-598f84/
faq:
  - q: "What is GPT-Rosalind-6?"
    a: "A frontier reasoning model for biology, drug discovery and translational medicine, offered as GPT-Rosalind-6 Research to qualified scientists, research institutes, companies and government partners. It uses the same weights as GPT-6 Astra, OpenAI's flagship reasoning model."
  - q: "Is it a separately trained biology model?"
    a: "No. OpenAI says it added no training data and did no extra post-training for this release. What changes is the deployment: fewer refusals on dual-use biology questions, plus tighter access, monitoring and contractual controls."
  - q: "How much better is it than GPT-Rosalind-5.5?"
    a: "At the highest reasoning budget OpenAI tested, it scored 49.6% versus 28.9% on MedChemBench v7, 37.7% versus 16.7% single-attempt success on GeneBench Pro v13, and 61.3% versus 44.0% on LifeSciBench Gold. These are OpenAI's own results."
  - q: "Who can use it?"
    a: "Only approved customers. OpenAI reviews each applicant's mission, use case, governance and security controls, runs business verification for non-government applicants, and keeps a separate pathway for government biosecurity and public-health work. Customers must also have qualified humans review outputs before they inform experiments, publications or consequential decisions."
  - q: "How risky does OpenAI rate it?"
    a: "OpenAI treats it as High capability in biology and chemistry, below Critical, and says none of its four Critical-level biological design evaluations hit their thresholds. It inherits GPT-6 Astra's Critical rating in cybersecurity and below-High rating in AI self-improvement."
---
OpenAI has published a system card addendum for GPT-Rosalind-6, a reasoning model for biology, drug discovery and translational medicine that it offers only to vetted organisations through a trusted-access program[[1]](https://deploymentsafety.openai.com/gpt-rosalind-6).

## Same weights, different rules

GPT-Rosalind-6 isn't a new model under the hood. It uses the same weights as GPT-6 Astra, OpenAI's flagship reasoning model, and OpenAI says it added no training data and did no further post-training for the release[[2]](https://deploymentsafety.openai.com/gpt-rosalind-6/gpt-rosalind-6.pdf).

The difference is how it behaves and who gets it. Rosalind refuses fewer dual-use biology questions than generally available ChatGPT models, so it can help with legitimate research that GPT-6 Astra might decline in general access. It still refuses requests that would meaningfully help with biological weapons, and keeps refusals on other safety topics[[3]](https://deploymentsafety.openai.com/gpt-rosalind-6/biological-and-chemical).

## The benchmark gains

OpenAI compared the model with its predecessor, GPT-Rosalind-5.5, on three life sciences benchmarks using the same problem sets, reporting results at the highest reasoning budget it tested[[3]](https://deploymentsafety.openai.com/gpt-rosalind-6/biological-and-chemical):

- **MedChemBench v7** (medicinal chemistry, 99 problems): 49.6% mean rubric score, up from 28.9%.
- **GeneBench Pro v13** (genomics and quantitative biology, 129 problems): 37.7% single-attempt success, up from 16.7%. OpenAI notes this run used a benchmark-specific configuration that differs from production.
- **LifeSciBench Gold** (tasks from practising life scientists, 94 problems after six were excluded): 61.3%, up from 44.0%.

## How OpenAI rates the risk

Under its Preparedness Framework, OpenAI treats GPT-Rosalind-6 as High capability in the biological and chemical domain, below Critical. After adjusting for refusals, it exceeded the indicative High thresholds on three of four wet-lab knowledge and troubleshooting evaluations, while none of the four Critical-level tests of biological design, such as protein function and virus cell-entry prediction, met their thresholds[[3]](https://deploymentsafety.openai.com/gpt-rosalind-6/biological-and-chemical).

For other risk areas it relies on GPT-6 Astra's assessments, so Rosalind is treated as Critical in cybersecurity and below High in AI self-improvement. It keeps Astra's real-time cyber blocking and adds a more conservative cyber refusal boundary[[1]](https://deploymentsafety.openai.com/gpt-rosalind-6).

## Who gets access

Access follows the rules already used for GPT-Rosalind-5.5, and OpenAI says this release doesn't broaden eligibility. It reviews whether applicants have a legitimate life sciences mission, a credible use case, sound governance and the ability to control access. Non-government applicants also go through business verification and compliance screening, and there's a separate pathway for government biosecurity, public-health and biodefence work[[3]](https://deploymentsafety.openai.com/gpt-rosalind-6/biological-and-chemical).

Approved customers must limit use to authorised staff with least-privilege controls, and have qualified people review model outputs before they inform experiments, publications or other consequential decisions. OpenAI says it can restrict or revoke access for misuse and is repeating a biosecurity red-teaming exercise on the new model now that it's deployed[[3]](https://deploymentsafety.openai.com/gpt-rosalind-6/biological-and-chemical).

## The caveats

Every number here comes from OpenAI's own system card, with no independent replication. The document doesn't cover pricing, approval timelines or how many organisations will qualify[[4]](https://newruntime.com/posts/openai-publishes-gpt-rosalind-6-system-card-model-598f84/).

## Why it matters

Rosalind shows where frontier labs are heading with sensitive domains: instead of training a separate specialist model, OpenAI ships the same flagship weights with a looser refusal policy behind a gate of vetting, monitoring and contracts. For biotech and pharma teams, the model's capability now comes bundled with a compliance process, and getting through that process becomes part of adopting it.
