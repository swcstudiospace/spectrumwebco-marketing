---
title: "Vercel Labs releases agent-desktop, open-source computer use for coding agents"
seo_title: "Vercel Labs agent-desktop: open-source computer use"
summary: "Vercel Labs has released agent-desktop 1.0, an Apache-2.0 Rust CLI and C library that lets AI agents read and operate macOS, Windows and Linux apps through the operating system's accessibility tree instead of guessing from screenshots. Actions run headless by default, so an agent can work in the background while you keep using the machine."
date: 2026-11-02T13:30:00+11:00
category: SI
tags: ["Vercel", "Agents", "Computer use", "Open source", "Rust", "Accessibility"]
sources:
  - title: "vercel-labs/agent-desktop (GitHub)"
    url: https://github.com/vercel-labs/agent-desktop
  - title: "agent-desktop documentation"
    url: https://agent-browser.dev/desktop
  - title: "agent-desktop v1.0.0 release notes (GitHub)"
    url: https://github.com/vercel-labs/agent-desktop/releases/tag/v1.0.0
  - title: "agent-desktop FAQ (GitHub)"
    url: https://github.com/vercel-labs/agent-desktop/blob/main/docs/faq.md
  - title: "Introducing agent-desktop (Chris Tate on X)"
    url: https://x.com/ctatedev/status/2116323148706771302
faq:
  - q: "What is agent-desktop?"
    a: "It is a command-line tool and C library from Vercel Labs that gives AI agents computer use on the desktop. A snapshot returns an app's accessibility tree as JSON with a reference for every element an agent can act on, and the agent clicks or types on those references rather than on pixel coordinates."
  - q: "Which operating systems does it support?"
    a: "macOS, Windows and Linux, on x64 and ARM64. macOS needs Accessibility permission, Windows needs no grant for apps at the terminal's integrity level, and Linux needs the user's graphical session with at-spi2-core. Some features, such as mouse input and window control on Linux, are limited to X11."
  - q: "How do I install it?"
    a: "Run npm install -g agent-desktop, which bundles the native binaries. Native archives are also on GitHub Releases. The project says official Homebrew and Scoop packages are being submitted but are not yet in the default catalogs."
  - q: "Will it take over my mouse and keyboard?"
    a: "Not by default. Actions on references go through the accessibility API without moving the pointer or taking focus, and headless calls block foreground activation and synthesised input. A global --headed flag allows physical input when you want it."
  - q: "Does it send my screen to an AI model?"
    a: "The native CLI does not need a remote model service. An optional helper in the repository sends goals and screen descriptions to a model provider you configure, and the project warns that snapshots, screenshots, clipboard reads and traces can contain private desktop content that should stay out of public logs."
---
Vercel Labs has released agent-desktop, an open-source tool that lets AI coding agents see and operate native apps on macOS, Windows and Linux by reading the operating system's accessibility tree rather than guessing from screenshots[[1]](https://github.com/vercel-labs/agent-desktop)[[2]](https://agent-browser.dev/desktop). Version 1.0.0 was tagged on 28 October[[3]](https://github.com/vercel-labs/agent-desktop/releases/tag/v1.0.0), and Vercel's Chris Tate introduced it on 31 October as "agent-browser, for your whole computer"[[5]](https://x.com/ctatedev/status/2116323148706771302).

## Refs instead of pixels

Most computer-use agents look at a screenshot and decide where to click. agent-desktop takes a different route. A `snapshot` command returns the app's UI as JSON, with a reference for every element an agent can act on, and the agent clicks, types or toggles that reference, then snapshots again to check the result[[1]](https://github.com/vercel-labs/agent-desktop).

Each reference belongs to the snapshot that produced it. When the interface changes, an action returns an error such as `STALE_REF` and the agent has to take a fresh snapshot, so a click can't quietly land on the wrong row[[1]](https://github.com/vercel-labs/agent-desktop). Every command prints one JSON envelope, and errors say whether a retry is safe[[1]](https://github.com/vercel-labs/agent-desktop).

The tool is written in Rust and ships 60 command names covering observation, clicks and typing, keyboard and mouse, app and window management, notifications, the clipboard and session traces[[1]](https://github.com/vercel-labs/agent-desktop)[[4]](https://github.com/vercel-labs/agent-desktop/blob/main/docs/faq.md). Each release also includes a C library, so a program can call it in process instead of starting the CLI for every command[[1]](https://github.com/vercel-labs/agent-desktop).

## Works in the background

Actions are headless by default. They go through the accessibility API without moving the pointer or taking focus, and a `--headed` flag turns physical input on when it's needed[[1]](https://github.com/vercel-labs/agent-desktop). Tate's launch post pitches that as agents running in the background while you keep working, with several agents using the computer in parallel[[5]](https://x.com/ctatedev/status/2116323148706771302).

Platform support isn't identical. macOS and Windows cover nearly every feature, while Linux works through AT-SPI and limits mouse input and window control to X11, with Wayland screenshots going through the desktop portal[[1]](https://github.com/vercel-labs/agent-desktop).

## Getting it

It installs with `npm install -g agent-desktop`, which carries native binaries for x64 and ARM64, and the binary bundles its own agent instructions through `agent-desktop skills get desktop`[[1]](https://github.com/vercel-labs/agent-desktop). It is licensed under Apache 2.0[[1]](https://github.com/vercel-labs/agent-desktop).

The project is blunt about privacy. Snapshots, screenshots, clipboard reads and traces contain whatever is on your desktop and should stay out of public logs. The native CLI doesn't need a remote model service, but an optional helper sends screen descriptions to whichever model provider you configure[[4]](https://github.com/vercel-labs/agent-desktop/blob/main/docs/faq.md).
