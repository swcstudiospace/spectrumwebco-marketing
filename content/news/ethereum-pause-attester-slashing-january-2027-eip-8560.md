---
title: "Ethereum to pause automatic penalties for conflicting validator votes from 7 January over AI security risks"
seo_title: "Ethereum to pause validator slashing from 7 January"
summary: "The Ethereum Foundation has set 7 January 2027 for a temporary pause on automatic attester slashing, a precaution against potential AI-forged signatures. Node and validator operators need to update their consensus clients."
date: 2026-12-30T08:51:37+11:00
category: Web3
tags: ["Ethereum", "Ethereum Foundation", "Validators", "Staking", "Cryptography", "AI Security", "Post-Quantum"]
sources:
  - title: "Consensus Layer upgrade for January 7, 2027: temporarily pausing automatic attester slashings (Ethereum Foundation Blog)"
    url: https://blog.ethereum.org/2026/12/29/cl-upgrade-jan727
  - title: "EIP-8560: Temporarily Disable Attester Slashings (Ethereum Improvement Proposals)"
    url: https://eips.ethereum.org/EIPS/eip-8560
  - title: "Ethereum to pause attester slashing amid AI security concerns (Cointelegraph)"
    url: https://cointelegraph.com/news/ethereum-to-pause-attester-slashing-over-ai-security-concerns
faq:
  - q: "When does Ethereum pause automatic attester slashing?"
    a: "On mainnet at 06:27:35 UTC on 7 January 2027, which is 5:27:35 pm AEDT in Sydney on the same day."
  - q: "Do ordinary Ethereum users need to do anything?"
    a: "No. Only node and validator operators need to update their consensus clients. Validator operators must update both their beacon node and validator client."
  - q: "Are all Ethereum slashing penalties being paused?"
    a: "No. Proposer slashing remains in effect, and Ethereum's governance process can still carry out manual slashing through a fork."
  - q: "When will automatic attester slashing return?"
    a: "The Ethereum Foundation expects it to return when validator signatures are upgraded to post-quantum signatures, expected in the first quarter of 2027."
---

**Ethereum** will temporarily pause automatic penalties for validators that sign conflicting votes from **7 January 2027**. The **Ethereum Foundation** announced the change on 29 December, describing it as a precaution while the network moves to post-quantum signatures[[1]](https://blog.ethereum.org/2026/12/29/cl-upgrade-jan727).

## Why Ethereum is pausing the penalties

Ethereum validators use BLS signatures to attest to blocks, and many validators' signatures can be combined into one aggregate signature. If a group of validators signs conflicting votes, an attester slashing can penalise them automatically[[1]](https://blog.ethereum.org/2026/12/29/cl-upgrade-jan727)[[2]](https://eips.ethereum.org/EIPS/eip-8560).

The foundation said Ethereum risks future frontier AI models being used to forge a single aggregate BLS signature and cause mass slashing events. It said core developers agreed on the measure "out of an abundance of caution"[[1]](https://blog.ethereum.org/2026/12/29/cl-upgrade-jan727).

Under the change, specified as **EIP-8560**, a single forged proof could otherwise put up to **131,072** honest validators at risk. If more than one-third of the stake were slashed, Ethereum would stop finalising its chain, because slashed validators no longer count towards finality[[2]](https://eips.ethereum.org/EIPS/eip-8560).

The foundation called the measure a conservative safety step that limits the impact on validators if BLS signatures were to weaken before the transition[[1]](https://blog.ethereum.org/2026/12/29/cl-upgrade-jan727).

## What changes on 7 January

The pause begins on mainnet at **06:27:35 UTC on 7 January 2027**, or **5:27:35 pm AEDT** in Sydney. The Hoodi and Sepolia test networks will activate it a few minutes later[[1]](https://blog.ethereum.org/2026/12/29/cl-upgrade-jan727).

Updated nodes will neither accept nor pass on automatic attester slashings, and will reject blocks containing them. Penalties for proposing two different blocks for the same slot remain in place, and validators must keep following the same attestation rules and keep their slashing protection enabled[[1]](https://blog.ethereum.org/2026/12/29/cl-upgrade-jan727).

Cointelegraph reported that developers had initially agreed on 22 December to introduce the measure with the Glamsterdam upgrade, scheduled for 26 January. The latest announcement brings the pause forward by 19 days. Cointelegraph also reported that the change does not affect the cryptography securing individual user accounts[[3]](https://cointelegraph.com/news/ethereum-to-pause-attester-slashing-over-ai-security-concerns).

## What node operators need to do

Node and validator operators must update their consensus clients before activation. Validator operators need to update both their beacon node and validator client. Everyone else needs to take no action[[1]](https://blog.ethereum.org/2026/12/29/cl-upgrade-jan727).

The foundation listed compatible releases for Lighthouse, Lodestar, Teku, Nimbus, Prysm and Silver as of 29 December, with Grandine and Ethlambda still pending. Execution clients do not need an update for this change unless they have a built-in consensus client[[1]](https://blog.ethereum.org/2026/12/29/cl-upgrade-jan727).

An outdated beacon node can remain in sync, but it may produce a block containing an attester slashing that updated nodes reject, causing its validator to miss the proposal. For the soft fork to work safely, validators representing a majority of the stake must update[[1]](https://blog.ethereum.org/2026/12/29/cl-upgrade-jan727).

## A temporary trade-off

The foundation acknowledged that pausing the mechanism removes an economic deterrent against conflicting attestations. The amount of stake required to finalise conflicting checkpoints remains unchanged. Ethereum's decentralised governance process could still punish an attacker through a fork[[1]](https://blog.ethereum.org/2026/12/29/cl-upgrade-jan727).

Automatic attester slashing is due to return with the **Izar** upgrade, when validators stop using BLS signatures[[2]](https://eips.ethereum.org/EIPS/eip-8560). The foundation expects that switch to happen in the first quarter of 2027[[1]](https://blog.ethereum.org/2026/12/29/cl-upgrade-jan727).

## Why it matters

The change alters how Ethereum enforces honest behaviour among validators, weeks before the larger Glamsterdam upgrade on 26 January 2027[[1]](https://blog.ethereum.org/2026/12/29/cl-upgrade-jan727). It also shows AI capabilities affecting decisions about the security of a major blockchain: developers are removing a punishment mechanism for now because forging the evidence that triggers it could affect large numbers of honest validators at once[[1]](https://blog.ethereum.org/2026/12/29/cl-upgrade-jan727)[[2]](https://eips.ethereum.org/EIPS/eip-8560).
