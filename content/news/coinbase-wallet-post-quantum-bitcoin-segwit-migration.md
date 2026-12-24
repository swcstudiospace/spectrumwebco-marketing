---
title: "Coinbase Wallet rolls out automatic Bitcoin address checks as part of post-quantum security push"
seo_title: "Coinbase Wallet adds post-quantum Bitcoin address checks"
summary: "Coinbase has introduced an automated check inside Coinbase Wallet that detects balances sitting on previously spent Bitcoin addresses and guides users to move funds to a fresh native SegWit address. While emphasising that quantum computers cannot break wallet cryptography today, Coinbase is also migrating internal wallet infrastructure to post-quantum standards and expanding testnet work with Ethereum, Solana, Base and Bitcoin researchers."
date: 2026-12-24T11:02:00+11:00
category: Web3
image: /news/coinbase-wallet-post-quantum-bitcoin-segwit-migration.jpg
image_alt: "Coinbase graphic showing the Bitcoin symbol surrounded by glowing blue and yellow quantum orbital rings"
image_credit: "Coinbase"
tags: ["Web3", "Bitcoin", "Coinbase", "Post-Quantum Cryptography", "Security"]
sources:
  - title: "How Coinbase Wallet is preparing for the quantum era (Coinbase)"
    url: https://www.coinbase.com/blog/how-coinbase-wallet-is-preparing-for-the-quantum-era
faq:
  - q: "What new Bitcoin security feature did Coinbase Wallet launch?"
    a: "Announced on 22 December 2026, Coinbase Wallet now automatically checks whether a user holds Bitcoin on an older address that has already been spent from — meaning its public key may be exposed on the blockchain — and prompts the user inside the app to move those funds to a fresh native SegWit address."
  - q: "Can quantum computers currently break Bitcoin or Coinbase Wallet cryptography?"
    a: "No. Coinbase states explicitly that there is no public evidence that quantum or classical computers can break wallet cryptography today, and that users do not need to take emergency action. Moving to a fresh native SegWit address is offered as a proactive hygiene step rather than a substitute for a full protocol-level post-quantum upgrade to Bitcoin."
  - q: "What else is Coinbase doing to prepare Coinbase Wallet for post-quantum cryptography?"
    a: "Coinbase says it is auditing and migrating internal systems it controls — including app-to-server traffic, backend service communications, app release signing and wallet backup encryption — to post-quantum standards. It is also expanding testnet coverage and working with the Ethereum Foundation, the Solana Foundation, the Base post-quantum working group and Bitcoin researchers, including a $1 million donation to Localhost Research."
  - q: "How can Coinbase Wallet users avoid scams tied to this update?"
    a: "Coinbase stresses that the prompt to move Bitcoin appears only inside the Coinbase Wallet app, with funds staying in a fresh address under the user's own control after they review the destination and network fee. Coinbase will never DM, email a link or call users to move funds, nor ask for passwords, recovery phrases, private keys or two-step verification codes."
---

**Coinbase** has rolled out a new automated Bitcoin security check inside **Coinbase Wallet** as part of a broader transition toward post-quantum cryptography[[1]](https://www.coinbase.com/blog/how-coinbase-wallet-is-preparing-for-the-quantum-era). Detailed in a 22 December 2026 blog post, the feature detects when users still hold balances on previously spent Bitcoin addresses and guides them through transferring those funds to a fresh **native SegWit** address directly inside the app[[1]](https://www.coinbase.com/blog/how-coinbase-wallet-is-preparing-for-the-quantum-era).

Coinbase opened the announcement with a clear reassurance: there is no public evidence that quantum or classical computers can break wallet cryptography today, and no immediate action is required from users[[1]](https://www.coinbase.com/blog/how-coinbase-wallet-is-preparing-for-the-quantum-era). Instead, the company framed the rollout as early groundwork in line with calls from the US National Institute of Standards and Technology (NIST) — as well as technology firms including OpenAI and Anthropic — to accelerate post-quantum adoption well before practical quantum attacks emerge[[1]](https://www.coinbase.com/blog/how-coinbase-wallet-is-preparing-for-the-quantum-era).

## Why fresh native SegWit addresses reduce on-chain exposure

When a Bitcoin address is spent from, its public key becomes visible on the blockchain. Leaving remaining or newly received Bitcoin on a reused address carries that exposed public key forward, which researchers generally treat as the earliest target surface if cryptographically relevant quantum computers eventually arrive[[1]](https://www.coinbase.com/blog/how-coinbase-wallet-is-preparing-for-the-quantum-era).

Starting 22 December, Coinbase Wallet automatically flags affected balances and walks users through migrating to a fresh native SegWit address that uses a new key whose public key remains unrevealed until its first spend[[1]](https://www.coinbase.com/blog/how-coinbase-wallet-is-preparing-for-the-quantum-era). Coinbase noted that while fresh SegWit addresses are not a substitute for a protocol-level post-quantum upgrade to Bitcoin itself, they meaningfully strengthen a holder's security posture today without giving up self-custody[[1]](https://www.coinbase.com/blog/how-coinbase-wallet-is-preparing-for-the-quantum-era).

## Upgrading internal systems and preparing for network-level transitions

Beyond the user-facing Bitcoin prompt, Coinbase outlined two parallel engineering tracks across its wallet stack[[1]](https://www.coinbase.com/blog/how-coinbase-wallet-is-preparing-for-the-quantum-era):

- **Internal cryptography migration:** Coinbase is reviewing every internal system supporting Coinbase Wallet — covering how the app and website communicate with Coinbase servers, backend service-to-service links, app release signing, and encrypted wallet backups — and transitioning systems under its control to post-quantum standards as changes are tested[[1]](https://www.coinbase.com/blog/how-coinbase-wallet-is-preparing-for-the-quantum-era).
- **Cross-chain post-quantum readiness:** Because underlying blockchains upgrade on independent timelines, Coinbase is expanding testnet coverage across supported networks to validate new signing schemes before mainnet activation. The company said it is working with the **Ethereum Foundation** and **Solana Foundation**, participating in the **Base post-quantum working group**, and backing Bitcoin post-quantum research — including Coinbase's **$1 million donation to Localhost Research** — while closely tracking Bitcoin post-quantum proposals[[1]](https://www.coinbase.com/blog/how-coinbase-wallet-is-preparing-for-the-quantum-era).

## Anti-scam warning for wallet holders

Because security-upgrade announcements are frequently exploited by phishing campaigns, Coinbase paired the feature launch with an explicit warning: the address-migration prompt appears **only inside the Coinbase Wallet app**, where funds move to a fresh address inside the user's own wallet after they review the destination address and Bitcoin network fee[[1]](https://www.coinbase.com/blog/how-coinbase-wallet-is-preparing-for-the-quantum-era). Coinbase said it will never call users, send social media DMs or external links, ask users to send Bitcoin to a provided address, or request passwords, recovery phrases, private keys or two-step verification codes, and urged anyone contacted about the upgrade to report it to `security@coinbase.com`[[1]](https://www.coinbase.com/blog/how-coinbase-wallet-is-preparing-for-the-quantum-era).
