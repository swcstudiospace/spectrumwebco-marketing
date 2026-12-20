# Requirements: Ming Chen, Solutions-Architect PAL on Tavus (milestone v2.2 Live Launch)

**Defined:** 2026-10-13
**Core Value:** Ming runs a realistic, well-guarded intro call that leaves Ove with a qualified lead and a draft architecture, without ever quoting prices, dates or binding scope.

Sources: the owner decisions of 2026-10-13, `.planning/milestones/v2.0-MILESTONE-AUDIT.md` (human_checks, tech_debt), `.planning/milestones/v2.1-MILESTONE-AUDIT.md` (U-1, U-2b, the SMS operator steps), MEETINGS-SETUP.md (the human QA script and the SMS provider setup) and the Live launch inventory.

Who does the work, marked on every requirement:
- **[code]**: repo change with tests, no live provider write.
- **[operator]**: a live step by a human operator against a provider (Tavus, Mobile Message, Convex env).
- **[owner]**: a live step or sign-off only the owner can give.

Order: FIX and OPTIN land and pass the gate before PROV; PROV, SMS-01 and SMS-02 finish before the CALL session; DEV and MAIL run in or around that session; SCR is independent code and lands and deploys before the CALL session. Standing rules apply to every surface: 0.70 glass tint everywhere; no price, date, effort or team size; no invented clients; the brand says SI, never AI.

## v2.2 Requirements

### Code fixes before the live call (FIX)

- [x] **FIX-01** [code]: When a visitor agrees aloud to keep talking, the `swc_prepare_voice_followup` request that the provisioned tool delivers carries `consent` as a native boolean `true` (the body template carries `consent` only as the exact `"{consent}"` placeholder, which Tavus renders as the argument's native boolean), so the voice route opens the audio-only room; a string, missing or false `consent` is still refused before any provider work (F6)
- [ ] **FIX-02** [code]: The chapter frame on the room opens when Ming's presentation `screenVideo` track starts and closes when it stops, so a slide she presents shows in the room without relying on the assumed `canvas_show_page`/`canvas_stop` tool names, which neither the Tavus presentation skill page nor the `conversation.tool_call` schema documents (F12)
- [ ] **FIX-03** [code]: A presentation cue that names a Tavus `document_id` opens the chapter whose PDF `scripts/tavus-pal.mjs` uploaded under that id; an id that maps to no chapter keeps the chapter already open (or the plan loaded on the notes) and never opens a page outside that chapter's PDF (F12)
- [ ] **FIX-04** [code]: Ming's lines in the room transcript and captions pass the same banned-content guard as the draft card before they render, so a price, date, effort or team-size phrase she speaks is never shown as text on the page; her audio is unchanged (F14)
- [x] **FIX-05** [code]: After an intro call ends, that call's notes (passed through the banned-content guard, with no email address) are retained in the Hindsight bank that recall reads, tagged only with the visitor's participant tag, so a returning visitor's recall finds their own notes and never another visitor's; with `TAVUS_MEMORY=off` nothing is retained
- [x] **FIX-06** [code]: A failed Hindsight retain or recall is logged with the meeting id and the failure reason, never the visitor's email, tag or note text, and never blocks or delays the owner recap or the attendee emails (IN-05)
- [x] **FIX-07** [code]: A caller who submits an existing booking's email and exact slot gets a response with no card token and no `/meeting/<cardToken>` link; the meeting link reaches only the booking's email address and, after double opt-in, its confirmed number (U-2b)
- [x] **FIX-08** [code]: With FIX-01 to FIX-07 and OPTIN-01 to OPTIN-05 in place, tests, lint, build and `node scripts/tavus-pal.mjs --dry-run` (meet and `--outbound`) pass and both system prompts stay under 5,000 tokens, before any re-provisioning

### SMS double opt-in (OPTIN)

- [x] **OPTIN-01** [code]: The booking checkbox copy tells the visitor they will get one text asking them to reply to confirm, and that no meeting or plan text is sent until they do
- [x] **OPTIN-02** [code]: A booking with the box ticked and a valid Australian mobile sends exactly one confirmation text that names Spectrum Web Co, asks for a reply of YES and carries no link, and stores the number as pending, not consented
- [x] **OPTIN-03** [code]: A YES reply from that number, verified through the signed inbound webhook, records consent for the `invite` and `plan` kinds and then sends the meeting link text once
- [x] **OPTIN-04** [code]: A number that has not replied YES receives no text other than the single confirmation request: no meeting link text, no plan link text and no mid-call `sms-plan` text, and Ming's mid-call text request says a text needs a confirmed number
- [x] **OPTIN-05** [code]: A STOP reply or a provider unsubscribe at any point, before or after confirmation, records the opt-out and no further text goes to that number; a later booking with the box ticked does not clear a stored STOP and sends no confirmation request to it

### Memory identity (MEM)

Owner decision (2026-10-13), prompted by the Greptile P1 on PR #30. Call memory trusts a visitor only after they prove they own the booking email by joining through the emailed link.

- [x] **MEM-01** [code]: Each booking gets a secret email key. The key travels only in the meeting link of emails sent to the booking's own address, inside the URL fragment. Joining the room with that key marks the meeting email-verified, on the new, rejoin and adopted paths. A missing or wrong key joins normally without marking it.
- [x] **MEM-02** [code]: A call whose meeting is not email-verified starts with no Tavus memory tags and retains no Hindsight notes, and its recall tool answers as it does when no note exists. The consented voice follow-up uses memory tags only when its meeting is email-verified.
- [x] **MEM-03** [code]: The key never appears in the booking reply, an SMS text, an owner email, a calendar invite or a log line, and the room removes it from the address bar once it has read it.
- [x] **MEM-04** [code]: MEETINGS-SETUP and Ming's knowledge base say that call memory works only when the visitor joins through the link in their email.

### Desktop scrolling (SCR)

Owner request (2026-10-14): scrolling a page with the wheel or trackpad on a desktop "snaps onto the text", and it should be removed. A reproduction on the merged build showed the cause is the scripted scroll detent in the motion layer (`setupSticky`): on a fine-pointer desktop with motion enabled it cancels wheel events and glides the page onto each text block. No existing requirement covers scroll behaviour, so these three are new.

- [x] **SCR-01** [code]: Mouse-wheel and trackpad scrolling on a desktop is native on every page that mounts the spine: no page script cancels a wheel event, no text block catches or holds the page, and nothing glides or springs the page after the input ends, so a flick ends exactly where native scrolling would put it.
- [x] **SCR-02** [code]: The scroll-snapping engine is removed completely: `setupSticky` with its stop measurement, the detent engine and the tests that pin only them. No dead import, listener or constant remains. The unrelated device-pixel helper `lib/motion/snap.ts` and its test stay.
- [x] **SCR-03** [code]: Every other scroll behaviour is unchanged (keyboard, scrollbar and touch scrolling, reduced motion, anchor and hash links under the fixed header, the load-time top pin, the FAQ pin, the spine's scroll-scrubbed timeline and reveals, the room's scroll-into-view), and tests, lint, build and `npm run preflight` pass.

### Wording (WORD)

Owner request (2026-10-14): "Can you remove some of the phrasing our saying Ming is an SI Host? It's already in the disclaimers, it doesn't really need to be stated further than that if i am being honest, it's just Ming". The nature of Ming is stated once, in the disclaimers (Tavus's spoken and on-screen disclosure, the room's pre-join notice, the booking consent line, the terms and privacy pages, the room name tag and her answer when asked); elsewhere she is "Ming". No existing requirement covers this wording, so these three are new.

- [x] **WORD-01** [code]: Visitor-facing copy says "Ming" and does not restate that she is an SI host: the booking page hint, stage and rig labels, the plan-flow step, the intro-call and booking copy in `lib/content.ts`, the confirmation, invitation and owner-notification emails, the calendar invite description, the guide's body, the introducing blog post and the README no longer say "our SI host", "an SI video host" or "an SI Solutions Architect host". Every disclaimer stays word for word, and share previews and metadata (the `/book` meta description and the guide's title, description and SEO title) are kept and flagged for the owner.
- [x] **WORD-02** [code]: What Ming says does not restate it either: the per-call greeting opens "I'm Ming" with no title, the per-call context tells her to introduce herself as just Ming and to say what she is only when asked, the PAL system prompt's identity paragraph stops calling her an SI Solutions Architect host, and the knowledge base's greeting examples, FAQ and invite description say Ming. The instructions that answer "are you a person?" are untouched. Both PAL prompts stay under 5,000 tokens, and tests, lint, build and `npm run preflight` pass.
- [x] **WORD-03** [operator]: After the change is merged and deployed, both PALs are re-provisioned in place and the `swc-ming` documents recrawled so the new prompt and documents reach live calls; both `--check` commands exit 0 and every document is ready (authorised by the owner on 2026-10-14 under the phase 38 scope). Done 2026-10-14: meet `p3d4964b89c3` and voice `p59f24f7ac73` updated in place, 38 `swc-ming` documents ready, meet check 0 drift / 102 ok / 1 unknown, voice check 0 drift / 101 ok / 1 unknown.

### Product example build plans (EX)

Owner request (2026-10-14): the example build plans should be built out properly, using Spectrum Web Co's own products the way the Notion "Agent Substrate — Build Plan" is a worked example. The five generic plans stay. Five product plans are added beside them.

- [x] **EX-01** [code]: The catalogue has `omega-prime`, `agent-substrate`, `agent-swarm`, `purple-team` and `ming`, each with a spoken draft, a first slice, two open questions and two shapes. Each has a four-step flow, a one-page chapter PDF, a practice transcript and a practice mock. No price, date, effort or team size. Purple Team's plan changes nothing on a target and assumes written permission already exists.
- [x] **EX-02** [code]: Plan ids, chapter slugs and the build-plan tool enum all come from that catalogue. Both PAL dry-run prompts stay under 5,000 tokens. Tests, lint and the typecheck pass.
- [x] **EX-03** [operator]: The five new chapter PDFs and the five new knowledge documents reach Tavus on an owner-authorised provision and recrawl. Done 2026-10-15, authorised in this session ("1"): meet `p3d4964b89c3` and voice `p59f24f7ac73` updated in place, 48 `swc-ming` documents ready, Sydney `TAVUS_CHAPTER_DOCUMENTS` read back as the eleven-chapter map, meet check 0 drift / 102 ok / 1 unknown, voice check 0 drift / 101 ok / 1 unknown. No new PAL. No conversation.

### Floating build-plan board (BOARD)

Owner request (2026-10-15): while a meeting discusses the build plan, a floating generative board on the video should show that plan to the left of Ming, the right of Ming, or both. The room already has side columns, a transcript, and a catalogue whiteboard. These requirements cover the floating board. No existing requirement covers a visitor-controlled side or a speech-grounded split of one plan.

- [x] **BOARD-01** [code]: On a joined call the build-plan board starts visible on Ming's right in a listening state when no plan and no stored beat exist, and a control can hide it or place that one plan on the left, the right, or both sides. Both sides show structure on the left and decisions, questions and emphasis on the right. Hiding the board does not change mute, camera or leave.
- [x] **BOARD-02** [code]: The board updates from the transcript the room already shows and from the catalogue scene plus the meeting's draft card. A block is grounded when a final line contains its label. Tentative emphasis and committed catalogue or beat text are distinct in text, not only in colour. The model cannot add a sentence, an owner, a date, a price, or a scope line that is not already in the catalogue or the card.
- [x] **BOARD-03** [code]: The visitor can pin, dismiss and restore a block. Those choices survive the next emphasis update. A narrow stage, a shared slide or chapter, or a missing Ming video docks or collapses the board and says which layout is in use. Captions and the call bar stay usable, and the board is not part of the visitor's camera.
- [x] **BOARD-04** [code]: An unknown id, a banned line, or a scene for a different plan never renders. The last accepted scene stays when generation fails. Tests, lint and the typecheck pass, with no new dependency and no PAL prompt change.

### News stage parity (phase 47)

Owner complaint (2026-10-18): the news stages do not match the blog stages. On /news/[slug] the cubes cross the chapter text, the motion and size differ, the click ping looks missing, and the cards do not behave like blog cards. The Blog stages are the reference and win on any conflict.

- [x] **NST-01** [code]: /news/[slug] renders its own rig, distinct from every other rig: first the Edition Stack (folded broadsheets that fan per section, a masthead with three desk tabs, a photo frame, a post tile and source clips), redesigned in phase 63 as the Rotary Press with the same masthead, tabs, photo, post and sources. /news keeps its wire rig, the Newswire Tower, redesigned in phase 63 as the Newswire Ground Station (owner-approved directions, 2026-11-16).
- [x] **NST-02** [code]: Content binding mirrors the blog through scene keys and labels. The index shows the lead story title, "N more stories", per-desk counts and the lead desk lit through `latest.<desk>`. The article shows section-title labels for up to 16 sections, the desk tab lit through `hero.<desk>`, and photo, post, sources and FAQ labels. The fan progresses monotonically, and unknown values fall back to the plain scene.
- [x] **NST-03** [code]: Units never put a cube into the text column for any non-hero news chapter at 1280x800, 1366x768, 1440x900 and 1920x1080; at 1024x768 they stay at or under the blog reference. Hero orbit units never cross the hero copy's real line boxes at 1024-1920, including a 70-character worst-wrap title. Stage labels never leave the stage or cover chapter copy at any tested width. Mobile (<=899px) keeps the shared stage-on-top layout. Proven by `lib/rigs/news-stage-geometry.test.ts`, `e2e/hero-clearance.spec.ts` and the e2e layout gates.
- [x] **NST-04** [code]: The hero orbit uses `LANDING_ORBIT` {4, 1} and body formations use `LANDING_BODY` {16, 0.96} (owner decision 2026-11-07; `ORBIT_MOVE`/`BODY_MOVE` remain for the other rigs and `BODY_SCALE` is removed). Formations are centred on their own anchor (owner decision, 2026-10-31), keep one size through a hold, have no `frac` wrap and turn at most 45 degrees per keyframe. The constants live in `lib/rigs/kit.ts`, and book and library keep their values.
- [x] **NST-05** [code]: The click ping draws on the wire plinth deck and the stack base through an opt-in `Rig.surface` (default 0), and every news formation sits within the ping reach. The case-study rig pings on the floor (owner decisions q1 and q6, 2026-11-01); the other rigs are unchanged. Rapid clicks keep the shared behaviour.
- [x] **NST-06** [code]: News cards are product cards like /blog (spotlight, press, cut corners, arrow nudge). Archive and next-story cards are compact. Desk chips use `.tag`, and the duplicated news card CSS is deleted.
- [x] **NST-07** [code]: The article's dark scenes match the blog: body chapters are light and only post and end are dark. Sources stays blueprint. The draft copy lives in `lib/content.ts`.
- [x] **NST-08** [code]: Guards. Vitest covers the scene and label derivation and the geometry rule. Playwright e2e covers render, the aria-hidden canvas, a clean console, the stage ping, rapid clicks, reduced motion, the WebGL fallback, the unknown-slug 404 and the card classes, plus the hero clearance gate, the layout gates (5 widths), the 1280/1024 label sweep and the scramble-sink regression. Playwright uses its bundled Chromium. tsc, lint, vitest and the keyless build pass.

### Case study engine stage (phase 48)

Owner request (2026-10-26): "our Case Study pages 3D objects need to be more like a Case Study engine like our Landing Page and our cubes need more dynamic movements." On the baseline the case study stage is a small flat plinth with ten tiny pylons, and its 27 cubes hold one formation for the whole page. The landing engine and the blog's book engine are the references.

- [x] **CSE-01** [code]: The case study stage renders a Case Study Engine built from the landing engine's shared part builders: a core column with a crystal, counter-rotating rotors, pylons that rise with the reader's progress, a crown, and label bays. It is larger on screen than the old plinth and carries each study's accent colour and labels.
- [x] **CSE-02** [code]: The 27 cubes change formation on every beat and travel on arcs between formations. Each study's motif selects its own choreography and tempo, the cubes keep drifting while the page is idle, and amplitudes are bounded. A reduced-motion visitor sees one complete still frame.
- [x] **CSE-03** [code]: `lib/case-study-stage.ts` is the one scene contract between the case study page and the rig. Every key it can emit resolves to a defined state that is not the hero state, and the number of numbered beats is capped.
- [x] **CSE-04** [code]: Units never enter the text column for any non-hero beat at 1280x800, 1366x768, 1440x900 and 1920x1080. The hero is never worse than the blog reference at the same width, and at 390x844 the object lies inside the stage band. Proven by a geometry test on the real camera chain.
- [x] **CSE-05** [code]: Click ping, the WebGL fallback, the DPR cap, the off-screen pause and dispose are unchanged. Vitest covers the choreography invariants and the contract, and a Playwright stage spec covers boot, a clean console, reduced motion and scrolling. tsc, lint, vitest and the keyless build pass.

### Case study reading layout (phase 49)

Owner request (2026-10-26): "Our Case Study pages need to be more spaced out like our blog pages so we can see the 3D object here and there between paragraphs." On the baseline each section is one tall card on a 125vh chapter and the object is small, so it is rarely seen between text.

- [x] **CSL-01** [code]: Each case study section is split at block boundaries into shorter cards by `lib/case-study-reading.ts`. A list, table, code block or quote is never split, a heading stays with the block that follows it, a paragraph that introduces a list stays with it, and no card is a runt. A breather window sits between cards.
- [x] **CSL-02** [code]: The page uses the blog's rhythm for card measure, padding and gaps, and the page is longer than before at the same viewport, with the density configurable in one place.
- [x] **CSL-03** [code]: In every breather the 3D object is unobstructed at 1440x900 and at 390x844. Breather heights are reserved so cumulative layout shift stays at or under 0.1, and on mobile the breather is sized so the object fills the stage band.
- [x] **CSL-04** [code]: Table-of-contents anchors still land on their section, the page keeps one h1 and an unbroken heading order, FAQ, sources, related studies and the PDF link work, ids are unique, and every card reveals its text.
- [x] **CSL-05** [code]: Vitest covers the splitter and planner invariants over every published study, a Playwright gate covers the layout at 5 widths, and tsc, lint, vitest and the keyless build pass.

> Orchestrator note (2026-11-07, not a verifier result; no status changed). 3D audit against the session's asks at HEAD `db9e3c0`.
> NST-04: the cube target is now the landing rig, chosen by the owner on 2026-11-07. Body scale is 1.0 (was 0.72), and body and orbit moves are LANDING_BODY {16, 0.96} and LANDING_ORBIT {4, 1} (were BODY_MOVE {8, 0.5} and ORBIT_MOVE {6, 0.4}). Commits 3aadfe1 and bbf39de. This supersedes the 2026-10-31 owner decision recorded above.
> NST-03: catalogue machine clearance is open, and the restored test is uncommitted and red. It fails at 1440x900 (contact 45px), 1366x768 (contact 28px) and 1280x800 (catalogue 42px, contact 98px). The plinth radius drives it, and origin/main has identical geometry. Bounded probes: a machine shift of -1.4 and +1.4, and a ring of 2.4, did not converge. A plinth radius of 3.2 cleared contact at 1440 and 1366 but left 1280 (contact 28px) and the machine-only hero pair failing at three widths, so it was reverted.
> CSE-04: the case-study engine enlargement was tried at 1.05 and 1.12 and reverted. The 2026-11-07 keep-1.0 decision assumed any enlargement overlaps chapter text. That was an overstatement: at 1.05 the hero machine exceeds the book reference at every desktop width, but the chapters overlap by 6px in one scene only (faq, 1280x800). At 1.12 the machine crosses chapter text in 52 non-hero scenes. Reopen only with that in view. Owner decision 2026-11-07: keep 1.0, so CSE-04 stands.
> CSL-02: blog sections are split into glue-preserving beats (chunkSection with targetWords 1, maxWords 1, minTailWords 0, commit 11ae705), so headings and lead-ins stay with the content they introduce. Median gap at 1440x900 is 1010px, against Products at 1013px (origin/main 406px). stage.spec and mobile-fit.spec pass for /blog/bots-vs-agents.
> Landing cue: overlap is fixed by the static cue (3aadfe1). The short-window fit is app/home.css (commit 7200dcc). Before it, the cue sat below the fold at eight of twelve real window sizes (1536x800-830, 1382x700-730, 1366x657, 1280x690-720, 1440x780). e2e/hero-cue.spec.ts guards twelve windows with a 16px bottom margin: it fails on the pre-fit hero and passes at 7e7b55d.
> Landing constants: LANDING_ORBIT and LANDING_BODY now live once in lib/rigs/kit.ts (commit 7e7b55d), and BODY_SCALE, which had no user, is removed. This note supersedes the constant names in NST-04.

### SEO and AEO for News, Blog and Case Studies (phase 50)

Owner request (2026-10-26): optimise all News pages, all Blog articles and all Case Studies for SEO and AEO. A baseline audit of 55 URLs found Lighthouse SEO and accessibility at 100, valid JSON-LD, complete Open Graph and a full llms.txt URL list, and these gaps: news descriptions of 230 to 442 characters, news titles over 60 characters, no news answers in llms.txt, no visible breadcrumbs on news and blog, no entity markup, no word counts, thin blog and case study JSON-LD, and no case study feed or index image.

- [x] **SEO-01** [code]: Every news story has a title of at most 60 characters and a description of 120 to 160 characters, derived from the existing headline and summary or validated from `seo_title` and `seo_description`. The visible headline and summary are unchanged.
- [x] **SEO-02** [code]: News, blog and case study pages and their indexes show a visible breadcrumb that is built from the same data as the BreadcrumbList JSON-LD.
- [x] **SEO-03** [code]: News, blog and case study JSON-LD come from one article node builder that carries wordCount, timeRequired, articleSection, speakable selectors that exist in the page, citation where sources exist, dates in one ISO form, and derived `mentions` of the site's tools. Open Graph carries the section.
- [x] **SEO-04** [code]: Related stories, posts and studies are chosen by shared tags, and a mentioned-tools block links to the tool pages an article names. Both are derived and deterministic.
- [x] **SEO-05** [code]: `/llms.txt` is a concise index that lists every published page, `/llms-full.txt` carries every FAQ answer including each news story's with its sources, a case study feed and a `/case-studies` Open Graph image exist, and sitemap lastmod and feed hygiene gaps are closed.
- [x] **SEO-06** [code]: Case study sources link to public repository files where a public repository exists and feed the citation data, case study pages advertise the case study feed, and the derived SEO artifacts under `docs/case-studies/seo` are generated from the loader and checked by a test instead of hand-kept.
- [x] **SEO-07** [code]: Acceptance tests iterate every published news story, blog post and case study with the real builders. A before and after crawl with Lighthouse is recorded in the phase summary. No editorial content is rewritten.

### USSR stack product pages (phase 51)

Owner request (2026-10-26): "introduce additional and updated pages for Ultrathink, Substrate, Swarm and Realm with correct GitHub URL's". These four are the USSR stack. GitHub shows `ultrathink`, `swarm` and `realm` public and `substrate` private, and the site linked the old names `claude-ultrathink`, `agent-swarm` and `omes-bot`.

- [x] **PRD-01** [code]: `lib/repos.ts` (tool repositories) and `lib/case-study-repos.ts` (case-study repositories) are the only places a repository URL, visibility, licence, version or agent count is written; content and Ming's documents read them through `{{repo:<id>.<field>}}` tokens (owner decision 2026-11-18). A private repository in the registry (today Substrate) produces no URL, no path and no link anywhere on the site; other private repository names printed as text on the docs page are an owner-curated list outside the registry and are flagged, not changed.
- [x] **PRD-02** [code]: The Ultrathink, Agent Swarm and Omega Prime pages and every other mention link the current repositories (`ultrathink`, `swarm`, `Omega-Prime`) and state only verified claims, including Agent Swarm's 30 agents A01 to A30.
- [x] **PRD-03** [code]: The Agent Substrate page shows no GitHub URL, says the repository is private with access by request, and no longer claims a sandbox per agent, which the repository does not support.
- [x] **PRD-04** [code]: `/tools/realm` exists with facts taken from the verified fact sheet, its pre-release caveats, FAQ and structured data, its own rig, a Toolbench station, and entries in the tools index, sitemap, llms.txt and docs page.
- [x] **PRD-05** [code]: Build plans, the deck, Ming's knowledge docs, the blog and the README carry the corrected URLs and counts. The Tavus knowledge base still needs an operator re-provision to publish the docs changes.

### Mobile legibility and fit (phase 52)

Owner request (2026-10-26): "Some of the writing in the cards are too light against white. Also on mobile some of the longer bubbles stretch outside of the cards as well so please review and ensure everything is sized correctly and optimised for all screen sizes."

- [ ] **MOB-01** [code]: Every text on a card meets WCAG AA contrast (4.5:1, or 3:1 for large text) on the audited pages at 320 to 1920px. The fix lives in tokens and shared components, not per page.
- [x] **MOB-02** [code]: No chip, tag, badge or bubble extends outside its card and no page scrolls horizontally at any width from 320px to 1920px, including at 200% text size.
- [x] **MOB-03** [code]: Interactive targets are at least 44px by 44px at 768px and below.
- [ ] **MOB-04** [code]: A Playwright audit harness reports zero contrast, overflow and card-escape defects on the final build, and an e2e spec guards overflow. tsc, lint, vitest and the keyless build pass.

### Auth foundations and test harness (phase 53)

Owner request (2026-10-28): "We're working on our Google authentication module on mobile devices, we might as well check out our login for our WEB3 as well since both didn't really work on my fairly old mobile phone. So we're trying to upgrade the module to work properly on mobile devices." Phases 53-57 upgrade the Supabase sign-in module (Google, X, email, text, Ethereum and Solana wallets) for phones. Evidence behind them lives in each phase CONTEXT.

- [x] **AUF-01** [code]: Every sign-in failure has a stable code from one exhaustive union with a user message and a next action. A table-tested normalizer maps Supabase auth errors, provider callback parameters and wallet provider errors to those codes, and no raw provider text reaches the UI.
- [x] **AUF-02** [code]: `detectEnvironment(ua)` classifies in-app browsers (Facebook, Messenger, Instagram, Threads, TikTok, Snapchat, LinkedIn, X, Line, WeChat, Kakao, Pinterest, generic Android WebView and iOS WKWebView) and the OS and browser class, fails open for unknown user agents, and is unit-tested with real user-agent strings.
- [x] **AUF-03** [code]: A pending sign-in flow is persisted as a schema-validated record with a short expiry in localStorage (falling back to sessionStorage, then memory). It never holds tokens, signatures, nonces or addresses, and an expired or corrupt record is cleared.
- [x] **AUF-04** [code]: `authLog` writes one structured, redacted line per auth event (method, outcome, code, user-agent class, reference id; no PII, tokens or signatures), and `POST /api/auth/event` accepts one schema-validated client event of at most 1 KB, logs it and answers 204.
- [x] **AUF-05** [code]: The method availability model (`lib/auth/core/methods.ts`) replaces `lib/auth-methods.ts` with an injectable fetch and tests for the settings parse (including the hosted settings shape), the X and Web3 probes and every failure branch. (The relay and CAPTCHA flags first planned here were removed as dead code in 5b4fa93, restored in 898f505 and removed again on main in aabca48 (PR #257): the components read their own public variables. Owner confirmed removal 2026-11-18.)
- [x] **AUF-06** [code]: The login screen is split into per-method components and one shared status live region without changing the existing flows, proven by a hermetic Playwright harness (a fake Supabase server, no network to the real project) at a desktop and a 390x844 viewport. tsc, lint, vitest and the keyless build pass.

### Google and X sign-in on mobile (phase 54)

- [x] **AOA-01** [code]: `GET /auth/start/{google|x}` starts OAuth on the server with PKCE (the verifier cookie is set on the redirect response, `prompt=select_account` for Google, `next` validated, no-store headers), unknown providers answer 404, and the sign-in keys are same-tab links to it so they work without client JavaScript.
- [x] **AOA-02** [code]: `/auth/callback` reads the provider and Supabase error parameters first (access denied, verifier missing or flow expired, email needs verification, signup disabled, unexpected), redirects to `/login?error=<code>&ref=<id>` with a message and next action, exchanges the code exactly once, and never logs a code, verifier or token.
- [x] **AOA-03** [code]: A known in-app browser gets an "Open in your browser" notice with Copy link and steps instead of an OAuth redirect Google would block, and email, wallet and text sign-in stay usable there. An unknown user agent is never blocked.
- [x] **AOA-04** [code]: The Google path contains no email code path (proven by search and by the first request in e2e), a Back or bfcache return resets the busy state, and an X account without an email signs in and is labelled by its username.
- [x] **AOA-05** [code]: The owner checklist lists the exact Supabase, Google Cloud and X Developer Portal settings per environment, including `external_x_email_optional`, the X "log in to x.com first" caveat and the Google two-step "Google prompt" note.
- [x] **AOA-06** [code]: Vitest covers the start route, the callback mapping and the in-app detection use, and Playwright at 390x844 proves the first request after tapping Google is the authorize request for Google with no OTP call, and that cancel, deny, interrupted-flow and in-app-browser returns end in a clear state.

### Wallet sign-in on mobile (phase 55)

- [x] **AWL-01** [code]: A curated wallet registry (Ethereum and Solana, from the verified wallet matrix) builds open-in-wallet deep links from the canonical origin with table-tested encoding, and lists every excluded wallet with its reason.
- [x] **AWL-02** [code]: Detection uses EIP-6963 plus the legacy window providers for Ethereum and Wallet Standard plus window globals for Solana. Inside a wallet browser the panel opens by itself with one action, and the Solana path connects before it signs (the current injected-provider bug).
- [x] **AWL-03** [code]: Sign-in is signature-only through Supabase `signInWithWeb3` with the domain and URI taken from the canonical origin; it never requests a transaction, approval or network switch, and an account that cannot be verified (a contract wallet) fails with a clear code.
- [x] **AWL-04** [code]: An "Other wallets" catch-all lazy-loads a WalletConnect relay (hidden until `NEXT_PUBLIC_REOWN_PROJECT_ID` is set), signs in with two taps, and a failure to load the library leaves every other method usable.
- [x] **AWL-05** [code]: The picker shows distinct states (detecting, nothing detected, hand-off, awaiting signature, resuming, verifying) and distinct errors (no wallet, locked, rejected, pending, timed out, unsupported account, network, unsupported environment, library load), the old "no wallet found in this browser" message is deleted, and a reload during hand-off resumes or restarts cleanly.
- [x] **AWL-06** [code]: The picker is a dialog with a focus trap, Escape to close and focus return, shows wallet names as text, announces status in a live region, has 44 px targets, no horizontal scroll at 320 px and respects reduced motion, proven by mock-provider Playwright tests at 320 and 390 px.
- [x] **AWL-07** [code]: No wallet code is in the initial `/login` JavaScript: the wallet chunks load when the panel opens, and sizes before and after are recorded.
- [x] **AWL-08** [code]: Every new dependency has a written justification (licence, maintenance, advisories, gzip cost, lazy import point) and `npm audit` shows no new high or critical advisory. (Verified with a caveat: the Reown/WalletConnect relay chain is flagged through zod GHSA-mrhx-c7xc-m3w5 and, since 2026-11, picomatch GHSA-fc5q-39xc-vjpf, neither with an applicable fix; both are owner-accepted with a dated exception, recheck 2026-12-18, in docs/security/dependency-exceptions.md (PR #264). See aimee-55-VERIFICATION.md.)

### Text sign-in readiness (phase 56)

- [x] **ASM-01** [code]: The phone panel uses a 16 px telephone input with Australian E.164 normalization behind an explicit country allow-list (Australia only by default), a consent notice, a one-time-code field with numeric keypad, autofill and paste handling, a resend cooldown from the server's retry-after, expiry text and a masked number.
- [x] **ASM-02** [code]: Supabase phone errors map to distinct codes and messages where the visitor can act differently (rate limited, code expired or invalid, CAPTCHA failed, invalid number, unsupported country); provider disabled, codes disabled and send failed share one "text sign-in unavailable" message because the visitor's next step is the same (owner decision 2026-11-18, CONTEXT D-01). An unconfigured text option is disabled with an explanation and never leads to a dead end.
- [x] **ASM-03** [code]: The sign-in code sender is configured apart from the meeting-text number: `AUTH_SMS_SENDER` (an alphanumeric sender of at most 11 characters or a number) is used by the Send SMS hook and falls back to `TWILIO_FROM`; meeting texts still refuse an alphanumeric sender, and the hook logs a masked number and never the code.
- [x] **ASM-04** [code]: The hook enforces the country allow-list, E.164 shape and code shape, and the client passes a CAPTCHA token when `NEXT_PUBLIC_TURNSTILE_SITE_KEY` is set (script loaded lazily, no new dependency). Supabase rate limits, CAPTCHA, Twilio geo permissions and spend alerts are documented as owner steps.
- [x] **ASM-05** [code]: A dated decision record answers the free-SMS and sender-name question honestly (no free production path, the 11-character and registration limits, priced options, a recommendation, exact owner steps, cost drivers and risks).
- [x] **ASM-06** [code]: Vitest covers phone normalization, the code-entry state machine, error mapping and the hook route (sender selection, masked logs), and Playwright at 390x844 covers the happy path, resend cooldown, rate limited and provider disabled states against the fake Supabase.

### Identity, integration and documentation (phase 57)

- [x] **AID-01** [code]: The login screen is wired as one coherent surface: method order, one live region, focus moves to the primary action on errors, safe-area insets, 16 px inputs, reduced motion, AA contrast and no horizontal scroll at 320 px, with the login-route JavaScript size recorded before and after.
- [x] **AID-02** [code]: `ensureMember` creates the profile idempotently and safely under concurrent callbacks for every method, and members without an email (wallet, text, X) get a sensible label. Vitest proves one profile per user.
- [x] **AID-03** [code]: Convex compatibility is documented with the exact custom-JWT configuration for later (the project's ES256 keys are verified live) and the finding that no Convex function reads an identity today; no Convex change is made.
- [x] **AID-04** [code]: `scripts/auth-doctor.mjs` is read-only and reports each method's live status (settings, provider redirects, email rate limit, phone, Web3, hook endpoints answering unsigned calls with 401) with exit codes, and prints names only, never values.
- [x] **AID-05** [code]: AUTH-SETUP.md matches reality, `docs/auth/` holds the architecture, mobile troubleshooting, wallet, OAuth and SMS notes, and `.env.example` lists every new variable name; the owner checklist names each dashboard step per environment.
- [x] **AID-06** [code]: A cross-method Playwright matrix (all five methods, desktop and 390x844, every state against the fake Supabase) and a desktop extension regression (zero, one and several providers) pass, and the existing e2e suites still pass. (Demonstrated on 2026-10-29 on the merged tree, quiet machine: 351 of 364 tests passed, 10 flaky passed on retry, 3 failed, and those 3 older stage and case-study-stage tests fail identically on origin/main in a control run, so the existing suites are not made worse; see aimee-57-VERIFICATION.md addendum.)
- [x] **AID-07** [code]: tsc, lint, vitest, the keyless build and a CI-parity run pass, and every item that needs the owner's phone, a dashboard or credentials is listed as an explicit gap and never reported as passing.

### Production SMS enablement (SMS)

- [ ] **SMS-01** [operator]: Production sends texts from a dedicated Australian Twilio mobile: `TWILIO_FROM` is that number and `TWILIO_ACCOUNT_SID` and `TWILIO_AUTH_TOKEN` are set server-side (names only in any doc). Login codes use the same account through the Send SMS hook. Consent texts end with ` Reply STOP to opt out`
- [ ] **SMS-02** [operator]: `https://<site>/api/sms/inbound` is the number's inbound SMS webhook with no key in the URL, and a real reply from a phone passes `X-Twilio-Signature` verification (F17)
- [ ] **SMS-03** [operator]: On a real phone, a booking with the box ticked receives the confirmation text and nothing else until the YES reply, then the meeting link text arrives once
- [ ] **SMS-04** [operator]: On a real phone, replying STOP records the opt-out and no further text arrives, including a plan text after the call (QA script step 8; v2.1 DLV-02 and INV-02, F17)
- [ ] **SMS-05** [operator]: Quiet hours: a plan text due after 8pm Sydney is not sent, observed live on a call that ends after 8pm or recorded as covered by the unit-tested path and not observed live (QA script step 9)

### PAL re-provisioning and knowledge base (PROV)

- [x] **PROV-01** [operator]: The meet PAL is re-provisioned with `node scripts/tavus-pal.mjs` (no `--dry-run`) after FIX-08 passes, and the live PAL has no conferencing layer or invite identity and carries the in-video system prompt (closes v2.0 phase 3 live provisioning and phase 33 P33-1; T1)
- [x] **PROV-02** [operator]: The voice PAL is re-provisioned with `node scripts/tavus-pal.mjs --outbound`, carrying the FIX-01 voice tool and no presentation or Magic Canvas skill (closes v2.0 phase 8 provisioning)
- [x] **PROV-03** [operator]: The stale `docs/ming/README.md` knowledge document is deleted in Tavus, and no `swc-ming` document carries operator instructions (closes v2.0 phase 33 P33-2)
- [ ] **PROV-04** [operator]: The knowledge base is recrawled so every document in the `/ming/kb` manifest and every chapter deck is ready in Tavus under `swc-ming`, and Ming speaks the SI wording and the in-video positions (closes H1; v2.0 phases 5 VER-03 and 10). Status 2026-11-19: the corpus leg is done (48 of 48 ready: 37 manifest documents and 11 chapter decks, recrawled 2026-11-18/19, `--check` 0 drift on both PALs); the spoken-wording leg is observed on the phase 40 call
- [x] **PROV-05** [operator]: `node scripts/tavus-pal.mjs --check` and `--check --outbound` both exit 0 against the live tool and document payloads (closes v2.0 phase 9, phase 33 P33-3 and W-E; phase 15 LIVE-01)
- [x] **PROV-06** [operator]: The Sydney Convex production deployment `loyal-scorpion-703` has `TAVUS_PAL_ID`, `TAVUS_OUTBOUND_PAL_ID` and `TAVUS_FACE_ID` pointing at the provisioned PALs and Ming's face, with `TAVUS_API_KEY` and `SITE_SERVER_SECRET` set (closes v2.0 phase 4 env and phase 15 LIVE-03 cutover)
- [x] **PROV-07** [operator]: Every connector in `TAVUS_CONNECTORS` is linked with only its listed tools and reported by `--check`; when the variable is empty the live PAL has no MCP layer (closes v2.0 phase 15 LIVE-02)

### Live call verification (CALL)

All CALL requirements are [owner] live steps run in one session after PROV, SMS-01 and SMS-02, with the tester's number confirmed through OPTIN.

- [ ] **CALL-01** [owner]: One live session runs the nine-step human QA script in MEETINGS-SETUP.md in order on a single real 30-minute call, and `/gsd-verify-work` records a result (passed, or gaps filed) for each of v2.0 phases 3, 4, 5, 6, 8, 9, 10, 15, 31, 33 and v2.1 phases 23, 24, 27, 28
- [ ] **CALL-02** [owner]: Room join and greeting: a booking made on `/book` (scheduled and "Start now") opens `/meeting/<cardToken>`, Ming joins the embedded room, greets the visitor by first name with just "I'm Ming" after the Tavus spoken disclosure that she is an SI host, says that the call is transcribed, answers from the knowledge base, proposes a candidate architecture and first slice as a draft Ove confirms in writing, refuses a price, and a denied camera shows the camera-error state (closes v2.0 phases 3, 4, 5 VER-04, 10, 15 and phase 33 P33-5 booking, join and camera error; v2.1 phase 28 QA-01)
- [ ] **CALL-03** [owner]: Mid-call tools and draft card: on the live call the `swc_*` tools run, a looked-up plan loads on the page, beats land on the draft card, a plan switch keeps the right plan marker, a whiteboard node can be pinned and asked about, a requested email and text each arrive once, the agenda shows in the room, the AI scene runs on Vercel OIDC, and confirming the draft aloud shows the "You confirmed" row (QA script steps 4 to 6; closes v2.0 phases 6 and 33 P33-5 plan switch; v2.1 phases 23 and 27)
- [ ] **CALL-04** [owner]: Slides on a real call: when Ming presents a chapter the matching chapter opens on the stage, her face moves to picture-in-picture, and a stage chip or Ask-Ming request does not fight her cue (closes H2 and v2.0 phase 31 OVL-05; the phase 15 presentation attempt; confirms FIX-02 and FIX-03 live)
- [ ] **CALL-05** [owner]: Consented voice room: after the visitor agrees aloud, the voice link appears on the draft card, the audio-only room opens hosted by the voice PAL with no phone dialled, and the voice recap with its analysis reaches Ove (closes v2.0 phases 8, 9 voice continuity and 33 voice recap; confirms FIX-01 live)
- [ ] **CALL-06** [owner]: Call-end round trip: after the call ends, the transcript and the structured recap reach the webhook and the meeting row stores both, including `candidateArchitecture` and `firstSlice` (closes v2.0 phase 4 and phase 33 P33-5 recap round-trip; the emails are graded by MAIL-02 and MAIL-03)
- [ ] **CALL-07** [owner]: Hindsight recall. A second call booked with the same email and joined through its emailed link recalls a note from the first call, which was also joined through its emailed link. A call joined from the booking page's Join now link, or booked with a different email, recalls none of it. Closes v2.0 phase 33 P33-4 and the phase 15 VER-04 memory leg; confirms FIX-05 and MEM-02 live.

### Devices (DEV)

- [ ] **DEV-01** [owner]: On a real iPhone in iOS Safari the visitor joins from the emailed link and separately from the text link; the stage stays pinned under the header, the call bar stays reachable, nothing scrolls sideways, touch targets are at least 44px and the Agenda sheet reads over the lower video (QA script steps 1 and 2; closes v2.1 phases 23 and 28)
- [ ] **DEV-02** [owner]: The same joins and checks as DEV-01 pass on a real Android phone in Android Chrome (QA script steps 1 and 2; closes v2.1 phases 23 and 28)
- [ ] **DEV-03** [owner]: On a laptop the left and right columns sit on the video clear of the middle face band, with the caption in the bottom strip (QA script step 3; v2.1 phase 28, v2.0 phase 31)
- [ ] **DEV-04** [owner]: Every overlay and caption stays readable through the 0.70 glass tint over real Tavus video, including busy frames and `backdrop-filter` on iOS Safari and Android Chrome (closes H3 and v2.0 phase 31)
- [ ] **DEV-05** [owner]: The owner signs off on the 0.70 glass tint after the first real call, or records a change request (v2.0 phase 31)
- [ ] **DEV-06** [owner]: The 3D stage stays sharp on a real devicePixelRatio 3 phone through real zoom and screen moves (closes H4; GFX-01 to GFX-03)
- [ ] **DEV-07** [owner]: VoiceOver or TalkBack announces "Chapter deck: How we build, page 6" when a cue asks for a page past the end of the overview deck (closes v2.0 phase 33 P33-6)

### Live email (MAIL)

- [ ] **MAIL-01** [owner]: A real booking delivers the branded invitation email with the `/meeting/<cardToken>` link and an `.ics` attachment that adds the call at the booked slot in a calendar app (v2.1 phase 28 live email)
- [ ] **MAIL-02** [owner]: After the live call Ove receives one recap email with the discovery fields and a "Draft proposal" section showing the candidate architecture and first slice with the note that Ove confirms them in writing, plus the confirmation and chosen shape, and no price, date, effort or team size (QA script step 7; closes v2.0 phases 4, 5 VER-04 and 15)
- [ ] **MAIL-03** [owner]: The attendee receives the Build Plan PDF email exactly once and Ove receives exactly one blind copy (QA script step 7; closes v2.1 phases 24 and 27)
- [ ] **MAIL-04** [owner]: Once the owner reports the Supabase project ACTIVE and the `site_newsletter_recipients` function that the send route documents exists in the Supabase dashboard, the owner, signed in at the owner address, sends one issue and a confirmed test subscriber receives it once with a working unsubscribe link (F16)

## Future Requirements

Deferred. Tracked but not in the v2.2 roadmap. Numbering continues the LATER ids of v2.0 and v2.1 (LATER-01 and LATER-02).

### Messaging

- **LATER-03**: Scheduled reminder texts before a booked call, only to a confirmed number, within quiet hours and the per-booking budget

### Memory

- **LATER-04**: Per-visitor Hindsight banks, if the owner wants hard isolation beyond tag-scoped recall

### Host and content

- **LATER-05**: Recreate Ming's face from a widened 16:9 consented source photo
- **LATER-06**: Case studies, once Ove supplies approved, consented client stories (the catalogue stays empty until then)

## Out of Scope

| Feature | Reason |
|---------|--------|
| Making `intake:recentIntake` an `internalQuery` | Owner-deferred on 2026-10-12 and confirmed on 2026-10-13; nothing in the site calls the public query |
| Convex Auth, or Supabase schema, migration or project changes from this repo | The owner keeps Supabase and pays the bill; MAIL-04 only uses the existing send path once Supabase is ACTIVE |
| Scheduled reminder texts this milestone | Owner decision 2026-10-13: they stay deferred (Future Requirements) |
| Prices, dates, effort or team size on any surface | Ove gives these only in writing |
| Invented clients or case studies | No client is shown without approved, written consent |
| "AI" in the brand voice | The brand says SI |

## Cross-Phase Audit Closeout Provenance — Current Evidence Resume

Task `Tphase34-evidence`; correlation `ut-mvvqwxsa-84f89805`. The parent-authorized audit closeout uses existing phase-34 CONTEXT, plan-04 and REVIEW addenda as its scope/acceptance record. It neither creates requirement IDs nor rewrites the original FIX-02/03/04 scope. Nine current lens-qualified audit identities are authorized repair work across existing surfaces; a related historical requirement below is a preservation/regression anchor, not a claim that it originally specified the newly discovered failure.

| Current audit identity | Existing requirement / phase provenance | Scope and acceptance source |
|------------------------|-----------------------------------------|-----------------------------|
| lens1/F2 | Phase 53 auth-event/recovery; AUF-04 redaction preserved. Ingress consistency is additional authorized audit hardening. | CONTEXT two-file limiter cohort; plan-04 ingress/quotas acceptance. Isolated implementation reported; parent verification pending. |
| lens1/F3 | Existing booking/newsletter/contact/voice HTTP surfaces across phases; FIX-07/OPTIN and FIX-01 remain preservation anchors, not invented body-limit requirements. | A03 revision-1 exact C00..C06/C11 cohorts now recorded in CONTEXT/plan-04; helper first and full-union deployment only. |
| lens1/F6 | Public emitted/stored link authority versus phase 54 AOA-01/02 cookie-bound PKCE. Not the historical F6 of FIX-01. | A03 exact C00..C04/C07..C09 canonical consumers mapped; `origin(request)` remains for cookie/browser redirects. |
| lens1/F7 | Existing booking/contact/newsletter/repo-access parsing; phase 36 FIX-07 privacy preserved. | A03 C00..C04 shared-helper/caller mapping recorded, including contact bypass; malformed-shape/no-side-effect acceptance. |
| lens2/EH-1 | Phase 43 SCR-03 motion preservation and phase 32 3D behavior; cached-load recovery itself is additional audit closeout. | READY `components/MotionRuntime.tsx` + `e2e/motion-recovery.spec.ts`; plan-04 failure/recovery/cleanup acceptance. |
| lens2/EH-2 | Existing outbound voice lifecycle; FIX-01 consent and MEM-02 identity preserved. Persistence recovery is additional audit closeout. | Exact C10 backend + C11 outbound/test/runbook mapped, one serial owner; durable non-expiring pending and fenced settlement, not a log-only fix. Proposed outcome/design co-review remains open. |
| lens2/EH-3 | Phase 36 booking flow; preserve FIX-07 privacy, without claiming it specified non-JSON conflicts. | READY `components/booking/BookingFlow.tsx` + `e2e/booking-conflict.spec.ts`; plan-04 conflict refresh/body validation/ownership acceptance. |
| lens3/T1 | Existing phase 27 notification/delivery surface; MAIL-01..03 remain external live acceptance. Not newsletter lens6/T1. | CONTEXT two-file notify cohort; plan-04 auth-first/input-shape/no-lookup-or-send acceptance. Isolated implementation reported; parent verification pending. |
| lens4/E5 | Existing environment inventory and phase 37 FIX-08 preflight setup; inventory accuracy is additional documentation closeout. | READY `.env.example` + `README.md`; plan-04 blank optional controls and honest inventory-scope acceptance. |

The four current audit artifacts reconcile 89 unique `(lens,id)` dispositions according to the parent's independent full reconciliation: 4 already shipped, 9 concrete repair findings, 26 duplicate/refuted, 49 optional deferred and 1 external provider-blocked query-key migration. These are dispositions, **not 89 runtime fixes**; optional work creates no new milestone. References: `local://ut-mvvqwxsa-84f89805-audit-security-reliability.json`, `local://ut-mvvqwxsa-84f89805-audit-contracts-env.json`, `local://ut-mvvqwxsa-84f89805-audit-tests-seo.json`, `local://ut-mvvqwxsa-84f89805-audit-ux-maintainability.json`. The separate current npm appendix in the contracts/env artifact reports 16 vulnerable package records (not 16 independent advisories); remediation remains separately owned and is not dismissed by historical row dispositions.

Current implementation and repair verification remain open. READY is dispatch provenance only. A03's full `local://ut-mvvqwxsa-84f89805-boundary-contract.json` revision 1 is now bound to exact C00..C11 cohorts in existing CONTEXT/plan-04/REVIEW: at most five write paths each, C00 helper first, all six parser consumers and seven canonical-origin consumers before deployment, C10/C11 one owner/no intermediate deployment. Parent reports C09's KB test handback integrated and no current writer. Proposed 202/claim-fenced internal settlement design and A10 co-review remain review responsibilities, not waived by mapping. Parent-only final union checks, hooks and fingerprint are pending. Original historical checkboxes and external CALL/DEV/MAIL/owner acceptance are not auto-approved; phase 35 evidence refresh remains held.

### Superseding F3 full-reader coverage hold

Parent rejects representative pace-only F3 narrowing. The original authorized finding includes all twelve Tavus tool readers, whose parser currently receives unknown after unbounded `request.json()`, plus explicit GenUI/Tavus webhook ingress coverage. Revision-1 C06 is a subset, not F3 completion; the earlier C00..C11 mapping is incomplete for this finding. Only unchanged C00 byte/http four and C10 backend four contracts remain separately ready. Shared bounded-tool-reader and all twelve migrations plus GenUI/webhook source/test cohorts remain held until A03 revision 2 supplies exact paths, source-backed statuses/auth ordering and budgets suitable for real long-call/30-minute transcripts. No invented IDs, reduced requirement scope, runtime pass or phase transition.

### Revision-2 exact full-reader provenance recorded

`local://ut-mvvqwxsa-84f89805-boundary-contract-v2.json` now supersedes the revision-1 F3 narrowing and pending exact-mapping hold. Existing CONTEXT's canonical C00..C19 table records every exact source/test path and dependency; plan-04 records observable acceptance. C06 is the shared Request-level bounded tool reader plus helper test and twelve-handler auth matrix; C12..C17 migrate all twelve tools; C18 GenUI and C19 webhook add explicit 256 KiB/1 MiB budgets with real-browser-line/long-call-shaped fixtures. Source-specific statuses, native header-independent JSON, six existing-cap exclusions and canonical/cookie origin separation remain.

Only the **mapping** hold is cleared for ordered parent-controlled assignment. Full F3 remains open until all 23 affected readers and their tests join and Main exercises them; no subset/helper/pace-only closure. C00/C10 accepted contracts remain unchanged, C10/C11 one owner/no intermediate deployment, and no new requirement ID or alteration to original FIX-02/03/04 is implied. Final union/lifecycle/review/fingerprint and external/phase-35 holds persist.

### C11 serial-overlap correction

Parent's pre-dispatch correction makes C11 four exact paths: `app/api/voice/outbound/route.ts`, `app/api/voice/outbound/route.test.ts`, `MEETINGS-SETUP.md`, `convex/voice.ts`. The last is deliberate serial overlap with C10 under ONE EH-2 owner so the old `markDialed` export can be removed after its sole route caller migrates. No disjoint/parallel claim, final shim, intermediate deployment or unassigned-file write. Latest CONTEXT/plan/REVIEW reflect the correction; A03 successor's scope addendum was requested. No requirement ID or completion status changes.

The scope amendment of record is now `local://ut-mvvqwxsa-84f89805-boundary-contract-v2-addendum-1.json` (`cohort_override`, `ownership_rule_override`), consumed with revision 2. C11's backend write is limited to obsolete export removal while preserving C10 settlement/callback behavior; explicit C10 completion/handback to the same owner/worktree is required. Other cohorts remain disjoint; no additional unique file or requirement ID is introduced. Scope-mapping readiness is not full-F3 or phase completion.

### Separately authorized docs social image

Parent task `Tmeta31-og` adds one narrowly scoped `/docs` social-image consistency gap outside the 89-row audit/nine repair identities. Phase 50 SEO work is related provenance, not an assertion that original article-scoped SEO-01..07 required this page or a new requirement ID. Existing phase-34 CONTEXT/plan-04/REVIEW addenda record the exact ready source scope: new `app/docs/opengraph-image.tsx` only, reusing the existing OG helper and Documentation copy. Main must observe built metadata selection and a real documentation-specific image response; root generic fallback already exists. Keep authored absolute home title and article 60-character contracts unchanged. No new milestone, generated SEO artifact changes or verification/publication claim.

### Security-required callback amendment — interim provenance only

`Tcb31-provenance` is a new canonical serial docs task with actual satisfied dependency on DONE `Tcb31-design`; old `Tphase34-evidence` remains BLOCKED with its final claim reserved. Source of truth: `local://ut-mvvqwxsa-84f89805-callback-amendment.json`, `EH2-CALLBACK-CORRELATION@1.0.0`, design-v2 addendum 2, plus actual A10 outbound security assessment/result. This is cross-phase EH-2/security gap closure, not new original FIX requirements, a new milestone or risk acceptance.

Latest CONTEXT and plan-04 bind exact **CB10-core five → CB11-callback-routes five → C11-final-cutover-amended four** source/test paths and observable acceptance. ONE reserved `ImplementOutboundCore` owner uses ONE fresh stable post-C05 worktree seeded from parent `6fd88a6` after exclusive C00/C10/C05 handbacks; strict serial completion handbacks, preserve C05 bytes, no stale old C10 tree/parallel callback writer/intermediate deployment. CB10 now owns backend/helper callback identity/monotonicity; CB11 the five signed-route/fallback paths; C11 backend remains final obsolete export removal only.

Preserve native/legacy compatibility, full-history exact attempt/provider-ID resolution without known-old→latest fallback, ambiguous multiattempt fail-closed behavior, monotone no-clock-refresh/no-second-session callbacks, real legacy/SMS scheduling including unique expired-live completion, exact bound cleanup and at-most-once proof across uncertain accepted settlement. Two A10 findings `SEC-OUTBOUND-01`/`02` remain **MAJOR and open** until actual remediation proof/re-review. Live claim-header forwarding remains unverified, existing two-hour admission is not lifetime exactly-once. Original 89 dispositions/nine concrete-open audit findings and final union/hooks/fingerprint/external/phase-35 holds are unchanged.

### Parent interpretation of title advice and freshness

Title-length advice is **not a new global hard 60-character rule** or authorization for bulk editorial rewrites. Preserve actual authored titles/brand and existing requirement scope (for example original news SEO-01), rather than extending it to all pages. Google's primary [title-link guidance](https://developers.google.com/search/docs/appearance/title-link) states there is no `<title>` length limit and that result titles are typically truncated to device width; this is guidance, not a replacement acceptance policy. No new SEO policy file or generated SEO artifacts are authorized.

Parent reports `/docs` OG task already has actual image/metadata proof at `8b89207`, PNG 1200×630; that narrowly satisfies the reported built-image observation, not a new SEO policy, public deployment or callback proof. Original phase 43/46/48 freshness must be reevaluated from actual **final** `init.manager`/covered-input digest evidence; no original fresh count is inherited by this interim task. Parent's room-72 evidence at `46c2519` is pre-FE; seven post-FE scenarios are a different, narrower scope, not a rerun of all 72. Node global-runtime versus userland dependency limitations remain open; runtime-plan inspection is pending.

### Secure runtime and stage-test readiness provenance — Tpolicy31-provenance

New canonical interim task `Tpolicy31-provenance`, correlation `ut-mvvqwxsa-84f89805`, consumes actual runtime inspection/parent portable proof and stage-readiness diagnosis in the same eight existing GSD artifacts before implementation. Parent records callback provenance DONE and old final evidence BLOCKED/reserved. Latest CONTEXT/plan-04 give exact source/test scopes and observable acceptance; no new phase/milestone/requirement ID or outside-phase artifact is introduced.

| Authorized scope | Exact existing paths | Requirement/provenance boundary |
|------------------|----------------------|--------------------------------|
| Runtime guard — five paths | `package.json`; `package-lock.json`; `scripts/build.mjs`; `scripts/preflight.mjs`; `.github/workflows/ci.yml` | Existing build/preflight/CI security boundary, not invented original phase-34 FIX work. `^24.22.1` plus actual bundled Undici `>=7.30.1` guard before install/build-deploy/preflight children; preserve pinned setup-node24/Omega read-only-cache policy. |
| Stage readiness — two paths | `e2e/stage.spec.ts`; `e2e/case-study-stage.spec.ts` | Existing stage/HUD/3D regression contract; test-only hit/native intent/retained-scroll/valid-orbit readiness. Preserve all original assertions, timeouts, pixel/camera requirements and reduced motion; production ping cause is unproven, no production change. |

Actual inspected historical CI selected cached Node24.22.1; portable official24.22.2 observes bundled7.30.1 but proves neither Omega24.22.2 cache nor deployed Vercel patches. Engine declaration/userland Undici does not patch runtime globals/native TLS/DNS/Brotli. No forced uncached patch/Node26/global host/global-fetch/infrastructure change; Vercel build/function patch evidence remains separately unknown.

This supersedes “runtime inspection pending” only as a document-availability statement, not runtime remediation completion. Source truth is `local://ut-mvvqwxsa-84f89805-node-runtime-inspection.json`, `...-node24-runtime-proof.json`, `...-stage-readiness-diagnosis.json`; parent implementation base `0c67f7d` or later actual handoff. All future guard/stage/union checks remain Main-owned; original 89 dispositions/nine concrete-open findings and callback MAJORs remain open.

Fresh published `/login` SSR Google/X/email/wallet keys and phone Soon are surface-only, not auth/device/SMS enablement. Preserve CAPTCHA off and phase54/56 human acceptance. SEO title length remains advisory, not a new hard-60/bulk rewrite rule; preserve authored title/brand/actual requirements and existing Google primary citation. Final freshness/phase fingerprint, phase35 and external barriers remain unchanged.

### Final Claim 3 — Current Evidence Without Requirement Promotion

`Tphase34-evidence` / `ut-mvvqwxsa-84f89805` resumes verification only (`34 --no-transition`), four complete summaries/no plan replay. This final addendum supersedes earlier interim “old task blocked/reserved”, readiness and pending-software-proof statements where actual current evidence is now supplied; it preserves their pre-dispatch provenance and every original requirement ID/acceptance.

| Existing requirement / authorized scope | Current evidence and honest qualification |
|-----------------------------------------|------------------------------------------|
| FIX-02 | P1 stage/session tests and fresh P3 share-frame open/stop, two-slot cue/pick, labels and keyboard/focus proofs; remaining original paint-order/compact/open-sheet backstops are source-only or mixed, not all runtime branches. |
| FIX-03 | P1 mapped/fallback/allowlist/clamp/parser/join/drift/env suites and fresh P3 doc-id cues. Producer-positive create/reuse/print and remote env/live Tavus mapping are not exercised by offline dry-run; CALL-04 remains pending. |
| FIX-04 | P1 guard/visitor/stream/cache/invariant/echo and P3 caption/log both viewports. Third/post-call render choke point and held-interruption/aria/glass backstops remain source evidence; semantic detection beyond existing BANNED regex/audio is not claimed. |
| All nine lens-qualified audit repairs | Parent joined f56 software proof supports source behavior across the exact previously authorized cohorts. They remain cross-phase audit hardening, not nine invented originalFIX requirements or89fixes; formal security/review/QA closure remains separate. |
| Separate runtime-five/stage-two/docsOG | Their prior scope/acceptance and parent evidence stay separately attributed. Current local guard/build/stage/image proof is not hosted function patch, live OAuth/wallet/SMS or real-device acceptance. Parent README_R2 is a docs-only overlay, not a secretly tested f56 change. |
| CALL-04 / DEV-01..07 / existing owner/operator requirements | **Unmet/external where already recorded**. No live Tavus/Daily/provider/device/screen-reader/owner approval; no checkbox changed or reserved room spent. |

The current VERIFICATION traces **36originaltruths:18automated/12mixed/5source-only/1lifecycle gap**; VALIDATION traces **19rows:16automated/1mixed/2source-only**, remains validated/Nyquistfalse/wave0true. Immutable completed coverage input SHA`83879b2968c0aa4138ba562ba4265ddb089b7149cc226cc0d04a22688349b1ae` proposes61actualsource/test/harness/contract paths with reasons, not61reviewedfiles/all4027branches/newfingerprint. No new ManualOnly skips or quietly narrowed criteria.

Main's actualf56 proof is full196files4027PASS,targeted33/1243PASS,application+Convextypes/preflight/normalkeylessbuild0,lint0errors2unchangedwarnings,tokens4984/4977/1762,localHTTP68PASS; freshroom9/4/12/11/72allPASS/errorsINT0/resultsDICT72, plus Mainactuallyviewed144images/12sheets+3originals. Exact retained artifacts and source/limitations are in phase34 VERIFICATION. Prior46c/preFE72, FE7/frozenstage scopes remain history; local/built/publishedsurface evidence does not approve providers/deployment/devices.

A01's actualdocumentedUI **VIEW→viewed_existing_closed** leaves historicalUI-REVIEW/UI-SPEC untouched; nofakehuman/--auto/newscore. Actualregistered **Treviewf56-review/A09/review.code IN_PROGRESS,resultPENDING** is reachable on93A/Mc25→f56paths plusREADME_R2overlay, noPRrequiredforread-onlyscope. Neither dispatch nor proposedfilelist is reviewed-files/PASS/empty-scopeclosure; no historical582forcedreview/unsignedreviewer/fixer/--auto/--fix.

CurrentSECURITY **draft/ASVS1/blockHIGH/open1** reflects unresolvedwhole-treeT-34-SC supply-chain/operatorVEXauthority, notanordinarynewunfixedcodefinding. ActualA10R1mitigationsupported7controls/fourhistoricalacceptedrisksNOTrenewed; SEC-OUTBOUND-01/02 remainformallyOPEN. Currentimmutable15records11high4low recommendations are notformalVEX/nativeSecPASS; old16-recordappendixremainshistorical. Formal QA/runtime E-CONTRACT and exacthuman-onlyisolation/worktreebase prerequisite remain separate from that securityauthority.

All89dispositions stay4shipped/9concrete/26duplicate-refuted/49optional-deferred/1externalprovider-blockedquery-key migration; no newmilestone orriskwaiver. Keepdeferred`intake:recentIntake`,CAPTCHAoff,allwallets/Reownbuildlicencegating,site-wide3D,phase54/56humanitems,andfourvideo/oneaudioallocation. **Phase34gaps_found;phase35HOLD;liveownerposition39 unchanged**. Originalcheckmarks describecodehistory, notcurrentphase/lifecycle/externalapproval; supportedfinalverifierbinding remainsunboundpendingactualblocking-hookdisposition/stableinputs.

## Traceability

Which phases cover which requirements. Filled by the roadmapper.

| Requirement | Phase | Status |
|-------------|-------|--------|
| FIX-01 | Phase 37 | Complete |
| FIX-02 | Phase 34 | Code implemented; current f56 automated/mixed/source-backstop evidence recorded; phase gaps_found, external acceptance pending |
| FIX-03 | Phase 34 | Code implemented; current f56 automated/mixed/producer-source evidence recorded; phase gaps_found, live mapping pending |
| FIX-04 | Phase 34 | Code implemented; current f56 automated/mixed/render-source evidence recorded; phase gaps_found, external acceptance pending |
| FIX-05 | Phase 35 | Complete |
| FIX-06 | Phase 35 | Complete |
| FIX-07 | Phase 36 | Complete |
| FIX-08 | Phase 37 | Complete |
| OPTIN-01 | Phase 36 | Complete |
| OPTIN-02 | Phase 36 | Complete |
| OPTIN-03 | Phase 36 | Complete |
| OPTIN-04 | Phase 36 | Complete |
| OPTIN-05 | Phase 36 | Complete |
| MEM-01 | Phase 37.1 | Complete |
| MEM-02 | Phase 37.1 | Complete |
| MEM-03 | Phase 37.1 | Complete |
| MEM-04 | Phase 37.1 | Complete |
| SCR-01 | Phase 43 | Complete |
| SCR-02 | Phase 43 | Complete |
| SCR-03 | Phase 43 | Complete |
| WORD-01 | Phase 44 | Complete |
| WORD-02 | Phase 44 | Complete |
| WORD-03 | Phase 44 | Complete |
| EX-01 | Phase 45 | Complete |
| EX-02 | Phase 45 | Complete |
| EX-03 | Phase 45 | Complete |
| BOARD-01 | Phase 46 | Complete |
| BOARD-02 | Phase 46 | Complete |
| BOARD-03 | Phase 46 | Complete |
| BOARD-04 | Phase 46 | Complete |
| NST-01 | Phase 47 | Complete |
| NST-02 | Phase 47 | Complete |
| NST-03 | Phase 47 | Complete |
| NST-04 | Phase 47 | Complete |
| NST-05 | Phase 47 | Complete |
| NST-06 | Phase 47 | Complete |
| NST-07 | Phase 47 | Complete |
| NST-08 | Phase 47 | Complete |
| CSE-01 | Phase 48 | Complete |
| CSE-02 | Phase 48 | Complete |
| CSE-03 | Phase 48 | Complete |
| CSE-04 | Phase 48 | Complete |
| CSE-05 | Phase 48 | Complete |
| CSL-01 | Phase 49 | Complete |
| CSL-02 | Phase 49 | Complete |
| CSL-03 | Phase 49 | Complete |
| CSL-04 | Phase 49 | Complete |
| CSL-05 | Phase 49 | Complete |
| SEO-01 | Phase 50 | Complete |
| SEO-02 | Phase 50 | Complete |
| SEO-03 | Phase 50 | Complete |
| SEO-04 | Phase 50 | Complete |
| SEO-05 | Phase 50 | Complete |
| SEO-06 | Phase 50 | Complete |
| SEO-07 | Phase 50 | Complete |
| PRD-01 | Phase 51 | Complete |
| PRD-02 | Phase 51 | Complete |
| PRD-03 | Phase 51 | Complete |
| PRD-04 | Phase 51 | Complete |
| PRD-05 | Phase 51 | Complete |
| MOB-01 | Phase 52 | Complete 2026-11-19: final run at 35dd8bc, 17 routes at 768x1024 and the remaining 15 at 320x700 and 390x844, 6,008 cards, 6 p05 flags, all verified false positives (measured 5.5-9.1:1) |
| MOB-02 | Phase 52 | Complete |
| MOB-03 | Phase 52 | Complete |
| MOB-04 | Phase 52 | Complete 2026-11-18 (owner decisions P5, 2 and 3 recorded): harness 0 defects, e2e/mobile-fit 107/107, tsc, eslint, vitest and the keyless build pass |
| AUF-01 | Phase 53 | Complete |
| AUF-02 | Phase 53 | Complete |
| AUF-03 | Phase 53 | Complete |
| AUF-04 | Phase 53 | Complete |
| AUF-05 | Phase 53 | Complete |
| AUF-06 | Phase 53 | Complete |
| AOA-01 | Phase 54 | Complete |
| AOA-02 | Phase 54 | Complete |
| AOA-03 | Phase 54 | Complete |
| AOA-04 | Phase 54 | Complete |
| AOA-05 | Phase 54 | Complete |
| AOA-06 | Phase 54 | Complete |
| AWL-01 | Phase 55 | Complete |
| AWL-02 | Phase 55 | Complete |
| AWL-03 | Phase 55 | Complete |
| AWL-04 | Phase 55 | Complete |
| AWL-05 | Phase 55 | Complete |
| AWL-06 | Phase 55 | Complete |
| AWL-07 | Phase 55 | Complete |
| AWL-08 | Phase 55 | Complete |
| ASM-01 | Phase 56 | Complete |
| ASM-02 | Phase 56 | Complete |
| ASM-03 | Phase 56 | Complete |
| ASM-04 | Phase 56 | Complete |
| ASM-05 | Phase 56 | Complete |
| ASM-06 | Phase 56 | Complete |
| AID-01 | Phase 57 | Complete |
| AID-02 | Phase 57 | Complete |
| AID-03 | Phase 57 | Complete |
| AID-04 | Phase 57 | Complete |
| AID-05 | Phase 57 | Complete |
| AID-06 | Phase 57 | Complete |
| AID-07 | Phase 57 | Complete |
| SMS-01 | Phase 39 | Pending |
| SMS-02 | Phase 39 | Pending |
| SMS-03 | Phase 39 | Pending |
| SMS-04 | Phase 42 | Pending |
| SMS-05 | Phase 42 | Pending |
| PROV-01 | Phase 38 | Complete |
| PROV-02 | Phase 38 | Complete |
| PROV-03 | Phase 38 | Complete |
| PROV-04 | Phase 38 | Pending |
| PROV-05 | Phase 38 | Complete |
| PROV-06 | Phase 38 | Complete |
| PROV-07 | Phase 38 | Complete |
| CALL-01 | Phase 42 | Pending |
| CALL-02 | Phase 40 | Pending |
| CALL-03 | Phase 40 | Pending |
| CALL-04 | Phase 40 | Pending |
| CALL-05 | Phase 40 | Pending |
| CALL-06 | Phase 40 | Pending |
| CALL-07 | Phase 40 | Pending |
| DEV-01 | Phase 41 | Pending |
| DEV-02 | Phase 41 | Pending |
| DEV-03 | Phase 41 | Pending |
| DEV-04 | Phase 41 | Pending |
| DEV-05 | Phase 41 | Pending |
| DEV-06 | Phase 41 | Pending |
| DEV-07 | Phase 41 | Pending |
| MAIL-01 | Phase 40 | Pending |
| MAIL-02 | Phase 40 | Pending |
| MAIL-03 | Phase 40 | Pending |
| MAIL-04 | Phase 42 | Pending |

**Coverage:**
- v2.2 requirements: 127 total (FIX 8, OPTIN 5, MEM 4, SCR 3, WORD 3, EX 3, BOARD 4, NST 8, CSE 5, CSL 5, SEO 7, PRD 5, MOB 4, AUF 6, AOA 6, AWL 8, ASM 6, AID 7, SMS 5, PROV 7, CALL 7, DEV 7, MAIL 4)
- By actor: 95 code, 14 operator, 18 owner
- Mapped to phases: 127 (code phases 34-37, 37.1, 43, 44, 45, 46, 47, 48-52 and 53-57: 95; operator phases 38-39, WORD-03 and EX-03: 12; live session phases 40-42: 20)
- Unmapped: 0

---
*Requirements defined: 2026-10-13*
*Last refreshed: 2026-10-31 for final phase34 evidence claim3: current parent f56 proof and remaining gaps recorded, no requirement/human checkbox promoted. The 2026-10-29 mobile-sign-in execution history (38 of39 code requirements, AID-06 partly demonstrated) and device/dashboard/owner checklist remain separate.*
