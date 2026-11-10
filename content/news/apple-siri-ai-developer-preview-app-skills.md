---
title: "Apple opens Siri AI to every app, with SKILL.md-style app skills for multi-step requests"
seo_title: "Siri AI opens to all developers in iOS 27.3 beta"
summary: "Apple's new Siri AI Developer Preview lets any app expose its content and actions to Siri through App Intents, starting with the iOS 27.3 betas. A new app skills system lets developers teach Siri to chain several actions, with customer release in a few months and App Store submissions opening in spring."
date: 2026-11-04T08:30:00+11:00
category: SI
tags: ["Apple", "Siri AI", "App Intents", "Agents", "iOS 27.3", "Developers"]
image:
  src: /news/apple-siri-ai-developer-preview-app-skills.jpg
  alt: "Apple Developer news artwork announcing Siri AI for developers"
  credit: "Apple, Apple Developer news image, used with attribution"
sources:
  - title: "Siri AI is now open to all developers (Apple Developer News)"
    url: https://developer.apple.com/news/?id=gdk2umrf
  - title: "What's New, Apple Intelligence (Apple Developer)"
    url: https://developer.apple.com/apple-intelligence/whats-new/
  - title: "Developers can now create advanced 'app skills' for Siri AI (9to5Mac)"
    url: https://9to5mac.com/2026/11/03/developers-can-now-create-advanced-app-skills-for-siri-ai/
  - title: "Siri AI Opens to Every App in the iOS 27.3 Beta. Its App Skills Are SKILL.md Files (DEV Community)"
    url: https://dev.to/gabrielanhaia/siri-ai-opens-to-every-app-in-the-ios-273-beta-its-app-skills-are-skillmd-files-4dc5
faq:
  - q: "What did Apple announce for Siri AI developers?"
    a: "A Developer Preview, starting with the iOS 27.3, iPadOS 27.3, macOS 27.3 and visionOS 27.3 betas, that lets any app bring its content and custom actions into Siri AI using App Intents. Previously Siri AI integrations were limited to a smaller set of system-defined schemas."
  - q: "What are Siri AI app skills?"
    a: "Skills teach Siri AI how to combine several of an app's actions into one experience for complex requests. According to a developer's reading of Apple's documentation, each skill is a SKILL.md file with a name and description, similar to the Agent Skills format used by coding agents, and skills guide Siri rather than enforce a fixed order of steps."
  - q: "When can customers use third-party Siri AI integrations?"
    a: "Apple says the features ship to customers in a few months, and App Store submission for these experiences opens in the spring. Until then it's a developer beta, and Apple says more details on terms and usage policies are coming."
  - q: "Is Siri AI available in the EU?"
    a: "Not on iOS, iPadOS or watchOS for now. Apple says it is working with the EU to find a path forward. Siri AI also isn't available to users under 13."
  - q: "Are there usage limits?"
    a: "Yes. Apple says Apple Intelligence features that rely on server-side models, including Siri AI, are subject to daily usage limits, and that expanded access will be available for a fee in the future."
---
Apple has opened Siri AI to every developer. Starting with the iOS 27.3, iPadOS 27.3, macOS 27.3 and visionOS 27.3 betas, a new Developer Preview lets any app bring its content and actions into Siri AI through App Intents[[1]](https://developer.apple.com/news/?id=gdk2umrf).

## From fixed schemas to any action

The first versions of Siri AI only worked with apps through a smaller set of supported schemas[[3]](https://9to5mac.com/2026/11/03/developers-can-now-create-advanced-app-skills-for-siri-ai/). Apple's schemas still exist and cover common categories like task management, photo editing and communication[[2]](https://developer.apple.com/apple-intelligence/whats-new/), but now Siri AI can carry out any custom action an app builds, from checking a delivery to booking a reservation to placing an order. Apple says Siri AI can also surface any entity in the Spotlight semantic index, not just ones that fit an existing schema, and apps get its personal context understanding, onscreen awareness and natural language handling[[1]](https://developer.apple.com/news/?id=gdk2umrf).

Users also won't always need to name the app. If a ride-sharing app has an active Live Activity, for example, a request to "change the ride address" goes to that app[[3]](https://9to5mac.com/2026/11/03/developers-can-now-create-advanced-app-skills-for-siri-ai/).

## App skills for multi-step requests

For complex requests, Apple is introducing skills that teach Siri AI how to combine several actions into a single experience[[1]](https://developer.apple.com/news/?id=gdk2umrf). Apple's documentation, quoted by 9to5Mac, gives an example of Siri finding a favourited pair of sneakers in one app, working out who "my partner" is from Contacts, and sending the item through a messaging app[[3]](https://9to5mac.com/2026/11/03/developers-can-now-create-advanced-app-skills-for-siri-ai/).

Developers who have built AI agents will recognise the format. One developer's walkthrough of the docs says each app skill is a `SKILL.md` file with only a name and a single-line description in its frontmatter, a body of up to 10,000 characters, and no scripts or extra files, a narrower version of the Agent Skills format coding agents use. Intents marked as tools become functions Siri can call. The same walkthrough notes Apple's warning that skills can't enforce deterministic behaviour, so sensitive actions still need authentication policies in code[[4]](https://dev.to/gabrielanhaia/siri-ai-opens-to-every-app-in-the-ios-273-beta-its-app-skills-are-skillmd-files-4dc5).

## Apple's own apps go first

Apple is rolling the new capabilities out across its own apps, including Calendar, Files, Finder, Journal, Mail, Maps, Messages, Music, Notes, Photos, Preview, Reminders, Safari, Shortcuts and Weather, so people can ask for things like finding a coffee shop they visited last week or archiving files that haven't been opened in over a year[[1]](https://developer.apple.com/news/?id=gdk2umrf).

## Timeline and limits

This is an early preview. Apple says the features ship to customers in a few months, App Store submission opens in the spring, and it will share more on the terms and usage policies for Siri AI experiences later. Apple engineers are running Apple Intelligence Group Labs for developers on November 4 and 5[[1]](https://developer.apple.com/news/?id=gdk2umrf).

Siri AI needs an Apple Intelligence-enabled device set to a supported language: English, French, Japanese, Korean, Portuguese or Spanish for now, with Traditional Chinese, Norwegian, Turkish and Vietnamese coming. It is currently unavailable in the EU on iOS, iPadOS and watchOS, isn't available to users under 13, and server-side features including Siri AI have daily usage limits, with expanded access to come for a fee[[1]](https://developer.apple.com/news/?id=gdk2umrf).

## Why it matters

Opening Siri AI to any app turns it from an assistant that knows a few app categories into a tool-calling agent that sits across the whole iPhone. For developers, App Intents become the way customers reach their app by voice and text, and the skills format means the work they put into agent-style tool descriptions now carries over to Apple's platforms. The open questions are Apple's usage terms and the paid tier for heavier use, which it hasn't detailed yet.
