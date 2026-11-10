---
title: "Cisco and IBM build Anthropic's Claude Mythos into their security products"
seo_title: "Cisco and IBM add Claude Mythos to security tools"
summary: "Cisco is adding Anthropic's Claude Mythos to the AI red teaming in its AI Defense product, announced at Cisco Live in Melbourne, and IBM plans to use it to scan code for unknown vulnerabilities in IBM Concert. Neither gives customers open access to the model itself."
date: 2026-11-10T12:25:00+11:00
category: SI
tags: ["Anthropic", "Claude Mythos", "Cisco", "IBM", "Cybersecurity", "Red Teaming", "Agents"]
image: /news/cisco-ibm-claude-mythos-security.jpg
image_alt: "Cisco and Anthropic logos side by side in white on a black background"
image_credit: "Cisco"
sources:
  - title: "Cisco Unveils Frontier AI Red Teaming and Agent Observability to Secure the Agentic Enterprise (Cisco)"
    url: https://newsroom.cisco.com/c/r/newsroom/en/us/a/y2026/m11/cisco-unveils-frontier-ai-red-teaming-and-agent-observability-to-secure-the-agentic-enterprise.html
  - title: "Cisco AI Defense to Add Anthropic's Claude Mythos for AI Red Teaming (Cisco Blogs)"
    url: https://blogs.cisco.com/ai/cisco-ai-defense-to-add-anthropics-claude-mythos-for-ai-red-teaming
  - title: "IBM plans to bring Anthropic's Claude Mythos cyber reasoning into IBM Concert (IBM)"
    url: https://www.ibm.com/new/announcements/ibm-plans-to-bring-anthropic-s-claude-mythos-cyber-reasoning-into-ibm-concert
  - title: "Anthropic's super bug-finding Mythos model is going into Cisco and IBM products (The Register)"
    url: https://www.theregister.com/ai-and-ml/2026/11/10/anthropics-super-bug-finding-mythos-model-is-going-into-cisco-and-ibm-products/5308616
faq:
  - q: "What is Claude Mythos?"
    a: "Anthropic's model with fewer limits on cybersecurity work, offered only to vetted organisations through controlled programs because it could help attackers exploit software flaws in the wrong hands."
  - q: "What is Cisco doing with it?"
    a: "Adding it to the adaptive red teaming in Cisco AI Defense, where it plans tests and generates attack ideas against a customer's own AI applications and agents."
  - q: "Can Cisco customers prompt Mythos directly?"
    a: "No. Customers work only through AI Defense's structured interface, against targets they have registered and are authorised to test, with each engagement tied to a named operator and logged for audit."
  - q: "What is IBM doing with it?"
    a: "IBM plans to add Mythos-powered code scanning to IBM Concert Protect to find unknown vulnerabilities in customer-selected repositories, check whether they are actually exploitable and generate fixes for developers to approve."
  - q: "When will these be available?"
    a: "Cisco says adaptive red teaming with Claude Mythos is coming soon for select enterprises. IBM plans general availability in early 2027."
  - q: "Does it cost Cisco customers extra?"
    a: "The Register reports Cisco will offer it under customers' existing licences at no additional cost."
---
Anthropic's Claude Mythos, the model it has kept behind vetted-access programs because of its skill at finding and exploiting software flaws, is heading into mainstream enterprise security products. Cisco announced at Cisco Live APJC in Melbourne that it is adding Mythos to AI Defense[[1]](https://newsroom.cisco.com/c/r/newsroom/en/us/a/y2026/m11/cisco-unveils-frontier-ai-red-teaming-and-agent-observability-to-secure-the-agentic-enterprise.html), and IBM said it plans to build Mythos into IBM Concert[[3]](https://www.ibm.com/new/announcements/ibm-plans-to-bring-anthropic-s-claude-mythos-cyber-reasoning-into-ibm-concert). The news follows Anthropic's release of Mythos 5.2 and Fable 5.2 a day earlier[[4]](https://www.theregister.com/ai-and-ml/2026/11/10/anthropics-super-bug-finding-mythos-model-is-going-into-cisco-and-ibm-products/5308616).

## Cisco: red teaming AI agents

AI Defense already runs adaptive red teaming, where security teams build multi-step attacks against their own AI models, applications and agents before they reach production. Mythos will plan the tests and turn the results into attack ideas for each system[[1]](https://newsroom.cisco.com/c/r/newsroom/en/us/a/y2026/m11/cisco-unveils-frontier-ai-red-teaming-and-agent-observability-to-secure-the-agentic-enterprise.html).

The access is tightly fenced. Mythos only works against targets the customer has registered and is authorised to test, cannot scan arbitrary internet infrastructure, and every engagement is authenticated, tied to a named operator, time-bound and recorded for audit. Customers get no open prompt access to the model[[1]](https://newsroom.cisco.com/c/r/newsroom/en/us/a/y2026/m11/cisco-unveils-frontier-ai-red-teaming-and-agent-observability-to-secure-the-agentic-enterprise.html). Cisco calls this an early example of frontier security capabilities being given to defenders under verified, controlled access rather than withheld from everyone[[2]](https://blogs.cisco.com/ai/cisco-ai-defense-to-add-anthropics-claude-mythos-for-ai-red-teaming).

"Enterprises are increasingly building AI agents into their core operations and want to test those agents thoroughly before putting them into production," said Michael Moore, cybersecurity lead at Anthropic[[1]](https://newsroom.cisco.com/c/r/newsroom/en/us/a/y2026/m11/cisco-unveils-frontier-ai-red-teaming-and-agent-observability-to-secure-the-agentic-enterprise.html).

Adaptive red teaming with Mythos is coming soon for select enterprises, with broader availability planned for qualified customers[[2]](https://blogs.cisco.com/ai/cisco-ai-defense-to-add-anthropics-claude-mythos-for-ai-red-teaming). The Register reports it will be offered under existing licences at no extra cost[[4]](https://www.theregister.com/ai-and-ml/2026/11/10/anthropics-super-bug-finding-mythos-model-is-going-into-cisco-and-ibm-products/5308616). Cisco also announced Splunk Tokenomics, which ties AI agent spending to the quality of their work, and new Eval-G1 evaluation models that it says run up to 98% cheaper than a commercial LLM[[1]](https://newsroom.cisco.com/c/r/newsroom/en/us/a/y2026/m11/cisco-unveils-frontier-ai-red-teaming-and-agent-observability-to-secure-the-agentic-enterprise.html).

## IBM: scan, prove, fix

IBM's plan points Mythos at application code. The model would reason across customer-selected repositories to find previously unknown weaknesses, including logic flaws and potential zero-days with no existing signature or CVE[[3]](https://www.ibm.com/new/announcements/ibm-plans-to-bring-anthropic-s-claude-mythos-cyber-reasoning-into-ibm-concert). Findings would flow into Concert Protect alongside traditional scanner results, where its Proof of Exploitability feature checks whether attackers could actually use them, and Concert Protect with Red Hat Lightwell generates fixes that developers review and approve through pull requests[[3]](https://www.ibm.com/new/announcements/ibm-plans-to-bring-anthropic-s-claude-mythos-cyber-reasoning-into-ibm-concert). General availability is planned for early 2027[[3]](https://www.ibm.com/new/announcements/ibm-plans-to-bring-anthropic-s-claude-mythos-cyber-reasoning-into-ibm-concert).

## Why it matters

Anthropic has said there is a long queue of organisations wanting Mythos, and routing it through Cisco and IBM lets far more defenders use it without the model itself being handed out[[4]](https://www.theregister.com/ai-and-ml/2026/11/10/anthropics-super-bug-finding-mythos-model-is-going-into-cisco-and-ibm-products/5308616). That is the pattern to watch: the most dangerous AI capabilities reaching customers as fenced features inside products they already buy, rather than as open model access.
