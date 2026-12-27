---
title: "Google adds cryptanalysis safeguards to Gemini Carbon and Neon"
seo_title: "Google adds cryptanalysis guardrails to Gemini"
summary: "Google DeepMind has started rolling out safeguards on its latest Gemini models, Carbon and Neon, to stop them being used to break widely used cryptography. It is also tightening its Generative AI Prohibited Use Policy, while keeping post-quantum migration and defensive work allowed."
date: 2026-12-28T08:00:00+11:00
category: SI
tags: ["Google DeepMind", "Gemini", "Cryptography", "Post-quantum cryptography", "AI safety", "Cybersecurity"]
sources:
  - title: "Dedicated cryptanalysis safeguards for Gemini (Google DeepMind)"
    url: https://deepmind.google/blog/dedicated-cryptanalysis-safeguards-for-gemini/
  - title: "Google says it's adding guardrails to prevent Gemini from weakening cryptography (TechCrunch)"
    url: https://techcrunch.com/2026/12/27/google-says-its-adding-guardrails-to-prevent-gemini-from-weakening-cryptography/
faq:
  - q: "What has Google changed in Gemini?"
    a: "Google DeepMind says it has started rolling out safeguards on its latest Gemini models, currently Carbon and Neon, meant to stop them being used to break widely used cryptographic schemes, weaken the hardness assumptions behind cryptography, or narrow gaps between complexity classes in ways that affect cryptography."
  - q: "Can developers still use Gemini for security work?"
    a: "Yes. Google says defenders can still use Gemini to port code to post-quantum cryptography, secure software with cryptographic libraries, run security reviews and carry out defensive operations. Textbook study of cryptography and help with mathematical proofs also remain supported."
  - q: "Why is Google doing this now?"
    a: "Google points to recent progress in AI-assisted cryptanalysis and a 2 December advisory from the NSA, CISA and the Office of the National Cyber Director urging a faster move to post-quantum encryption. It says the change follows discussions with defenders and the US government."
---

**Google DeepMind** has started rolling out new safeguards on its latest **Gemini** models, presently **Carbon** and **Neon**, intended to stop them being used to break widely used cryptographic schemes. Google says the guardrails also target attempts to weaken the hardness assumptions underlying cryptography, or to reduce the gap between computational complexity classes in ways that impact cryptography[[1]](https://deepmind.google/blog/dedicated-cryptanalysis-safeguards-for-gemini/).

## A policy change as well as a model change

Alongside the model safeguards, Google says it will update its **Generative AI Prohibited Use Policy** to make it "even more explicit" that using its models to reduce the security of widely used cryptography is prohibited. It frames this as consistent with its existing restrictions on cyberattacks and chemical, biological, radiological or nuclear (CBRN) misuse[[1]](https://deepmind.google/blog/dedicated-cryptanalysis-safeguards-for-gemini/).

The company says the decision follows "extensive discussions with defenders and engagement with the U.S. government"[[1]](https://deepmind.google/blog/dedicated-cryptanalysis-safeguards-for-gemini/).

## Why now

Google says recent progress in cryptanalysis shows some widespread cryptographic schemes are not as secure as previously thought against an attacker using AI or a quantum computer, and that AI is rapidly accelerating that risk[[1]](https://deepmind.google/blog/dedicated-cryptanalysis-safeguards-for-gemini/).

It points to a **2 December advisory** from the National Security Agency, the Cybersecurity and Infrastructure Security Agency and the Office of the National Cyber Director urging a faster migration to post-quantum encryption. Google says it joined eight other AI labs and internet companies in pledging to support that transition[[1]](https://deepmind.google/blog/dedicated-cryptanalysis-safeguards-for-gemini/). TechCrunch lists those signatories as Amazon, Anthropic, Apple, Cloudflare, Google, Meta, Microsoft, OpenAI and Oracle, and notes that Anthropic and OpenAI had said they found weaknesses in some internet cryptography that "aren't an immediate threat to the public"[[2]](https://techcrunch.com/2026/12/27/google-says-its-adding-guardrails-to-prevent-gemini-from-weakening-cryptography/).

## What still works

Google says it expects the guardrails to affect "a limited number of very specific requests". Defenders can still use Gemini to port code to post-quantum cryptography, secure software with cryptographic libraries, run security reviews, rewrite systems for stronger security and carry out defensive security operations[[1]](https://deepmind.google/blog/dedicated-cryptanalysis-safeguards-for-gemini/).

For academic users, Gemini will keep supporting educational and textbook study of cryptography and cryptanalysis algorithms, and will continue helping to generate and check mathematical proofs. Google cites its work formally verifying the Signal protocol with AlphaProof Code as an example[[1]](https://deepmind.google/blog/dedicated-cryptanalysis-safeguards-for-gemini/).

The company concedes that AI guardrails for dual-use work such as cryptanalysis can occasionally cause unnecessary refusals, and says it is refining the safeguards to reduce false positives[[1]](https://deepmind.google/blog/dedicated-cryptanalysis-safeguards-for-gemini/). TechCrunch notes that restricting model capabilities in the name of safety has drawn criticism before, citing the reaction to Anthropic's limits on using Claude for AI research[[2]](https://techcrunch.com/2026/12/27/google-says-its-adding-guardrails-to-prevent-gemini-from-weakening-cryptography/).
