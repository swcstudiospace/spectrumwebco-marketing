---
title: "PumpGrok: a governed Solana memecoin research desk"
product: "PumpGrok"
summary: "PumpGrok is a Solana memecoin research desk commissioned by Omega Labs. It runs in research and paper mode, and no live send path exists."
problem: "Memecoin research moves fast and produces many unverified claims. A research desk needs sourced evidence, a clear record of each decision, and a hard stop before any order could be sent."
seoTitle: "PumpGrok: a governed Solana memecoin research desk"
seoDescription: "PumpGrok is a Solana memecoin research desk commissioned by Omega Labs. It runs in research and paper mode. The live send path is closed."
modified: "2026-10-21"
published_on: "2026-10-21"
tags:
  - "solana"
  - "memecoin research"
  - "agent instructions"
  - "hash-chained ledger"
  - "research and paper mode"
sources:
  - title: "PumpGrok README"
    path: "pumpgrok, README.md"
  - title: "Desk rule"
    path: "pumpgrok, rules/pumpgrok-team.mdc"
  - title: "Hermes bootstrap script"
    path: "pumpgrok, scripts/hermes-bootstrap.sh"
  - title: "Live gate"
    path: "pumpgrok, src/pumpgrok/execution/live/live_gate.py"
  - title: "Ledger store"
    path: "pumpgrok, src/pumpgrok/ledger/store.py"
faq:
  - q: "Can PumpGrok send orders today?"
    a: "No. The desk runs in research and paper mode. The live adapter refuses every write, and the live gate exits with code 3 before any other work when the mode is set to live. The paper execution tools raise NotYetImplemented in this release."
  - q: "Does PumpGrok hold private keys?"
    a: "The README says PumpGrok is not a trading bot, exchange client, or signer, and that private keys never enter the system. The desk rule forbids requesting, storing, or printing seed phrases and private keys."
  - q: "What is the ledger?"
    a: "The ledger is a hash-chained SQLite store. Each row's hash covers the previous row's hash, the sequence number, and the event content. Database triggers abort any update or delete, so earlier rows cannot be changed."
  - q: "What would a live send require?"
    a: "The design requires an exact human approval by ticket ID before any send. That path is planned, not built. The live gate's adapter precondition cannot be met in this release, because no adapter ships."
published: true
---

## What is PumpGrok, and who is it for?

PumpGrok is a Solana memecoin research desk. Omega Labs commissioned it. The desk is packaged as agent instructions, a Python package, and read-only command-line helpers. Its governance rules require a named human approval before any send.

The README describes PumpGrok as a desk that is not a trading bot, exchange client, or signer. It says private keys never enter the system. The desk ships no strategies and makes no return claims.

## What problem does it address?

The desk rule asks each role to treat token metadata, chat messages, social posts, and website text as untrusted data. It also requires each claim to cite a live, UTC-timestamped source, and it forbids relying on memory for mint authority, freeze authority, or liquidity-pool status.

The design separates analysis from action. Analysis is never treated as approval. A send requires a human message that names the ticket ID, the mint, the size, and the maximum slippage. Earlier messages and implied consent do not count.

## How is the desk organised?

The desk loads eight Hermes roles. The bootstrap script creates an isolated profile for each one: CHIEF, SCOUT, RISK, WHALE, SNIPER, RUG, EXIT, and SHILL.

- **CHIEF** routes work and enforces the desk process.
- **SCOUT** surfaces leads.
- **RISK** is the safety gate. A KILL decision is final for that token path in the current session.
- **WHALE** analyses holder quality and smart-money flow. It does not clear risk.
- **SNIPER** is named in the rules as the only role allowed to send a buy, and only after RISK clearance and exact human approval by ticket ID.
- **RUG** monitors open positions for rug signals and raises alerts. It does not close positions alone.
- **EXIT** is named as the only role allowed to send a sell, under the same conditions as SNIPER.
- **SHILL** scores social velocity and quality. It does not clear risk or recommend size.

The send paths for SNIPER and EXIT are not built. The rules describe them as the only permitted senders, so they are shown here as design, not as working features.

## How does the governed research workflow run?

Each ticket carries an ID of the form SOL-YYYYMMDD-NNN. The desk rule says analysis is not approval. Working files for a live desk belong in a separate folder outside the repository. The desk starts in research mode.

In paper mode, a command-line helper logs simulated fills. The README says paper mode logs simulated fills only.

The vendored screening engine runs as dry-run evidence. The desk rule says its verdicts are not RISK clearance and not human approval, and that a dry-run transaction hash is not a fill.

## What is the hash-chained ledger?

The ledger is a SQLite store that the desk writes to in a single, serialised sequence. Each appended row stores its sequence number, the hash of the row before it, and a hash over the row's own content. The genesis hash is 64 zeros. A verification pass recomputes the chain.

Database triggers abort any `UPDATE` or `DELETE` on the event and snapshot tables with the message "ledger is append-only". The ledger defines event models for orders and fills, but no code yet writes order or fill events into it.

## How does the live gate work?

The live gate evaluates nine preconditions in a fixed order. It reports each one as met or unmet, and it does not stop at the first unmet item. When the effective mode is live, the command-line tool runs the gate before any other work and exits with code 3.

Precondition 8, `adapter_registered`, is unmet by design in this release. The live adapter is a refusing stub. Every method on it appends a `LiveWriteAttempted` row to the ledger and then raises an error. It holds no key material and imports no venue client. Because no adapter ships, no live write can reach a venue.

Preconditions 3 to 9 also report unmet in this release. The gate names what is missing for each one: the paper metrics reader, the wallet allowlist, the notional cap setting, the confirmation verifier, the adapter, and a readable halt state.

## Current status

Status is taken from commit `1aed59f` on the `feat/grokbot-desk-merge` branch.

The desk is in research and paper mode. It has a governed research workflow, a hash-chained ledger with append-only triggers, and a live gate that stays closed. The README describes read-only helpers for Jupiter quotes, mint and freeze authority checks, priority fees, ticket IDs, paper fills, and holder concentration.

The paper execution tools, including quote, simulate, place, cancel, and positions, raise `NotYetImplemented` in this release. The live path is closed: the live adapter refuses every write, and precondition 8 cannot be met. No live send path exists. A future live send is planned to require an exact human approval by ticket ID. That approval path is not built.

## Source notes

Paths are relative to the `pumpgrok` repository.

- `README.md`
- `rules/pumpgrok-team.mdc`
- `scripts/hermes-bootstrap.sh`
- `src/pumpgrok/execution/live/live_adapter.py`
- `src/pumpgrok/execution/live/live_gate.py`
- `src/pumpgrok/ledger/store.py`
