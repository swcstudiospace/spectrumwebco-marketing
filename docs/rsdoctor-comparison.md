# Rsdoctor Comparison — Probe Run (2026-11-23)

Spec n3 step 4 + n6. Method: `RSDOCTOR=true npx rsbuild build` (manual `RsdoctorRspackPlugin` per rsbuild.rs/guide/debug/rsdoctor). Full-marketing parity still **unproven** (5 static shells, no Spine/rig/3D/server).

## Measured

- Probe (`src/index.tsx`, 0.51s): **190.4kB JS (60.6kB gzip)**. Largest: React (99%). Rsdoctor 1.10s: same 190.4kB, output `dist/.rsdoctor/` (gitignored).
- Multi-entry 5-shell: **275.2kB / 89.0kB gzip** (`lib-react` 189kB, `tools.*.js` 43.6kB, about/blog/news ~7kB each, CSS 4.6kB ×4). CROSS-CHUNK warn (pre-splitChunks, not error).
- Nine-shell: **351.3kB / 115.6kB gzip** (+76.1kB; `products.*.js` 34.9kB, others ~7kB, CSS 4.6kB ×4). `dist/` 9 HTML pages.
- Fourteen-shell: **484.3kB / 160.5kB gzip** (+133kB; `deck.*.js` 90.3kB data-heavy, `tools` 43.6kB, `products` 34.9kB, others ~7kB). 14 HTML pages. Growth is data weights; React floor unchanged. CROSS-CHUNK warn persists (pre-splitChunks).
- Fifteen-shell 2026-11-23 (+ docs shell): **490.8kB / 163.0kB gzip** (+6.5kB). 15 HTML pages. Parity still shells only (no Spine/rig/3D/pagination/`[slug]` SSG).
- Next baseline (Vercel `vercel inspect`): home lambda 44.6MB server bundle; `.next/` 1.2G on disk (cache). **Not like-for-like** to client probe — no parity claim.
- Rspress lessons (`1.13s web`): `doc_build/` 604K, same React floor.

## Current build — 2026-11-26 (27 entries, `RSDOCTOR=true rsbuild build`, 8.34s, exit 0)

Method: same manual `RsdoctorRspackPlugin` (`@rsdoctor/core` 2.0.4) via `RSDOCTOR=true npx rsbuild build` (Node 24.22.3). Full Rsbuild output incl. generated `[slug]` shells: **27 entries** (index + 19 named shells + 5 `blog-*` + 2 `guides-*` generated per-post entries from `rsbuild.config.ts`) → **27 HTML pages**. `dist/.rsdoctor/` written (gitignored). Rsdoctor compile costs: bootstrap→beforeCompile 6.599s, beforeCompile→afterCompile 4.318s, afterCompile→done 1.605s, minify 0.872s. **Warnings only** (`[E1002:Warn:CROSS-CHUNKS-PACKAGE]` — same package `swc-site` bundled into different chunks; pre-existing, see below). No build errors.

### Rsbuild totals (measured, `dist/static/` + HTML)

- **JS: 440,786 B raw / 150,674 B gzip (Rsdoctor asset report; 150,205 B at gzip-9 recompress)** across 30 JS files. **CSS: 119,106 B / 36,322 B** across 26 files. **HTML: 11,561 B / 7,281 B** across 27 files. **Grand total: 572,662 B raw / 194,520 B gzip** (Rsbuild's own printed total: 571.5 kB / 194.3 kB — matches).

### Largest contributors (Rsdoctor chunkGraph + packageGraph)

| Asset / package | Size (raw / gzip) | Notes |
|---|---|---|
| `lib-react.b88f0e387e.js` (shared, mods: `react`, `react-dom`, `scheduler`) | 188,962 / 59,676 | React floor — unchanged vs probe (189 kB). |
| `deck.7c295d6a6c.js` | 90,312 / 28,949 | Data-heavy `lib/deck.ts` + `lib/content.ts` + rig data (no runtime import). |
| `n.fc6270665e.js` (orphan, `lib/content.ts` + `lib/repos.ts` + `content-card.css`) | 42,882 / 12,668 | Was `tools.*.js` 43.6 kB in the five-shell run — same shared detail/pagination data chunk, now split off as `n`. |
| `products.90569d8cd7.js` | 34,880 / 11,510 | Identical to prior run (34.9 kB). |
| `r.cdcd983ed8.js` (orphan, same `lib/content` set) | 6,245 / 2,261 | Companion split of the `n` chunk. |
| 7 fat shells `about/services/case-studies/contact/news/blog/guides` | ~7.0–7.3 kB each / ~2.8 kB | Unchanged shell weight. |
| 12 thin shells (5×`tools-*` + 5×`blog-*` + 2×`guides-*`) | ~1.4–1.7 kB each / ~0.8–1.0 kB | New since fifteen-shell run; content-slug shell + baked title. |
| `docs/newsletter/privacy/terms/tools` + `index` | 1.1–1.5 kB each | `index` probe (1,162 / 709) is the 99%-React floor case. |
| CSS ×26 (all identical hash `92f338d3aa`, 4,581 B / 1,397 B each) | 119,106 B total | One copy per entry — no shared CSS chunk (causes CROSS-CHUNK warn). |

Package graph (source size before minify/tree-shaking — **not** output size):

- `three` 0.186.1: **2,120,885 B src / 419,491 B gzip, 2 modules** — but **0 bytes in output**: modules `[6,25]` (`three.core.js`, `three.module.js`) appear in `packageGraph` only, in **no chunk** (verified against all 30 chunks; no `WebGLRenderer` string in any `dist/static/js/*.js`). Reachable via `lib/motion/spine.ts`, `lib/motion/live.ts`, `lib/rigs/*`, `lib/engine/*` imports, fully tree-shaken — current shells pull only rig **data** (`lib/deck.ts`, `lib/rigs/catalogue.ts`, `lib/rigs/states/*`, `lib/case-study-stage.ts`), never a `three` import at runtime. So **no three.js cost in the Rsbuild bundle yet** — expected once Spine/rig actually renders 3D.
- `animejs` 4.5.0: **165,002 B src / 47,625 B gzip, 24 modules** — equally **0 bytes in output** (no chunk; only a prose mention of "anime.js engine" in deck copy). Imported by `lib/motion/*` (`animate`, `stagger`, `onScroll`) which no current entry reaches.
- `react-dom` 19.2.8: 544,209 B src / 56,323 B gz (ships minified in `lib-react`, 189 kB) · `react` 19.2.8: 18,339 / 3,124 · `scheduler` 0.27.0: 10,237 / 1,508 (all inside `lib-react`).
- `swc-site` (own code): 307,663 B src / 94,213 B gz, 47 modules (entries + `lib/content.ts`, `lib/deck.ts`, `lib/legal.ts`, `content-card.css`).
- **Supabase / Convex: absent from the Rsbuild graph entirely** — no package entries in `packageGraph`, zero occurrences of `supabase`/`convex` strings in any `dist/static/js/*.js`. No `@supabase/*` or `convex` package is imported by any `src/entries/*`. (In Next they ship in home chunks — see below.)

### Growth vs fifteen-shell baseline (490.8 kB / 163.0 kB)

**+80.7 kB raw / +31.3 kB gzip.** Fully explained, no unexplained growth:

- **+12 new shells** (15 → 27 HTML pages): 5×`tools-*` (slugs swarm/substrate/realm/omega/ultrathink, ~1.5 kB JS each), 5×`blog-*`, 2×`guides-*` (~1.6–1.7 kB JS each) + their 12 duplicate CSS copies (12 × 4,581 B = 55 kB) ≈ **+73 kB raw / ~+28 kB gzip**. Thin shells import only the shared content-slug shell — no new runtime.
- Remainder ≈ +8 kB is the `n`/`r` split of the former `tools` data chunk (`lib/content.ts` + `lib/repos.ts` now emitted as one 42.9 kB + one 6.2 kB orphan instead of inside `tools.*.js`) — same bytes, different chunk names. React floor (`lib-react` 188,962 B) and `deck` (90,312 B) / `products` (34,880 B) are byte-identical to prior runs.

### Next baseline for comparison (current `.next`, Turbopack, 2026-11-26 17:47 build)

- **Home RSC client modules: 155,090 B raw** across 4 chunks — `1v851tmpf8lli.js` 107,836 (site content), `2ahw79gu0199r.js` 32,711 (**Convex provider** — 5× `convex` refs + 1× `supabase` refs), `3qfy96eoyh-ek.js` 13,994 (router/client-page runtime), `43e4osqi2mixt.js` 549. Home's React/Next router runtime (`rootMainFiles` 444,418 B raw: `2_2vuytw2zikt.js` 229,288 + `3q9c9laqqm2gc.js` 164,987 + `2whg2n5r_t_s1.js` 33,580 + `310vm2bl3xxpt.js` 5,364 + `turbopack-077hmtqrhcoji.js` 11,199) is **shared by every Next route** — not home-specific.
- **Lazy 3D/motion chunk (Next only):** `1qcxvh2qa0zcu.js` **472,138 B** + `3ei7plz0462bg.js` **297,159 B** — both contain `WebGLRenderer` (three.js) **and** anime. Loaded dynamically via `MotionRuntime.tsx` (`import("@/lib/motion")` after paint), so browsers pay it only once the hero motion boots — still counted on a full home load. This is the runtime the Rsbuild shells have **not wired yet** (three/anime tree-shaken to 0 in Rsbuild).
- **Supabase / Convex (Next):** present — `21pp4oj1pzjmd.js` 258,271 B (supabase-js), `1j9bs4v5u69ry.js` 151,504 B (supabase+convex), `12am7y9074ui9.js` 90,465 B (convex), plus 8+ other supabase/convex chunks — all route/session-dependent. **None of this is in any Rsbuild chunk.**
- Total Next client bundle: **69 JS chunks, 2,737,804 B raw** (`.next/static/chunks`, 3.0 MB on disk incl. CSS). Per the map (A1): largest Next contributors remain **three.js, animejs, Supabase, Convex** — and all four are currently **0 in Rsbuild** (two tree-shaken, two unimported). No parity claim until Spine/rig/3D/server are wired; when wired, growth there must reconcile against these numbers.

### Build issues (reported, not fixed)

- `[E1002:Warn:CROSS-CHUNKS-PACKAGE]` persists (same engine, same reason: duplicate `content-card.css` bytes across chunks). Warning only; build exit 0.
- CSS is emitted 26× with one identical hash (`92f338d3aa`) — byte-identical copies, not a shared chunk. Pre-existing; counted honestly in the CSS total above.
- Two orphan split chunks (`n.fc6270665e.js`, `r.cdcd983ed8.js`) carry `lib/content.ts` + `lib/repos.ts` — included in totals (they duplicate slim shells' data, but that duplication is counted). `dist/.rsdoctor/` totals reflect this.


## Post-TanStack re-run — 2026-11-27 (same 27 entries, `RSDOCTOR=true npx rsbuild build`, exit 0)

Method: same manual `RsdoctorRspackPlugin` (`@rsdoctor/core` 2.0.4) via `RSDOCTOR=true npx rsbuild build` (Node 24.22.3). Re-measured `dist/` by walking `dist/static/js/`, `dist/static/css/`, `dist/*.html` (raw bytes + `zlib` gzip) and comparing chunk hashes to the 2026-11-26 run above. **Result: byte-identical output — delta 0.** No unexplained growth.

- **JS: 440,786 B raw / 150,674 B gzip** across 30 files — identical to 2026-11-26 (gzip-9 recompress 150,502). **CSS: 119,106 / 36,322** across 26 files — identical. **HTML: 11,561 / 7,304** across 27 files — raw identical; the +23 B gzip vs the prior Rsdoctor-reported 7,281 is compressor-method noise (this run measured with `zlib` level-6 vs Rsdoctor's report), not content change.
- **Content total: 571,453 B raw / 194,300 B gzip** (gzip-9 194,024). Rsbuild printed total: **571.5 kB / 194.3 kB — matches.** The prior section's "Grand total: 572,662 B" included the 1,209 B `lib-react.*.js.LICENSE.txt`; with that file the total is again 572,662 B — delta 0 either way.
- **Largest contributors unchanged, hash-identical:** `lib-react.b88f0e387e.js` 188,962 B, `deck.7c295d6a6c.js` 90,312 B, `n.fc6270665e.js` 42,882 B, `products.90569d8cd7.js` 34,880 B. Same 27 HTML pages, same 26 duplicate CSS copies (`92f338d3aa`, 4,581 B each).
- **TanStack in this bundle: 0 bytes.** Rsbuild entries import only `react` + `lib/content` (+ `lib/deck` for the deck shell) — no TanStack import reaches any entry, so the adopted Store/Form/Virtual/Pacer packages (wired in the Next `app/`/`components/` layer) contribute nothing here. Verified by string search over all 30 JS files: `tanstack`, `QueryClient`, `useVirtualizer`, `useDebouncedValue`, `createStore`, `WebGLRenderer`, `convex` all absent (the two look-alikes: `supabase` occurs once in `deck.*.js` as marketing copy "auth on Supabase"; `useForm` ×7 in `lib-react.*.js` is React's built-in `useFormState`). Query is lesson-only at this point (`docs/lessons/query.md`); no Query runtime in the Rsbuild output regardless of the in-flight Next-layer wiring.
- Next baseline above still stands for the Next build; this re-run only re-baselines the **Rsbuild output**, which is unchanged. No new build issues: exit 0, duplicate-CSS structure unchanged.

## Duality

`@rsbuild/core` 2.3.3 (root) vs 1.3.22 (nested under `rspress@1.47.2`); `@rsbuild/plugin-less@1.2.5` invalid (wants 1.x). Rspress build still exit 0 (verified). Unify to single 2.x on Rspress v2 upgrade. `@rsdoctor/core 2.0.4` (not `@rsdoctor/rspack-plugin 1.6.5` — v1 API; guide requires `@rsdoctor/core` for Rsbuild v2.2.6+).

## Next (blocking parity claim)

Run Rsdoctor on full-marketing Rsbuild output once all 32 `app/` routes have entries + server rebuild (API/middleware/auth) exists. Compare `three`, `animejs`, `@supabase/*`, `convex` contributors; no unexplained growth vs Next client bundles. Until then: **bundle/perf parity unproven**.
