---
phase: aimee-47-news-stage-parity
status: SECURED
threats_open: 0
asvs_level: 1
block_on: high
audited: 2026-10-18
re_audited: 2026-11-26
secure_phase_reverified: 2026-11-26
verified_head: 448276c1192835952dfeb3b08d521d311c94701e
---

# Phase 47 Security Audit: News stage parity

**Verdict:** SECURED
**ASVS level:** 1. **block_on:** high. **threats_open:** 0
**Closed:** 6/6 registered threats. Unregistered flags: UF-47-01 closed, UF-47-02 accepted (low).
**Scope:** T-47-01 through T-47-06 from `aimee-47-01-PLAN.md` `<threat_model>`, plus the undeclared-risk sweep. Both passes reviewed the uncommitted working tree against HEAD `cfc753f`. Files: `lib/news-stage.ts`, `lib/news.ts`, `app/news/page.tsx`, `app/news/[slug]/page.tsx`, `components/news/NewsCard.tsx`, `app/news/news.css`, `lib/motion/{live,hud,spine}.ts`, `lib/rigs/kit.ts`, `lib/rigs/engine.ts`, `lib/rigs/{wire,paper,book,library,meta}.ts`, `lib/rigs/states/{wire,paper}.ts`, `lib/content.ts`, `.env.example`, `.gitignore`, `package.json`, `package-lock.json`, `playwright.config.ts`, `e2e/stage.spec.ts`, `e2e/fixtures/news/*.md`. The audit made no product edits and ran no builds, tests or e2e. It made one read-only `vercel env ls` call.

## Audit History

| Date | Pass | Result |
|------|------|--------|
| 2026-10-18 | Initial audit | OPEN_THREATS, `threats_open: 0`. T-47-01 was open (medium, non-blocking): content-derived label text reached `innerHTML` through the scramble tween at `lib/motion/live.ts:420`. UF-47-01 was raised at high for live X card credit text reaching the same sink. UF-47-02 was raised at low. |
| 2026-10-18 | Re-audit after the sink fix | SECURED, `threats_open: 0`. All four scramble tweens now write `textContent`. T-47-01 and UF-47-01 are closed. UF-47-02 is accepted at low. |
| 2026-11-26 | Retro secure-phase verification at HEAD `448276c` | SECURED, `threats_open: 0`. All 6 registered threats re-checked at HEAD (table below); UF-47-01 closed, UF-47-02 accepted low; NST-04/NST-05/SC6 recorded as external owner evidence, no browser/device runs. |


## Retro secure-phase verification (2026-11-26, HEAD `448276c`)

**Verdict re-confirmed:** SECURED. **ASVS level:** 1 (grep-level presence at HEAD, as before). **block_on:** high. **threats_open:** 0.
**Scope:** T-47-01..T-47-06 from `aimee-47-01-PLAN.md` `<threat_model>`, re-checked against HEAD `448276c` (sources moved since the historical `cfc753f`/`ea6cda0` digests, and `verification.status` for this phase dir reports `stale` on SUMMARY, `app/news/news-pages.test.ts`, `lib/content.ts`, `lib/rigs/news-stage-geometry.test.ts`, `package.json` — none of that drift touches a mitigation, see drift note below). No builds, tests, e2e, browser or device runs were done for this pass; no files other than this SECURITY.md were written. SUMMARY `## Threat Flags`: none present (the earlier sweep found UF-47-01/UF-47-02 instead).

### Threats re-checked at HEAD (all CLOSED, threats_open still 0)

| Threat ID | Category | Severity | Disposition | HEAD evidence |
|-----------|----------|----------|-------------|---------------|
| T-47-01 | Tampering | medium | mitigate | `clampLabel` code-point cap 72 default, 48 for section labels, applied to lead title, section titles and hero credit (`lib/news-stage.ts:24-35,52,75-76`). React-escaped `data-text` (`components/EngineStage.tsx:55`), CSS `attr()` and text-only sinks: `textContent` scramble tweens at `lib/motion/live.ts:269,449`, `lib/motion/hud.ts:30`, `lib/motion/spine.ts:700`; no `innerHTML` in `lib/motion`. |
| T-47-02 | Tampering | medium | mitigate | `deskKey` whitelists SI/Tech/Web3, returns null otherwise (`lib/news-stage.ts:9-15`); `deskScene` closed set hero/latest + desk suffix (`lib/news-stage.ts:17-20`); `stateFor` falls back `table[key] ?? must(table.hero)` (`lib/rigs/states/index.ts:73-76`); slug page emits only `deskScene("hero", category)` and bounded `s${Math.min(k, PAPER.sections-1)}` (`app/news/[slug]/page.tsx:60-61`). |
| T-47-03 | Information disclosure | medium | mitigate | `NEWS_DIR` from `process.env.NEWS_CONTENT_DIR` only, `path.resolve`d, else `content/news` (`lib/news.ts:26-27`); read-only `readdirSync`/`readFileSync` of `.md` files in `lib/blog.ts:179-190` (`contentFiles`); slug lookup via `collectionFile` rejects `_`/slash/`..` (`lib/blog.ts:193-201`) and `getNewsItem` reads only that file (`lib/news.ts:169-173`); set only by e2e/test paths, never request-derived. |
| T-47-04 | Tampering | low | mitigate | `@playwright/test ^1.64.1` still under `devDependencies` (`package.json:43`); no `dependencies` entry; only e2e/config import it. |
| T-47-05 | Denial of service | low | mitigate | Reused `live.ts` handler: same listener set `pointermove`/`resize`/`pointerleave`/`click` (`lib/motion/live.ts:521-524`); no `fetch`/`sendBeacon`/`localStorage`/`sessionStorage` in `lib/motion/live.ts`; ping plane offset by `rig.surface`, no new listener/network/storage. |
| T-47-06 | Tampering | high | mitigate | Article body still `toHtml` (`lib/news.ts:12,131`); sinks are the pre-existing `dangerouslySetInnerHTML` path fed by `toHtml` output (`components/ArticleBeats.tsx:27,74`), no **new** sink in news pages (`app/news/[slug]/page.tsx` draft card renders `draft.text` as React text with `news-draft__text` class, no inline style). |

### Unregistered flags & drift at HEAD

- **UF-47-01 (high, live X credit → scramble sink):** CLOSED — all sinks are `textContent` as above; no `innerHTML`/`outerHTML`/`insertAdjacentHTML` in `lib/` (grep empty).
- **UF-47-02 (low, e2e fixture `.next`):** ACCEPTED — unchanged accepted risk, see Accepted Risks below.
- **Drift since `ea6cda0` (last verified digest):** no mitigation file changed — `lib/news-stage.ts`, `lib/news.ts`, `lib/motion/{live,hud,spine}.ts`, `lib/rigs/states/index.ts` have zero diff vs `ea6cda0`. Drift is only: `lib/content.ts` (tool/Realm copy, `repoLicence*` interpolations — static strings, not content-derived label input), `package.json` (Next 16.4.3→16.4.6, zod 4.1.12→4.6.6, vite 8.3.3→8.3.8, added `audit:mobile` script — Playwright stays dev-only), `components/news/NewsFeed.tsx` (debounce via `@tanstack/react-pacer`, no new sink/network/storage), `app/news/news.css` (chip contrast violet-700). None reopens a threat.

### External evidence — recorded, not pursued (no browser/device runs)

| Item | What it is | Security relevance |
|------|------------|--------------------|
| NST-04 "centred" (owner visual check) | Whether formations read as centred is a design judgement for the owner; geometry tests assert invariants, not aesthetics. | None — no injection, disclosure or DoS surface. Recorded as external owner evidence only; no browser run performed. |
| NST-05 floor / surface (owner visual check) | Whether the ping rings visibly draw on the deck vs floor is a live-render check for the owner; code keeps `rig.surface` plane + identity-root guard (`lib/rigs/news-stage-geometry.test.ts`). | None — no new listener/sink; DoS posture (T-47-05) holds regardless of drawn height. Recorded as external evidence only; no device run performed. |
| SC6 flake classification (owner decision) | `auth-phone.spec.ts` flake accept/reject is an owner judgement on log evidence; full e2e already passed per prior verification record. | None — a test-flake classification, not a shipped-code threat. Recorded as external evidence only; no e2e run performed. |

These three are **not** counted in `threats_open`: they are owner visual/judgement items outside the STRIDE register, and this pass made no browser/device attempt to close them (per assignment: recorded as external evidence, never pursued).

## Re-audit: HTML sink sweep (2026-10-18)

**Fix verified.** `git diff HEAD` shows each tween's `innerHTML:` key replaced by `textContent:`:

| Sink | Text source | Evidence |
|------|-------------|----------|
| Ping telemetry | Numeric coordinates and the unit count | `lib/motion/live.ts:256-258` |
| Reticle lock | `label.dataset.text`: titles, section headings, credits | `lib/motion/live.ts:419-421` |
| HUD chapter name | `data-chapter`, which is the section title on news and blog | `lib/motion/hud.ts:28-31` |
| State name | `states[index].name`, static rig state names | `lib/motion/spine.ts:384-387` (the brief cited `:378`; the current line is 385) |

**Why `textContent` is inert in animejs 4.5:**
- `textContent` is not a `style` key but is an `in target` property, so the tween is classified as `tweenTypes.OBJECT` (`node_modules/animejs/dist/modules/core/values.js:96-98`).
- OBJECT tweens render as `tweenTarget[tweenProperty] = value` (`node_modules/animejs/dist/modules/core/render.js:249-250`), which here is `el.textContent = string`. The browser does not parse that as markup.
- `scrambleText` builds plain strings from the charset, the target text and the cursor. `cursor: true` resolves to the literal `'_'` (`node_modules/animejs/dist/modules/text/scramble.js:79`). The final value is the raw target text (`scramble.js:110`).

**No content-derived HTML sink remains in `lib/` or `components/`.** A grep for `innerHTML|outerHTML|insertAdjacentHTML|dangerouslySetInnerHTML|document.write|createContextualFragment|DOMParser` over `lib/` and `components/` finds exactly one match:
- `components/JsonLd.tsx:2`. This is a `<script type="application/ld+json">` that `JSON.stringify`s its data and replaces every `<` with `\u003c`, so content cannot close the script or inject markup.

The same grep over `app/` and `scripts/` for `innerHTML|outerHTML|insertAdjacentHTML` finds nothing. The two article `dangerouslySetInnerHTML` sinks are in `app/news/[slug]/page.tsx:155` and `167`. They carry `toHtml` output, are unchanged from HEAD, and are covered by T-47-06.

**Library-internal `innerHTML` (checked, not a content sink):** `splitText` in `lib/motion/reveal.ts:64` uses the `words` mode only.
- `node_modules/animejs/dist/modules/text/split.js:157` fills a static library template whose `{value}` is replaced by an `<i>` placeholder.
- Text nodes are then inserted with `replaceChild(node.cloneNode(true), ...)` (`split.js:181`).
- The remaining `innerHTML` reads and writes (`split.js:239`, `288`, `394-401`, `462`) round-trip the element's own serialised markup. In that markup, text such as `<Plugin>` is already escaped as `&lt;Plugin&gt;`.
- Line mode, which copies `node.innerHTML` (`split.js:179`), is not used.

**Regression guard:** `e2e/stage.spec.ts:237-279` (`scramble sinks`) loads the fixture heading `## Migrating <Plugin> hosts` (`e2e/fixtures/news/e2e-lead-story.md:34`). It asserts that:
- `[data-hud-label]` text equals the literal heading, with `childElementCount === 0` and no `plugin` element in the document (`stage.spec.ts:252-255`).
- After hovering the `sec-4` label, `[data-reticle-lock]` text ends with the literal heading and has `childElementCount === 0` (`stage.spec.ts:257-277`).

The orchestrator owns running this test; this audit read it but did not run it.

## Threat Verification

| Threat ID | Category | Severity | Disposition | Status | Evidence |
|-----------|----------|----------|-------------|--------|----------|
| T-47-01 | Tampering | medium | mitigate | CLOSED (re-audit) | **Length cap:** `clampLabel` limits labels to 72 code points (`lib/news-stage.ts:22-30`) and is applied to the lead title (`:48`), section titles (`:71`) and the photo credit (`:72`). **Attribute escaping:** React escapes the text into `data-text` (`components/EngineStage.tsx:53`). **Consumers:** every reader of `data-text` now treats it as text. CSS uses `content: attr(data-text)` (`app/cyber.css:960-962`). The reticle lock writes `textContent` (`lib/motion/live.ts:420`), and the HUD writes `textContent` (`lib/motion/hud.ts:29`). **Earlier gap:** the initial audit found the lock tween writing `dataset.text` to `innerHTML`; that is fixed. The regression test is at `e2e/stage.spec.ts:237-279`. |
| T-47-02 | Tampering | medium | mitigate | CLOSED | **Whitelist:** `deskKey` accepts only `NEWS_CATEGORIES` and returns `null` for anything else, including non-strings (`lib/news-stage.ts:9-15`). **Closed key set:** `deskScene` can produce only `hero`, `latest`, `hero.<desk>` or `latest.<desk>` (`lib/news-stage.ts:17-20`). **Normalisation:** `toCategory` has already reduced `category` to SI, Tech or Web3 (`lib/news.ts:60-64`, `109`). **Emitted keys:** both pages emit only `deskScene(...)` output and the bounded `s${Math.min(k, PAPER.sections - 1)}` (`app/news/page.tsx:43`; `app/news/[slug]/page.tsx:62-63`). **Fallback:** `stateFor` uses `table[key] ?? table.hero` (`lib/rigs/states/index.ts:73`). Every emitted key is defined (`lib/rigs/states/wire.ts:71-78`; `lib/rigs/states/paper.ts:93`, `100-107`). No request-controlled or content-controlled key reaches the table lookup. |
| T-47-03 | Information disclosure | medium | mitigate | CLOSED | **Env only:** the path comes only from `process.env.NEWS_CONTENT_DIR` and is resolved with `path.resolve` (`lib/news.ts:8`). **No request input:** `getNewsItem(slug)` filters the list in memory and never builds a path from the slug (`lib/news.ts:133-135`). **Read-only, `.md` only:** `readdirSync` keeps only `*.md` files not starting with `_`, and `readFileSync(path.join(DIR, file))` reads only names returned by `readdir` (`lib/news.ts:92`, `122-126`). **Unset in production:** `.env.example:80-81` documents the variable as e2e-only. Only `package.json:12` and `playwright.config.ts:19` set it. A read-only `vercel env ls` on project `spectrum-web-co` shows it in no environment. |
| T-47-04 | Tampering | low | mitigate | CLOSED | **Dev only:** `@playwright/test` is listed under `devDependencies` (`package.json:35-37`). **Pinned:** the lockfile pins `@playwright/test`, `playwright` and `playwright-core` at 1.64.1 with sha512 `integrity` from registry.npmjs.org, all marked `devOptional: true` (package-lock.json `node_modules/@playwright/test` and `node_modules/playwright{,-core}` entries). **Not shipped:** nothing in `app/`, `lib/`, `components/` or `convex/` imports Playwright. The only imports are `e2e/stage.spec.ts:2` and `playwright.config.ts:1`. |
| T-47-05 | Denial of service | low | mitigate | CLOSED | **Surface offsets:** the click plane and the ring and disc heights move by `rig.surface` (`lib/motion/live.ts:138`, `199`, `214`). **No new listener:** the listener set is unchanged (`lib/motion/live.ts:483-486`). **Bounded pool:** pings reuse a fixed pool of 6 rings and 2 discs (`lib/motion/live.ts:26`, `92-93`, `197`, `212`). **No network or storage:** the phase files contain no `fetch`, `sendBeacon`, `localStorage`, `sessionStorage`, `indexedDB` or `document.cookie`. **Default:** `Rig.surface` defaults to 0 (`lib/rigs/kit.ts:45`, `248`; `lib/rigs/engine.ts:71`). |
| T-47-06 | Tampering | high | mitigate | CLOSED | **Body path:** the article body still goes through `toHtml` (`lib/news.ts:112-113`). **No new sinks:** the two `dangerouslySetInnerHTML` sinks (`app/news/[slug]/page.tsx:155`, `167`) match HEAD (`:151`, `:163`), and the re-audit sweep finds no new sink. **Inline style removed:** `style={{ whiteSpace: "pre-wrap" }}` is replaced by `.news-draft__text` (`app/news/[slug]/page.tsx:203`; `app/news/news.css:538-540`). **Draft copy:** the title and body come from `lib/content.ts` and render as React text (`app/news/[slug]/page.tsx:190`, `193`). **Cards:** `NewsCard` shows `item.summary` as React text (`components/news/NewsCard.tsx:41`). |

## Open (blocking: severity at or above block_on)

None.

## Open (non-blocking: severity below block_on)

None.

## Unregistered Flags

`aimee-47-01-SUMMARY.md` has no `## Threat Flags` section. The auditor found these during the undeclared-risk sweep:

| Flag | Surface | Severity (auditor) | Status | Evidence |
|------|---------|--------------------|--------|----------|
| UF-47-01 | Live X card credit text in the `photo` label. When a story has no `image` and the post has no photos, `hero` is `fromCard(post)`. Its `credit` is the card's `vanity_url` or `domain` binding value, fetched from X at render or ISR time without review. | high | CLOSED (re-audit) | **Path:** `app/news/[slug]/page.tsx:68` → `lib/news-stage.ts:72` → `data-text` (`components/EngineStage.tsx:53`). **Sinks are now text-only:** CSS `attr()` (`app/cyber.css:960-962`) and `textContent` (`lib/motion/live.ts:420`). **Source:** `lib/news.ts:147-150`, `157`; `lib/x-post.ts:200`, `265`. The value is still not validated as a hostname, but every consumer treats it as text, so the HTML-injection vector is gone. |
| UF-47-02 | `build:e2e` runs `next build` with fixture content into the default `.next` directory (`package.json:12`; `playwright.config.ts:19`). A later `next start` from the same checkout without a rebuild would serve the fixture stories. | low | ACCEPTED | See Accepted Risks. |

Other undeclared surfaces checked and found clean:
- **e2e network access.** The fixtures have no `x:` key, so the build makes no X fetch. Their `sources` use `https://example.com/...` and are only rendered as links (`e2e/fixtures/news/e2e-lead-story.md:9-11`, `e2e-second-story.md:9`).
- **e2e storage.** Screenshots go to `test-results/e2e` (`playwright.config.ts:10`; `e2e/stage.spec.ts:146`), which is gitignored (`.gitignore:17-18`).
- **Test-only overrides.** `page.addInitScript` overrides `getContext` inside the test browser only (`e2e/stage.spec.ts:95-106`).
- **New strings.** The strings added in `lib/content.ts` are static.

## Accepted Risks

| ID | Risk | Severity | Rationale | Evidence |
|----|------|----------|-----------|----------|
| UF-47-02 | A local `.next` built by `build:e2e` contains only fixture stories until the next real build. | low | **Integrity only:** the fixtures are fictional public copy, so nothing is disclosed. **Production unaffected:** `.next` is gitignored (`.gitignore:2`), and Vercel builds from a clean checkout with `npm run build` → `node scripts/build.mjs` → `next build` (`package.json:7`; `scripts/build.mjs:8`). Neither sets `NEWS_CONTENT_DIR`, and Vercel has it in no environment. `vercel.json` has no `buildCommand` override. **Local sequence:** per the orchestrator, the keyless `node scripts/build.mjs` always runs after e2e and replaces the fixture build. That sequencing is process, not something enforced in code. | `package.json:7`, `12`; `scripts/build.mjs:8`; `playwright.config.ts:19`; `.gitignore:2`; `vercel.json` |

**threats_open:** 0
