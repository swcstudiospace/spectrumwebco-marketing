---
title: "Hyperliquid's policy arm asks the CFTC to let Americans trade perpetual futures on AI compute"
summary: "Hyperliquid Policy Center has told the US Commodity Futures Trading Commission that rented GPU time and AI inference tokens are commodities, and that perpetual futures on them should be allowed through the agency's existing review process. It is a policy ask, not a product launch or an approval."
date: 2026-10-21T12:45:00+11:00
category: Web3
tags: ["Hyperliquid", "CFTC", "Compute derivatives", "Perpetual futures", "GPU pricing", "AI infrastructure"]
sources:
  - title: "Comment letter on the Request for Comment on the Listing of Compute Derivatives Contracts (Hyperliquid Policy Center, PDF)"
    url: https://hyperliquidpolicy.org/computerfc/2026-10-20_hpc_compute_derivatives_rfc_response.pdf
  - title: "CFTC Requests Comment on the Listing of Compute Derivatives Contracts (CFTC)"
    url: https://www.cftc.gov/PressRoom/PressReleases/9286-26
  - title: "Request for Comment on the Listing of Compute Derivatives Contracts (Federal Register)"
    url: https://www.federalregister.gov/documents/2026/08/21/2026-17163/request-for-comment-on-the-listing-of-compute-derivatives-contracts
  - title: "Hyperliquid Policy Center urges CFTC to allow AI compute perpetuals (crypto.news)"
    url: https://crypto.news/hyperliquid-policy-center-cftc-ai-compute-perpetuals/
faq:
  - q: "What did Hyperliquid Policy Center actually ask for?"
    a: "It asked the CFTC to let exchanges list futures on compute, including perpetual contracts with no expiry date, through the agency's existing case-by-case review rather than waiting for the cash market to mature. It also wants contracts allowed to settle to competing price indices that meet a published reliability standard, instead of one official benchmark."
  - q: "Does this mean Hyperliquid is launching compute perps in the US?"
    a: "No. It is a comment letter responding to a CFTC consultation. Nothing has been approved and the letter does not announce a product."
  - q: "What would the contracts track?"
    a: "Two things: the hourly rental price of specified GPUs, and the price of a stated volume of AI inference tokens, which is how most developers actually pay for AI. The letter argues a GPU-hour contract would only imperfectly hedge a token bill, because token prices also reflect model efficiency."
  - q: "Why perpetuals rather than normal futures?"
    a: "The letter argues compute can't be stored and is used around the clock, so a data centre's rental income or an inference platform's costs never stop. A perpetual lets them hold one hedge for as long as that exposure lasts, instead of rolling from one monthly contract to the next. It still backs dated futures for costs with a known end, like a training run planned for a given quarter."
  - q: "Who else is building compute futures?"
    a: "According to the letter, NYMEX has submitted two cash-settled monthly GPU-hour futures to the CFTC that settle to a Silicon Data index, ICE Futures U.S. has announced futures on Ornn's compute indices, and Architect and Kalshi already offer compute-linked contracts outside or alongside the traditional exchanges. None of the NYMEX or ICE contracts had started trading."
---
Hyperliquid Policy Center, the Washington advocacy group that pushes for regulated US access to onchain markets like Hyperliquid, has asked the Commodity Futures Trading Commission to let Americans trade perpetual futures on AI compute[[1]](https://hyperliquidpolicy.org/computerfc/2026-10-20_hpc_compute_derivatives_rfc_response.pdf). The 20 October letter, signed by chief executive Jake Chervinsky and senior counsel Brad Bourque, answers a CFTC consultation on compute derivatives and lands on the last day of its comment window[[2]](https://www.cftc.gov/PressRoom/PressReleases/9286-26)[[3]](https://www.federalregister.gov/documents/2026/08/21/2026-17163/request-for-comment-on-the-listing-of-compute-derivatives-contracts).

It is a policy recommendation, not a launch or an approval[[4]](https://crypto.news/hyperliquid-policy-center-cftc-ai-compute-perpetuals/).

## Why the CFTC is asking

The CFTC opened the consultation on 19 August, asking about the size and liquidity of compute markets, manipulation risk, customer protection and perpetual compute futures. "America cannot win the AI race without a robust derivatives market for compute," chairman Michael S. Selig said at the time, calling the request "the first step toward establishing clear rules of the road for American compute markets"[[2]](https://www.cftc.gov/PressRoom/PressReleases/9286-26). Comments were open for 60 days after the notice appeared in the Federal Register on 21 August[[3]](https://www.federalregister.gov/documents/2026/08/21/2026-17163/request-for-comment-on-the-listing-of-compute-derivatives-contracts).

## The case for compute perps

The letter's core argument is that compute behaves unlike oil or wheat. "A GPU-hour exists only in the hour it is used," it says, and it can't be stored[[4]](https://crypto.news/hyperliquid-policy-center-cftc-ai-compute-perpetuals/). A data centre earns rental income hour by hour and an inference platform pays for compute on every model call, so their price exposure has no end date[[1]](https://hyperliquidpolicy.org/computerfc/2026-10-20_hpc_compute_derivatives_rfc_response.pdf).

Hedging that with monthly futures means rolling from contract to contract, paying fees and taking timing risk each time. A perpetual never expires and is kept in line with its reference price by periodic funding payments between buyers and sellers, so one position can be held as long as the exposure lasts. The letter also points out that the news that moves compute prices, such as model releases, outages and export-control announcements, doesn't keep exchange hours[[1]](https://hyperliquidpolicy.org/computerfc/2026-10-20_hpc_compute_derivatives_rfc_response.pdf).

It doesn't dismiss normal futures. Dated contracts still suit costs with a fixed end, like a training run booked for a particular quarter, and a strip of monthly contracts gives lenders the forward price curve they need to value GPU-backed loans[[4]](https://crypto.news/hyperliquid-policy-center-cftc-ai-compute-perpetuals/).

## GPUs and tokens

The group wants two kinds of contract. One would track the rental price of specified GPU hardware. The other would reference a stated volume of AI inference tokens, the unit developers are actually billed in. Because a token's price reflects both hardware costs and model efficiency, it argues, a GPU-hour contract would only imperfectly hedge an app developer's AI bill[[1]](https://hyperliquidpolicy.org/computerfc/2026-10-20_hpc_compute_derivatives_rfc_response.pdf).

## What it wants the CFTC to do

The letter makes seven recommendations. The main ones: don't hold back listings until the cash market is more transparent, let contracts settle to competing indices that meet a disclosed reliability standard rather than one official series, and let perpetuals go through the existing review process the CFTC already uses, including its 2026 policy statement on perpetual contracts. It backs a settlement-index standard proposed by Douro Labs, the core contributor to the Pyth Network, and argues that onchain venues make trades, funding payments and liquidations directly visible to regulators[[1]](https://hyperliquidpolicy.org/computerfc/2026-10-20_hpc_compute_derivatives_rfc_response.pdf).

On risk, it names three problems specific to compute perps and a fix for each: caps or smoothing on funding rates when a model launch or chip shortage suddenly reprices compute, pre-announced multi-day transitions when an index moves to a new chip generation, and volatility-based margin plus multi-contributor indices so trading in the derivative can't move a thin underlying price[[1]](https://hyperliquidpolicy.org/computerfc/2026-10-20_hpc_compute_derivatives_rfc_response.pdf).

## Who else is in the race

The letter notes that mainstream exchanges are already moving. NYMEX has submitted two cash-settled monthly futures, each covering 730 GPU-hours and settling to a Silicon Data index, and ICE Futures U.S. has announced futures based on Ornn's compute indices, though none had started trading. Architect has announced margined compute perpetuals for institutions through a Bermuda-licensed venue and bought a US exchange to list compute derivatives, and Kalshi lists event contracts on GPU rental prices[[1]](https://hyperliquidpolicy.org/computerfc/2026-10-20_hpc_compute_derivatives_rfc_response.pdf).

## Why it matters

If compute gets a proper futures market, AI companies and the lenders financing data centres could lock in prices the way airlines hedge fuel. Hyperliquid's camp wants the 24/7, never-expiring version that crypto traders already use to be part of that from day one. The CFTC now has to weigh this and the other comments before deciding what compute contracts it will allow, and nothing changes until it does.
