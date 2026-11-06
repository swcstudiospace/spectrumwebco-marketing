---
title: "Anthropic ships Inference Hooks so security teams can gate Claude prompts and tool calls"
seo_title: "Anthropic Inference Hooks for Claude Enterprise"
summary: "Anthropic made Inference Hooks generally available for Claude Enterprise, letting organisations send every prompt and pre-tool-call through their own DLP stack before Claude proceeds. The same org-level config covers chat, Claude Code, Cowork, MCP and plugins."
date: 2026-11-06T11:20:00+11:00
category: SI
tags: ["Anthropic", "Claude Enterprise", "Inference Hooks", "DLP", "AI security", "Governance"]
image: /news/anthropic-claude-inference-hooks.png
image_alt: "Anthropic Claude Enterprise Inference Hooks announcement art"
image_credit: "Anthropic / Claude"
sources:
  - title: "More visibility and control over Claude Enterprise for security teams (Claude by Anthropic)"
    url: https://claude.com/resources/articles/claude-enterprise-security-updates
  - title: "Inference hooks: inline data loss prevention for Claude Enterprise (Claude by Anthropic)"
    url: https://claude.com/blog/claude-enterprise-inference-hooks
  - title: "Inference hooks overview (Claude Help Center)"
    url: https://support.claude.com/en/articles/16059458-inference-hooks-overview
faq:
  - q: "What are Inference Hooks?"
    a: "They are Claude Enterprise controls that send prompts and proposed tool calls to your organisation's security endpoint for an allow or deny verdict before Claude continues. Prompt hooks inspect prompts; pre-tool-call hooks inspect tool calls before they run."
  - q: "Which Claude surfaces do they cover?"
    a: "Anthropic says one organisation-level configuration covers Claude Enterprise surfaces including chat, Claude Code, Claude Cowork, and tool calls made through MCP connectors, skills and plugins."
  - q: "Do they work with existing DLP vendors?"
    a: "Yes. Anthropic documents a webhook-style protocol so teams can point Claude at servers they already use, including Netskope, Palo Alto Networks, Proofpoint, Zscaler or an in-house AI security server."
  - q: "Are they generally available?"
    a: "Anthropic's Claude Enterprise security update says prompt hooks and pre-tool-call hooks are generally available. Related features such as the security center and centralized management remain in beta."
  - q: "What else shipped with this update?"
    a: "A security center that compares settings with Anthropic's recommended configuration, centralized parent-org admin at admin.claude.com, Admin API member sign-out, self-serve IP allowlists, Claude Desktop shadow-IT controls, and an EDR sensor option inside the Cowork local virtual machine."
---
Anthropic has made Inference Hooks generally available for Claude Enterprise, giving security teams a single enforcement layer that inspects prompts and tool calls before Claude acts on them[[1]](https://claude.com/resources/articles/claude-enterprise-security-updates)[[2]](https://claude.com/blog/claude-enterprise-inference-hooks). The company frames the release as closing a gap where native inline enforcement used to be limited to Claude Code's client-side hooks[[2]](https://claude.com/blog/claude-enterprise-inference-hooks).

## How the checkpoint works

When Inference Hooks are on, Claude routes each inference request through a signed connection to the organisation's security server. Before generation starts, Claude sends the prompt and surrounding context; the server returns allow or deny, and Claude only proceeds on an allow verdict[[2]](https://claude.com/blog/claude-enterprise-inference-hooks)[[3]](https://support.claude.com/en/articles/16059458-inference-hooks-overview). The same pattern applies to tool calls: prompt hooks check what people send in, and pre-tool-call hooks check tool calls in supported products before they run[[1]](https://claude.com/resources/articles/claude-enterprise-security-updates).

Anthropic says the open webhook-style protocol lets teams reuse policies already written for Netskope, Palo Alto Networks, Proofpoint, Zscaler or an in-house AI security server[[2]](https://claude.com/blog/claude-enterprise-inference-hooks). Rollout helpers include shadow mode (always allow), role-based exclusions and percentage-based rollouts, plus configurable timeouts and failure-policy tolerance[[2]](https://claude.com/blog/claude-enterprise-inference-hooks).

## One config across Claude Enterprise

Turning Inference Hooks on at the organisation level applies them across Claude Enterprise surfaces, including chat, Claude Code, Claude Cowork, and tool calls made through MCP connectors, skills and plugins[[1]](https://claude.com/resources/articles/claude-enterprise-security-updates)[[2]](https://claude.com/blog/claude-enterprise-inference-hooks). Bandwidth's vice president of information security, Andrew Grimmett, said the hooks add a checkpoint to inspect what is flowing to Claude in real time before the model sees it, letting the company move faster on AI without giving up control[[2]](https://claude.com/blog/claude-enterprise-inference-hooks).

## Broader enterprise security pack

Inference Hooks arrive alongside a wider Claude Enterprise security update: a security center that compares live settings with Anthropic's recommended configuration, centralized management for parent organisations at admin.claude.com, Admin API member sign-out, self-serve IP allowlists, Claude Desktop controls that can block personal accounts on managed machines, and an optional EDR sensor inside the local Cowork virtual machine[[1]](https://claude.com/resources/articles/claude-enterprise-security-updates). Anthropic notes that the security center and several access features are still in beta, while Inference Hooks are generally available[[1]](https://claude.com/resources/articles/claude-enterprise-security-updates).

## Why it matters

Enterprise AI adoption often stalls on the same question: can the security team apply existing DLP and tool policies to every chat and agent surface without a bespoke integration per product. Inference Hooks are Anthropic's answer for Claude Enterprise: keep the policy server you already trust, and make Claude wait for its verdict[[1]](https://claude.com/resources/articles/claude-enterprise-security-updates)[[2]](https://claude.com/blog/claude-enterprise-inference-hooks).
