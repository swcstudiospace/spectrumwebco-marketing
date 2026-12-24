---
title: "Anthropic publishes 222 Claude-written cryptography notes, including post-quantum work on Bitcoin and Zcash"
seo_title: "Anthropic posts Claude's notes on post-quantum Bitcoin"
summary: "Anthropic has released a repository of 222 cryptography research notes written by Claude, including a review of a proposed Bitcoin upgrade and an exploration of how Zcash-style payments could be rebuilt without elliptic curves."
date: 2026-12-24T16:06:00+11:00
category: SI
tags: ["Anthropic", "Claude", "Cryptography", "Bitcoin", "Zcash", "Post-quantum"]
sources:
  - title: "anthropics/crypto-notes (GitHub)"
    url: https://github.com/anthropics/crypto-notes
  - title: "Notes on a design for a Bitcoin cryptography upgrade (note 000011)"
    url: https://github.com/anthropics/crypto-notes/blob/main/notes/000011-bitcoin-upgrade/README.md
  - title: "Exploring post-quantum cryptography through Zcash (note 000012)"
    url: https://github.com/anthropics/crypto-notes/blob/main/notes/000012-pq-zcash/README.md
faq:
  - q: "What has Anthropic released?"
    a: "A public GitHub repository of 222 numbered research notes on cryptography written by Claude, dual-licensed under MIT or CC0."
  - q: "Does this change Bitcoin or Zcash?"
    a: "No. The Bitcoin note reviews a design proposed by other developers, and the Zcash note says it is not a proposal for Zcash."
  - q: "Have the results been peer reviewed?"
    a: "Anthropic describes them as rough notes and working ideas, presented as is without warranty. Treat the findings as unreviewed."
  - q: "What would post-quantum Bitcoin backups cost in block space?"
    a: "Claude estimates a block holds about 4,700 Taproot payments, up to 3,400 spends through the proposed elliptic-curve leaves, and just over 300 through stateless post-quantum backups."
---

**Anthropic** has published **crypto-notes**, a repository of 222 numbered cryptography research notes written by **Claude**, released on 22 December (US time)[[1]](https://github.com/anthropics/crypto-notes). The company describes them as rough notes and working ideas, offered without warranty in the hope of advancing discussion. It is not accepting pull requests or issues[[1]](https://github.com/anthropics/crypto-notes).

Two of the notes will interest anyone working on Web3: one on Bitcoin and one on Zcash.

## The Bitcoin upgrade note

Antoine Poinsot and nine collaborators have proposed a new kind of Bitcoin output with two sorts of spending path: an everyday elliptic-curve path using P-521, and a permanent post-quantum backup using SHRINCS, a signature scheme built on SHA-256. A later soft fork could then disable the elliptic-curve paths[[2]](https://github.com/anthropics/crypto-notes/blob/main/notes/000011-bitcoin-upgrade/README.md). Claude's note asks what it would take for that design to work as intended[[2]](https://github.com/anthropics/crypto-notes/blob/main/notes/000011-bitcoin-upgrade/README.md). Among its points:

- **Block space:** a stateless SHRINCS signature takes 5,777 bytes. A block holds about 4,700 Taproot payments, would hold up to 3,400 through the new elliptic-curve paths and just over 300 through stateless backups[[2]](https://github.com/anthropics/crypto-notes/blob/main/notes/000011-bitcoin-upgrade/README.md).
- **Shared contracts:** in a payment channel, if pre-signed exits cover only the elliptic-curve path and it is disabled, either party could freeze the other's money[[2]](https://github.com/anthropics/crypto-notes/blob/main/notes/000011-bitcoin-upgrade/README.md).
- **Wallet safety:** the backup can spend from the first day. A hardware wallet that checks only the everyday path could let a compromised computer slip its own key into the backup. The note sets out four rules to prevent this[[2]](https://github.com/anthropics/crypto-notes/blob/main/notes/000011-bitcoin-upgrade/README.md).

## The Zcash note

The second note uses Tachyon, a proposed next protocol for Zcash, as a test bed for replacing elliptic curves with hashes and lattices, and builds twelve experimental ledgers. It is explicitly not a proposal for Zcash[[3]](https://github.com/anthropics/crypto-notes/blob/main/notes/000012-pq-zcash/README.md).

The cost is size. The note puts Tachyon's final proof at 17.7 kB, against 60 kB for the hash-based design and 84 kB for lattice folding. Shared across 500 payments, even 60 kB works out to about 120 bytes each[[3]](https://github.com/anthropics/crypto-notes/blob/main/notes/000012-pq-zcash/README.md). The note also flags where the security arguments stop: two designs assume their recursive proofs are sound, as practical systems generally do[[3]](https://github.com/anthropics/crypto-notes/blob/main/notes/000012-pq-zcash/README.md).

## Why it matters

AI labs have started publishing model-written research in bulk, in a field where a single wrong step can be expensive. The value of these notes will depend on how much outside cryptographers can confirm. For wallet builders, the practical takeaway is that a post-quantum backup is only as good as the care taken to set it up and check it[[2]](https://github.com/anthropics/crypto-notes/blob/main/notes/000011-bitcoin-upgrade/README.md).
