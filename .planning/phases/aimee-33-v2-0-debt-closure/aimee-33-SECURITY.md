---
phase: "33"
slug: "v2-0-debt-closure"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: "2026-10-12"
---

# Phase 33 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| visitor join and scheduled summon → Convex mutations | Concurrent untrusted triggers race to create a paid Tavus conversation | Meeting room lease stamps and Tavus conversation ids |
| Tavus webhook → tavusEvent and sweep | Transcript and analysis arrive in either order and must not double-send email | Voice transcript, analysis and recap send state |
| booking route → owner issue payload | Error text crosses into operator mail | `result.error` summon failure text only |
| visitor plan and chapter input → genui model call | Untrusted scene identity crosses into cached model scenes | Meeting token, plan id and chapter slug |
| tool-call cue payloads → chapter frame title and src | Slug and page numbers reach the rendered frame | Allowlisted chapter slug and clamped page integer |
| harness stub → rendered zones | Synthesized events drive real production handlers | Test-only synthesized events |
| kb manifest → Tavus knowledge ingestion | Operator-only docs cross into visitor-reachable retrieval | Knowledge-base document names and contents |
| authored PAL definition → live Tavus PAL | Drift between script truth and provisioned identity | PAL layers, tools and document sets |
| Tavus API reference → comparison fields | Only documented response fields enter the check | Live tool and ready document fields |
| future tool callers → draft mutations | New writers could store uncleaned visitor or model text | Preference windows and screen observation text |
| conversation_id → visitor email → Hindsight tags | Visitor identity crosses into a shared memory bank query | `participantTag` hash only; the address never leaves the server |
| Hindsight env → recall fetch | Missing credentials must fail closed, never unscoped | Recall query scoped by visitor tag |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-33-01-01 | Denial of service (billing) | claimSummon, claimRoom, finishSummon, sweep | high | mitigate | Single `roomClaimedAt` lease (D-01): `convex/meetings.ts:363,365` claimSummon returns null on an existing conversation, room or live lease, else stamps it; `convex/room.ts:81-82` claimRoom returns `pending` on a live lease; sweep skips a live lease (`convex/meetings.ts:721`); `ROOM_LEASE_MS = 90_000` (`convex/lib/room.ts:7`). Visitor wins (D-02): finishSummon no-ops on a different id (`convex/meetings.ts:382-389`); saveRoom always stores the visitor's room (`convex/room.ts:117-123`). WR-01 compare-and-clear on `claimedAt` at `convex/meetings.ts:380,440,445` and `convex/room.ts:108,123`, callers at `:141,:163,:167`. Timeout: `convex/lib/tavus.ts:115` `AbortSignal.timeout(30_000)` (30 s < 90 s lease) in the default runtime (no `"use node"` in `convex/*.ts`). Runtime support verified by the orchestrator in convex-backend source: `npm-packages/udf-runtime/package.json` pins abortcontroller-polyfill 1.7.6, whose dist defines static `AbortSignal.timeout` (1.7.5 did not); `03_abort_signal.ts` installs it globally; `26_fetch.ts` builds `new Request(resource, options)` and `23_request.ts` `convexV8ObjectFromRequest` serializes `request.signal` into a Rust-side stream closed on abort; `crates/isolate/src/environment/action/mod.rs` filters `TaskType::Sleep` out of the dangling-op count, so the leftover timer neither blocks the action nor logs an unawaited-operation warning. Race tests: `convex/meetings.test.ts:1397-1401`, `:1447-1460`, `:1492-1500`, `:1515-1518`, `:1525-1545` | closed |
| T-33-01-02 | Tampering | finishSummon id guard | medium | mitigate | `convex/meetings.ts:386-389` never overwrites a different existing `tavusConversationId`; the losing summon writes back only its own lease release (compare-and-clear at `:380`) and returns `{retry:false}`; pinned by `convex/meetings.test.ts:1495-1503` | closed |
| T-33-01-03 | Information disclosure | voice recap email timing | low | mitigate | `convex/meetings.ts` voice branch: `voiceRecapSentAt` duplicate guard, `RECAP_LEASE_MS` claimable lease, `voiceRecapDueAt` armed only if unset; sweep voice leg skips sent or leased recaps and is bounded by `MAX_RECAP_ATTEMPTS`; send-side guard at `app/api/meetings/notify/route.ts:37`; `lib/meetings.ts:137` marks `meetings:markVoiceRecapSent` after delivery; test `app/api/meetings/notify/route.test.ts:122-126` | closed |
| T-33-01-04 | Tampering (supply chain) | npm installs | high | mitigate | `git diff --quiet 0428e75 -- package.json package-lock.json` exits 0; neither file is in the diff stat | closed |
| T-33-01-05 | Information disclosure | owner issue payload | low | accept | Issue carries only `result.error` (`app/api/meetings/route.ts:241`), operator-visible summon failure text (see Accepted Risks Log AR-33-01) | closed |
| T-33-02-01 | Tampering | genui scene cache | medium | mitigate | Scene-identity key `${token}\|${plan?.id ?? "-"}\|${knownChapter(body?.chapterSlug) ?? "-"}` (`app/api/meetings/genui/route.ts:98`) drives the throttle, in-flight set and scene cache (D-06); WR-02 `boundSceneMap` caps `genuiLastCall` and `genuiScenes` at `GENUI_SCENE_CACHE_MAX = 2000`, `genuiInFlight` self-bounded by add/finally-delete; client `acceptGenuiScene` in `lib/call-scene.ts` accepts only a null or equal plan, wired at `components/draft/MingRoom.tsx:1033` with the `activePlanId` sent as `planId` at `:1029` | closed |
| T-33-02-02 | Tampering | chapter frame title and src | low | mitigate | `lib/camera-deck.ts` `CAMERA_CHAPTERS` carries `pages`; `pageNumber(value, slug)` clamps to `PAGES[slug] ?? MAX_PAGE` (D-07); both `applyDeckCue` return paths pass the resolved slug; slug allowlist (`SLUGS`, `chapterSlug`) untouched; frame src and title at `MingRoom.tsx:1393,1403` | closed |
| T-33-02-03 | Information disclosure | chapter frame iframe | low | accept | Src is `/ming/presentations/${chapter.slug}.pdf#page=${chapter.page}` (`MingRoom.tsx:1393,1403`) with an allowlisted slug and clamped page; no visitor data (AR-33-02) | closed |
| T-33-02-04 | Denial of service | per-key model calls | low | accept | `GENUI_MIN_INTERVAL_MS = 5000` per scene key; token must match `/^[a-f0-9]{32}$/` (`genui/route.ts:82`); model runs only when `hasCard`; plan via `lookupPlan` and chapter via `knownChapter` allowlists (AR-33-03) | closed |
| T-33-02-05 | Tampering (supply chain) | npm installs | high | mitigate | Same evidence as T-33-01-04: package.json and lockfile unchanged vs 0428e75 | closed |
| T-33-03-01 | Information disclosure | README knowledge ingestion | medium | mitigate | Listing filters `name.toLowerCase() !== "readme.md"` (`lib/ming-kb.ts:33`); `readDocument` resolves only through `listDocuments`, so `app/ming/kb/[slug]/route.ts` returns 404 for README in any casing (route test `:48`); ingested manifest `scripts/tavus-pal.mjs:684` fetches `/ming/kb` built from `listDocuments`, and the `--check` expectation at `:1284` uses it too (D-15) | closed |
| T-33-03-02 | Spoofing | conferencing invite identity | medium | mitigate | `scripts/tavus-pal.mjs` conferencing username, allowlist and `TAVUS_CONFERENCING*` code deleted; create uses `layers: liveLayers`; update PATCHes `remove /layers/conferencing` when present (`:1219-1221`); `.env.example` drops the three env vars; `lib/tavus-drift.ts:252-264` flags any live conferencing username or allowlist as drift; grep finds no remaining `TAVUS_CONFERENCING`, `TAVUS_INVITE_ALLOWLIST` or `tavusinvite` references (D-12) | closed |
| T-33-03-03 | Tampering | live PAL drift | medium | mitigate | `lib/tavus-drift.ts` `oneToolRows` compares url (trailing slash normalised), method (default POST), auth name/location and parameter and required name sets; unreported fields become `unknown`, never drift; `toolRows` returns all-unknown when `liveTools === null`; documents compared via `set("documents", expected.documentNames, live.liveReadyDocumentNames)`; the script feeds full tool objects and ready `document_name`s (D-13) | closed |
| T-33-03-04 | Tampering (supply chain) | npm installs | high | mitigate | Same evidence as T-33-01-04: package.json and lockfile unchanged vs 0428e75 | closed |
| T-33-04-01 | Tampering | notePreference and observeScreen stored text | medium | mitigate | `convex/draft.ts:185` notePreference refuses any channel outside the shared `PREFERENCE_CHANNELS` allowlist (`convex/lib/draft.ts:12-16`, `isPreferenceChannel`, also used by `app/api/tavus/tools/followup-preference/route.ts:13`) with `{ok:false, reason:"channel"}`, in addition to `cleanBeat(args.windows, TEXT_MAX)` at `:186-187`; observeScreen runs `cleanBeat(args.text, TEXT_MAX)` at `:199-200`; both return `{ok:false, reason}` on refusal (D-17); test `convex/draft.test.ts` "refuses an unknown preference channel and stores nothing" (commit 9f6e2a2); `noteChecklist` and `checklistProgress` removed from PUBLIC_KEYS, schema, DraftCard, readback and PDF | closed |
| T-33-04-02 | Information disclosure | Hindsight recall across visitors | high | mitigate | `app/api/tavus/tools/recall-hindsight/route.ts:20` sends `tags: [tag], tags_match: "any_strict"`; `:46-47` `loadTool("query","draft:visitorTag")` returns FAIL before any fetch when unresolved; `convex/draft.ts:228-235` visitorTag returns null without a meeting or email and resolves through `byConversation` (intro and voice ids); `recallHindsight` has a single call site (`:48`) with a required tag (D-14) | closed |
| T-33-04-03 | Information disclosure | visitor address in tags or logs | high | mitigate | `convex/lib/tavus.ts:22-25` participantTag is `swc-` plus 24 hex characters of SHA-256 over the trimmed, lowercased email; `visitorTag` returns only `{ tag }` (`convex/draft.ts:234`); the recall route has no `console.*`; the only logger on the path (`lib/tavus-tool-body.ts:59`) logs `{ name, error }` with no address (D-14) | closed |
| T-33-04-04 | Tampering (supply chain) | npm installs | high | mitigate | Same evidence as T-33-01-04: package.json and lockfile unchanged vs 0428e75 | closed |

*Status: open · closed · open — below high threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above workflow.security_block_on count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-33-01 | T-33-01-05 | The owner issue email carries only `result.error`, summon failure text the operator already sees (`app/api/meetings/route.ts:241`) | Plan threat model (aimee-33-01-PLAN.md), confirmed in code by gsd-security-auditor | 2026-10-12 |
| AR-33-02 | T-33-02-03 | The chapter iframe loads only allowlisted in-repo decks at `/ming/presentations/<slug>.pdf#page=<clamped int>`; the fragment carries no visitor data | Plan threat model (aimee-33-02-PLAN.md), confirmed in code by gsd-security-auditor | 2026-10-12 |
| AR-33-03 | T-33-02-04 | At most one model call per (token, plan, chapter) per 5 s; tokens must be 32 hex characters with a resolvable card, and plan and chapter are allowlisted, so the per-meeting key space is bounded | Plan threat model (aimee-33-02-PLAN.md), confirmed in code by gsd-security-auditor | 2026-10-12 |

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-10-12 | 18 | 18 | 0 | gsd-security-auditor (ASVS level 1, block_on high; scope `git diff 0428e75`; 15 mitigate verified in code, 3 accept logged above as AR-33-01..03) |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-10-12
