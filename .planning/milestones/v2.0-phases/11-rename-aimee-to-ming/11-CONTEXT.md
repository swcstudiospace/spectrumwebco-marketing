# Phase 11: Rename aimee to ming - Context

**Gathered:** 2026-10-09
**Status:** Ready for planning
**Mode:** Auto-generated (discuss skipped via workflow.skip_discuss)

<domain>
## Phase Boundary

The repository matches the persona: the knowledge base, routes, libraries, tests, provisioning script contracts (tag, usernames, crawl URLs), setup docs, runbook and public prose all say ming; only the planning history, the unrelated product name aimeecodes and the retirement note for the old PAL still say aimee.
</domain>

<decisions>
## Implementation Decisions

### User decisions (2026-10-09)

- "Our PAL has changed names and as such so does our folder.. from aimee to ming": the folder, the routes, the modules, the Tavus tag and the usernames all move. The Phase 10 decision to keep the internal slugs is superseded.
- A fresh PAL is created from the script (Phase 9 decision), so the new tag `swc-ming` registers fresh Tavus documents at the new URLs; the old PAL `pf4fee2148aa` keeps `spectrumweb-aimee` and the `swc-aimee` documents until it is retired in Phase 15. Nothing in Tavus is touched by this phase.
- The historical `.planning/` phase documents stay as written (history); only live planning docs (PROJECT, ROADMAP, REQUIREMENTS, STATE, the runbook 05-USER-SETUP.md and .planning/tavus/mutation-plan.md) follow the rename.

### Claude's Discretion

Use `git mv` so history follows the files. Keep exported symbol names (KbDocument, DEFAULT_KB_DIR, KB_HEADERS, validSlug, listDocuments, readDocument, BUILD_PLANS, PlanId, lookupPlan, compareShapes, shapeSpoken); only module paths change. Test fixture strings that spell aimee (tmp dir prefixes, "Aimee brief" titles, `outside-aimee-kb.md`) become ming equivalents.
</decisions>

<code_context>
## Existing Code Insights

- `local://rename-surface.md` (session artifact) lists every occurrence: 21 non-planning files / 76 matches; 37 paths named aimee (5 app/aimee, 27 docs/aimee, 5 lib/aimee-*).
- External contracts live in scripts/tavus-pal.mjs: TAG (line 17), usernames (33), manifest `${siteUrl}/aimee/kb` (481), decks `${siteUrl}/aimee/presentations/<name>.pdf` (729), help/warning text (53, 702), `load("../lib/aimee-plans.ts")` (10).
- app/aimee/kb/route.ts builds `/aimee/kb/<slug>.md` manifest URLs; app/robots.ts disallows `/aimee/`; app/sitemap.ts filters `/aimee/`.
- docs/aimee/01-what-we-build.md line 55 contains `aimeecodes`, an unrelated product name: never replace it.
- content/blog/introducing-spectrum-web-co.md lines 28 and 176 name the host Aimee in public copy.
</code_context>

<specifics>
## Specific Ideas

- Success criterion 4 is the acceptance grep: `git grep -n -i aimee -- ':!.planning'` must return only the aimeecodes line and the MEETINGS-SETUP.md retirement note.
</specifics>

<deferred>
## Deferred Ideas

- Deleting the old `swc-aimee` documents and retiring `pf4fee2148aa` belong to Phase 15.
</deferred>
