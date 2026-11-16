---
phase: 59
plan: aimee-59-01
status: complete
completed: 2026-11-16
linear: [SPE-32674]
---

# aimee-59-01 Summary: USSR Stack rename (Substrate and Swarm)

Owner decision (2026-11-16): the products are named **Substrate** and **Swarm** across the entire website, links and URLs included. Together with Ultrathink, Realm and GSD-Core they form the GSD's USSR Stack. The GitHub repositories are already `swcstudiospace/swarm` (public) and `swcstudiospace/substrate` (private).

## Changes
- **Site.** Tool slugs `agent-swarm` → `swarm` and `agent-substrate` → `substrate` in `lib/content.ts` and `lib/repos.ts`. Every page, label, FAQ, SEO title and description, JSON-LD, sitemap and `llms.txt`/`llms-full.txt` entry is built from those entries, so they all follow. Stage labels for the tools and kanban rigs are renamed. The entity rules in `lib/entities.ts` now treat Swarm and Substrate like Realm.
- **Redirects.** `next.config.ts` has permanent (308) redirects `/tools/agent-swarm/:path*` → `/tools/swarm/:path*` and `/tools/agent-substrate/:path*` → `/tools/substrate/:path*`, which also cover the opengraph images.
- **Content.** Blog and case-study copy and links are renamed, along with the docs/case-studies ledgers.
- **Ming.** The plan ids `agent-swarm`/`agent-substrate` become `swarm`/`substrate` in the plans, flows, scene, deck, Convex draft, member presets, docs/ming and MEETINGS-SETUP. The mock-meeting files and chapter PDFs are renamed, and the two PDF titles were rewritten with valid xref tables.

## Kept on purpose
- The `next.config.ts` redirect sources.
- `lib/repos.ts` `formerNames: ["agent-swarm"]`, which records GitHub's real repository redirect.
- Moonshot AI's own "Agent Swarm" (Kimi) in `cowork-applications.md`.
- The generic phrase "recruitment agent swarm" in `recruitment-desk.md`.

## Owner action
The live Tavus PAL still carries the old plan ids. Run `node scripts/tavus-pal.mjs`, then set `TAVUS_CHAPTER_DOCUMENTS` to the map it prints. Until then the room shows no deck for Swarm and Substrate.

## Verification
- `rg -i "agent[ _-]?(substrate|swarm)"` returns only the kept items above.
- `/tools/agent-swarm` and `/tools/agent-substrate`, plus their opengraph-image paths, return 308 to the new paths. The new paths return 200.
- tsc and lint are clean, and vitest is green except for the environment-dependent `scripts/build.test.ts` failures, which are identical on main.
- `lib/ming-decks` passes 94/94.
