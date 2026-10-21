---
title: "Asymptote Labs raises a US$5.5M seed for Beacon agent telemetry"
summary: "Asymptote Labs says it has raised an oversubscribed US$5.5 million seed round, led by Tower Research Ventures, for Beacon, an open-source layer that records what AI agents do. Tower confirms it led the round. Neither post names a valuation or a customer."
date: 2026-10-21T17:11:00+11:00
category: SI
tags: ["Asymptote Labs", "Beacon", "Agents", "Open source", "Security", "Funding"]
sources:
  - title: "Asymptote Labs Raises $5.5M to Build Runtime Infrastructure for AI Agents (Asymptote Labs)"
    url: https://www.asymptotelabs.ai/blog/asymptote-labs-raises-5-5m-seed-round
  - title: "Asymptote Labs: The System of Record for Agentic Work (Tower Research Ventures)"
    url: https://tower-research.com/asymptote-labs-the-system-of-record-for-agentic-work/
  - title: "agent-beacon repository (GitHub)"
    url: https://github.com/Asymptote-Labs/agent-beacon
  - title: "Asymptote-Labs/agent-beacon repository metadata (GitHub API)"
    url: https://api.github.com/repos/Asymptote-Labs/agent-beacon
faq:
  - q: "What is Beacon?"
    a: "Beacon is Asymptote Labs' open-source project for recording AI agent activity. The company says it captures sessions across Claude Code, Codex, Cursor and more than 20 other harnesses, and normalises them into one data model that extends OpenTelemetry. The public README describes it as a memory layer that keeps workflows, corrections and debugging patterns so a later agent can reuse them."
  - q: "How much did Asymptote Labs raise, and who invested?"
    a: "Asymptote says the round is an oversubscribed US$5.5 million seed, announced on 20 October 2026, led by Tower Research Ventures, the venture arm of Tower Research Capital. Lytical Ventures, 1984 Ventures and South Park Commons took part. Tower also describes further backers as security and engineering leaders associated with companies including Cursor, Vercel, Doppel and Microsoft. Asymptote names Doppel co-founders Kevin Tian and Rahul Madduluri and Socket founder Feross Aboukhadijeh among the angels. Neither post states a valuation."
  - q: "What does the enterprise product claim to do?"
    a: "Asymptote says the paid platform, built on Beacon, intercepts live agent activity and applies policy checks at the prompt and at the tool call. It says a detection library covers data leakage, insider threats, AI supply-chain risk and inefficient workflows. Tower says the platform adds managed detections, search and retention, links each action to the actor behind it, and can put an extra check in front of a sensitive step such as deleting production data. Those posts do not publish a coverage list or a measured block rate."
  - q: "Is the code open source?"
    a: "Yes. The repository github.com/Asymptote-Labs/agent-beacon was created on 12 May 2026. GitHub reports its licence as MIT, and the LICENSE file in the repository is the MIT text, copyright 2026 Asymptote Labs. On 21 October 2026 the GitHub API listed 2,248 stars. Asymptote says stars grew more than 460% in September and that the project reached No. 3 on GitHub's global trending list. That September figure is the company's, and this story did not reconstruct it."
  - q: "Who founded the company, and who is using Beacon?"
    a: "Co-founders Justin D'Souza, the chief executive, and Shukan Shah were early engineers at Doppel, a company that defends against social engineering. Asymptote says D'Souza scaled Doppel's detection from 1 million to more than 1 billion domains a day, that Shah led security-operations automation, and that the team includes people with Trail of Bits experience. It says security teams already use Beacon and the enterprise platform in production, including at regulated companies, but it names none of them. Tower says its own security team is evaluating Beacon on the firm's endpoints."
---
Asymptote Labs says it has raised an oversubscribed US$5.5 million seed round led by Tower Research Ventures for Beacon, which it calls an MIT-licensed, open-source telemetry layer for AI agents[[1]](https://www.asymptotelabs.ai/blog/asymptote-labs-raises-5-5m-seed-round). Both posts are dated 20 October 2026[[1]](https://www.asymptotelabs.ai/blog/asymptote-labs-raises-5-5m-seed-round)[[2]](https://tower-research.com/asymptote-labs-the-system-of-record-for-agentic-work/). Tower confirms that it led the seed round, with South Park Commons, Lytical Ventures and 1984 Ventures alongside[[2]](https://tower-research.com/asymptote-labs-the-system-of-record-for-agentic-work/). Asymptote says the money will go to engineering, product development, hiring and go-to-market[[1]](https://www.asymptotelabs.ai/blog/asymptote-labs-raises-5-5m-seed-round). Neither announcement states a valuation.

## What Beacon records

Asymptote says Beacon captures agent activity across Claude Code, Codex, Cursor and more than 20 other harnesses, then normalises it into a common runtime data model that extends OpenTelemetry, with the organisation keeping ownership of the data[[1]](https://www.asymptotelabs.ai/blog/asymptote-labs-raises-5-5m-seed-round). It also says learnings from earlier coding sessions carry forward after a session ends[[1]](https://www.asymptotelabs.ai/blog/asymptote-labs-raises-5-5m-seed-round).

Tower describes the open-source project as Agent Beacon, a runtime data layer that also covers browser chat, cloud agents and agent SDKs[[2]](https://tower-research.com/asymptote-labs-the-system-of-record-for-agentic-work/). It says one record can hold prompts, tool calls, commands, file edits, approvals and token use, and that companies can stream that telemetry into Splunk, Datadog or CrowdStrike[[2]](https://tower-research.com/asymptote-labs-the-system-of-record-for-agentic-work/).

The public README frames the same repository as memory. It says Beacon captures session history across Claude Code, Cursor, Codex, OpenCode and more than 20 other harnesses, and turns workflows, corrections and debugging patterns into knowledge later agents can reuse[[3]](https://github.com/Asymptote-Labs/agent-beacon). GitHub's API lists the repository as created on 12 May 2026, reports the licence as MIT, and showed 2,248 stars on 21 October 2026[[4]](https://api.github.com/repos/Asymptote-Labs/agent-beacon). The LICENSE file in the repository is the MIT licence text, copyright 2026 Asymptote Labs[[3]](https://github.com/Asymptote-Labs/agent-beacon). That creation date matches Asymptote's statement that Beacon launched in May 2026[[1]](https://www.asymptotelabs.ai/blog/asymptote-labs-raises-5-5m-seed-round). Asymptote also says GitHub stars grew more than 460% in September and that the project reached No. 3 on GitHub's global trending repositories[[1]](https://www.asymptotelabs.ai/blog/asymptote-labs-raises-5-5m-seed-round). The September growth figure is the company's. This story did not reconstruct it.

"AI agents are becoming a new operating layer inside every company, but the infrastructure to understand and control them hasn't caught up," co-founder and chief executive Justin D'Souza said[[1]](https://www.asymptotelabs.ai/blog/asymptote-labs-raises-5-5m-seed-round).

## The paid control plane

Asymptote says its enterprise platform, built on Beacon, intercepts live agent activity and enforces policy at the prompt and at the tool, steering agents away from unsafe behaviour and blocking risky actions before they occur[[1]](https://www.asymptotelabs.ai/blog/asymptote-labs-raises-5-5m-seed-round). It says a detection library surfaces findings within minutes of deployment, covering data leakage, insider threats, AI supply-chain risk and inefficient workflows[[1]](https://www.asymptotelabs.ai/blog/asymptote-labs-raises-5-5m-seed-round).

Tower calls the commercial product a control plane on that record: managed detections, search and retention, every action tied to the actor behind it, and extra checks in front of sensitive steps such as an agent deleting production data[[2]](https://tower-research.com/asymptote-labs-the-system-of-record-for-agentic-work/). Jared Young, director of venture capital at Tower Research Ventures, said the firm's security team is "putting Beacon through its paces on our own endpoints"[[1]](https://www.asymptotelabs.ai/blog/asymptote-labs-raises-5-5m-seed-round).

## Who is behind it

D'Souza and co-founder Shukan Shah were early engineers at Doppel, which defends against social engineering[[1]](https://www.asymptotelabs.ai/blog/asymptote-labs-raises-5-5m-seed-round). Asymptote says D'Souza scaled Doppel's real-time detection from 1 million to more than 1 billion domains a day, and that Shah led security-operations automation and agentic threat hunting[[1]](https://www.asymptotelabs.ai/blog/asymptote-labs-raises-5-5m-seed-round). Tower says the two have built together for more than seven years, and that the team includes security research talent from Trail of Bits[[2]](https://tower-research.com/asymptote-labs-the-system-of-record-for-agentic-work/). After Doppel they joined the South Park Commons Founder Fellowship[[1]](https://www.asymptotelabs.ai/blog/asymptote-labs-raises-5-5m-seed-round).

Named angel backers include Doppel co-founders Kevin Tian and Rahul Madduluri and Socket founder Feross Aboukhadijeh[[1]](https://www.asymptotelabs.ai/blog/asymptote-labs-raises-5-5m-seed-round). Tower also refers to further participants as "a group of security and engineering leaders from the likes of Cursor, Vercel, Doppel, Microsoft, and more"[[2]](https://tower-research.com/asymptote-labs-the-system-of-record-for-agentic-work/). Those words refer to individual leaders associated with those companies.

Asymptote says it is headquartered in New York and SOC 2 Type II compliant[[1]](https://www.asymptotelabs.ai/blog/asymptote-labs-raises-5-5m-seed-round). The code is public at github.com/Asymptote-Labs/agent-beacon, and the company points enterprises to asymptotelabs.ai/contact[[1]](https://www.asymptotelabs.ai/blog/asymptote-labs-raises-5-5m-seed-round).

## What the posts leave out

Asymptote says security teams, including at regulated enterprises, already run Beacon and the enterprise platform in production[[1]](https://www.asymptotelabs.ai/blog/asymptote-labs-raises-5-5m-seed-round). It does not name them. Young's comment describes an evaluation on Tower's own endpoints[[1]](https://www.asymptotelabs.ai/blog/asymptote-labs-raises-5-5m-seed-round). The announcement and Tower's post do not list which actions can be blocked, a false-positive rate, or what happens if the control service is unavailable. The public README describes capture and reuse of session history[[3]](https://github.com/Asymptote-Labs/agent-beacon). The blocking behaviour is described in the company and investor posts.

## Why it matters

Coding agents run on machines that also hold source code and credentials, and each harness keeps its own history. Asymptote and Tower both say a company-owned record of those sessions is what security, engineering and finance teams will query as agent use spreads[[1]](https://www.asymptotelabs.ai/blog/asymptote-labs-raises-5-5m-seed-round)[[2]](https://tower-research.com/asymptote-labs-the-system-of-record-for-agentic-work/). Beacon's source code is public under the MIT licence[[3]](https://github.com/Asymptote-Labs/agent-beacon)[[4]](https://api.github.com/repos/Asymptote-Labs/agent-beacon). The controls that would stop an action are described in the announcement and in Tower's post, and those posts do not publish a coverage list or a success rate[[1]](https://www.asymptotelabs.ai/blog/asymptote-labs-raises-5-5m-seed-round)[[2]](https://tower-research.com/asymptote-labs-the-system-of-record-for-agentic-work/).
