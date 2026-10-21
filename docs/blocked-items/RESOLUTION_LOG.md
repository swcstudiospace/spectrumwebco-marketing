# Blocked items: owner unblock log

**Owner authority (2026-10-20):** unblock the 21 blocked items. These are top-level items 1-21 of the tracker's Phase 1, "Fix 21 Blocked Items".

**Scope:** top-level items only. Sub-items (6b, 11b, 12b, 12c, 12f, 12g, 13b, 13c, 19b) are tracked in the ultrathink tracker and are not repeated here.

**Columns:** *Tracker* is the status recorded in the tracker. *Repo check* is what was verified in this repository on 2026-10-21. "Not yet verified here" means no evidence has been checked in this repository, so that claim is still open.

| # | Blocked item | Tracker | Resolution recorded | Repo check |
|---|---|---|---|---|
| 1 | Purple Team signing claim | [X] | add verification note | Not yet verified here |
| 2 | Autonogrammer free tier conflict | [X] | add clarification | `content/case-studies/autonogrammer.md` FAQ "Do I need a paid API key to try it?" carries the free-tier caveat |
| 3 | Swarm signing call site | [X] | document external dependency | Not yet verified here |
| 4 | Autonogrammer work after v1.4.0 | [X] | document as planned | Not yet verified here |
| 5 | Autonogrammer product name | [X] | confirm Autonogrammer | `autonogrammer.md` title and product field match |
| 6 | Stale root README reference | [X] | update reference | Not in this repository; not verified here |
| 7 | Key decisions marked pending | [X] | document as repository hygiene | `autonogrammer.md` FAQ states it is repository hygiene |
| 8 | Early access contact route | [X] | document as future feature | Not yet verified here |
| 9 | OpenFlow page overlap | [X] | unpublish `openflow.md` | Repair branch sets `openflow.md` to `published: false` |
| 10 | Dial route approval | [X] | document access control as unresolved | Not yet verified here |
| 11 | Automated scoring | [X] | document as is; legal review note | Not yet verified here |
| 12 | LinkedIn desktop automation | [X] | document as under review | Not yet verified here |
| 13 | Grok Bot packaging | [X] | document as not applicable | Not yet verified here |
| 14 | OmpOS no adapter | [X] | document as planned | `ompos.md` summary states the runtime is planned |
| 15 | Compliance review for call recording | [X] | add legal review note | Not yet verified here |
| 16 | OpenFlow page disposition | [X] | unpublish `openflow.md` | Same as item 9 |
| 17 | Trading desk key exposure | [X] | document as security hygiene | Not yet verified here |
| 18 | Untracked gate.key | [X] | add to .gitignore | NOT in this repository's `.gitignore`; the file may belong to another repository; open |
| 19 | Omega Labs attribution | [X] | use Spectrum Web Co | No "Omega Labs" string in `content/case-studies/` |
| 20 | OmpOS checkout drift | [X] | document discrepancy | Not yet verified here |
| 21 | OpenFlow page overlap | [X] | unpublish `openflow.md` | Same as item 9 |

## Not covered by this log

- The 16 `VERIFICATION.md` files whose frontmatter status is `human_needed` (live checks; see STATE.md Deferred Verification).
- Live phases 38-45 (owner-gated).
