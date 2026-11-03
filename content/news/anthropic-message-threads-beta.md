---
title: "Anthropic's message threads beta lets Claude agents stop resending the whole conversation"
seo_title: "Anthropic message threads beta: faster long-running Claude agents"
summary: "Anthropic has put message threads into public beta on the Claude Messages API. Agents send a conversation once, then only the new turns, which Anthropic says cuts median time to first token by about 35% on 500k to 1M token requests. Prices and rate limits don't change."
date: 2026-11-03T11:15:00+11:00
category: SI
tags: ["Anthropic", "Claude", "Claude API", "Agents", "Developer Tools", "Latency"]
image:
  src: /news/anthropic-message-threads-beta.jpg
  alt: "Anthropic's illustration for message threads: a hand-drawn speedometer dial on a peach background"
  credit: "Anthropic, official announcement image, used with attribution"
sources:
  - title: "Make long-running agents faster with message threads (Claude by Anthropic)"
    url: https://claude.com/resources/articles/message-threads
  - title: "Message threads (Claude Platform documentation)"
    url: https://platform.claude.com/docs/en/build-with-claude/message-threads
  - title: "Anthropic's message threads let Claude agents skip resending chats (The Next Web)"
    url: https://thenextweb.com/news/anthropic-message-threads-beta-claude-api-agents
faq:
  - q: "What are message threads?"
    a: "A beta feature of the Claude Messages API. The first request sends the full conversation, system prompt and tools with thread type create. Later requests send only the new messages plus the id of the previous response, and the API rebuilds the conversation before calling the model."
  - q: "How much faster is it?"
    a: "Anthropic says that with threads on by default for most Claude Code users, requests of 500k to 1M tokens saw median time to first token drop by about 35%. The gain is largest for long agent loops; short chats see little difference."
  - q: "Does it make Claude cheaper?"
    a: "No. Claude still reads the full conversation every turn, so token usage is the same, and Anthropic says threads don't change pricing or rate limits. Prompt caching still works, but you set the cache breakpoints yourself."
  - q: "How long does a thread last?"
    a: "A thread expires 5 minutes after its last request and is deleted no more than an hour after its last use. Continuing an expired thread returns a 404, and the client has to replay the full conversation in a new create request, so apps must keep their own copy."
  - q: "Where is it available, and what doesn't it support?"
    a: "It's in beta on every Claude model via the Claude API, Claude Platform on AWS, Claude in Microsoft Foundry and Claude Models on Google Cloud (Anthropic managed), using the message-threads-2026-08-12 beta header. It isn't eligible for zero data retention or HIPAA, and doesn't work with Message Batches, token counting, compaction on demand or most context editing."
---
Anthropic has opened message threads in public beta on the Claude Messages API, so agents no longer have to resend their entire conversation history on every request[[1]](https://claude.com/resources/articles/message-threads). The pitch is speed for long-running sessions: a coding agent can make hundreds of requests in one session, and each one normally re-uploads every earlier message and tool result[[1]](https://claude.com/resources/articles/message-threads).

## How it works

Developers add one `thread` parameter to a Messages request. The first request carries the full conversation, the system prompt and the tools with `"thread": {"type": "create"}`. Every later turn sends only the new messages and the `previous_message_id` of the last response, and leaves `system` and `tools` out, because the thread keeps them[[2]](https://platform.claude.com/docs/en/build-with-claude/message-threads). Requests need the `message-threads-2026-08-12` beta header, and Anthropic's SDKs ship a thread helper that adds the header, builds the requests and replays the conversation automatically when a thread can't be continued[[2]](https://platform.claude.com/docs/en/build-with-claude/message-threads).

Threads are deliberately short-lived. Anthropic holds them in memory, encrypted, without writing them to disk[[1]](https://claude.com/resources/articles/message-threads). A thread expires 5 minutes after its last request and is deleted no more than an hour after its last use, and a continue request on a dead thread returns a 404 that tells the client to replay the full conversation[[2]](https://platform.claude.com/docs/en/build-with-claude/message-threads). Anthropic is explicit that the application stays the source of truth and should keep its own copy of every message[[2]](https://platform.claude.com/docs/en/build-with-claude/message-threads).

## The numbers

Anthropic has already turned threads on by default for most Claude Code users, and says requests of 500k to 1M tokens saw median time to first token fall by about 35%[[1]](https://claude.com/resources/articles/message-threads). It names long coding agents, computer-use agents that would otherwise re-upload screenshots each turn, and document- and image-heavy workflows as the best fits[[1]](https://claude.com/resources/articles/message-threads).

It saves time, not money. Claude still reads the whole conversation every turn, so token usage is unchanged, and standard prices and rate limits apply[[1]](https://claude.com/resources/articles/message-threads). Prompt caching works as before, but developers place the breakpoints themselves, with a limit of four per threaded request[[2]](https://platform.claude.com/docs/en/build-with-claude/message-threads).

## The fine print

The beta covers every Claude model on the Claude API, Claude Platform on AWS, Claude in Microsoft Foundry and Claude Models on Google Cloud (Anthropic managed)[[2]](https://platform.claude.com/docs/en/build-with-claude/message-threads). Threads aren't eligible for zero data retention or HIPAA, and they don't support Message Batches, token counting, compaction on demand or most context editing[[2]](https://platform.claude.com/docs/en/build-with-claude/message-threads). Threads are also append-only: each response id can be continued once, and editing or branching an earlier turn means starting a new thread[[2]](https://platform.claude.com/docs/en/build-with-claude/message-threads).

## Why it matters

As agent sessions stretch into hundreds of thousands of tokens, the delay before the first token becomes a real product problem, and threads attack it at the API layer instead of leaving every agent framework to work around it. The Next Web notes the launch follows Anthropic cutting cache prices by 75% in September as long agent sessions push up AI bills, so cost and latency are now being tackled separately[[3]](https://thenextweb.com/news/anthropic-message-threads-beta-claude-api-agents).
