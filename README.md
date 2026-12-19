# Spectrum Web Co — marketing site

Next.js 16 (App Router) + [anime.js v4.5](https://animejs.com/documentation/) + three.js marketing site for the Spectrum Web Co Software Engineering Collective (Sydney, Australia). Typefaces via `next/font`: Anybody for headlines, DM Sans for body and UI, Space Mono for labels and buttons. A cyberpunk neon layer (purple-only glow, scanlines, glitch titles, chamfered buttons and cards, neon floor grid for dark scenes) lives in `app/cyber.css` on top of `app/globals.css`; the 3D rigs pick up neon edges and a scanner ring from `lib/rigs/scanner.ts`. `lib/motion/live.ts` makes every stage interactive with anime.js: the squares spring away from the cursor, a targeting reticle locks onto labelled parts, the rig leans toward the pointer, and a click or tap fires a shockwave ping from that point on the floor.

## Run it

Use stable **Node.js `^24.22.1`** (24.x, at least 24.22.1) with **bundled Undici `>=7.30.1`**. Both requirements apply to the executable actually running the commands. Installing a userland `undici` package does not change Node's bundled version.

Check the runtime before installing dependencies. CI runs the dependency-free check below before `npm ci`; the build checks it before reading deployment configuration or spawning build/deploy work, and preflight checks it before loading dependencies. An older or incompatible runtime is rejected.

CI (`.github/workflows/ci.yml`) is the source of truth for verification: install, lint, typecheck, unit tests and a keyless production build on the pinned Node. A host below the floor is rejected by `node scripts/build.mjs --check-runtime`, so results from it do not count.

```bash
node scripts/build.mjs --check-runtime
npm install
npm run dev      # http://localhost:3000
npm run build && npm start
npm run lint             # rslint
npm run lint:eslint      # eslint-config-next: Next.js, react-hooks, a11y rules
npm run typecheck        # route types + tsc
npm run typecheck:convex
npm test                 # rstest unit tests
npm run test:e2e         # Playwright, builds and starts the app against a fake Supabase
npm run preflight        # all gates in one go
```

## Environment

Copy `.env.example` to `.env.local`, then set only the values needed for your run. The template covers project-specific runtime/deployment settings and operator-script inputs, with a separate non-secret build/test section. It is **not** an inventory of every environment variable used by Next.js, the host, CI or browser tests.

Only three non-secret defaults have values in the template: `NEXT_PUBLIC_SITE_URL=https://www.spectrumweb.co`, `EMAIL_FROM=Spectrum Web Co <ove@spectrumweb.co>`, and `CONTACT_TO_EMAIL=ove@spectrumweb.co`. All other assignments stay blank, including every secret. Keep real credentials out of git. Remove `NEXT_PUBLIC_SITE_URL` for local sign-in and previews: a production origin sends Google/X callbacks away from the host holding the PKCE cookie. `NEXT_PUBLIC_*` settings are inlined at build time; changing them needs a rebuild.

### Runtime and provider settings

The table highlights the main runtime settings; `.env.example` also groups Google/Gmail, Tavus, outbound xAI voice, optional Hindsight memory and AI Gateway inputs. Provider setup remains in `AUTH-SETUP.md`, `MEETINGS-SETUP.md` and `docs/auth/`. Those files describe setup, not proof of live provider availability.

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Canonical URL for metadata, sitemap and robots. Defaults to `https://www.spectrumweb.co`. |
| `CONTACT_WEBHOOK_URL` | Optional contact-form JSON destination (Slack/Discord/Zapier/n8n/etc), attempted alongside email and database storage. |
| `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `EMAIL_FROM` | Send contact submissions through Resend. `EMAIL_FROM` is the sender name read by the code; there is no `CONTACT_FROM_EMAIL` setting. |
| `SEND_EMAIL_HOOK_SECRET` | `v1,whsec_…` secret of the Supabase Send Email hook (see `AUTH-SETUP.md`). |
| `SEND_SMS_HOOK_SECRET`, `AUTH_SMS_SENDER` | Secret of the Supabase Send SMS hook, and the sender of sign-in text codes (`docs/auth/sms.md`). |
| `NEXT_PUBLIC_REOWN_PROJECT_ID`, `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Project id for the "Other wallets" catch-all and the Cloudflare Turnstile site key. Public, inlined at build: redeploy after setting. |

Contact delivery succeeds if Supabase storage, Resend email or the webhook succeeds. If none succeeds, `/api/contact` returns HTTP 503 with `error: "not_delivered"`.

The current SMS adapter is **Twilio**: sign-in codes use the Supabase Send SMS hook with `SEND_SMS_HOOK_SECRET`, `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN` and `AUTH_SMS_SENDER` (falling back to `TWILIO_FROM`). Meeting texts need the numeric `TWILIO_FROM` for replies. Do not also enable the dashboard Twilio sender. The Phone provider remains off pending owner setup; Mobile Message is a documented option, not an implemented adapter (`docs/auth/sms-decision.md`).

Shared-project Supabase **CAPTCHA stays off**; leave `NEXT_PUBLIC_TURNSTILE_SITE_KEY` blank. Only the phone panel can send a Turnstile token today; email and wallet grants do not. A site key alone is not server-side CAPTCHA enforcement (`docs/auth/sms.md`).

`SUPABASE_ACCESS_TOKEN` is for the local read-only auth doctor, not Vercel or CI. PAL setup switches such as `TAVUS_FORCE`, `TAVUS_SKILLS_OFF`, `TAVUS_SLIDES_TRIGGER` and `TAVUS_CONNECTORS` are operator-script inputs, not proof that those capabilities are enabled in a live PAL. `CONVEX_DEPLOY_KEY` is a deployment credential used by `scripts/build.mjs`; `NEXT_PUBLIC_CONVEX_OFFLINE` is a generated offline-preview flag, not a value to set by hand.

### Build, browser and CI controls (not provider secrets)

These controls are separate from operator credentials. Keep browser fixtures out of production. The sources of truth are `next.config.ts`, `playwright.config.ts`, `package.json` and `.github/workflows/ci.yml`.

| Variable | Consumer and behavior |
| --- | --- |
| `NEXT_BUILD_CPUS` | Optional `next.config.ts` build-worker override. Unset or empty omits `experimental.cpus`, leaving Next.js's default. Any nonempty string is converted with `Number()` and passed through without validation or clamping; use a positive integer. CI sets `2`; that is a runner choice, not a site-wide default. |
| `E2E_PORT` | Playwright app port; defaults to `3468` when unset. |
| `E2E_FAKE_SUPABASE_PORT`, `FAKE_SUPABASE_PORT` | Fake Supabase port, read by `e2e/support/env.mjs`, the one source of the e2e ports; the first name takes precedence, the second is an alias, and the default when both are unset is `3481`. `build:e2e` and the Playwright servers read the same names through that module. |
| `E2E_SERVER_TIMEOUT_MS` | Playwright app build/start wait; defaults to `600000` ms when unset. The fake server's start wait is fixed at `30000` ms, not controlled by this value. |
| `PORT` | Next.js listener port; Playwright supplies its app port to `next start`. It is not a provider setting. |
| `AUTH_SETTINGS_REVALIDATE_SECONDS` | Test-only auth settings cache override; Playwright sets `0` so fixture changes are visible. Leave unset in production. |
| `NEWS_CONTENT_DIR` | Test fixture directory; `build:e2e` and the Playwright app start use `e2e/fixtures/news`. Leave unset in production to use `content/news`. |
| `INTERLEAVINGS_REPORT` | Test-only. Read by `lib/auth/wallet/relay-interleavings.test.ts` (lines 437, 446, 465, 491). Any nonempty value makes each interleaving test throw its failure report before its assertions run, so the test fails with the report text. Leave unset for normal runs. |
| `STUB_CONVEX_LOG`, `BUILD_PROBE`, `STUB_DIR` | Test-only inputs to `scripts/build.test.ts`. The test writes a fake `npx` into `STUB_DIR`, puts it first on `PATH`, logs its calls to `BUILD_PROBE`, and `STUB_CONVEX_LOG` selects the output the fake `convex` step prints. The test sets them; do not set them by hand. |
| `TAVUS_CONFERENCING`, `TAVUS_CONFERENCING_USERNAME`, `TAVUS_INVITE_ALLOWLIST` | Test fixtures set in the conferencing test of `lib/tavus-pal-script.test.ts` and `lib/preflight.test.ts` (line 10, `TAVUS_CONFERENCING` only). They check that the PAL dry run and `offlineEnv` drop conferencing and invite values. No file under `lib/`, `app/`, `convex/` or `scripts/` reads them outside these tests. |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `NEXT_PUBLIC_REOWN_PROJECT_ID` | Runtime settings reused with local/dummy fixture values by `build:e2e`. The Playwright app start also pins Supabase to the fake. These fixture values are not production credentials. |
| `TOKIO_WORKER_THREADS`, `RAYON_NUM_THREADS` | CI native-worker pool limits, currently `4` each; separate from `NEXT_BUILD_CPUS`. |
| `NEXT_TELEMETRY_DISABLED`, `PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD` | CI tooling controls, both set to `1` by the workflow. |

The browser support helpers also set fixed navigation and wait timeouts of `60000` and `20000` ms (`e2e/support/login.ts`); these are constants, not environment knobs. Platform/framework flags such as `NODE_ENV`, `NEXT_RUNTIME`, `VERCEL`, `VERCEL_ENV` and `CI` are supplied by their tools or host, not provider secrets to copy from the template.

## Structure

```
app/                     routes and route handlers (pages under app/*, JSON and webhook handlers under app/api/*)
components/              React components: server components, client islands, and the meeting room (components/draft)
lib/                     application logic: content.ts (all site copy), blog.ts (markdown), auth/, rigs/ (3D objects), motion/
convex/                  Convex backend functions and their tests (typechecked by npm run typecheck:convex)
emails/                  react-email templates
content/                 markdown for blog, news, guides and case studies
docs/                    engineering notes, the Ming knowledge base (docs/ming), security records (docs/security)
scripts/                 build, preflight, audit and operator scripts
e2e/                     Playwright specs and the fake Supabase
supabase/                database migrations and SQL functions
tests/                   rstest shims shared by the unit tests
public/                  static assets and .well-known
```

## Writing a blog post

Add a Markdown file to `content/blog/`. The file name is the URL: `content/blog/my-post.md` becomes `/blog/my-post`.

```md
---
title: What changed in SI this month
description: One or two sentences for the post card, search results and link previews.
date: 2026-10-14
updated: 2026-10-20
author: Ove Govender
seo_title: Optional title for search results (about 60 characters)
seo_description: Optional search-result description (120–155 characters)
tags:
  - SI
  - Agents
draft: false
---

Opening paragraph (shown as the introduction chapter).

## First section

Each `##` heading becomes its own chapter and turns one page of the book.
```

- Newest posts come first on `/blog`; the newest one is featured.
- `draft: true`, or a file name starting with `_`, keeps a post off the site.
- Normal Markdown works inside sections: lists, links, `###` sub-headings, quotes, code and images (put images in `public/`).
- New posts are added to the sitemap and the RSS feed at `/blog/rss.xml` automatically.

## The scroll motif

Every page is a **spine**: a sticky stage holding a 3D object, with chapters scrolling over it. Each chapter names a state (`data-scene`), and one `createTimeline` synced with `onScroll({ sync })` moves the object from state to state through anime.js's Three.js adapter (`animejs/adapters/three`) — camera rig, part poses, material opacity/colour, glow, spinners and 27 instanced units via `getInstances`.

Each page has its own rig, all built from the same CAD kit (white/lavender bodies, violet trim, dark edge lines, a glowing crystal, 27 violet units):

| Page | Rig | Idea |
| --- | --- | --- |
| Home | `engine` | The SWC Engine: chassis, crystal core, three service rotors, four product bays |
| Services | `hub` | A mast with three service nacelles (Social Narratives drawn as a planned wireframe) |
| Ship a Product | `launch` | Launch pad, gantry, three-stage rocket, an orbit of four product satellites |
| Recruiting | `sorter` | Hopper, conveyor, scorecard scanner, shortlist tray and a placement seat |
| Social Narratives | `mast` | Planned broadcast mast with four format dishes fed by Desk Lanes and Auctioning |
| Products | `carousel` | A turret presenting miniature versions of each product |
| KanbanOS | `kanban` | Three-lane board, human merge gate, graph-of-thought, Swarm, Substrate |
| ClippyOS | `reels` | Film reels, cutter, command screen, four network ports, inbox, sign-off stamp, vault |
| Desk Lanes | `stadium` | Twelve lanes on an arc, the #1 seat crown, the price ladder, a source scanner |
| Auctioning | `circuit` | BI race circuit: grid, start lights, P1–P10 timing tower, pit fuel, telemetry lift, podium |
| About | `constellation` | Sydney HQ core on a map of Australia, Web3 chain + SI graph, team pods, product bays |
| Contact | `dish` | A signal dish receiving and sending messages |
| Legal / 404 | `vault` | A ledger vault that opens onto its plates |
| Blog | `library` | A revolving library stack with a rolling ladder, card index and the latest post pulled from the shelf |
| Blog posts | `book` | A book engine on a geared lectern: one page turns for every section you scroll through |
| Case studies | `casestudy` | The landing engine's machine per study, in the study's accent: ten pylons rise as you read, three counter-rotating rotors, a crown that opens at the end, four label bays and 27 cubes that change formation every beat on a per-study choreography (`lib/rigs/choreography.ts`; scene keys in `lib/case-study-stage.ts`). Sections are cut into short cards with an empty window between them where the machine shows alone; every card and window is one beat (`lib/case-study-reading.ts` sets the card size, `app/case-studies/case-studies.css` the window heights) |

- `components/EngineStage.tsx`, `components/Spine.tsx` — stage markup (canvas host, labels, readout, HUD steps) and chapter building blocks. `SpinePage` takes a `rig`.
- `lib/rigs/kit.ts` — shared geometry helpers (`part`, `box`, `cyl`, `rod`, `plinth`, `cartridge`, `beacon`, `ripple`, `units`) and formation helpers.
- `lib/rigs/<rig>.ts` — each rig's geometry, anchors for labels, unit formations and idle loops.
- `lib/rigs/states/<rig>.ts` — each rig's scroll states (camera, part poses, formation, labels, dark/blueprint/ghost). Page chapters reference these keys and read `isDark()` for their card style.
- `lib/rigs/registry.ts`, `lib/rigs/meta.ts` — rig lookup plus the stage readout title, spec strip and mobile framing.
- `lib/motion/spine.ts` — builds the scroll timeline from a page's states, dark/light stage flips, labels projected from 3D anchors, the load-in assembly and idle loops.
- `lib/motion/reveal.ts` — scroll-synced text: headings rise word by word out of a blur, blocks blur/fade in as they enter and blur/fade out as they leave.
- `lib/motion/hud.ts` — fixed chapter ruler with `scrambleText` chapter names and scroll percentage.

To add a page: build a rig with `createKit()`, write its state table, register both, and pass `rig="..."` to `SpinePage` with chapter `scene` keys from the table.

Everything respects `prefers-reduced-motion` (the object renders one still frame and text stays put). Without WebGL the stage falls back to a server-rendered isometric core. The canvas renders only while its page section is in view, and resizing rebuilds through `createScope().refresh()`.

## Members, meetings, newsletter and email

These features depend on their respective Vercel and Convex environment settings; configuration is not a live-verification pass. Unavailable sign-in methods show "Soon". Meetings require a reachable Convex backend, and booking availability failures are shown as recoverable errors rather than fabricated free slots.

### Database (Supabase)

- Project: `ClippyOS` (`xpfoidcvbwmpbwodjvqb`). Site tables are prefixed `site_` in `public`; public writes go through `site_*` RPC functions that require `SITE_SERVER_SECRET` (only its SHA-256 lives in `site_config`).
- The `pg_cron` job `site-meetings-dispatch` is retired: meetings run on Convex (see Meetings below) and `/api/meetings/dispatch` has been removed, so unschedule the job.
- Already set in Vercel: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SITE_SERVER_SECRET`, `CONTACT_TO_EMAIL`, `EMAIL_FROM`.

### Sign-in (Supabase Auth)

Every method signs in through Supabase Auth, so each login is stored in Supabase (`auth.users`, plus one `site_profiles` row per member). **Supabase is the identity of record; Convex is not wired to it** (`docs/auth/convex.md`). The Supabase project is shared with other apps: switches that are project-wide (Phone toggle, rate limits, CAPTCHA, redirect list) affect them too.

| Method | Where it starts | Configured in | Document |
| --- | --- | --- | --- |
| Google, X | `/auth/start/google`, `/auth/start/x` (plain same-tab links) | Supabase providers, Google Cloud, X Developer Portal | `docs/auth/oauth.md` |
| Email link | `components/auth/EmailPanel.tsx` | Supabase Send Email hook, Resend | `AUTH-SETUP.md` §1 |
| Text code | `components/auth/phone/` | Supabase Phone provider and Send SMS hook, an SMS provider | `docs/auth/sms.md`, `docs/auth/sms-decision.md` |
| Wallets (Ethereum, Solana) | `components/auth/wallet/` | Supabase Web3 providers; optional Reown project id | `docs/auth/wallets.md` |

A greyed-out "Soon" key means the provider is off in Supabase (or not reported), not a code bug. To see what works right now, run the read-only doctor (it never writes anything and prints no values):

```bash
node --env-file=.env.local scripts/auth-doctor.mjs
```

Setup in dashboard order: `AUTH-SETUP.md`. Map, architecture, troubleshooting and the owner checklist: `docs/auth/README.md`. The Google redirect-URI and consent-screen rules live in `docs/auth/oauth.md`. `GOOGLE_REFRESH_TOKEN` (Meetings below) is service OAuth and unrelated to sign-in.

### Email (Resend)

Verify `spectrumweb.co` in Resend, then add `RESEND_API_KEY`. Templates live in `emails/` (React Email); preview them with `npx tsx scripts/render-emails.tsx` → `emails-preview/` (the same run regenerates `supabase/templates/`).

### Meetings (Ming Chen in the embedded Tavus room, run by Convex)

The intro call takes place on the visitor's draft-notes page, `/meeting/<cardToken>`, with Ming as the Tavus PAL. Convex owns meeting data, room creation, scheduling and callbacks (`convex/meetings.ts`, `convex/room.ts`, `convex/voice.ts`); Next.js validates booking requests and sends the emails through Resend. There is no Google Calendar event, Google Meet link, Zoom or Teams fallback in this booking pipeline.

Flow: `/book` → `/api/meetings` → Convex `meetings:book` stores the booking and queues the embedded room. Start now attempts room creation immediately; scheduled creation is queued one minute before the slot, backed by `meetings:sweep`. The confirmation email links the notes page and includes an `.ics` invite, not a Meet link. Opening the page's room uses `room:joinRoom` to create or rejoin the token holder's room. Tavus callbacks store the transcript and structured recap; Ove's recap uses a labelled transcript-excerpt fallback when analysis is missing.

The booking form distinguishes loading, lookup failure and valid empty inventory. Failed occupancy lookup returns HTTP 503, not free slots or a slot-taken 409; Retry keeps entered details and consent. Switching day clears the selected time, refresh retains only a still-valid selection, and submission uses the exact accepted instant on the displayed browser-local day. The server still revalidates availability.

The browser room owns its Daily call and cancellable opening attempt. Late results and retired callbacks cannot revive a closed or replaced room; rejoining waits for owned teardown, and an unrelated browser call is not destroyed. Ask Ming and microphone/camera changes require a joined current call. Device labels reflect observed SDK state, not a setter's return; pending changes disable repeat activation while Leave remains usable. Closing the browser room does not cancel an already-created remote Tavus conversation.

Audio-only follow-up requires a current native boolean `consent: true`, not booking/SMS consent or a phone preference. Requested resource emails use opaque meeting/resource idempotency keys and a unique ledger, with Resend's documented 24-hour protection rather than an exactly-once-forever guarantee. Voice recap time, transcript and analysis come from the voice session; an unrecorded voice start is labelled unavailable, never borrowed from the intro call.

Setup, tool contracts, delivery limits and troubleshooting: see `MEETINGS-SETUP.md`. Ming's authored PAL configuration comes from `scripts/tavus-pal.mjs`; local configuration evaluation is not proof that a live PAL adopted the new consent schema.

The public desktop/mobile header and footer intentionally do not advertise Docs; documentation content and routes are preserved, not deleted. PAL knowledge documentation remains available through the `/ming/kb` manifest, Markdown files such as `/ming/kb/00-ming-brief.md`, and PDFs such as `/ming/presentations/how-we-build.pdf`. The inventory remains 38 Markdown documents and eleven presentation PDFs, served with `X-Robots-Tag: noindex`.

The user explicitly deferred allocation-consuming live testing until more meeting quota is available. Phase 15 VER-04 (the human browser-room verification call) and the original milestone remain open; the deferral is recorded in `.planning/STATE.md`. Current proof covers actual source and rendered components with isolated provider stand-ins, not real PAL consent elicitation/native boolean delivery, Daily permissions/remote media, Tavus voice callbacks or Resend delivery. The dated verification boundary and remaining live-only checks are in `MEETINGS-SETUP.md`; local evidence is not an all-green release or production-readiness certification.

### Private repos

Members request access from `/account` with their GitHub username; requests land in `site_repo_requests` and Ove gets an email. Grant access in the `swcstudiospace` GitHub organisation, then set the request's `status` to `granted`.

## Product repository facts

`lib/repos.ts` is the single source of truth for the GitHub repositories the site names (Ultrathink, Substrate, Swarm, Realm and Omega Prime): current repository name and former names, visibility, licence, version, latest release, agent and tool counts, platforms and status caveats. Site code builds links, versions and counts from it, so a renamed repository changes in one place. A private repository (Substrate) has no URL there and must never be linked from the site. Prose that cannot import it (`content/blog/`, `docs/ming/`) is corrected by hand from the same entries. The tool pages' retired `/tools/agent-*` URLs redirect permanently to `/tools/swarm` and `/tools/substrate` (`redirects()` in `next.config.ts`).

To re-verify an entry before changing it, check it against GitHub and the repository's own README, then update `verifiedAt` and `sources`:

```bash
gh api repos/swcstudiospace/<name>   # visibility, default branch, licence, archived, pushed_at; a renamed repo redirects
gh api repos/swcstudiospace/<name>/releases/latest
```

`docs/ming/` feeds Ming's Tavus knowledge base, which only changes when an operator re-provisions it, so a correction there is not live until then.

## Search and answer engines

- Every page builds its title, description, canonical, Open Graph and X tags from `pageMetadata()` in `lib/seo.ts`; page copy for search lives in the `seo` fields in `lib/content.ts`.
- Share images are generated per route by the `opengraph-image.tsx` files using `lib/og.tsx` and the fonts in `assets/fonts/`.
- Structured data comes from `lib/schema.ts` (Organization, founder, WebSite on every page; page-level WebPage, Service, SoftwareApplication, FAQPage, BlogPosting, Article and BreadcrumbList).
- `/sitemap.xml` carries real `lastmod` dates (no `changefreq`/`priority`, which Google ignores): bump `site.updated` in `lib/content.ts` when page copy changes, and `updated:` in a post's front matter when you revise it. Each index (`/blog`, `/news`, `/case-studies`) is dated by its newest entry.
- `/llms.txt` is the curated index of every published page with a one-line description; `/llms-full.txt` carries the answers: every FAQ for pages, services, products, tools, blog posts, case studies and news, plus each news story's summary and numbered sources. Both are static, built from the content loaders, and take repository links from `lib/repos.ts`, so a private repository is never linked.
- Feeds: `/news/rss.xml` (summary only, so it stays lean at 39+ items), `/blog/rss.xml` and `/case-studies/rss.xml` (full text in `content:encoded`). `lastBuildDate` is the newest `modified`; every item has a permalink `guid`, `pubDate` and `dc:creator`. Escaping and channel markup are shared in `lib/feed.ts`.
- `/news-sitemap.xml` lists only stories from the last 48 hours (Google News rule), so it is validly empty in a quiet week.
- Markdown twins: `/news/<slug>.md`, `/blog/<slug>.md` and `/case-studies/<slug>.md` serve the authored body plus FAQ and sources as `text/markdown`. A rewrite in `next.config.ts` maps them to `app/md/[collection]/[slug]/route.ts` (a `route.ts` cannot share a segment with the page). They send `X-Robots-Tag: noindex` and a canonical `Link` header to the HTML page, and `robots.txt` does not block them, so answer engines can fetch them while search does not index duplicates. Drafts and unpublished studies have no twin.
- Search Console and Bing Webmaster Tools: set `GOOGLE_SITE_VERIFICATION` / `BING_SITE_VERIFICATION` on Vercel (or verify by DNS).
- After a deploy that adds or changes pages, run `node scripts/indexnow.mjs` to notify Bing and other IndexNow engines.
