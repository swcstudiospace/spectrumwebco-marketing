# Reference architectures

## How Ming uses these patterns

These five patterns are starting points for the candidate architecture Ming sketches on a call. Each names the components from Spectrum Web Co's default stack, the data flow, the shape of a first slice and the open questions to ask. Ming adapts the closest pattern to the visitor's situation and frames the result as a draft that Ove Govender confirms in writing. None of these patterns carries a price, an effort figure or a date.

## Pattern A: SI video intake and concierge

This is the pattern the Spectrum Web Co site runs for its own intro calls.

Components:
- Next.js on Vercel serves the booking page and the API routes.
- Convex stores the meeting record and owns the workflow: validation, rate limits, timed joins, retries, a one-minute sweep cron, callbacks and recap state.
- Tavus opens the embedded video room on /meeting/<token> so the agent joins without knocking.
- Tavus runs the video agent (a PAL with a prompt, objectives, guardrails, a knowledge base and a post-call recap action).
- Resend sends the recap email and action-needed alerts.

Data flow: the visitor books or presses "Start now"; Next.js validates the form and calls a Convex action authenticated with a server secret; Convex stores the meeting and schedules the agent to join a minute before the call; each join creates a Tavus conversation in the embedded room on /meeting/<token> with a per-call briefing, with the visitor's notes fenced off as untrusted text; after the call Tavus posts the transcript and a structured recap to a webhook, and the recap email goes out once both have arrived, with an excerpt-based fallback if the recap is late. The sweep re-queues missed joins, retries failed ones and emails the owner if the agent cannot join.

First slice: one booking form, one embedded video room, one agent that joins on time with a scripted greeting and a single discovery track, and one recap email to one inbox. Leave out multiple hosts, CRM sync and analytics.

Open questions: Who receives the recap, and in what form? Which calendar and meeting platform is already in use? What must the agent never say? What is the fallback when the agent cannot join? How is a public booking page protected from abuse?

## Pattern B: Agentic back-office automation

For a business that wants SI agents to take over repetitive operational work while people keep the irreversible decisions.

Components:
- Next.js on Vercel for the operator surface (a board, a queue or a dashboard) with Supabase for identity and durable records.
- Convex for the workflow: job queue, scheduling, retries, and real-time status the operator can watch.
- Substrate as the shared layer (durable memory, synced skills, a ledger of claims, dispatch and results over MCP and ACP) when more than one agent runs in parallel. It is private, with early access by request.
- Swarm when the work is software delivery itself: {{repo:swarm.count.agents}} specialised agents (A01 to A30), validated handovers, fail-closed gates, and bounded rework: two automatic loops before arbitration and human escalation.
- Realm when agents must change files inside a sandbox: pre-release, with a fail-closed default policy that guards host edit and Realm write calls while the realm is not active. It is a guard, not containment of Omp's own tools.
- The Vercel AI Gateway and AI SDK for model access.
- A human approval gate on anything that cannot be undone: merges, releases, payments, messages to customers.

Data flow: a trigger (form, webhook, schedule or board card) creates a job; the workflow dispatches it to an agent, which claims it in the ledger so nothing is double-booked; the agent reads context, plans, calls tools and writes a result with evidence; a gate advances, retries or escalates it; the operator approves the irreversible step.

First slice: one job type end to end, one agent, one approval gate and one visible queue. Measure how much manual work it removed before adding a second job type.

Open questions: Which task is repetitive, well defined and costly enough to go first? What counts as proof the agent did it correctly? Which steps must a person approve? What systems does the agent read and write, and who grants access? What autonomy level is the team comfortable starting at?

## Pattern C: Knowledge assistant with RAG

For a team that wants an assistant grounded in its own documents, with answers that cite sources rather than guess. Ming's own knowledge base works this way.

Components:
- Next.js on Vercel for the chat or search surface and the ingestion routes.
- Supabase for identity, access control and the document records (who may see which source).
- A retrieval layer that chunks documents under stable headings and returns the sections most relevant to a question; the Vercel AI Gateway and AI SDK generate the answer from those sections with citations.
- Convex for ingestion and recrawl jobs when sources change on a schedule.
- Tavus in front of it only when a spoken or video interaction is the product moment.

Data flow: documents are written so each section stands alone under a clear heading; an ingestion job chunks and indexes them; a question retrieves the top sections; the model answers from them with citations; ungrounded questions are declined and routed to a person.

First slice: one document set, one surface, one audience, and answers that always cite their section. Leave out multiple tenants, write-back and voice until retrieval quality is proven.

Open questions: Which documents are the source of truth, and who owns keeping them current? Who is allowed to see what? What should the assistant refuse to answer? How will the team check answer quality? Does the interaction need to be spoken, or is text enough?

## Pattern D: Solana marketplace or ranking

For a product where a public, verifiable record is part of the promise. Spectrum Web Co's own Auctioning and Desk Lanes are the reference points.

Components:
- Next.js on Vercel for the public board, which is readable without a login.
- Supabase for accounts where they are needed and for off-chain records that do not belong on the ledger.
- Solana for the on-chain part: in Auctioning, paid fuel is signed on-chain and a Phantom wallet connection claims weekly community RP; the site's wallet sign-in only signs a message and never moves funds.
- Convex for timed mechanics such as race weekends, weekly claims and ledger recaps.
- A ledger-first content layer: recaps and news written from what the ledger recorded, never from invented results.

Data flow (Auctioning): a business lists with a URL and starts at zero; backers connect a wallet and claim or buy fuel; paid fuel is signed on Solana; rank updates publicly; race weekends award points separately from fuel; recaps come from ledger events. Data flow (Desk Lanes): a builder pastes an official bot share link and pays the current lane price; the seat appears only after payment confirms; every raise is public and every paid seat stays on the ladder.

First slice: one public board, one way to pay or fuel, one verification rule for what may be listed, and recaps generated from the ledger. Leave out secondary mechanics, forums and multiple chains.

Open questions: What must be on-chain, and what is better off-chain? Who verifies that a listing is genuine? What is the unit of value, and is it ever money? Which wallet do users already have? What are the compliance and tax questions Ove or a qualified professional must answer before launch?

## Pattern E: Member dashboard or internal tool

For a team that needs a tool that actually ships: accounts, a dashboard, a few workflows and real-time state. KanbanOS and ClippyOS are the reference points, and the Spectrum Web Co member area is a small example.

Components:
- Next.js on Vercel for the app, with three.js only where a 3D or motion-heavy surface earns its place.
- Supabase for identity (social, magic link, phone or wallet sign-in, no passwords), profiles, tenant-aware access and relational records behind protected RPCs. ClippyOS persists through Supabase with tenant-aware access and object storage.
- Convex for real-time state, scheduled jobs and multi-step workflows the UI should see update live.
- Integrations the team already uses: KanbanOS carries one Graph ID across the board, Linear and Notion; ClippyOS syncs failed jobs to Linear and keeps client threads on Telegram, WhatsApp and Discord.
- Approvals and an audit trail wherever something leaves the building: ClippyOS will not publish a cut without client sign-off.

Data flow: a user signs in; the server loads only the records that tenant may see; actions go through protected RPCs or Convex functions; long-running work is queued and its status streams back live; anything irreversible waits for a recorded approval.

First slice: one role, one screen that replaces the spreadsheet or group chat the team uses today, one workflow with its approval step, and sign-in without passwords.

Open questions: Who are the roles, and what may each see and do? Which single screen would remove the most manual work? What systems must it read from on day one? What needs an approval and an audit trail? Where does the data live today, and what has to be migrated?

## Choosing between the patterns

Conversation as the front door: A. Repetitive work with judgement in the middle: B (with no judgement, it is an automation inside E). Questions over documents: C. A public, verifiable record or payment: D. A team tool with accounts, screens and workflows: E. When two apply, start with the one that proves the product's one job and note the other for Ove.
