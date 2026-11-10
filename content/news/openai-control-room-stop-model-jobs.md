---
title: "OpenAI's Control Room can halt any research model job within 35 seconds"
seo_title: "OpenAI Control Room stops research AI jobs in 35s"
summary: "OpenAI has deployed Control Room, a central system that tracks every research inference workload and can stop a job's model output within 35 seconds. The check sits in the inference engines rather than researchers' code, and the system fails closed if it goes down."
date: 2026-11-10T13:20:00+11:00
category: SI
tags: ["OpenAI", "AI Safety", "Control Room", "Inference", "Alignment", "Agents"]
image: /news/openai-control-room-stop-model-jobs.jpg
image_alt: "The words Control Room in black on a light grid of connected lines and coloured diamonds"
image_credit: "OpenAI"
sources:
  - title: "Control Room: A central system to track and stop model workloads across our research infrastructure (OpenAI)"
    url: https://openai.com/index/control-room
faq:
  - q: "What is Control Room?"
    a: "A central OpenAI service that tracks model workloads across its research infrastructure, such as reinforcement learning runs, evaluations and data processing jobs, and can stop them quickly when safety or security concerns arise."
  - q: "How does it stop a job?"
    a: "Every job registers for a job ID and passes it with each inference request. The inference engine asks Control Room for permission before serving the request, and once a job is marked stopped, the engine refuses to produce any more output for it."
  - q: "How fast is it?"
    a: "OpenAI says the maximum delay between a stop instruction and the job being unable to progress is 35 seconds, caused by a caching layer for authorisation. It is working to bring that to zero."
  - q: "What happens if Control Room itself fails?"
    a: "It fails closed. If the service goes down, through error, being disabled or tampering, every inference request is denied until it recovers. That is live for all frontier model research workloads and finishing rollout across the rest over the next few days."
  - q: "Does it cover ChatGPT and the API?"
    a: "No. It is deployed across research infrastructure. OpenAI says its external model-serving stack is already more centralised and can be taken down quickly if needed."
---
OpenAI has built and deployed Control Room, a central system that tracks every model workload across its research infrastructure and can stop one in its tracks when safety or security concerns come up[[1]](https://openai.com/index/control-room). It works alongside OpenAI's misalignment monitoring and halts a job's model output within 35 seconds of a decision to intervene[[1]](https://openai.com/index/control-room).

## How it works

Every research workload that does agentic inference must be tied to an approved safety case. When a job starts, it asks Control Room for a job ID, then attaches that ID to each request it sends to an inference engine. Before serving any request, the engine checks with Control Room whether the job is still allowed to run. Once a person or monitoring system marks the job as stopped, the next check is denied and the engine refuses to produce more output, even though the job's own process may keep running[[1]](https://openai.com/index/control-room).

OpenAI deliberately put the check in the inference layer rather than in researchers' code. Workload code changes constantly and is spread across many teams, while there are only a small number of inference code paths across OpenAI research, so every model call can be forced through the same gate. The company also runs continual automated sweeps to catch anyone launching an engine with Control Room missing or disabled, by accident or on purpose[[1]](https://openai.com/index/control-room).

## Monitors that can pull the plug

All of OpenAI's frontier reinforcement learning jobs run with a monitor, a second model that watches everything the model being trained does and raises an alert if something looks wrong. Depending on severity, the monitoring system can tell Control Room to stop the job itself, and from then on any request from that job to any model on any engine is refused[[1]](https://openai.com/index/control-room).

The 35-second ceiling comes from a caching layer needed to handle the volume of authorisation checks, and OpenAI says it is working to cut it to zero. The system also fails closed: if Control Room goes down for any reason, including tampering by a bad actor, all inference requests are denied until it recovers. Fail-closed is live for all frontier model research and will reach the remaining research workloads over the next few days[[1]](https://openai.com/index/control-room).

## Why it matters

As labs hand more of their own research to agentic models, the ability to stop a misbehaving run quickly becomes basic infrastructure rather than an afterthought. Control Room covers research systems only; OpenAI says its customer-facing serving stack is already centralised enough to take deployments down fast[[1]](https://openai.com/index/control-room). Publishing the design gives other labs a concrete pattern to copy: put the off switch where every model call has to pass, not where researchers have to remember to call it.
