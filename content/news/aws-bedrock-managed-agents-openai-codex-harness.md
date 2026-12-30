---
title: "AWS now runs OpenAI's Codex agent harness as a managed Bedrock service"
seo_title: "AWS launches Bedrock Managed Agents for OpenAI"
summary: "AWS has opened a preview of Amazon Bedrock Managed Agents for OpenAI, which runs the Codex harness behind OpenAI's coding products as a managed agent loop on Bedrock. Sessions stay on AWS, tools run on your own compute, and it is free to use in preview apart from inference and AWS resources. It launches in four Regions, none in Australia."
date: 2026-12-29T12:30:00+11:00
category: Tech
tags: ["AWS", "Amazon Bedrock", "OpenAI", "Codex", "AI Agents", "MCP", "Cloud"]
sources:
  - title: "Introducing Amazon Bedrock Managed Agents for OpenAI (preview) (AWS Machine Learning Blog)"
    url: https://aws.amazon.com/blogs/machine-learning/introducing-amazon-bedrock-managed-agents-for-openai-preview/
  - title: "Amazon Bedrock Managed Agents for OpenAI (BMA) (preview) (Amazon Bedrock User Guide)"
    url: https://docs.aws.amazon.com/bedrock/latest/userguide/bedrock-managed-agents-openai.html
  - title: "Bedrock Managed Agents (OpenAI API docs)"
    url: https://developers.openai.com/api/docs/guides/agents-api/bedrock-managed-agents
faq:
  - q: "What is Amazon Bedrock Managed Agents for OpenAI?"
    a: "A preview service, developed jointly by AWS and OpenAI, that runs OpenAI's Codex agent harness on Amazon Bedrock. You define an agent with a model, instructions, tools and an IAM role, and AWS runs the agent loop, stores sessions and compacts long context for you."
  - q: "Where do my tools and data run?"
    a: "Model inference and session state stay on Amazon Bedrock. Commands and local tools run in an execution environment you control, connected through a small outbound process called the exec server, or remote MCP tools can be reached through Amazon Bedrock AgentCore gateway."
  - q: "How much does it cost and where is it available?"
    a: "AWS says there is no separate charge for BMA during the preview. You pay for OpenAI model inference at Bedrock rates and for the AWS resources your agents use. It is available in Mumbai, North Virginia, Ohio and Oregon, so there is no Sydney or Melbourne Region yet."
---

**AWS** has launched a preview of **Amazon Bedrock Managed Agents for OpenAI (BMA)**, a service that runs **OpenAI's Codex agent harness** as a managed agent loop on Amazon Bedrock[[1]](https://aws.amazon.com/blogs/machine-learning/introducing-amazon-bedrock-managed-agents-for-openai-preview/).

"BMA provides that loop as a managed offering, running OpenAI's Codex harness on Amazon Bedrock," AWS said in its 28 December announcement. AWS describes the service as developed jointly with OpenAI[[1]](https://aws.amazon.com/blogs/machine-learning/introducing-amazon-bedrock-managed-agents-for-openai-preview/).

## What AWS runs for you

The harness is the software around a model that turns a request into finished work: it calls the model, runs the tool it asks for, feeds the result back and repeats. With BMA, AWS runs that loop and keeps each session's conversation on the service, so an agent can pick up a task hours or even days later[[1]](https://aws.amazon.com/blogs/machine-learning/introducing-amazon-bedrock-managed-agents-for-openai-preview/).

AWS lists **context compaction** for long-running work, optional **subagents** that split independent tasks and run in parallel, **skills** loaded from folders containing a SKILL.md file, and **steering** so an agent can take new direction mid-turn[[1]](https://aws.amazon.com/blogs/machine-learning/introducing-amazon-bedrock-managed-agents-for-openai-preview/).

The API follows **OpenAI's Agents API**, so teams already building on OpenAI can reuse their patterns. OpenAI's own documentation notes the two are not identical, and advises checking AWS guidance on supported models, tools and environments before porting examples[[3]](https://developers.openai.com/api/docs/guides/agents-api/bedrock-managed-agents).

## Your tools, your account

Inference and session state stay on Bedrock, while commands and local tools run in an execution environment you provide. A small process called the **exec server** connects that environment to BMA over an outbound connection, so no inbound ports are needed. Remote MCP tools can go through **Amazon Bedrock AgentCore gateway** instead[[1]](https://aws.amazon.com/blogs/machine-learning/introducing-amazon-bedrock-managed-agents-for-openai-preview/).

Requests are signed with **AWS IAM credentials** rather than an OpenAI API key and can be logged in CloudTrail[[1]](https://aws.amazon.com/blogs/machine-learning/introducing-amazon-bedrock-managed-agents-for-openai-preview/)[[3]](https://developers.openai.com/api/docs/guides/agents-api/bedrock-managed-agents). AWS also warns that commands the model runs can use whatever files, network access and credentials the exec server has, so customers should limit what that environment can reach[[2]](https://docs.aws.amazon.com/bedrock/latest/userguide/bedrock-managed-agents-openai.html).

## Price and Regions

There is no separate charge for BMA during the preview. Customers pay for OpenAI model inference at Bedrock pricing and for AWS resources such as AgentCore Runtime, S3 and CloudWatch Logs, and AWS says pricing may change at general availability[[2]](https://docs.aws.amazon.com/bedrock/latest/userguide/bedrock-managed-agents-openai.html). AWS's walkthrough uses an OpenAI model profile called `global.openai.gpt-5.6-luna`[[1]](https://aws.amazon.com/blogs/machine-learning/introducing-amazon-bedrock-managed-agents-for-openai-preview/).

The preview is available in four Regions: **Asia Pacific (Mumbai)**, **US East (N. Virginia)**, **US East (Ohio)** and **US West (Oregon)**[[2]](https://docs.aws.amazon.com/bedrock/latest/userguide/bedrock-managed-agents-openai.html). Australian teams would need to run sessions outside the country for now, which matters for anyone with data residency rules.

## Why it matters

Running OpenAI's agent loop inside AWS, under IAM and with sessions stored on Bedrock, gives enterprise customers a way to build long-running OpenAI agents without sending work through OpenAI's own API. For AWS, it puts the harness behind one of the most widely used coding agents directly inside its own cloud.
