---
phase: aimee-44-just-ming-drop-the-repeated-si-host-phrasing
plan: 06
subsystem: pal-provisioning
tags: [tavus, pal, knowledge-base, recrawl, check]
requires:
  - phase: aimee-44-01
    provides: visitor copy that says Ming
  - phase: aimee-44-04
    provides: the subtractive PAL identity paragraph and the just-Ming call context
  - phase: aimee-44-05
    provides: the Ming-only knowledge documents
provides:
  - Meet PAL re-provisioned in place on the merged wording
  - Voice PAL re-provisioned in place on the merged wording
  - Changed swc-ming documents recrawled from production after the deploy
  - Both --check commands exit 0 with zero drift
affects: [phase-38 re-verification, phase-40 live-call grader]
actuals:
  tokens: 0
  tasks: 3
  commits: 0
tech-stack:
  added: []
  patterns: [secret-scoped single-shell capture, id assertion before any PAL write, one profile at a time]
key-files:
  created:
    - .planning/phases/aimee-44-just-ming-drop-the-repeated-si-host-phrasing/aimee-44-06-SUMMARY.md
  modified: []
key-decisions:
  - "Retry the five mock-meeting recrawls one at a time after Tavus returned 429 too-many-crawls; a skipped recrawl keeps the previous document, so those five were not left on the 10 October crawl"
  - "The voice run's own recrawl skips are keep-existing, including the hourly cooldown on documents just refreshed; it does not undo the fresh crawls"
requirements-completed: [WORD-03]
coverage:
  - id: D1
    description: "Both PALs updated in place and both drift checks exit 0"
    requirement: "WORD-03"
    verification:
      - kind: other
        ref: "node scripts/tavus-pal.mjs --check exit 0 (0 drift, 102 ok, 1 unknown) and --check --outbound exit 0 (0 drift, 101 ok, 1 unknown)"
        status: pass
    human_judgment: false
  - id: D2
    description: "Changed knowledge documents recrawled from production and the tagged set is ready"
    requirement: "WORD-03"
    verification:
      - kind: other
        ref: "GET /v2/documents?tags=swc-ming count 38, not_ready 0; changed slugs 00, 06, 13-17 and 26 last_crawled_at after production deploy 2026-10-14T09:14:06Z"
        status: pass
    human_judgment: false
duration: ~40min
completed: 2026-10-14
status: complete
---

**Both PALs now carry the Ming-only prompt, the changed knowledge documents were recrawled from production, and both drift checks exit 0.**

## Entry gate

Recorded before the writes. The tree was `5bdc8fb` (`origin/main`, PR #33). Production deployment `dpl_HGG3DaSSLzk3QmKoxvPRtRTQyrfF` is READY, created 2026-10-14T09:14:06Z, and `www.spectrumweb.co` points at it. Production `/ming/kb` already served the merged wording: `00` contains "Solutions Architect who hosts intro calls" and not "SI video host"; `06` says "Ming joins on time" and not "SI host"; `13` through `17` open "Hi, I'm Ming."; `26` says "names the topic, Ming,". The manifest lists 32 documents.

Pre-write reads, names and ids only:

- Meet `p3d4964b89c3`, pal_name Ming Chen - Spectrum Web Co Solutions Architect, connector `cb-957c05c70ed8` tool `save_issue`.
- Voice `p59f24f7ac73`, pal_name Ming Chen - Spectrum Web Co Voice Architect, same connector and tool, `updated_at` 2026-10-14T06:04:45Z, still on the previous identity paragraph.

`TAVUS_API_KEY` and `SITE_SERVER_SECRET` were captured with `env -u CONVEX_DEPLOY_KEY npx --no-install convex env get --deployment loyal-scorpion-703 NAME` inside one shell per run, tracing off, and passed only as child env. No `env` or `printenv`. No `TAVUS_FORCE`. No conversation, preview, email, text, deploy, create or delete.

## Task 2: Meet PAL

`TAVUS_PAL_ID` was set to `p3d4964b89c3` and asserted equal to that id before the write. The pre-write GET matched the meet pal_name. `SITE_URL=https://www.spectrumweb.co`. `TAVUS_CONNECTORS` was the single Linear connector `cb-957c05c70ed8` with tool `save_issue`. No `TAVUS_FACE_ID` on the write.

The meet run exited 0 (`Updated Ming (meet)`, not Created). Live read after the run: `updated_at` 2026-10-14T09:43:13.795146Z, objectives `o56154facdb15`, 26 guardrails, system prompt 19,904 characters (4,976 tokens). The prompt contains "the Solutions Architect who hosts intro calls", does not contain "the SI Solutions Architect (Super Intelligence) who hosts", and still contains "If asked whether you are a person". `disclosure_type` is `always`. Spoken disclosure: "Just so you know, I'm Ming, the SI host for Spectrum Web Co, a Super Intelligence, not a person." On-screen disclosure: "You're speaking with Ming, an SI host for Spectrum Web Co. This call is transcribed." Connector unchanged.

The run recrawled the corpus. Tavus answered 429 "Too many crawls in progress" for a stretch of documents, and the script keeps the existing document on 429. The five mock-meeting documents were still on their 10 October crawl, so they were recrawled one at a time after that run. Each returned HTTP 202 and reached `ready` with a new `last_crawled_at`. The voice run later skipped those five with "Recrawl cooldown", which keeps the fresh crawl.

## Task 3: Voice PAL

`TAVUS_OUTBOUND_PAL_ID` was set to `p59f24f7ac73` and asserted equal to that id before the write. The pre-write GET matched the voice pal_name. Same site URL and the same single connector. No `TAVUS_FACE_ID` on the write.

The voice run exited 0 (`Updated Ming (voice)`, not Created). `TAVUS_OUTBOUND_PAL_ID=p59f24f7ac73`. Objectives `o38d87c9d850d`. 26 guardrails. Skills attached: `internet_search`, `memory`. Pronunciation dictionary `pd_f526d67549bc4b7a`. System prompt 19,875 characters (4,969 tokens). Live read: `updated_at` 2026-10-14T10:01:10.868677Z, same identity and disclosure result as the meet PAL, same single connector and tool.

## Checks

Both checks passed `TAVUS_FACE_ID=r16378524035` and the Sydney chapter map (`how-we-build=d7-ca577c0763c1,video-intake=d5-09e44c57dc5e,convex-and-supabase=d9-c212e9ab42a7,rag-assistant=dc-62c895f1dfa8,consented-voice=d2-ce63785e4be1,member-dashboard=df-343eb12a328d`). The meet check also passed `TAVUS_CHAPTER_DOCUMENTS`. The only unknown row on each is `layers.knowledge_base` (not reported by the API).

| Profile | Command | Exit | Result |
|---|---|---|---|
| Meet `p3d4964b89c3` | `node scripts/tavus-pal.mjs --check` | 0 | 0 drift, 102 ok, 1 unknown |
| Voice `p59f24f7ac73` | `node scripts/tavus-pal.mjs --check --outbound` | 0 | 0 drift, 101 ok, 1 unknown |

The meet check was re-run after the mock-meeting crawls had returned to `ready`. `system_prompt`, both disclosure fields, `documents` and `layers.mcp.connectors` are ok on both. The voice profile has no chapter row.

## Documents

`GET /v2/documents?tags=swc-ming&limit=100`: 38 documents, none outside the manifest plus six chapters, none other than `ready`. The document object does not echo crawled text. Each changed document's `document_url` is the production `/ming/kb` page, `last_refresh_status` is `ok`, and `last_crawled_at` is after the 09:14 production deploy. Those production pages are the merged wording.

`20-followup-and-recap-contract` is still the 10 October crawl. Its source last changed on 9 October, so the ready document matches the repo. It was not part of the phase 44 wording edit. The other documents whose crawl time is the phase 38 run (about 06:01) were not edited by phase 44 either.

| document_name | document_id | status | last_crawled_at |
|---|---|---|---|
| 00-ming-brief | da-0c0a312d57a6 | ready | 2026-10-14T09:42:44Z |
| 01-what-we-build | d2-31ae39980303 | ready | 2026-10-14T09:42:52Z |
| 02-solution-architecture-playbook | d6-a65f1520ea37 | ready | 2026-10-14T09:42:44Z |
| 03-reference-architectures | d8-62a71c50d4a4 | ready | 2026-10-14T09:42:49Z |
| 04-discovery-questions | d1-eb85f711c13b | ready | 2026-10-14T09:42:52Z |
| 05-engagement-model-and-boundaries | d4-a8cde61f13d4 | ready | 2026-10-14T09:44:43Z |
| 06-faq-and-objections | d1-1e5deafce666 | ready | 2026-10-14T09:44:44Z |
| 07-sample-build-plans | d0-50f03de6f36c | ready | 2026-10-14T09:44:49Z |
| 08-speech-and-edge-cases | d5-17bfd47a5886 | ready | 2026-10-14T09:44:52Z |
| 09-tools-slides-and-voice | d0-e312349e9c95 | ready | 2026-10-14T09:44:52Z |
| 10-sample-meeting-transcripts | d4-b22746992c26 | ready | 2026-10-14T10:00:59Z |
| 11-vendor-landscape-cloud-and-ai | d9-b3b4eb5d9a19 | ready | 2026-10-14T10:00:58Z |
| 12-vendor-landscape-business-saas | d9-1a9931227df2 | ready | 2026-10-14T10:01:05Z |
| 13-mock-meeting-video-intake | dd-8a68920beb19 | ready | 2026-10-14T09:58:05Z |
| 14-mock-meeting-convex-and-supabase | d9-c8469110d80a | ready | 2026-10-14T09:58:30Z |
| 15-mock-meeting-rag-assistant | d4-3ca8d3906732 | ready | 2026-10-14T09:58:58Z |
| 16-mock-meeting-consented-voice | d0-679867046a25 | ready | 2026-10-14T09:59:26Z |
| 17-mock-meeting-member-dashboard | d8-d43c99d921a9 | ready | 2026-10-14T09:59:50Z |
| 18-how-to-probe-by-customer-type | da-45a3bc56ad6d | ready | 2026-10-14T10:01:09Z |
| 19-how-to-probe-by-customer-type-part-2 | d0-df670e58fd31 | ready | 2026-10-14T10:01:13Z |
| 20-followup-and-recap-contract | d0-2b8c6eeeee37 | ready | 2026-10-10T00:51:46Z |
| 21-privacy-memory-and-data | d7-3eae4a6101b4 | ready | 2026-10-14T09:43:04Z |
| 22-room-only-meeting-guide | d4-bdb3ac8a333a | ready | 2026-10-14T09:43:07Z |
| 23-rescue-and-access-preconditions | df-784c1eae519f | ready | 2026-10-14T06:01:43Z |
| 24-hiring-intake-depth | d3-ac27c7b2d558 | ready | 2026-10-14T09:43:11Z |
| 25-rag-and-model-choice-scoping | d7-70f5356467bf | ready | 2026-10-14T09:43:11Z |
| 26-meeting-invites | da-bff77529a5cb | ready | 2026-10-14T09:43:14Z |
| 27-call-visuals | de-b07d7af658de | ready | 2026-10-14T06:01:49Z |
| 28-question-checklist | da-a7b18f40963f | ready | 2026-10-14T06:01:45Z |
| 29-products-services-tools | d4-28553c91dcc1 | ready | 2026-10-14T06:04:52Z |
| 30-case-studies | df-60d06b9dd5cc | ready | 2026-10-14T10:01:17Z |
| 31-build-plan-and-checklist | d0-bae8d996a085 | ready | 2026-10-14T10:01:24Z |
| how-we-build | d7-ca577c0763c1 | ready | 2026-10-14T06:02:23Z |
| video-intake | d5-09e44c57dc5e | ready | 2026-10-14T06:02:21Z |
| convex-and-supabase | d9-c212e9ab42a7 | ready | 2026-10-14T09:43:23Z |
| rag-assistant | dc-62c895f1dfa8 | ready | 2026-10-14T10:01:31Z |
| consented-voice | d2-ce63785e4be1 | ready | 2026-10-14T09:43:30Z |
| member-dashboard | df-343eb12a328d | ready | 2026-10-14T06:05:04Z |

## What is still for the owner

The phase 40 live call grades whether the spoken disclosure plays before the greeting and the greeting opens "I'm Ming". The D-14 keep of the `/book` meta description and the guide frontmatter is still the owner's decision. Neither blocks WORD-03.
