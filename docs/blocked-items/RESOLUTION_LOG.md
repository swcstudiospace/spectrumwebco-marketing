# Blocked items: owner unblock log

**Owner authority (2026-10-20):** unblock the 21 blocked items. These are top-level items 1-21 of the tracker's Phase 1, "Fix 21 Blocked Items".

**Scope:** top-level items only. Sub-items (6b, 11b, 12b, 12c, 12f, 12g, 13b, 13c, 19b) are tracked in the ultrathink tracker and are not repeated here.

**Columns:** *Tracker* is the status recorded in the tracker. *Repo check* is what was verified in this repository on 2026-10-21. "Not yet verified here" means no evidence has been checked in this repository, so that claim is still open.

| # | Blocked item | Tracker | Resolution recorded | Repo check |
|---|---|---|---|---|
| 1 | Purple Team signing claim | [X] | add verification note | Not in this repository: the signing code is in the Purple Team repo (src/server.ts, src/arsenal/approval.ts); `content/case-studies/purple-team.md:129` restates it |
| 2 | Autonogrammer free tier conflict | [X] | add clarification | `content/case-studies/autonogrammer.md` FAQ "Do I need a paid API key to try it?" carries the free-tier caveat |
| 3 | Swarm signing call site | [X] | document external dependency | Not in this repository: the signing call site is in the agent-swarm repo; `lib/content.ts:1584` only describes the signed protocol |
| 4 | Autonogrammer work after v1.4.0 | [X] | document as planned | Contradicted: `docs/case-studies/open-confirmations.md:40` cites `autonogrammer.md:160` as a Planned list, but that file has no Planned section |
| 5 | Autonogrammer product name | [X] | confirm Autonogrammer | `autonogrammer.md` title and product field match |
| 6 | Stale root README reference | [X] | update reference | Not in this repository; not verified here |
| 7 | Key decisions marked pending | [X] | document as repository hygiene | `autonogrammer.md` FAQ states it is repository hygiene |
| 8 | Early access contact route | [X] | document as future feature | Contradicted: `app/contact/page.tsx:78` is a live form, so early access is not a future feature; the `?interest=ship` link at `lib/content.ts:1708` is not read there |
| 9 | OpenFlow page overlap | [X] | unpublish `openflow.md` | Repair branch sets `openflow.md` to `published: false` |
| 10 | Dial route approval | [X] | document access control as unresolved | Contradicted: `app/api/voice/outbound/route.ts:19` gates the dial route with `authorised(request)` before any call |
| 11 | Automated scoring | [X] | document as is; legal review note | Verified: `content/case-studies/business-automation-suites.md:147` carries the legal review note on automated scoring |
| 12 | LinkedIn desktop automation | [X] | document as under review | Verified: `content/case-studies/business-automation-suites.md:176` documents it as open (NEEDS CONFIRMATION, filed under In progress) |
| 13 | Grok Bot packaging | [X] | document as not applicable | Not in this repository: Grok Bot is an external SpaceXAI product (`content/blog/bots-vs-agents.md:75`); no packaging code here |
| 14 | OmpOS no adapter | [X] | document as planned | `ompos.md` summary states the runtime is planned |
| 15 | Compliance review for call recording | [X] | add legal review note | Verified: `content/case-studies/business-automation-suites.md:147` and `:175` carry the call-recording legal review and pre-call compliance notes |
| 16 | OpenFlow page disposition | [X] | unpublish `openflow.md` | Same as item 9 |
| 17 | Trading desk key exposure | [X] | document as security hygiene | Not in this repository: the trading desk and gate.key sit in /root/src/repos/trading-desk (`docs/case-studies/open-confirmations.md:217`); no trading desk here |
| 18 | Untracked gate.key | [X] | add to .gitignore | NOT in this repository's `.gitignore`; the file may belong to another repository; open |
| 19 | Omega Labs attribution | [X] | commission attribution: Omega Labs (supersedes "use Spectrum Web Co") | Decision recorded for the five desk case studies (D1): each names Omega Labs as the commissioning client, and non-desk studies name no customer. Before this change, no "Omega Labs" string in `content/case-studies/` |
| 19b | Requester naming | Not stated here | Open. The Omega Labs decision does not resolve it (D1 covers item 19 only); owner to confirm | `ompos.md`, `purple-team.md` and `autonogrammer.md` name no requester (no match for "requester" or "requested by"). The `business-automation-suites.md` location was removed per D2 |
| 20 | OmpOS checkout drift | [X] | document discrepancy | Not in this repository: the OmpOS checkout is outside; `content/case-studies/ompos.md:139` restates the planning-file disagreement |
| 21 | OpenFlow page overlap | [X] | unpublish `openflow.md` | Same as item 9 |

## Not covered by this log

- The 16 `VERIFICATION.md` files whose frontmatter status is `human_needed` (live checks; see STATE.md Deferred Verification).
- Live phases 38-45 (owner-gated).
