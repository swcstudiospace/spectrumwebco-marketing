---
title: "Anthropic turns off hidden Claude Desktop device check after backlash"
seo_title: "Anthropic turns off hidden Claude Desktop device check"
summary: "Anthropic has switched off Umber Finch, an encrypted device-checking module found in Claude Desktop, after a developer's teardown went viral. Anthropic's Addy Osmani said it was a test on some accounts to catch account farms and resellers, and that it did not read chats."
date: 2026-12-28T18:05:00+11:00
category: Tech
tags: ["Anthropic", "Claude", "Privacy", "Security", "Device Fingerprinting", "AI Policy"]
sources:
  - title: "Addy Osmani on X: Claude Desktop device-check test turned off"
    url: https://x.com/addyosmani/status/2137276318526148657
  - title: "Addy Osmani on X: pushed for the changes to be turned off"
    url: https://x.com/addyosmani/status/2137377593381032216
  - title: "Claude Desktop's hidden umber-finch device check: Anthropic's Addy Osmani says the test is off (sysnote)"
    url: https://sysnote.net/news/claude-desktop-s-hidden-umber-finch-device-check-anthropic-s-addy-osmani-says-th
  - title: "Anthropic caught secretly checking 130 PC details on Claude Desktop and now turns it off (India Today)"
    url: https://www.indiatoday.in/technology/news/story/anthropic-caught-secretly-checking-130-pc-details-on-claude-desktop-and-now-turns-it-off-3069816-2026-12-28
faq:
  - q: "What is Umber Finch?"
    a: "Umber Finch is the codename of an encrypted device-checking module found in Anthropic's Claude Desktop app. According to a teardown by the developer of LiteLoaderCC, an unofficial plugin loader, it gathers system details such as hardware identifiers, security settings, virtual machine traces and network information, and sends an encrypted report to Anthropic."
  - q: "Did Claude Desktop read users' chats?"
    a: "Anthropic's Addy Osmani said the check did not read chats. The teardown's author also found nothing among the module's queries that reads chat text, and the keyboard and mouse check counts events rather than recording keystrokes."
  - q: "Why did Anthropic run the device check?"
    a: "Osmani said it was a test on some Claude Desktop accounts to help catch account farms and people who resell access to Claude, which is against Anthropic's policy."
  - q: "Is the device check still running?"
    a: "Osmani said Anthropic has turned off the test. He did not say how many accounts ran it or what happens to reports already collected."
---

**Anthropic** has switched off a hidden device-checking module in its **Claude Desktop** app after a developer's teardown went viral over the weekend. **Addy Osmani**, who works on Claude Code at Anthropic, confirmed the check on X on 28 December (AEDT)[[1]](https://x.com/addyosmani/status/2137276318526148657).

"This was a test on some Claude Desktop accounts to help us catch account farms and people who resell access to Claude, which is against our policy," Osmani wrote. "It didn't read your chats and we've turned off the test"[[1]](https://x.com/addyosmani/status/2137276318526148657).

## What was found

The module, codenamed **Umber Finch**, was documented by the developer of **LiteLoaderCC**, an unofficial plugin loader for Claude Desktop. According to the report, the app ships an encrypted file that, once unlocked by a server-issued grant after sign-in, runs a WebAssembly program that asks for system information and sends an encrypted report back to Anthropic[[3]](https://sysnote.net/news/claude-desktop-s-hidden-umber-finch-device-check-anthropic-s-addy-osmani-says-th).

In an offline test of the Windows app, the program made **153 system queries** and produced a report with **136 fields**. The same module was also found in the Mac version, which additionally uses Apple's DeviceCheck and App Attest tools[[4]](https://www.indiatoday.in/technology/news/story/anthropic-caught-secretly-checking-130-pc-details-on-claude-desktop-and-now-turns-it-off-3069816-2026-12-28).

The checks listed include language and time zone, Windows machine IDs, CPU, GPU, disk and motherboard models, TPM keys, Windows Defender and BitLocker status, virtual machine and cloud server traces, open network ports, proxy tools, and whether a PC is joined to a company domain or Azure Active Directory. It also counts keyboard and mouse events over five seconds[[3]](https://sysnote.net/news/claude-desktop-s-hidden-umber-finch-device-check-anthropic-s-addy-osmani-says-th)[[4]](https://www.indiatoday.in/technology/news/story/anthropic-caught-secretly-checking-130-pc-details-on-claude-desktop-and-now-turns-it-off-3069816-2026-12-28).

## Read the numbers carefully

The headline figures come from an offline run, not from what a real Claude client sent. The report's own correction says the run shows what the program queries, not what reaches Anthropic. In one real server exchange the author captured, Anthropic's server asked for **26 checks**[[3]](https://sysnote.net/news/claude-desktop-s-hidden-umber-finch-device-check-anthropic-s-addy-osmani-says-th)[[4]](https://www.indiatoday.in/technology/news/story/anthropic-caught-secretly-checking-130-pc-details-on-claude-desktop-and-now-turns-it-off-3069816-2026-12-28).

There is no evidence the module reads chats, files or passwords. The input check counts actions rather than recording which keys were pressed, and the author found nothing among the queries that reads chat text, which matches Osmani's statement[[3]](https://sysnote.net/news/claude-desktop-s-hidden-umber-finch-device-check-anthropic-s-addy-osmani-says-th)[[4]](https://www.indiatoday.in/technology/news/story/anthropic-caught-secretly-checking-130-pc-details-on-claude-desktop-and-now-turns-it-off-3069816-2026-12-28).

The source also has a motive. sysnote notes the LiteLoaderCC author says their Claude accounts were banned in December, and that the loader was built to work against Anthropic's detection[[3]](https://sysnote.net/news/claude-desktop-s-hidden-umber-finch-device-check-anthropic-s-addy-osmani-says-th).

## Anthropic's response

In a later reply, Osmani said he "was not involved in the set of changes here being made", but pushed for them to be turned off as soon as he learned about them. "I've asked that we hold a higher bar in the future," he wrote[[2]](https://x.com/addyosmani/status/2137377593381032216). His first post adds that Anthropic will share more about how the check works if it decides to make it a permanent feature[[3]](https://sysnote.net/news/claude-desktop-s-hidden-umber-finch-device-check-anthropic-s-addy-osmani-says-th).

## What is still unclear

sysnote points out that Anthropic's privacy policy covers device identifiers collected for fraud and abuse prevention, but does not describe a check of this depth, such as security software status or TPM keys. It also notes Osmani has not said how many accounts ran the test, whether reports already received will be kept, or whether they played any part in account bans[[3]](https://sysnote.net/news/claude-desktop-s-hidden-umber-finch-device-check-anthropic-s-addy-osmani-says-th).
