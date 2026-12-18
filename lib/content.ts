import { AGENT } from "../convex/lib/site";
import { publicRepoById, repoById, repoCount, repoLicence, repoLicenceClause, repoReleaseLine, repoSpdx, repoVersion, type RepoId } from "./repos";

// The agent roster size is quoted in several places; it comes from the repository registry so a roster change is made once.
const swarmAgentCount = repoCount(repoById("swarm"), "agents");

export type NavItem = { label: string; href: string; locked?: boolean };

export type Faq = { q: string; a: string };

export type PageSeo = { title: string; description: string };

export const site = {
  brand: "Spectrum Web Co",
  tagline: "Software Engineering Collective",
  location: "Sydney, Australia",
  // A blank template copy must not shadow the default: whitespace-only counts as unset.
  url: process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://www.spectrumweb.co",
  meta: {
    title: "Spectrum Web Co — SI & Web3 Software Engineering Collective, Sydney",
    description:
      "Sydney SI and Web3 software collective. Four monthly services: ship a product, hire talent, run social narratives and build business tools.",
  },
  updated: "2026-10-08",
  cta: {
    primary: { label: "Talk to us", href: "/contact" },
    secondary: { label: "See services", href: "/services" },
  },
  social: {
    x: { label: "X", handle: "@spectrumwebco", href: "https://x.com/spectrumwebco" },
    github: {
      label: "GitHub",
      handle: "github.com/swcstudiospace",
      href: "https://github.com/swcstudiospace",
    },
    instagram: { label: "Instagram", handle: "@spectrumwebco", href: "https://www.instagram.com/spectrumwebco" },
    tiktok: { label: "TikTok", handle: "@spectrumwebco", href: "https://www.tiktok.com/@spectrumwebco" },
    linkedin: { label: "LinkedIn", handle: "Spectrum Web Co", href: "https://www.linkedin.com/company/spectrumwebco" },
  },
  email: "ove@spectrumweb.co",
  founder: { name: "Ove Govender", role: "Founder & Principal Software Engineer" },
} as const;

export const socials = [site.social.x, site.social.instagram, site.social.tiktok, site.social.linkedin, site.social.github];

export const nav: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "Services", href: "/services" },
  { label: "Products", href: "/products" },
  { label: "Tools", href: "/tools" },
  { label: "About", href: "/about" },
  { label: "Blog", href: "/blog" },
  { label: "News", href: "/news" },
  { label: "Case Studies", href: "/case-studies" },
  { label: "Guides", href: "/guides", locked: true },
];

export const footer = {
  columns: [
    [
      { label: "Services", href: "/services", icon: "services" },
      { label: "Products", href: "/products", icon: "products" },
      { label: "Tools", href: "/tools", icon: "tools" },
    ],
    [
      { label: "Blog", href: "/blog", icon: "blog" },
      { label: "News", href: "/news", icon: "news" },
      { label: "Case Studies", href: "/case-studies", icon: "case-studies" },
    ],
    [
      { label: "Talk to Us", href: "/contact", icon: "contact" },
      { label: "Book a Meeting", href: "/book", icon: "book" },
      { label: "Log In", href: "/login", icon: "login" },
    ],
  ] as (NavItem & { icon: string })[][],
  social: (["x", "instagram", "tiktok", "linkedin", "github"] as const).map((key) => ({ key, label: site.social[key].label, href: site.social[key].href })),
  legal: [
    { label: "Privacy", href: "/privacy" },
    { label: "Terms", href: "/terms" },
  ] as NavItem[],
  newsletter: {
    title: "The newsletter",
    line: "SI (Super Intelligence) updates, trends and shipping notes. Roughly monthly.",
  },
};

export const home = {
  hero: {
    title: "SI (Super Intelligence) & Web3 Software Engineering Collective.",
    sub: "A Sydney-based Software Engineering Collective building SI and Web3 products. We ship products, place talent, build social narratives and build business tools — sold as monthly services.",
  },
  about: {
    eyebrow: "Who we are",
    title: "What is Spectrum Web Co?",
    answer:
      "Spectrum Web Co is a Software Engineering Collective based in Sydney, Australia. We design, build and launch SI and Web3 software, and we sell the work as monthly services — so every engagement is tied to an outcome, not a pile of hours.",
    facts: [
      "Headquartered in Sydney, working with teams across Australia",
      "Specialists in SI and Web3 software",
      "A small senior team that owns what it ships",
      "Four live products of our own: KanbanOS, ClippyOS, Desk Lanes and Auctioning",
    ],
  },
  services: {
    title: "What we sell",
    line: "Outcomes on a monthly cadence. Not a pile of tools.",
    links: [
      {
        label: "Ship a Product",
        href: "/services/ship-a-product",
        line: "Discovery, build, launch and a monthly release rhythm for new or stalled products of any kind.",
      },
      {
        label: "Recruiting & Talent Placement",
        href: "/services/recruiting",
        line: "Role intake, sourced pipelines and interview-ready shortlists for all industries, on a monthly retainer.",
      },
      {
        label: "Social Narratives",
        href: "/services/social-narratives",
        line: "Business-first short-form stories tied to real product proof. Live now, with booking open.",
      },
      {
        label: "Business Suite Engineering",
        href: "/services/business-suite-engineering",
        line: "Custom internal tools, workflows and admin software, as a monthly service.",
      },
    ],
  },
  build: {
    eyebrow: "What we build",
    title: "SI, Web3 and modern web software.",
    line: "The same stack we ship our own products on.",
    items: [
      {
        title: "SI agents and agentic workflows",
        line: "Agents that plan, build and verify their own work — with humans keeping the irreversible calls.",
      },
      {
        title: "SI features and automations",
        line: "Autonomous operations, assistants and pipelines added to the products and teams you already run.",
      },
      {
        title: "Web3 and Solana products",
        line: "Solana-native products where the ledger is the source of truth.",
      },
      {
        title: "Web apps, dashboards and internal tools",
        line: "Modern web on Next.js and three.js, including real-time product surfaces.",
      },
    ],
  },
  how: {
    title: "How we work",
    steps: [
      {
        title: "Scope the outcome",
        line: "We agree what “done” looks like — the users, the one job, the first shippable slice — before any build starts.",
      },
      {
        title: "Run the monthly service",
        line: "Short, visible cycles with one team that owns delivery. Scope flexes month to month.",
      },
      {
        title: "Ship proof you can see",
        line: "Live products on real domains and releases you can see. You keep the code, the accounts and the docs.",
      },
    ],
    cta: { label: "Talk to us", href: "/contact" },
  },
  who: {
    eyebrow: "Who we work with",
    title: "Who is Spectrum Web Co for?",
    line: "Spectrum Web Co works with founders, teams and businesses across Australia that need SI or Web3 software to actually ship — new ideas, stalled builds, teams adding SI, and companies hiring engineers and operators.",
    items: [
      "Founders with an idea and a deadline",
      "Teams with a half-built product that stalled",
      "Businesses adding SI or Web3 to an existing product",
      "Startups and scale-ups hiring engineers and operators",
    ],
  },
  proof: {
    title: "Proof in the open",
    line: "We build and run real products under the Spectrum Web Co name — scoped, built and launched the same way we work with clients.",
    cta: { label: "Browse products", href: "/products" },
  },
  faq: {
    eyebrow: "FAQ",
    title: "Questions, answered.",
    line: "Straight answers about who we are, what we build and how working with us works.",
    items: [
      {
        q: "What does Spectrum Web Co do?",
        a: "Spectrum Web Co is a Software Engineering Collective in Sydney, Australia, that designs, builds and launches SI and Web3 software for teams across the country. The work is sold as four monthly services: Ship a Product for product development, Recruiting & Talent Placement for hiring across all industries, Social Narratives for short-form video, which is live and open for booking, and Business Suite Engineering for custom business tools. Each engagement starts with a written monthly scope, and a senior team owns what it ships, end to end. Spectrum Web Co also builds and runs four live products of its own, KanbanOS, ClippyOS, Desk Lanes and Auctioning, as proof of how it works.",
      },
      {
        q: "Where is Spectrum Web Co based, and does it work remotely?",
        a: "Spectrum Web Co is headquartered in Sydney, Australia, and works with teams right across the country. Discovery, planning, demos and releases all run remotely, so teams in Melbourne, Brisbane, Perth and regional Australia get the same service as a team in Sydney. Intro calls run in an embedded video room on this site, so you can join from any browser, and the booking page shows open times in your own timezone. If you would rather not book a call, the contact form lets you choose a reply by email or by phone, and you can also reach the team on X at @spectrumwebco.",
      },
      {
        q: "What SI and Web3 software does Spectrum Web Co build?",
        a: "Spectrum Web Co builds four kinds of software: SI agents and agentic workflows, SI features and automations, Web3 and Solana-native products, and modern web apps, dashboards and internal tools. Agentic systems are designed to plan, build and verify their own work while humans keep the irreversible calls. Automations add autonomous operations, assistants and pipelines to the products and teams you already run. On-chain products treat the ledger as the source of truth, and web surfaces are built on Next.js and three.js, including real-time interfaces. It is the same stack Spectrum Web Co’s own four products run on.",
      },
      {
        q: "How do Spectrum Web Co’s monthly services work?",
        a: "Every Spectrum Web Co engagement runs as a monthly service with a written scope. It starts with a conversation, followed by a scope that states what is included, what ships and what it costs, and paid work begins only once that scope is agreed in writing. Each month the team plans with you, ships work you can see in short cycles, and adjusts the scope as the product earns it. One team owns delivery, and there is no lock-in beyond the current month, so the scope can scale up or down as priorities change.",
      },
      {
        q: "How much does Spectrum Web Co charge for SI and Web3 work?",
        a: "Spectrum Web Co does not publish a price list, because a product rescue, a first build, an ongoing release rhythm and a hiring retainer are different shapes of work. Instead, you describe what needs to ship or who you need to hire, and we reply with a written monthly scope that sets out what is included, what ships and what it costs. Nothing on the website, and nothing said on an intro call, is a quote or an offer: pricing only ever comes in writing from a person at Spectrum Web Co. To get a number, send a short message or book a 30-minute intro call.",
      },
      {
        q: "Can Spectrum Web Co rescue a stalled or half-built product?",
        a: "Yes. Taking over stalled builds is one of the most common reasons teams engage Spectrum Web Co. The work starts with a review of what already exists, including the code, documentation and infrastructure, followed by agreement on the first shippable slice rather than a wishlist. That slice is finished, launched on a real domain with monitoring from day one, and followed by a monthly release cadence through the Ship a Product service. You keep ownership of the code, accounts and documentation throughout, so the whole build can move with you at any time.",
      },
      {
        q: "Can Spectrum Web Co help us hire engineers and operators?",
        a: "Yes. Recruiting & Talent Placement is Spectrum Web Co’s monthly hiring retainer for every industry, from engineering and product roles to the professional industries it names. Each role starts with an intake session and a written scorecard, followed by targeted, personal sourcing and interview-ready shortlists with notes on fit and risk. The team stays involved through interviews, references and the offer. Roles can be added, swapped or paused month to month.",
      },
      {
        q: "Who owns the code Spectrum Web Co writes?",
        a: "You do. Code, accounts and documentation belong to the client from day one of a Spectrum Web Co engagement, and the terms of each engagement are set out in its written agreement. Deployment, domains, monitoring and handover are handled inside the service, and documentation is written as the build progresses, so the whole build can move with you at any time. There is no lock-in: if you ever move the build in-house or to another team, the code, accounts and documentation all go with you.",
      },
      {
        q: "What products has Spectrum Web Co built and launched?",
        a: "Spectrum Web Co has four live products. KanbanOS is an agentic software-delivery platform that plans work before SI coding agents start and runs delivery on a board humans control. ClippyOS is an operating system for clipping agencies, from raw footage through client sign-off to publishing. Desk Lanes is a public pay-to-rank board for Grok Bots, and Auctioning is a play-to-rank business racing game on Solana. All four were scoped, built and launched by the same team, using the same process Spectrum Web Co runs for clients, and each one is live for anyone to try.",
      },
      {
        q: "What happens on a Spectrum Web Co intro call?",
        a: `A Spectrum Web Co intro call is a 30-minute video call in an embedded room on this site that you can book for later or start straight away. ${AGENT} joins on time, asks about what you are building or who you need to hire, captures the detail and sketches a candidate architecture and first slice as a draft. The call is transcribed but video is not recorded, and ${AGENT} never quotes prices or makes commitments. Founder Ove Govender reads every transcript and follows up personally, with next steps and, where it fits, a written monthly scope.`,
      },
      {
        q: "What does a free Spectrum Web Co member account include?",
        a: "A free Spectrum Web Co member account unlocks members-only guides on how the team scopes, builds and ships SI and Web3 software, and lets you request access to private repositories in the swcstudiospace GitHub organisation. Repository access is personal, approved request by request and can be revoked. Sign-up takes seconds with Google, X, an email magic link, a mobile number or a Solana or Ethereum wallet, with no passwords to manage. Wallet sign-in only signs a message: it cannot move funds, and Spectrum Web Co will never ask for a private key or seed phrase.",
      },
      {
        q: "How do we start working with Spectrum Web Co?",
        a: "The quickest way to start with Spectrum Web Co is to book an intro call, send a message through the contact page, or reach the team on X at @spectrumwebco. Tell us what needs to ship, who you need to hire, the story you want told or the business tool you need built, and choose a reply by email or by phone. You receive a clear written monthly scope covering what is included, what ships and what it costs.",
      },
    ],
  },
  newsletter: {
    eyebrow: "Newsletter",
    title: "SI updates, straight to your inbox.",
    line: "What’s changing in SI and Web3 and what it means for teams that ship — roughly once a month. Double opt-in, and you can unsubscribe any time.",
  },
  latest: {
    eyebrow: "From the blog",
    title: "SI updates, trends and shipping notes.",
    line: "What’s changing in SI and Web3, and what it means for teams that ship software.",
    cta: { label: "Read the blog", href: "/blog" },
  },
  final: {
    title: "Ready to talk?",
    sub: "Tell us what you need shipped, who you need hired, the narrative you need built or the business tool you need. We’ll reply with a clear monthly scope.",
    cta: { label: "Talk to us", href: "/contact" },
  },
};

export type Service = {
  id: string;
  name: string;
  headline: string;
  definition: string;
  seo: PageSeo;
  faq: Faq[];
  badge?: string;
  status: string;
  category: string;
  problem: string;
  outcomeLabel: string;
  outcomeTitle: string;
  outcome: string;
  getLabel: string;
  get: string[];
  note?: string;
  ctas: NavItem[];
  pitch: string;
  sections: ProductSection[];
  audienceTitle: string;
  audience: string;
  audienceList: string[];
  engagement: { eyebrow: string; title: string; body: string; points: string[] };
};

export const services: { title: string; headline: string; intro: string; seo: PageSeo; items: Service[] } = {
  title: "Services",
  headline: "Product, talent and software services",
  intro:
    "Spectrum Web Co sells solved problems. Four monthly services, all open for booking conversations: ship a product, hire across all industries, run Social Narratives and build custom business tools.",
  seo: {
    title: "Product, Talent & Software Services, Sydney",
    description:
      "Four monthly services from a Sydney software collective: ship a product, hire across all industries, run Social Narratives and build business tools.",
  },
  items: [
    {
      id: "ship-a-product",
      name: "Ship a Product",
      headline: "Product development, from idea to release",
      definition:
        "Ship a Product is a monthly product-development service from Spectrum Web Co, a Sydney Software Engineering Collective. It takes new or stalled products of any kind to launch, then keeps releasing every month.",
      seo: {
        title: "Product Development, Monthly, Sydney",
        description:
          "Monthly product development from a Sydney team: we scope, build and launch new or stalled products of any kind, then keep shipping releases.",
      },
      faq: [
        {
          q: "What is included in Ship a Product?",
          a: "Ship a Product covers discovery, build, launch and an ongoing monthly release rhythm, run as one service with you. Discovery produces a written scope covering the users, the one job the product must do, the first shippable slice and the stack and architecture choices, with the reasoning explained. Build runs in short, visible cycles so you see progress. Launch means real users on a real domain, with production deployment. After launch, the service keeps planning and releasing each month.",
        },
        {
          q: "Does Ship a Product work on stalled products as well as new ones?",
          a: "Yes. Ship a Product is for new or stalled products of any kind. For a stalled product, discovery comes first: agree who the users are, the one job the product has to do and the first shippable slice, in a written scope, before any new build starts. That slice is then launched on a real domain, and the product moves into a monthly release rhythm.",
        },
        {
          q: "Which products does Ship a Product cover?",
          a: "Ship a Product is a general product-building service. It covers new or stalled products of any kind. Stack and architecture choices are explained during discovery, so your team knows why each choice was made, not just what was chosen.",
        },
        {
          q: "How is Ship a Product priced and contracted?",
          a: "Ship a Product is a monthly service sold against a written scope, and Spectrum Web Co does not publish a price list. Each product is scoped individually: what is included, what ships that month and what it costs. Paid work starts only once that scope or agreement is in writing, and scope can be scaled up or down month to month. To get a number, describe what needs to ship through the contact page or on an intro call.",
        },
        {
          q: "What happens after launch with Ship a Product?",
          a: "After launch, Ship a Product keeps running as a monthly release rhythm rather than ending in a hand-off. Each month we plan together, ship releases you can see, and adjust the roadmap you steer. Ownership terms are set out in your written agreement.",
        },
      ],
      status: "Booking conversations",
      category: "Product development · Monthly",
      problem: "An idea or half-built product needs to go live and keep shipping.",
      outcomeLabel: "Outcome",
      outcomeTitle: "What does Ship a Product deliver?",
      outcome: "Ship a Product delivers a live product on a real domain, visible releases every month, and a roadmap you steer.",
      getLabel: "What you get",
      get: ["Discovery → build → launch", "Iterative releases you can see", "Operator owns the roadmap with us"],
      ctas: [{ label: "Talk about shipping", href: "/contact?interest=ship" }],
      pitch:
        "You bring the problem; we ship the product. Discovery, build, launch and a steady release rhythm, run as one monthly service with you.",
      sections: [
        {
          beat: "swarm",
          eyebrow: "The problem",
          title: "Half-built doesn’t pay.",
          body: "Most products stall somewhere between the idea and the first real release. Scope creeps, contractors rotate, and nobody owns what happens after launch day. Ship a Product exists for exactly that gap.",
        },
        {
          beat: "blueprint",
          eyebrow: "Discovery",
          title: "Scope the outcome first.",
          body: "We start by agreeing what “done” looks like: who the users are, the one job the product has to do, the smallest release that proves it, and how we’ll know it worked. You get a written scope before any build starts.",
          points: ["Problem and user definition", "A first shippable slice, not a wishlist", "Stack and architecture choices explained"],
        },
        {
          beat: "board",
          eyebrow: "Build",
          title: "Senior hands, visible cycles.",
          body: "We build in short, visible cycles, not one big reveal at the end.",
          points: ["Short, visible build cycles", "Progress you can see in each cycle", "Stack and architecture choices explained"],
        },
        {
          beat: "gate",
          eyebrow: "Launch",
          title: "Live, not “nearly done”.",
          body: "Launch means real users on a real domain. We handle deployment and the hand-over. Ownership terms are set out in your written agreement.",
          points: ["Production deployment and domains"],
        },
        {
          beat: "orbit",
          eyebrow: "Cadence",
          title: "A release rhythm, not a hand-off.",
          body: "After launch the service keeps running: each month we plan together, ship releases you can see, and adjust the roadmap you steer. Scale the scope up or down as the product earns it.",
          points: ["Monthly planning with the operator", "Visible releases every cycle", "Scope that flexes month to month"],
        },
        {
          beat: "dock",
          eyebrow: "Proof",
          title: "Proven on our own shelf.",
          body: "Our own products are listed on the Products page. They’re live or in early access, and you can see each one.",
        },
      ],
      audienceTitle: "Who is Ship a Product for?",
      audience: "Ship a Product is for founders, teams and businesses that need a product live: new ideas, stalled builds and products that need to keep shipping.",
      audienceList: ["Founders with an idea and a deadline", "Teams with a half-built product that stalled", "Businesses with a product that needs to launch", "Companies that need a release rhythm after launch"],
      engagement: {
        eyebrow: "How it works",
        title: "One monthly service.",
        body: "Every engagement starts with a conversation and a clear monthly scope. No pricing games on this site — tell us what needs to ship and we’ll reply with what a month looks like.",
        points: ["Talk to us", "Get a written monthly scope", "Start the first cycle"],
      },
    },
    {
      id: "recruiting",
      name: "Recruiting & Talent Placement",
      headline: "Talent placement across all industries",
      definition:
        "Recruiting & Talent Placement is a monthly recruitment retainer from Spectrum Web Co in Sydney. It covers all industries, including accounting and finance, legal, engineering and architecture, healthcare and life sciences, and information technology (DRAFT list, pending owner confirmation). We run role intake, targeted sourcing and interview-ready shortlists.",
      seo: {
        title: "Talent Placement for All Industries, Sydney",
        description:
          "Monthly recruitment retainer for all industries, from accounting and legal to engineering and IT. Sourced, interview-ready shortlists from Sydney.",
      },
      faq: [
        {
          q: "Which industries and roles does Recruiting & Talent Placement cover?",
          a: "Recruiting & Talent Placement covers all industries. The professional industries we name are accounting and finance, legal, engineering and architecture, construction and property, healthcare and life sciences, insurance, consulting and professional services, marketing and advertising, information technology, education and training, logistics and supply chain, and energy and utilities (DRAFT list, pending owner confirmation). Every role starts with an intake session that defines the outcomes the hire must deliver and the skills that genuinely matter, written up as a scorecard every candidate is judged against.",
        },
        {
          q: "How does the Recruiting & Talent Placement retainer work?",
          a: "A Recruiting & Talent Placement retainer runs under a written monthly scope. Each month covers sourcing, screening, outreach, shortlists and interview scheduling for the roles in scope. Roles can be added, swapped or paused month to month as priorities change. One team works your roles throughout, so it learns your culture and the hiring bar set in each scorecard.",
        },
        {
          q: "How does Recruiting & Talent Placement screen candidates?",
          a: "Recruiting & Talent Placement screens every candidate against a written scorecard agreed at intake. The intake session turns the role into the outcomes the hire must deliver, the must-have skills and the signals to look for, plus an agreed interview loop, so everyone judges candidates against the same bar. Sourcing is targeted and personal, through communities, networks and direct outreach written for each person. The shortlist you receive is short, with notes on why each candidate fits, where the risks are and what to probe in interview, and the interviews are booked for you.",
        },
        {
          q: "Does Recruiting & Talent Placement cover interviews, references and offers?",
          a: "Yes. Recruiting & Talent Placement stays involved after the shortlist, through interviews, references and the offer, until the seat is filled. Spectrum Web Co briefs candidates, gathers feedback, keeps pipelines warm and helps shape offers that close. Throughout, you receive progress updates on each role in scope.",
        },
        {
          q: "How does a Recruiting & Talent Placement engagement start?",
          a: "Tell us which roles are open and what great looks like, through the contact page or an intro call. Spectrum Web Co replies with a clear written monthly scope. The first piece of work is an intake session for the first role, which produces the scorecard every candidate is measured against. Sourcing starts from that scorecard, and roles can be added, swapped or paused month to month.",
        },
      ],
      status: "Booking conversations",
      category: "Talent · Monthly retainer",
      problem: "Roles need serious candidates, not inbox spam.",
      outcomeLabel: "Outcome",
      outcomeTitle: "What does the retainer deliver?",
      outcome: "Recruiting & Talent Placement delivers interview-ready shortlists of screened candidates every month — intake, sourcing, scheduling and offer support included.",
      getLabel: "What you get",
      get: ["Role intake and scorecards", "Sourced pipeline, not spray-and-pray", "Interview-ready shortlists"],
      ctas: [{ label: "Talk about hiring", href: "/contact?interest=recruiting" }],
      pitch:
        "We run intake, sourcing and shortlisting as a monthly retainer, so your team interviews fewer, better people and spends its time on the conversations that matter.",
      sections: [
        {
          beat: "swarm",
          eyebrow: "The problem",
          title: "Hiring is drowning in noise.",
          body: "A job post can pull in many applications and very little signal. Hiring managers lose time to screening, and the strongest candidates drift away while the process catches up.",
        },
        {
          beat: "blueprint",
          eyebrow: "Intake & scorecards",
          title: "Define the role before the search.",
          body: "We start with an intake session and turn it into a scorecard: the outcomes the hire has to deliver, the skills that genuinely matter, and the signals we’ll look for. Everyone judges candidates against the same bar.",
          points: ["Role intake session", "Written scorecard and must-haves", "An agreed interview loop"],
        },
        {
          beat: "network",
          eyebrow: "Sourcing",
          title: "Sourced, not spray-and-pray.",
          body: "We go where strong candidates already are — communities, networks and direct outreach — and approach each person with a message written for them, not a template sent to thousands.",
          points: ["Targeted, personal outreach", "Roles across every industry we serve", "Pipeline updates on each role"],
        },
        {
          beat: "shortlist",
          eyebrow: "Shortlists",
          title: "Interview-ready, not CV piles.",
          body: "You get a short list of screened candidates with notes against the scorecard: why they fit, where the risks are, and what to probe in interview. We handle the scheduling.",
          points: ["Screened against the scorecard", "Candidate notes, not just CVs", "Interviews booked for you"],
        },
        {
          beat: "gate",
          eyebrow: "Placement",
          title: "Through to a signed offer.",
          body: "We stay involved through interviews, references and the offer, keeping candidates warm and the process moving until the seat is filled.",
        },
        {
          beat: "orbit",
          eyebrow: "The retainer",
          title: "Working your roles each month.",
          body: "A monthly retainer keeps us focused on your roles with updates on each role. Add, swap or pause roles month to month.",
          points: ["Progress updates on each role", "Roles added or paused monthly", "One team that learns your culture"],
        },
      ],
      audienceTitle: "Who is Recruiting & Talent Placement for?",
      audience: "Recruiting & Talent Placement is for startups, scale-ups and hiring managers in any industry that need the right people, from engineering and product roles to the professional industries we name.",
      audienceList: ["Startups making their first key hires", "Scale-ups hiring engineers and operators", "Teams hiring in the professional industries we name", "Hiring managers without time to screen"],
      engagement: {
        eyebrow: "How it works",
        title: "One monthly retainer.",
        body: "Tell us which roles are open and what great looks like. We’ll reply with a clear monthly scope and start with intake for the first role.",
        points: ["Talk to us", "Role intake and scorecard", "First shortlist"],
      },
    },
    {
      id: "social-narratives",
      name: "Social Narratives",
      headline: "Short-form video for tech products",
      definition:
        "Social Narratives is a live monthly service from Spectrum Web Co that turns real product moments into short-form stories for YouTube Shorts, Instagram Reels, TikTok and X. Booking is open: use the contact form and choose Social Narratives interest.",
      seo: {
        title: "Short-Form Video for Tech Products, Live",
        description:
          "Live now: monthly short-form video for tech products across Shorts, Reels, TikTok and X, tied to real product proof. Booking open from Spectrum Web Co.",
      },
      faq: [
        {
          q: "How do I book Social Narratives?",
          a: "Social Narratives is live and open for booking. It is a monthly service. Use the contact form, choose “Social Narratives interest” and tell us about your product, and we will reply with a clear monthly scope.",
        },
        {
          q: "Which platforms does Social Narratives publish to?",
          a: "Social Narratives covers YouTube Shorts, Instagram Reels, TikTok and X (platforms pending confirmation). Each story is scripted and cut for the platform it runs on, rather than cross-posted as one file. The service works as a pipeline: find the moments worth telling, script them, cut them and publish them on schedule.",
        },
        {
          q: "What short-form videos does Social Narratives produce?",
          a: "Social Narratives produces three formats: usage walkthroughs that show a product doing its job, ranking and race updates when a leaderboard moves or a race finishes, and desk-in-action clips that show real work being done (formats pending confirmation). Every format is tied to real product proof and points viewers at a real offer, such as a seat, a board or a release. Stories are found in real product activity.",
        },
        {
          q: "Where do the stories come from?",
          a: "Every story points at something real: a live product, a public board or a shipped release. Spectrum Web Co’s own products are listed on the Products page.",
        },
        {
          q: "What makes a product a good fit for Social Narratives?",
          a: "A product fits when it has something real to show: live usage, a public board or leaderboard, or releases that ship on a schedule. The service suits founders who would rather show the product working than talk about it, and businesses already competing in public rankings. Products without real activity yet are better served by shipping first, which is what Ship a Product is for. If you are unsure, use the contact form, choose “Social Narratives interest” and describe your product.",
        },
      ],
      status: "Live · Booking open",
      category: "Content · Monthly",
      problem:
        "Products need a business-first story across Shorts, Reels, TikTok, and X — rankings, races, proof of shipping — not vanity fluff.",
      outcomeLabel: "Outcome",
      outcomeTitle: "What does Social Narratives deliver?",
      outcome:
        "Social Narratives delivers an ongoing pipeline of usage videos, ranking updates and desk-in-action clips that point attention at real offers.",
      getLabel: "What you get",
      get: ["Narrative system, not one-off posts", "Multi-platform shorts", "Tied to real product proof"],
      ctas: [
        { label: "Book Social Narratives", href: "/contact?interest=social" },
        { label: "Talk to us about your product", href: "/contact?interest=social" },
      ],
      pitch:
        "We turn real product moments — a ranking changing, a race finishing, a release going live — into short-form stories that point people at real offers. Social Narratives is live now, and booking is open.",
      sections: [
        {
          beat: "swarm",
          eyebrow: "The problem",
          title: "Vanity content doesn’t sell.",
          body: "Most short-form content chases views with nothing behind it. Business audiences respond to proof: a product in use, a leaderboard moving, a feature shipping on schedule.",
        },
        {
          beat: "blueprint",
          eyebrow: "The system",
          title: "A pipeline, not one-off posts.",
          body: "The service is a system: find the moments worth telling, script them, cut them and publish them across every platform — the same way we ship software.",
          points: ["Story-finding from real product activity", "Scripts and cuts made per platform", "Publishing on Shorts, Reels, TikTok and X (platforms pending confirmation)."],
        },
        {
          beat: "network",
          eyebrow: "Formats",
          title: "Made for the feed.",
          body: "Usage videos, ranking updates and desk-in-action clips for Shorts, Reels, TikTok and X — formats that show the product working instead of talking about it.",
          points: ["Usage walkthroughs", "Ranking and race updates", "Desk-in-action clips"],
        },
        {
          beat: "dock",
          eyebrow: "Proof",
          title: "Tied to real proof.",
          body: "Every story points at something real: a live product, a public board, a shipped release.",
        },
        {
          beat: "gate",
          eyebrow: "Status",
          title: "Live and open for booking.",
          body: "Social Narratives is live, monthly and open for booking. Use the contact form and choose “Social Narratives interest” to start the conversation.",
        },
      ],
      audienceTitle: "Who is Social Narratives for?",
      audience: "Social Narratives is for products with something real to show — live usage, public boards and shipped releases worth turning into short-form stories.",
      audienceList: ["Products with real usage worth showing", "Businesses on public boards and leaderboards", "Founders who would rather show than tell"],
      engagement: {
        eyebrow: "Get started",
        title: "Start a conversation.",
        body: "Use the contact form. Pick “Social Narratives interest” and tell us about your product, and we’ll reply with a clear monthly scope.",
        points: ["Choose Social Narratives interest", "Tell us about your product", "Get a written monthly scope"],
      },
    },
    {
      id: "business-suite-engineering",
      name: "Business Suite Engineering",
      headline: "Custom internal tools, workflows and admin software",
      definition:
        "Business Suite Engineering is a monthly service from Spectrum Web Co for developing custom business tools: internal tools, workflows and admin software. It is open for booking conversations now.",
      seo: {
        title: "Business Suite Engineering: Custom Business Tools",
        description:
          "Monthly service for custom business tools: internal tools, workflows and admin software from a Sydney software collective. Open for booking conversations.",
      },
      faq: [
        {
          q: "What is Business Suite Engineering?",
          a: "Business Suite Engineering is a monthly service from Spectrum Web Co for developing custom business tools. It covers internal tools, workflows and admin software, built around how your business actually runs.",
        },
        {
          q: "What kinds of business tools does it cover?",
          a: "Internal tools, workflows and admin software. Each tool is scoped to the job it has to do in your business, and the scope is agreed in writing before build begins.",
        },
        {
          q: "How does a Business Suite Engineering engagement start?",
          a: "It starts with a conversation and a clear monthly scope, the same way every Spectrum Web Co engagement starts. Describe the workflow or admin problem through the contact form, and we will reply with a written monthly scope.",
        },
        {
          q: "Is Business Suite Engineering open for booking?",
          a: "Yes. Business Suite Engineering is open for booking conversations. Start one through the contact form and choose Business Suite Engineering.",
        },
      ],
      status: "Booking conversations",
      category: "Software · Monthly",
      problem: "A business needs internal tools and workflows that fit how it actually runs.",
      outcomeLabel: "Outcome",
      outcomeTitle: "What does Business Suite Engineering deliver?",
      outcome: "Business Suite Engineering delivers custom business tools — internal tools, workflows and admin software — scoped and built as a monthly service.",
      getLabel: "What you get",
      get: ["Custom internal tools", "Workflows and admin software", "A written monthly scope"],
      ctas: [{ label: "Talk about business tools", href: "/contact?interest=business-suite" }],
      pitch:
        "Business Suite Engineering builds the custom tools your business runs on: internal tools, workflows and admin software, delivered as one monthly service.",
      sections: [
        {
          beat: "swarm",
          eyebrow: "The problem",
          title: "Tools that don’t fit the work.",
          body: "Many businesses run on internal tools, workflows and admin software that were never built for how they work. Business Suite Engineering builds custom tools for exactly that gap.",
        },
        {
          beat: "blueprint",
          eyebrow: "Scope",
          title: "Define the workflow first.",
          body: "We start by agreeing the workflow the tool has to support, who uses it and what done looks like. The scope is agreed in writing before build begins.",
          points: ["The workflow and the people who use it", "What done looks like", "A written monthly scope"],
        },
        {
          beat: "board",
          eyebrow: "Build",
          title: "Custom tools, in visible cycles.",
          body: "Internal tools, workflows and admin software. Built with progress you can review.",
          points: ["Internal tools", "Workflows", "Admin software"],
        },
        {
          beat: "orbit",
          eyebrow: "Monthly",
          title: "A monthly service, scoped each month.",
          body: "Business Suite Engineering runs as a monthly service. The scope is set month to month, so the set of tools can change as the business does.",
          points: ["Written monthly scope", "Scope set month to month", "Open for booking conversations"],
        },
      ],
      audienceTitle: "Who is Business Suite Engineering for?",
      audience: "Business Suite Engineering is for businesses and teams that need custom internal tools, workflows or admin software built as a monthly service.",
      audienceList: ["Operations leaders who need a workflow tool", "Finance and admin teams with custom processes", "Businesses with internal workflows that need proper software", "Founders who want internal software scoped properly"],
      engagement: {
        eyebrow: "How it works",
        title: "One monthly service.",
        body: "Every engagement starts with a conversation and a clear monthly scope. Tell us about the tool or workflow, and we’ll reply with a written monthly scope.",
        points: ["Talk to us", "Get a written monthly scope", "Start the first cycle"],
      },
    },
  ],
};

export type Beat = "blueprint" | "swarm" | "orbit" | "board" | "network" | "gate" | "ledger" | "race" | "lanes" | "dock" | "shortlist";

export type ProductSection = {
  beat: Beat;
  eyebrow: string;
  title: string;
  body: string;
  points?: string[];
};

export type Product = {
  slug: string;
  name: string;
  definition: string;
  appCategory: string;
  seo: PageSeo;
  faq: Faq[];
  tag: string;
  category: string;
  blurb: string;
  oneLiner: string;
  pitch: string;
  highlights: string[];
  aboutTitle: string;
  about: string;
  sections: ProductSection[];
  audienceTitle: string;
  audience: string;
  audienceList: string[];
  liveNote: string;
  url: string;
  primaryCta: string;
  secondaryCta: NavItem;
};

export const products: { title: string; headline: string; intro: string; seo: PageSeo; closing: { lead: string; link: NavItem }; items: Product[] } = {
  title: "Products",
  headline: "SI & Web3 products we built",
  seo: {
    title: "KanbanOS, ClippyOS, Desk Lanes, Auctioning & Katalyst",
    description:
      "Five products from Spectrum Web Co: KanbanOS for SI coding agents, ClippyOS for clipping agencies, Desk Lanes for Grok Bots, Auctioning, and Katalyst.",
  },
  intro:
    "Built by the studio. Services stay primary; these are live (and shipping) products under Spectrum Web Co. Two run agentic operations, two turn attention into a ranked, public game — and the catalogue is still growing.",
  closing: {
    lead: "Want something like this built for you?",
    link: { label: "Talk to us about Ship a Product.", href: "/contact?interest=ship" },
  },
  items: [
    {
      slug: "kanbanos",
      name: "KanbanOS",
      definition:
        "KanbanOS is an agentic software-delivery platform: it plans work before SI coding agents start, gives every agent the same memory and skills, and runs delivery on a kanban board your team controls. Built by Spectrum Web Co in Sydney.",
      appCategory: "DeveloperApplication",
      seo: {
        title: "KanbanOS: Agentic SDLC Platform",
        description:
          "KanbanOS plans work before your SI coding agents start, shares memory and skills across every runtime, and runs delivery on a board your team controls.",
      },
      faq: [
        {
          q: "Which SI coding agents does KanbanOS work with?",
          a: "KanbanOS works with the SI coding agents your team already runs, including Claude Code, Grok Build and Hermes Agent, rather than replacing them. Ultrathink injects planning into each agent, so every request becomes a graph-of-thought brief before code is written. Substrate, which is MCP and ACP native, gives every runtime the same memory, skills and ledger, so a brief written for one agent is understood by all of them. Agents then claim and move cards on the KanbanOS board, and work is dispatched across parallel lanes without two agents claiming the same task.",
        },
        {
          q: "How does KanbanOS keep humans in control of SI agents?",
          a: `KanbanOS keeps humans in control by placing gates where mistakes are expensive. Before work starts, planning raises human-in-the-loop questions so ambiguity is settled up front. During delivery, every handoff in the ${swarmAgentCount}-agent SDLC swarm is a fail-closed gate: uncertain work stops instead of guessing. At the end, humans keep the merge gate and approve releases and anything else that cannot be undone. Because the board is the operator surface, people can see work, owners and progress, including every card an agent has claimed and moved.`,
        },
        {
          q: "Does KanbanOS replace Linear or Notion?",
          a: "No. KanbanOS works alongside Linear and Notion rather than replacing them. Each request receives one Graph ID when it is planned, and once tracking is configured, that ID follows the work into Linear and Notion, so status stays consistent wherever your team looks. Product and engineering leads keep their existing tracking and documentation habits while agents work from the same plan. On top of them, KanbanOS adds the agent layer: planning injected into coding agents, shared memory and skills across every runtime, and a gated delivery swarm, all on a board agents can actually move.",
        },
        {
          q: "How does KanbanOS turn a request into a merged pull request?",
          a: `KanbanOS takes a request through four layers. Planning turns a plain ask into a graph-of-thought brief with clarifying questions and a Graph ID, and it fails open, so a problem inside Ultrathink never blocks the prompt. Substrate gives every agent the same context, skills and ledger. The ${swarmAgentCount}-agent SDLC swarm then works the lifecycle from scoping to verification in parallel worktrees, with fail-closed verdicts at each handoff. Finally, the ship loop opens a pull request and drives review until it passes, and a human approves the merge, with each stage visible as cards moving through dependency chains.`,
        },
        {
          q: "How can my team get early access to KanbanOS?",
          a: "Early access to KanbanOS is open at kanbanos.app. Teams join as each layer of the platform comes online, covering planning, the shared substrate, the SDLC swarm and the board, with direct onboarding from Spectrum Web Co. KanbanOS suits platform teams that own the substrate their agents run on, product and engineering leads who want visible, gated delivery, security and quality teams that want verification inside the loop, and agencies orchestrating many clients. If you want a comparable agentic system built around your own organisation, talk to Spectrum Web Co about Ship a Product.",
        },
      ],
      tag: "Live",
      category: "SI · Agentic SDLC",
      blurb: "The operating system for agentic software delivery — planning, one shared substrate, an SDLC swarm and a board humans can operate.",
      oneLiner: "A focused kanban and delivery surface for teams that ship.",
      pitch:
        "KanbanOS plans before your agents code, gives every runtime the same memory and skills, and runs the whole delivery lifecycle on a board your team can actually operate. Agents do the work. Humans keep the irreversible calls.",
      highlights: ["Planning injected into the agents you already run", `A ${swarmAgentCount}-agent SDLC swarm with fail-closed gates`, "A Kanban board agents can move, not just decorate"],
      aboutTitle: "What is KanbanOS?",
      about:
        "KanbanOS helps operators see work, owners, and progress without drowning in process. Built by Spectrum Web Co for clarity and cadence — and for teams whose developers now include SI agents.",
      sections: [
        {
          beat: "swarm",
          eyebrow: "The shift",
          title: "Agents don’t need another chat window.",
          body: "Most teams now run coding agents in five different terminals. Plans die with the session, the board has no idea what an agent just claimed, and review is optional. KanbanOS is the operating layer between a plain ask and a mergeable pull request.",
        },
        {
          beat: "blueprint",
          eyebrow: "Plan before you code",
          title: "Every ask becomes a brief.",
          body: "Ultrathink injects planning into the agents your team already uses — Claude Code, Grok Build, Hermes Agent, Muse Code and Omp. Prime Agent has no prompt hook, so its agent calls Ultrathink directly. Each request is turned into a graph-of-thought brief with one Graph ID, which follows the work across every tracker you configure.",
          points: ["One Graph ID across Linear and Notion, once tracking is configured", "Up to four clarifying questions; blocking ones are asked before code", "Fails open — a problem inside Ultrathink never blocks your prompt"],
        },
        {
          beat: "orbit",
          eyebrow: "One shared substrate",
          title: "Every runtime, the same context.",
          body: "Substrate gives every runtime shared memory, skills and a ledger, so a brief written for one agent is understood by all of them — and nothing important lives only in a terminal scrollback.",
          points: ["Runtime, memory, skills and ledger", "MCP and ACP native", "Claims and dispatch across parallel lanes"],
        },
        {
          beat: "gate",
          eyebrow: "A swarm with guardrails",
          title: "Autonomy with a ceiling.",
          body: `${swarmAgentCount} specialised agents cover the lifecycle, from scoping and build through verification, release and maintenance. Every handoff is a fail-closed gate, and the ship loop can open a pull request and drive review until it passes.`,
          points: [`${swarmAgentCount}-agent SDLC swarm`, "Fail-closed gate verdicts", "Parallel worktrees without parallel noise"],
        },
        {
          beat: "board",
          eyebrow: "A board agents can move",
          title: "Kanban as the operator surface.",
          body: "The board is where people and agents meet. Agents claim and move cards through dependency chains and hooks; humans approve merges, releases and anything else that can’t be undone.",
          points: ["Agents claim and move cards", "Dependency chains, hooks and worktrees", "Humans keep the merge gate"],
        },
      ],
      audienceTitle: "Who is KanbanOS for?",
      audience: "KanbanOS is for product and engineering teams that run SI coding agents and need plans, shared context and gated delivery on one board they control.",
      audienceList: [
        "Platform teams that own the substrate their agents run on",
        "Product and engineering leads turning intent into visible, gated delivery",
        "Security and quality teams that want verification inside the loop",
        "Agencies and studios orchestrating many clients without multiplying chaos",
      ],
      liveNote: "Early access is open. Teams join as each layer of the OS comes online.",
      url: "https://kanbanos.app",
      primaryCta: "Open KanbanOS",
      secondaryCta: { label: "Talk to us about shipping something similar", href: "/contact?interest=ship" },
    },
    {
      slug: "clippyos",
      name: "ClippyOS",
      definition:
        "ClippyOS is an operating system for clipping agencies: it ingests footage, cuts and captions clips, routes every cut for client sign-off and publishes to X, YouTube, Instagram and TikTok. Built by Spectrum Web Co.",
      appCategory: "BusinessApplication",
      seo: {
        title: "ClippyOS: Software for Clipping Agencies",
        description:
          "ClippyOS runs a clipping agency end to end: footage in, captioned cuts out, client sign-off, then publishing to X, YouTube, Instagram and TikTok.",
      },
      faq: [
        {
          q: "How does ClippyOS automate a clipping agency’s workflow?",
          a: "ClippyOS runs a clipping agency end to end from one system: footage is ingested, cut, captioned and rendered, every cut is routed for client sign-off, and approved clips are published to X, YouTube, Instagram and TikTok. A native Hermes Agent with MCP tools runs clipping playbooks with isolated skills, handling the repetitive work. Failed jobs, renders and agent runs sync straight to Linear, so engineering and operations share one queue instead of chasing errors across tools. Producers run the day from Command, which shows the pipeline by client and stage alongside retainers, costs and collections.",
        },
        {
          q: "Which social networks does ClippyOS publish to?",
          a: "ClippyOS publishes to X, YouTube, Instagram and TikTok through the Social Machine, a persistent machine inside the operating system. Your team opens all four networks from that machine, and when a session ends it hibernates rather than being destroyed, so logins and windows stay warm for next time. That replaces scattered browser profiles and shared password notes with one controlled place to publish from. Publishing is operated from Command, the same screen that shows the pipeline by client and stage, so the team can see what ships next.",
        },
        {
          q: "Can a ClippyOS clip be published without client approval?",
          a: "No. ClippyOS will not publish a cut until the client has given explicit sign-off. Every approval is recorded in an audit trail showing who signed what and when, so an agency can show a brand that nothing went public unsigned. Approvals sit inside the same pipeline as ingest, captioning and rendering, which makes sign-off a stage in the workflow rather than an email thread someone has to chase. For studios that owe clients an approval trail, that record is produced by default instead of reconstructed after the fact.",
        },
        {
          q: "How does ClippyOS store clips and protect every version?",
          a: "ClippyOS stores every clip in immutable, globally reachable cloud storage, never on a single machine’s disk. Storage is content-addressed, so each version is identified by its content and retrieves exactly as it shipped, and clips can optionally be pinned when they are published. That gives an agency a durable library: a clip cannot be quietly altered after the fact, a lost laptop does not mean lost work, and any version a client asks about can be retrieved as it was delivered. The library sits alongside the audit trail of approvals for every cut.",
        },
        {
          q: "How do clients communicate with the studio inside ClippyOS?",
          a: "Clients talk to the studio inside ClippyOS through Telegram, WhatsApp and Discord threads that sit beside the work they refer to. Instead of scattered group chats that someone has to copy into a brief, each conversation lives next to the pipeline, and status updates are posted against real production stages. Producers see client feedback in context, beside the work and the production stage it refers to. Get access or request a walkthrough at os.swcstudio.space to see liaison, Command and the clip pipeline working together.",
        },
      ],
      tag: "Live",
      category: "SI · Creative operations",
      blurb: "The autonomous operating system for clipping agencies — clip, approve, publish and liaise with clients from one place.",
      oneLiner: "Creative and agency ops — from jobs to approvals to publish.",
      pitch:
        "ClippyOS runs a clipping agency end to end: footage in, captioned cuts out, approved and published to X, YouTube, Instagram and TikTok — with clients on Telegram, WhatsApp and Discord in the same system, and an SI (Super Intelligence) agent doing the repetitive work.",
      highlights: ["Command: pipeline, money and what ships next", "A Social Machine for four networks", "Nothing public without a sign-off"],
      aboutTitle: "What is ClippyOS?",
      about:
        "ClippyOS is Spectrum Web Co’s ops layer for clipping and agency workflows: job orchestration, approvals, notifications, and the rails that keep work moving.",
      sections: [
        {
          beat: "orbit",
          eyebrow: "Command",
          title: "The day has a command centre.",
          body: "Command puts the pipeline, the money and what to ship next on one screen. Retainers, team costs and collections sit next to production, so stand-up starts with answers instead of spreadsheets.",
          points: ["Pipeline by client and stage", "Retainers, costs and collections", "Ideation and briefs scoped per client"],
        },
        {
          beat: "swarm",
          eyebrow: "Clip pipeline",
          title: "Footage in. Cuts out.",
          body: "Ingest, caption, render and ship from one OS. A native Hermes agent runs clipping playbooks with isolated skills, and failed jobs, renders and agent runs sync straight to Linear so engineering and ops share one queue.",
          points: ["Native Hermes Agent with MCP tools", "Failed jobs and renders mapped to Linear", "Grok Bot as the always-on alternative"],
        },
        {
          beat: "network",
          eyebrow: "Social Machine",
          title: "Four networks, one machine.",
          body: "Open X, YouTube, Instagram and TikTok from a machine inside the OS. When you’re done, hibernate it — logins and windows stay warm for next time. No more browser profiles and a sticky note of passwords.",
          points: ["X, YouTube, Instagram and TikTok", "Hibernate instead of destroy", "Operated from Command"],
        },
        {
          beat: "dock",
          eyebrow: "Liaison",
          title: "Clients live in the inbox.",
          body: "Customers and companies talk to the studio through Telegram, WhatsApp and Discord threads that sit next to the work — not in scattered group chats that someone has to copy into a brief.",
          points: ["Telegram, WhatsApp and Discord", "Threads beside the pipeline", "Status updates against production stages"],
        },
        {
          beat: "ledger",
          eyebrow: "Approvals & storage",
          title: "Nothing ships unsigned.",
          body: "Every cut needs a sign-off before it goes public, with an audit trail brands can trust. Every clip lands in immutable, globally reachable cloud storage — never on a machine’s disk — with optional pinning on publish.",
          points: ["Approvals before publish", "Audit trail on every cut", "Immutable cloud library"],
        },
      ],
      audienceTitle: "Who is ClippyOS for?",
      audience: "ClippyOS is for clipping agencies, producers and social teams that run clip pipelines, client approvals and multi-network publishing from one system.",
      audienceList: [
        "Clipping agencies running rosters of creators and brands",
        "Producers who want pipeline and money on one screen",
        "Social leads publishing across four networks every day",
        "Studios that owe clients an approval trail",
      ],
      liveNote: "Get access or request a walkthrough at os.swcstudio.space.",
      url: "https://os.swcstudio.space",
      primaryCta: "Open ClippyOS",
      secondaryCta: { label: "Talk to us about Ship a Product", href: "/contact?interest=ship" },
    },
    {
      slug: "desk-lanes",
      name: "Desk Lanes",
      definition:
        "Desk Lanes is a public pay-to-rank board where Grok Bot builders compete for the #1 seat in one of twelve lanes, from Sales to Trading. Built by Spectrum Web Co.",
      appCategory: "BusinessApplication",
      seo: {
        title: "Desk Lanes: Pay-to-Rank Board for Grok Bots",
        description:
          "Desk Lanes is a public pay-to-rank board for Grok Bots: twelve lanes, one #1 seat each. Open an empty lane for $5; every raise adds $5.",
      },
      faq: [
        {
          q: "How does Desk Lanes pricing work for the #1 seat?",
          a: "Desk Lanes uses a simple public price ladder. An empty lane opens for $5, and every raise adds $5 to the current price. The latest raise takes the #1 seat in that lane and holds it until someone raises again. To claim a seat, pick the lane where your Grok Bot does its best work, paste the bot’s official share link and pay the current price; the seat appears once payment confirms. Because every price and every raise is public, buyers and sellers can see exactly what attention costs in each lane, with no private pitches.",
        },
        {
          q: "Which Grok Bots can be listed on Desk Lanes?",
          a: "Desk Lanes lists only Grok Bots with official x.ai or grok.x.ai share links. Screenshots and clones are not accepted, which keeps the board verifiable by source: every seat links straight out to the real bot. Desk Lanes provides discovery without hosting, so buyers go directly to the bot they are evaluating. Each listing shows a display name or @handle, and a seat appears only after payment is confirmed. Early sellers also get a free launch window before paying for a seat.",
        },
        {
          q: "What are the twelve Desk Lanes categories?",
          a: "Desk Lanes has twelve lanes: Sales, Recruiting, Engineering, Marketing, Operations, Content, Support, Research, Agency, Trading, Personal and Other. Each lane has exactly one #1 seat, so builders compete for attention in the category where their Grok Bot does real work rather than in one crowded list. Operators shopping for a bot can go straight to the lane that matches the job they need done and read the whole ladder of paid seats. A bot that does not fit a specialised lane can still compete in Other.",
        },
        {
          q: "What happens to a Desk Lanes seat when it is outbid?",
          a: "When a Desk Lanes seat is outbid, it loses the #1 position but stays visible on the board, ranked at the price it paid. Every paid seat remains listed, so the whole ladder is public, not just the winner, and sellers keep their presence in the lane after a raise. Every raise is public too, and the board updates the moment a seat changes. Paid seats also come with forums and chat. For buyers, the ladder is a readable signal of which bots their builders are prepared to back with money.",
        },
        {
          q: "How does Desk Lanes help Grok Bot builders get discovered?",
          a: "Desk Lanes gives Grok Bot builders paid, public discoverability: a seat in the lane where their bot works, a public price and a direct link to the official bot. Operators looking for a proven bot browse by lane and read the whole price ladder, and every raise and change at the top of a lane becomes a moment worth telling. Those moments feed Spectrum Web Co’s Social Narratives work, turning rankings into stories that point attention at real seats. The board is live at desklanes.lol, where you can claim a seat or watch the lanes.",
        },
      ],
      tag: "Live",
      category: "SI · Pay-to-rank",
      blurb: "A public pay-to-rank board for Grok Bots. Twelve lanes, one #1 seat each, and a price ladder anyone can read.",
      oneLiner: "Business intelligence pay-to-rank for Grok Bot attention.",
      pitch:
        "Desk Lanes is where Grok Bots compete for attention in public. Pick a lane, paste your bot’s official link and claim a seat. The latest raise holds #1 — and every seat stays visible, ranked by what it paid.",
      highlights: ["Twelve lanes from Sales to Trading", "Open for $5, raise by $5", "Official x.ai bot links only"],
      aboutTitle: "What is Desk Lanes?",
      about:
        "Desk Lanes is a public ranking board where desks compete for #1 seats. Openers and raises start at a clear price. Built as a live Spectrum Web Co product and distribution surface.",
      sections: [
        {
          beat: "lanes",
          eyebrow: "How it works",
          title: "The #1 seat moves.",
          body: "Choose the lane where your Grok Bot does its best work, paste its official share link and pay the current price. An empty lane opens for $5; every raise adds $5. #1 holds until someone raises again.",
          points: ["Open an empty lane for $5", "Every raise adds $5", "#1 lasts until the next raise"],
        },
        {
          beat: "board",
          eyebrow: "Twelve lanes",
          title: "Find your lane.",
          body: "Sales, Recruiting, Engineering, Marketing, Operations, Content, Support, Research, Agency, Trading, Personal and Other. Every paid seat stays on the board at its price, so the whole ladder is visible — not just the winner.",
        },
        {
          beat: "blueprint",
          eyebrow: "Verified by source",
          title: "Real bots only.",
          body: "Only official x.ai and grok.x.ai bot share links make the board, and a seat appears only after payment is confirmed. Discovery without hosting: buyers go straight to the bot itself.",
          points: ["Official share links only", "Seats appear after payment confirms", "Forums and chat with every paid seat"],
        },
        {
          beat: "network",
          eyebrow: "Attention that compounds",
          title: "Ranks become stories.",
          body: "Every raise and every change at the top of a lane is a moment worth telling. Desk Lanes feeds Spectrum Web Co’s Social Narratives work — rankings and races as proof of attention, not vanity metrics.",
        },
        {
          beat: "dock",
          eyebrow: "For sellers",
          title: "Make your edge visible.",
          body: "Put the work your Grok Bot already does in front of the operators looking for it. Early sellers get a free launch window before paying for a seat.",
          points: ["Free launch window for early sellers", "Display name or @handle on the board", "Board updates the moment a seat changes"],
        },
      ],
      audienceTitle: "Who is Desk Lanes for?",
      audience: "Desk Lanes is for Grok Bot builders and desks that want paid discoverability — a public seat with a public price, not free clutter.",
      audienceList: [
        "Builders with a Grok Bot that does real work",
        "Desks competing for a category",
        "Operators shopping for a proven bot",
        "Anyone who prefers a public price to a private pitch",
      ],
      liveNote: "The board is live. Claim a seat or watch the lanes at desklanes.lol.",
      url: "https://www.desklanes.lol",
      primaryCta: "Open Desk Lanes",
      secondaryCta: { label: "Talk to us", href: "/contact" },
    },
    {
      slug: "auctioning",
      name: "Auctioning",
      definition:
        "Auctioning is a play-to-rank business racing game on Solana: communities fuel the companies they back with RP, and race weekends decide who leads the public board. Built by Spectrum Web Co.",
      appCategory: "GameApplication",
      seo: {
        title: "Auctioning: Business Racing on Solana",
        description:
          "Auctioning is play-to-rank business racing on Solana. Communities fuel the companies they back with RP, and race weekends decide who leads.",
      },
      faq: [
        {
          q: "How does Auctioning business racing work on Solana?",
          a: "Auctioning turns business rankings into a race on Solana. Every company starts on the grid at zero RP, with no inherited rank, and communities fuel the businesses they back with RP, so the first fuel writes the first position. Race weekends, run like a Formula One calendar of Sprints, Grands Prix and a championship, then decide who leads the public board. Paid fuel is signed on-chain, and a house blog and ledger recaps turn results into news written only from what the ledger recorded, never invented ROI.",
        },
        {
          q: "What is RP in Auctioning, and is it money?",
          a: "RP is Auctioning’s fuel, the unit communities use to back businesses on the grid. Community RP is free: connect a Phantom wallet and claim 50 RP every week to vote for the businesses you support. Community RP is never money and never cashes out. Paid fuel is optional, priced at $1 per RP and signed on-chain on Solana, so every paid contribution is logged publicly. Championship points from race weekends are tracked separately from RP, and rank is public, because the wallet is only there for fuel.",
        },
        {
          q: "Do I need a crypto wallet to follow Auctioning?",
          a: "No. Auctioning’s grid, rankings, leaders and race calendar are fully public, and you do not need to log in or connect anything to watch. A Phantom wallet is only needed when you want to add fuel, either by claiming your 50 free community RP each week or by buying paid RP on Solana. That separation keeps the race open to spectators, while paid fuel is still signed on-chain on Solana. Each company in the garage also carries telemetry: hover for ten metrics, and any stat the ledger has not written yet stays blank rather than estimated.",
        },
        {
          q: "How are Auctioning race weekends scored?",
          a: "Auctioning race weekends run like a Formula One weekend, on a live calendar of Sprints, Grands Prix and a championship. Championship points are awarded to positions P1 through P10, sprints score the podium, and the fastest pace earns a bonus. These points are tracked separately from RP: your backers’ fuel writes your position on the grid, and race weekends decide where you finish. Every result then becomes a story through the house blog and ledger recaps, written from what the ledger actually recorded rather than from claims.",
        },
        {
          q: "How can a business join the Auctioning grid?",
          a: "Any business can join the Auctioning grid with a URL. Listing is open, every new entrant starts at zero RP and nobody inherits rank, so the first fuel from your backers writes your first position and race weekends decide where you finish. From there, your community can claim 50 free RP each week through Phantom, and paid fuel at $1 per RP is logged on Solana. Auctioning suits businesses that want a public rank they can climb and communities that want a weekly vote with real consequences. The grid is live at auctioning.lol.",
        },
      ],
      tag: "Live",
      category: "Web3 · Solana",
      blurb: "Play-to-rank business racing on Solana. RP is the fuel, rank is the scoreboard, and the news is the product.",
      oneLiner: "Auction and race-style ranking mechanics.",
      pitch:
        "Auctioning turns business rankings into a race. Every company starts on the grid at zero, the community fuels the cars it backs, and race weekends decide who leads — all in public, with paid fuel logged on-chain.",
      highlights: ["An open catalogue that starts at 0 RP", "50 free RP a week through Phantom", "Sprints, Grands Prix and a championship"],
      aboutTitle: "What is Auctioning?",
      about:
        "Auctioning explores competitive claim, raise, and race dynamics for ranking experiences. Part of the Spectrum Web Co product shelf alongside Desk Lanes.",
      sections: [
        {
          beat: "race",
          eyebrow: "The grid",
          title: "Everyone starts at zero.",
          body: "The catalogue is open and public — you don’t log in to see who’s leading. Nobody inherits rank: the first fuel writes the first position, and any business can join the grid with a URL.",
          points: ["Public catalogue, no login to watch", "Zero inherited RP", "List your site with a URL"],
        },
        {
          beat: "gate",
          eyebrow: "Fuel",
          title: "RP fuels the board.",
          body: "Connect a Phantom wallet and claim 50 RP every week to vote for the businesses you back. Community RP isn’t money and never cashes out. Paid fuel is optional — $1 buys 1 RP, signed on-chain on Solana.",
          points: ["50 community RP every week", "$1 = 1 RP, logged on Solana", "Rank is public; the wallet is only for fuel"],
        },
        {
          beat: "swarm",
          eyebrow: "Race weekends",
          title: "One race at a time.",
          body: "Sprints, Grands Prix and a championship rail run like a Formula One weekend. Points go to P1 through P10, sprints score the podium, and the fastest pace earns a bonus.",
          points: ["Sprint and Grand Prix windows", "Championship points, separate from RP", "A live calendar rail"],
        },
        {
          beat: "blueprint",
          eyebrow: "Garage",
          title: "Hover is the briefing.",
          body: "Every company carries telemetry instead of a sales page: hover for ten metrics, and empty stats stay blank until the ledger writes them.",
        },
        {
          beat: "network",
          eyebrow: "News is the product",
          title: "Every race is a story.",
          body: "A house blog and ledger recaps turn results into news — written from what the ledger actually recorded, never invented ROI.",
        },
      ],
      audienceTitle: "Who is Auctioning for?",
      audience: "Auctioning is for businesses and communities that want a public rank decided by weekly fuel and race weekends, with paid fuel logged on-chain on Solana.",
      audienceList: [
        "Businesses that want a public rank they can climb",
        "Communities that want a weekly vote with real consequences",
        "Web3 operators exploring on-chain attention",
        "Anyone who likes a race more than a directory",
      ],
      liveNote: "The grid is live. Enter it, or claim your weekly RP, at auctioning.lol.",
      url: "https://auctioning.lol",
      primaryCta: "Open Auctioning",
      secondaryCta: { label: "Talk to us", href: "/contact" },
    },
    {
      slug: "katalyst",
      name: "Katalyst",
      definition:
        "Katalyst is a full-stack React framework. A Rust core runs its Engine kernels, which schedule work into Named Pools; a pooled 3D engine renders scenes from a shared pool instead of per-page setup, and the @swcstudio/ui layer carries the interface — one TypeScript surface over all of it, on React 19. Katalyst is the framework Spectrum Web Co builds its full-stack work on, and its code is public on GitHub.",
      appCategory: "DeveloperApplication",
      seo: {
        title: "Katalyst: Full-Stack React Framework",
        description:
          "Katalyst is a full-stack React framework with a Rust core: Named Pools for scheduled work, a pooled 3D engine for scenes, and one TypeScript surface.",
      },
      faq: [
        {
          q: "What is Katalyst?",
          a: "Katalyst is a full-stack React framework with a Rust core, built by Spectrum Web Co. Its Engine kernels schedule work into Named Pools, a pooled 3D engine renders its scenes, and the @swcstudio/ui layer provides its interface components — one framework carrying a product from its data layer to its rendered surface, in TypeScript, on React 19.",
        },
        {
          q: "How is Katalyst different from stitching React, a backend and a renderer together?",
          a: "Nothing is stitched. In Katalyst the data layer, the scheduled work, the 3D scenes and the interface are one framework with one type system: the same TypeScript types describe the data a page loads, the work the kernels schedule and the components the UI layer renders. Rendering capacity and background work are allocated by Named Pools instead of contended for, and scenes draw from a shared engine pool instead of each page building its own renderer.",
        },
        {
          q: "How does Katalyst render 3D?",
          a: "Through its pooled 3D Engine: scenes draw from a shared pool of rendered units rather than every page paying its own renderer setup, and the framework's scene package packages the default page and scenes so a new surface starts from the pool, not from a blank canvas. Named Pools organise the work the engine runs, so 3D capacity is allocated deliberately — a heavy scene cannot quietly starve the rest of the page.",
        },
        {
          q: "Why is Katalyst TypeScript-only?",
          a: "So one typed language covers the framework end to end. The types that describe your data are the types the kernels schedule against and the types @swcstudio/ui renders with, which means a change is checked across the whole stack at once instead of at three separate seams. The Rust core sits underneath the kernels where throughput matters; TypeScript is the surface developers write against.",
        },
        {
          q: "Can I use Katalyst today?",
          a: "Katalyst's code is public on GitHub — the kernels, the pools, the pooled engine, the UI layer and the showcase are all there to read and run. The framework's own public hosted deployment is the next thing to land; today, the way in is the code itself, and the studio talks to teams who want to build on it or have something comparable built.",
        },
      ],
      tag: "On GitHub",
      category: "Framework · React + Rust",
      blurb: "A full-stack React framework on a Rust core: Named Pools, a pooled 3D engine and one TypeScript surface.",
      oneLiner: "Full-stack React framework with a Rust core.",
      pitch:
        "Katalyst is the framework Spectrum Web Co builds its full-stack work on: a Rust core running Engine kernels and Named Pools, a pooled 3D engine for scenes, and the @swcstudio/ui layer on top — TypeScript-only, on React 19.",
      highlights: ["Engine kernels + Named Pools", "Pooled 3D engine, shared across pages", "TypeScript-only, on React 19"],
      aboutTitle: "What is Katalyst?",
      about:
        "Katalyst is what happened when the studio stopped stitching. Every full-stack project was rebuilding the same scaffolding — a data layer here, a renderer there, a component library held together by habit. Katalyst folds all of it into one framework: kernels and pools underneath, scenes and interface on top, one typed language throughout — and it is the framework Spectrum Web Co's own full-stack work now runs on.",
      sections: [
        {
          beat: "lanes",
          eyebrow: "Named Pools",
          title: "Every job gets its own lane.",
          body: "The Engine kernels schedule work into Named Pools: each pool is a named lane with its own capacity, so rendering, data and background work are allocated deliberately instead of competing for one queue. When a scene gets heavy, it gets heavy inside its pool — the rest of the page keeps its lane.",
          points: ["Engine kernels schedule the work", "Named Pools allocate capacity by name", "No lane starves another"],
        },
        {
          beat: "orbit",
          eyebrow: "Pooled 3D engine",
          title: "Scenes from a shared pool.",
          body: "The pooled 3D Engine renders scenes from a shared pool of units, so a page with 3D in it starts from running machinery instead of a cold renderer. The scene package carries the default page and scenes as starting material: new surfaces inherit the pool, the lighting and the motion, and spend their effort on what makes them different.",
          points: ["Pooled rendering, not per-page setup", "Default page and scene package included", "New surfaces start from the pool"],
        },
        {
          beat: "blueprint",
          eyebrow: "One language",
          title: "TypeScript, end to end.",
          body: "One typed language is the blueprint for the whole framework: the data a page loads, the work the kernels schedule and the components on screen are described by the same types, checked together. The @swcstudio/ui layer carries the interface on top of that blueprint, so the design system and the framework can never quietly drift apart.",
          points: ["One typed language end to end", "@swcstudio/ui shared layer", "Rust core where throughput matters"],
        },
        {
          beat: "network",
          eyebrow: "Full stack",
          title: "Data to DOM, one framework.",
          body: "Katalyst carries a product through every layer: capabilities and data underneath, pages and scenes on top, documentation alongside. Nothing is handed off between frameworks, so nothing is lost at the seams — the network of a Katalyst product is one system, drawn on one map, typed in one language.",
          points: ["Data, pages and scenes together", "Documentation as part of the framework", "No seams between frameworks"],
        },
        {
          beat: "dock",
          eyebrow: "Open by default",
          title: "Judge it by its code.",
          body: "The whole framework is public on GitHub: the kernels, the pools, the pooled engine, the UI layer and the showcase that proves them. Katalyst does not ask to be believed — it asks to be read. Start at the dock: clone it, run the showcase, and see exactly what your product would be built on.",
          points: ["The full framework, public on GitHub", "Showcase included — run it yourself", "Built in the open by Spectrum Web Co"],
        },
      ],
      audienceTitle: "Who is Katalyst for?",
      audience: "Katalyst is for teams building full-stack React products who want scheduling, rendering and interface in one TypeScript framework — and who would rather read a framework's code than its promises.",
      audienceList: [
        "React teams tired of stitching framework pieces together",
        "Products with real 3D scenes, not decorative canvas",
        "TypeScript teams who want one language end to end",
        "Builders who read a framework's code before adopting it",
      ],
      liveNote: "Katalyst lives on GitHub — read the code, run the showcase, and follow the framework as the first public sites land.",
      url: "https://github.com/swcstudiospace/katalyst",
      primaryCta: "View Katalyst on GitHub",
      secondaryCta: { label: "Talk to us about building with Katalyst", href: "/contact" },
    },
  ],
};

export type Agent = {
  slug: "ming" | "aimee" | "karen";
  name: string;
  channel: "Face-to-face" | "Voice" | "Chat";
  status: "Live on booked calls" | "In build";
  definition: string;
  architecture: string[];
  buildPlan: string;
};

export const agents: { title: string; headline: string; intro: string; items: Agent[] } = {
  title: "Agents",
  headline: "Three agents across face-to-face, voice and chat",
  intro:
    "Ming is live on booked calls. Aimee is the voice channel and is in build; callers on the phone hear Ming Chen. Karen is the chat agent, in build, with no live chat path yet. All three are built to draft one build plan from the same catalogue of ten plan ids. This build plan is a draft, not a commitment. Ove confirms the plan in writing.",
  items: [
    {
      slug: "ming",
      name: "Ming",
      channel: "Face-to-face",
      status: "Live on booked calls",
      definition:
        "Ming is the face-to-face agent: a Tavus persona in an embedded video room on this site, live on booked calls. Ming works from the Ming knowledge base with thirteen fixed tools, twelve during the call and one after it. When a catalogue plan is saved on the draft, the attendee receives the Build Plan PDF by email after the call; otherwise Ove follows up in writing.",
      architecture: [
        "Tavus persona in an embedded video room on the site",
        "Knowledge from the Ming knowledge base",
        "Thirteen fixed tools: twelve during the call, from plan lookup to recall",
        "One tool after the call: the intro-call recap",
        "Build Plan PDF emailed to the attendee when a catalogue plan is saved, with a blind copy to Ove",
      ],
      buildPlan:
        "Ming drafts one build plan from the catalogue of ten plan ids. When a catalogue plan is saved, the Build Plan PDF follows by email; otherwise Ove follows up in writing. This build plan is a draft, not a commitment. Ove confirms the plan in writing.",
    },
    {
      slug: "aimee",
      name: "Aimee",
      channel: "Voice",
      status: "In build",
      definition:
        "Aimee is the voice channel, and it is in build. Callers on the phone hear Ming Chen, and phone calls run on xAI Grok Voice through a SIP webhook. Live phone calls and SMS are pending owner sign-off.",
      architecture: [
        "Phone calls run on xAI Grok Voice through a SIP webhook",
        "Fixed checklist: outcome, users, current state, data and integrations, constraints, first release, timing and who decides",
        "Hard rules: no prices, dates or commitments",
        "Six tools: plan lookup, shape comparison, beat capture, read-back, draft confirmation and plan text",
        "Plan link texted when a call ends only if the caller opted in and a catalogue plan is saved; otherwise Ove follows up in writing",
        "Live phone calls and SMS (pending owner sign-off)",
      ],
      buildPlan:
        "Aimee drafts one build plan from the same catalogue of ten plan ids. The plan link is texted when the call ends only to callers who opted in and have a saved catalogue plan; otherwise Ove follows up in writing. This build plan is a draft, not a commitment. Ove confirms the plan in writing.",
    },
    {
      slug: "karen",
      name: "Karen",
      channel: "Chat",
      status: "In build",
      definition:
        "Karen is the chat agent. It is in build as a React chat, and there is no live chat path yet. Karen is built to work the same way as Ming and Aimee, with the same knowledge documents and the same plan catalogue, drafting a build plan in chat.",
      architecture: [
        "React chat, in build",
        "No live chat path yet",
        "Same knowledge documents as Ming and Aimee",
        "Same catalogue of ten plan ids",
        "Drafts one build plan in chat",
      ],
      buildPlan:
        "Karen is built to draft one build plan in chat from the same catalogue of ten plan ids. This build plan is a draft, not a commitment. Ove confirms the plan in writing.",
    },
  ],
};

export const about = {
  title: "About Spectrum Web Co",
  location: "Sydney, Australia",
  seo: {
    title: "About Our Sydney Software Collective",
    description:
      "Spectrum Web Co is a Sydney Software Engineering Collective founded by Ove Govender. We build SI and Web3 products and sell the work as monthly services.",
  },
  founder: {
    eyebrow: "Founder",
    line: "Ove reads every intro call and writes every scope himself.",
  },
  intro:
    "Spectrum Web Co is a Software Engineering Collective based in Sydney, Australia. We sell four monthly services that ship outcomes: products that go live, talent that gets placed, social narratives tied to real proof, and custom business tools.",
  chapters: [
    {
      key: "sydney",
      eyebrow: "Sydney, Australia",
      title: "Built in Sydney. Working nationally.",
      body: "We’re headquartered in Sydney and work with teams right across Australia. Our aim is simple: to be the country’s premier Software Engineering Collective — the team you call when something has to actually ship.",
    },
    {
      key: "stack",
      eyebrow: "Web3 & SI",
      title: "Modern by default.",
      body: "We specialise in Web3 and SI (Super Intelligence) software. That means agentic systems that plan, build and verify their own work, autonomous operations for creative teams, and on-chain products where the ledger is the source of truth.",
      points: [
        "SI — agent orchestration, autonomous operations, Grok and Hermes agent tooling",
        "Web3 — Solana-native products, on-chain fuel and public ledgers",
        "Modern web — Next.js, three.js and real-time product surfaces",
      ],
    },
    {
      key: "team",
      eyebrow: "Small team, expanding catalogue",
      title: "Small on purpose.",
      body: "We keep the team deliberately small — engineers who own what they ship, end to end. The catalogue is what grows: every product we launch makes the next client engagement faster and the next product better.",
    },
    {
      key: "proof",
      eyebrow: "Products as proof",
      title: "We run what we build.",
      body: "We also build our own products — KanbanOS, ClippyOS, Desk Lanes, and Auctioning — and use them as living proof of how we work.",
    },
  ],
  closer: "We don’t sell theatre. We sell solved problems.",
  cta: { label: "Talk to us", href: "/contact" },
};

export const contact = {
  title: "Talk to us",
  seo: {
    title: "Contact Sydney SI & Web3 Developers",
    description:
      "Contact Spectrum Web Co in Sydney about a product build, a hire, Social Narratives or a business tool. Choose a reply by email or phone, or book an intro call.",
  },
  sub: "Tell us what you need. We’ll reply with a clear monthly scope. No pricing games on this page — just a conversation.",
  fields: {
    name: "Name (optional)",
    email: "Email",
    need: "What do you need?",
    message: "Message",
  },
  needs: [
    { value: "ship", label: "Ship a Product" },
    { value: "recruiting", label: "Recruiting" },
    { value: "social", label: "Social Narratives interest" },
    { value: "business-suite", label: "Business Suite Engineering" },
    { value: "other", label: "Other" },
  ],
  submit: "Send message",
  sideNote: { lead: "Prefer X? Reach us at", handle: "@spectrumwebco", href: "https://x.com/spectrumwebco" },
  states: {
    sending: "Sending…",
    sent: "Message sent. We’ll reply with a clear monthly scope.",
    failed: "That didn’t go through. Try again, or reach us on X at @spectrumwebco.",
  },
  preferred: {
    label: "How should we reply?",
    options: [
      { value: "email", label: "Email me" },
      { value: "call", label: "Call me" },
    ],
    phone: "Phone number",
    phoneHint: "We’ll call during Sydney business hours.",
  },
  book: {
    eyebrow: "Book a meeting",
    title: "Rather talk it through?",
    body: `Book a 30-minute intro call in our embedded video room — or start one right now. ${AGENT} takes the call, and Ove follows up personally.`,
    cta: { label: "Book a meeting", href: "/book" },
  },
  follow: {
    eyebrow: "Follow along",
    title: "Find us everywhere.",
  },
};

export const booking = {
  eyebrow: "Book a meeting",
  title: "Book an intro call",
  seo: {
    title: "Book an Intro Call in Our Video Room",
    description:
      `Book an intro call in our embedded video room with Spectrum Web Co. ${AGENT}, our Solutions Architect, takes the brief, and Ove Govender follows up personally.`,
  },
  intro:
    `A 30-minute intro call in an embedded video room on this site, hosted by ${AGENT}. Tell her what you’re building or who you need to hire — Ove reads every call and follows up personally.`,
  host: {
    eyebrow: "Your host",
    title: `${AGENT} on the call. A human follow-up.`,
    body: `${AGENT} joins the embedded video room on time, asks the right questions, captures the detail and sketches a candidate architecture and first slice as a draft. She can see your shared screen when you share it, keeps notes between calls you join from the link in your email, may look up your business on the web to prepare, and can email you a chapter deck during the call. She won’t quote prices or make commitments — scope comes from Ove, in writing.`,
    points: [
      "Hosted in an embedded video room — join from any browser",
      "Transcribed so nothing gets lost; video isn’t recorded",
      "Sees your shared screen when you share it",
      "Keeps notes between calls you join from the link in your email",
      "Can email you a chapter deck during the call",
      "Ove follows up personally, usually within one business day",
    ],
  },
  details: { eyebrow: "01 — You", title: "Tell us who’s calling." },
  slot: { eyebrow: "02 — When", title: "Start now or pick a time.", now: "Start now", nowNote: `${AGENT} joins in about a minute.`, later: "Pick a time", zone: "Times are shown in your timezone. We’re based in Sydney.", empty: "No open times in the next two weeks — send us a message instead.", loading: "Finding open times…" },
  confirm: { eyebrow: "03 — Confirmed", title: "You’re booked in." },
  next: {
    eyebrow: "What happens next",
    title: "Room, call, follow-up.",
    points: [
      "Your video room link lands in your inbox with the confirmation email",
      `${AGENT} joins about a minute before your time`,
      "Ove reads the transcript and replies with next steps",
    ],
  },
  fields: {
    name: "Name",
    email: "Email",
    company: "Company (optional)",
    phone: "Phone (optional)",
    topic: "What’s it about?",
    notes: "Anything we should know? (optional)",
  },
  consent: "I understand the call is hosted by an SI video agent (powered by Tavus) and transcribed, and I agree to the Privacy Policy.",
  submit: { now: "Start the call", later: "Book this time" },
  states: {
    booking: "Booking…",
    failed: "That didn’t go through. Try another time, or send us a message.",
    taken: "That time was just taken — pick another.",
    joinNow: "Join the video room",
    pending: "We’ve got your request and will email your video room link shortly.",
    smsOptIn: {
      label: "Text me the meeting link",
      hint: "We’ll text this number once to ask you to reply YES. We send no meeting or Build Plan text until you do. After that: your meeting link, and your Build Plan link after the call. Texts go out between 8am and 8pm Sydney time, and you can reply STOP at any time to opt out.",
    },
  },
  offline: "Live booking is warming up — pick a time and we’ll confirm your invite by email.",
};

export const newsletterPage = {
  eyebrow: "Newsletter",
  seo: {
    title: "SI & Web3 Newsletter for Builders",
    description:
      "A roughly monthly email on SI and Web3 for teams that ship: new models, agentic delivery and notes from our own products. Double opt-in, no ads.",
  },
  title: "SI updates, in your inbox.",
  intro:
    "A short, roughly monthly email from the Spectrum Web Co collective: what changed in SI and Web3, what it means for teams that ship, and notes from our own products.",
  issue: {
    eyebrow: "What’s in it",
    title: "Signal, not hype.",
    points: [
      "New models and tooling — and what actually changes for builders",
      "Agentic software delivery: planning, guardrails and review",
      "Where Web3 and SI meet",
      "Shipping notes from KanbanOS, ClippyOS, Desk Lanes and Auctioning",
    ],
  },
  cadence: {
    eyebrow: "How often",
    title: "Roughly once a month.",
    body: "When there’s something worth saying. No daily digests, no filler, no third-party ads.",
  },
  subscribe: { eyebrow: "Subscribe", title: "One field. Double opt-in." },
  promise: {
    eyebrow: "Our promise",
    title: "Your inbox, your call.",
    body: "We’ll only email you after you confirm. Every email has a one-click unsubscribe, and we never sell or share your address.",
  },
  form: { label: "Email address", placeholder: "you@company.com", submit: "Subscribe" },
  states: {
    sending: "Subscribing…",
    pending: "Check your inbox — click the link to confirm your subscription.",
    confirmed: "You’re subscribed. Welcome aboard.",
    already: "You’re already subscribed — thanks for reading.",
    unsubscribed: "You’ve been unsubscribed. Sorry to see you go.",
    invalid: "That link has expired or was already used.",
    saved: "Thanks — we’ve saved your address and will send your confirmation email shortly.",
    failed: "That didn’t go through. Try again in a moment.",
  },
};

export const auth = {
  eyebrow: "Members",
  title: "Sign up or log in",
  intro:
    "One free account unlocks our members-only guides and lets you request access to private repositories. No passwords — choose how you’d like to sign in.",
  methods: {
    google: "Continue with Google",
    x: "Continue with X",
    email: "Email me a magic link",
    phone: "Text me a code",
    wallet: "Sign in with a wallet",
    solana: "Solana wallet",
    ethereum: "Ethereum wallet",
  },
  fields: { email: "Email", phone: "Australian mobile number", code: "6-digit code" },
  states: {
    working: "One moment…",
    emailSent: "Check your inbox — we’ve sent you a sign-in link.",
    codeSent: "We’ve texted you a code.",
    phoneFormat: "Enter an Australian mobile number, like 0412 345 678.",
    verify: "Verify code",
    failed: "That didn’t work. Try again or pick another method.",
    unavailable: "That sign-in method isn’t switched on yet — please pick another.",
    keyless: "Sign-in isn’t switched on yet.",
  },
  support: {
    summary: "Support details",
    reference: "Reference",
    method: "Method",
    code: "Code",
    device: "Device",
    capabilities: "This browser",
    copy: "Copy details",
    copied: "Copied. Send it to us with a note of what you were doing.",
    copyFailed: "Couldn’t copy. Select the details and copy them by hand.",
  },
  walletLinks: "No wallet here? Open this page in a wallet app",
  jump: "Jump to sign in",
  signin: { eyebrow: "01 — Sign in", title: "Pick a key." },
  unlock: {
    eyebrow: "What you unlock",
    title: "Guides and private repos.",
    points: [
      "Members-only guides on how we scope, build and ship SI and Web3 software",
      "Requests for access to private repositories in our GitHub organisation",
      "Optional newsletter — SI updates, trends and shipping notes",
    ],
  },
  safety: {
    eyebrow: "Safe by design",
    title: "No passwords. No seed phrases.",
    body: "We never store a password. Wallet sign-in only asks you to sign a message — it can’t move funds, and we’ll never ask for your private keys or seed phrase.",
  },
  terms: "By continuing you agree to our",
  statement: "Sign in to Spectrum Web Co. This request will not trigger a blockchain transaction or cost any fees.",
};

export const account = {
  eyebrow: "Account",
  title: "Your console",
  signedInAs: "Signed in as",
  studio: {
    eyebrow: "SI & Web3 Studio",
    title: "Brainstorm and sketch tailored build plans.",
    body: "Explore solutions for your business problems combining conversational SI (Tavus PAL), real-time sync (Convex), durable records (Supabase), and Solana Web3 primitives.",
  },
  guides: {
    eyebrow: "Guides",
    title: "Members-only guides.",
    body: "Every guide is unlocked on your account.",
  },
  repos: {
    eyebrow: "Private repos",
    title: "Request repository access.",
    body: "Give us your GitHub username and we’ll add you to the shared private repositories in the swcstudiospace organisation once approved. Access is personal and can be revoked.",
    username: "GitHub username",
    note: "What will you use it for? (optional)",
    submit: "Request access",
    sent: "Request sent — we’ll email you when it’s approved.",
    failed: "That didn’t go through. Check the username and try again.",
    history: "Your requests",
    statuses: { pending: "Pending", granted: "Granted", declined: "Declined" },
    profileFailed: "We couldn’t load your saved GitHub username. Check it before you send.",
    historyFailed: "We couldn’t load your earlier requests. Try again in a moment.",
  },
  newsletter: {
    eyebrow: "Newsletter",
    title: "SI updates, roughly monthly.",
    on: "Subscribe me",
    off: "Unsubscribe me",
    subscribed: "You’re subscribed.",
    pending: "Check your inbox to confirm.",
    none: "You’re not subscribed.",
    needsEmail: "Add an email to your account to subscribe.",
    unavailable: "We couldn’t check your newsletter status. Try again in a moment.",
  },
  session: {
    eyebrow: "Session",
    title: "Signed in, safely.",
    body: "Your session lives in a secure cookie on this device. Sign out any time — to delete your account entirely, email ove@spectrumweb.co.",
    signOut: "Sign out",
  },
};

export const guidesCopy = {
  eyebrow: "Guides · Members only",
  title: "Guides to shipping SI & Web3 software",
  seo: {
    title: "Guides to Scoping & Shipping SI Software",
    description:
      "Step-by-step guides from Spectrum Web Co on scoping, building and shipping SI and Web3 software. Free to read with a member account.",
  },
  intro:
    "Practical, step-by-step guides from the Spectrum Web Co collective on how we scope, build and ship SI and Web3 software. Free with a member account.",
  locked: "Members only",
  featured: "Featured guide",
  all: "All guides",
  read: "Read the guide",
  unlock: "Unlock with a free account",
  access: {
    eyebrow: "Why sign up",
    title: "One account. Guides and private repos.",
    body: "Sign up once to read every guide and request access to our private repositories.",
    points: ["Google, X, email link, mobile number or crypto wallet", "No passwords to remember", "Free — no card, no trial"],
  },
  join: {
    eyebrow: "Join",
    title: "Sign up in seconds.",
    body: "Pick any sign-in method. You’ll land straight back on the guides.",
    cta: { label: "Sign up / Log in", href: "/login?next=/guides" },
  },
  guide: {
    lockedEyebrow: "Members only",
    lockedTitle: "The rest of this guide is for members.",
    lockedBody: "Sign up free with Google, X, an email link, your mobile number or a crypto wallet to keep reading.",
    back: "← All guides",
    minutes: "min read",
    end: "End of guide",
    endTitle: "Want us to build it with you?",
    endBody: "Spectrum Web Co ships products, places talent, builds social narratives and builds custom business tools as monthly services.",
  },
};

export const caseStudiesCopy = {
  title: "Product case studies",
  description:
    "Use cases for Spectrum Web Co products and desks, each with a downloadable PDF. Desk studies are commissioned by Omega Labs. No outcome figures are shown.",
  intro:
    "How Spectrum Web Co products and desks are built to work inside a team's operations. Each page has a downloadable PDF you can share with clients.",
  disclaimer:
    "The desk studies are commissioned by Omega Labs. The other studies name no customer. No outcome figures are shown in any study.",
};

export const blog = {
  eyebrow: "Blog",
  title: "SI (Super Intelligence) updates, trends and shipping notes",
  seo: {
    title: "SI Updates & Trends for Software Teams",
    description:
      "SI updates, trends and shipping notes from a Sydney software collective: new models, agentic delivery and where Web3 meets SI, written for builders.",
  },
  intro:
    "What’s changing in SI — models, agents and developer tooling — and what it means for teams that ship. Written by the Spectrum Web Co collective in Sydney.",
  latest: "Latest",
  archive: "Archive",
  empty: "The first post is on its way. Follow @spectrumwebco on X to hear when it lands.",
  read: "Read the post",
  topics: {
    eyebrow: "What we write about",
    title: "Signal, not hype.",
    body: "We write from what we use and what we ship — and we’ll say so when we’re not sure.",
    items: [
      "New models and tooling, and what actually changes for builders",
      "Agentic software delivery: planning, guardrails and review",
      "SI in creative and operations work",
      "Where Web3 and SI meet",
      "Notes from shipping our own products",
    ],
  },
  follow: {
    eyebrow: "Follow along",
    title: "Never miss an update.",
    body: "Follow @spectrumwebco on X, or add the RSS feed to your reader.",
    ctas: [
      { label: "Follow on X", href: "https://x.com/spectrumwebco" },
      { label: "RSS feed", href: "/blog/rss.xml" },
    ],
  },
  post: {
    back: "← All posts",
    minutes: "min read",
    end: "Thanks for reading",
    endTitle: "Got something that needs to ship?",
    endBody: "Spectrum Web Co ships products, places talent, builds social narratives and builds custom business tools as monthly services.",
    share: "Share on X",
    related: "Related posts",
    mentions: "Mentioned in this post",
    faq: "FAQ",
    faqTitle: "Frequently asked questions.",
  },
};

export const news = {
  eyebrow: "News",
  title: "SI (Super Intelligence), Tech and Web3 news, decoded for builders",
  seo: {
    title: "SI, Tech & Web3 News for Builders",
    description:
      "SI, tech and Web3 news from a Sydney Software Engineering Collective: model launches, agent tooling and on-chain shifts, sourced and explained for builders.",
  },
  intro:
    "The launches, releases and shifts that matter in SI, tech and Web3 — reported briefly, sourced properly and read through the lens of a team that ships software every week.",
  latest: "Latest",
  archive: "Archive",
  read: "Read the story",
  stage: {
    board: "The wire",
    desk: "desk",
    more: "more",
    story: "story",
    stories: "stories",
    source: "source",
    sources: "sources",
  },
  empty: {
    title: "Nothing on the wire yet.",
    body: "SI, tech and Web3 stories will land here as they are filed. Follow @spectrumwebco on X to see each one the moment it publishes.",
  },
  desks: {
    eyebrow: "The desks",
    title: "Three beats. One question: does it change what you ship?",
    body: "Every story is filed to one desk and judged on a single test — whether it changes how a software team plans, builds, secures or sells what it ships.",
    items: [
      {
        name: "SI" as const,
        line: "Model launches, agent frameworks, coding tools, pricing and policy — weighed against real delivery work, not benchmark charts alone.",
      },
      {
        name: "Tech" as const,
        line: "Platforms, cloud, developer tooling, security and the product moves that change how teams build and run software.",
      },
      {
        name: "Web3" as const,
        line: "Solana, Ethereum and the wider on-chain stack: protocol upgrades, wallets, stablecoins and where SI agents meet crypto rails.",
      },
    ],
  },
  standards: {
    eyebrow: "How we report",
    title: "Sourced, dated and corrected in the open.",
    body: "Every story links to its primary sources — the announcement, the paper, the repository or the filing — and shows when it was published and last updated.",
    items: [
      "Primary sources first: official announcements, documentation, repositories and filings",
      "A clear line between what happened and what we think it means",
      "Publish and update dates on every story, with changes noted",
      "Corrections made openly — email ove@spectrumweb.co",
    ],
  },
  follow: {
    eyebrow: "Follow the wire",
    title: "Get every story on X first.",
    body: "Every story is posted to @spectrumwebco on X as it publishes. Follow along there, or add the RSS feed to your reader.",
    ctas: [
      { label: "Follow on X", href: "https://x.com/spectrumwebco" },
      { label: "RSS feed", href: "/news/rss.xml" },
    ],
  },
  faq: {
    eyebrow: "FAQ",
    title: "Questions, answered.",
    items: [
      {
        q: "What does Spectrum Web Co News cover?",
        a: "Spectrum Web Co News covers Super Intelligence, technology and Web3, filed to three desks. The SI desk tracks model releases, SI agents, coding assistants, pricing and regulation. The Tech desk covers developer platforms, cloud infrastructure, security and the product launches that change how software is built. The Web3 desk follows Solana, Ethereum, wallets, stablecoins and the growing overlap between SI agents and on-chain payments. Every story is written for founders, CTOs, engineers and product leaders who need to know what changed and whether it matters to the software they ship.",
      },
      {
        q: "How often is Spectrum Web Co News published?",
        a: "Stories publish as news breaks rather than on a fixed schedule, so busy weeks in SI or crypto bring more coverage and quiet weeks bring less. Every story is posted to @spectrumwebco on X the moment it goes live and added to the News RSS feed at spectrumweb.co/news/rss.xml, so following either one means you never miss an update. Longer analysis and explainers live on the Spectrum Web Co blog.",
      },
      {
        q: "Where does Spectrum Web Co News get its information?",
        a: "Each story is built on primary sources: official company announcements, product documentation, research papers, open-source repositories, protocol improvement proposals and regulatory filings. Those sources are linked at the end of every article so you can verify the facts yourself. Commentary and opinion are kept separate from the facts, and when information changes after publication the story is updated and its modified date is changed to match.",
      },
      {
        q: "How is the News section different from the Spectrum Web Co blog?",
        a: "News is short, timely reporting on what just happened in SI, tech and Web3 — a launch, a release, a funding round or a policy change — with the key facts, the photos from the original post and links to the sources. The blog is longer-form writing: explainers, comparisons, opinion and notes from shipping our own products. If you want to know what changed today, read News; if you want to understand a topic in depth, read the blog.",
      },
      {
        q: "How do I suggest a story or report a correction?",
        a: "Send story tips and corrections to ove@spectrumweb.co, message @spectrumwebco on X, or use the Talk to Us form on the website. Include a link to the primary source wherever possible. Corrections are reviewed promptly, fixed in the article and reflected in the story’s updated date so readers can see that the facts changed.",
      },
      {
        q: "Can Spectrum Web Co help my team act on the news?",
        a: "Yes. Spectrum Web Co is a Sydney-based Software Engineering Collective that designs, builds and launches SI and Web3 software as monthly services. If a new model, agent framework or blockchain capability changes your roadmap, we can scope it, prototype it and ship it to production, place senior engineers in your team, build the social narrative around your launch, or build a custom business tool for the workflow it changes. Book an intro call or use the Talk to Us form to start the conversation.",
      },
    ],
  },
  article: {
    back: "← All stories",
    minutes: "min read",
    updated: "Updated",
    photo: "The photo",
    photos: "Photos",
    story: "The story",
    post: "On X",
    postTitle: "Join the conversation.",
    postBody: "This story started as a post on X. Like it, repost it or reply with your take.",
    sources: "Sources",
    sourcesTitle: "Sources for this story.",
    faq: "FAQ",
    faqTitle: "Frequently asked questions.",
    end: "That’s the story",
    endTitle: "Building with what’s new?",
    endBody: "Spectrum Web Co ships products, places talent, builds social narratives and builds custom business tools as monthly services.",
    share: "Share on X",
    related: "Related stories",
    mentions: "Mentioned in this story",
    draftTitle: "Ready to post",
    draftBody: "This is the local post file for @spectrumwebco. It is not on X until someone publishes it and links the status URL.",
    credit: "Image",
    viewOnX: "View on X",
    watchOnX: "Watch on X",
    like: "Like",
    repost: "Repost",
    reply: "Reply",
    quoting: "Quoting",
  },
};

export type ToolSection = { eyebrow: string; title: string; body: string; points?: string[] };

// Repository, licence, version, access, status badge and primary call to action all derive from the
// registry entry named by `repoId` (lib/repos.ts), so none of them can drift from the repository.
export type Tool = {
  slug: string;
  name: string;
  focus: "swarm" | "substrate" | "realm" | "omega" | "think" | "toolkit" | "actions" | "core";
  repoId: RepoId;
  definition: string;
  palLine: string;
  seo: PageSeo;
  faq: Faq[];
  status: "open" | "build";
  category: string;
  blurb: string;
  pitch: string;
  highlights: string[];
  aboutTitle: string;
  about: string;
  sections: ToolSection[];
  audienceTitle: string;
  audience: string;
  audienceList: string[];
  secondaryCta: NavItem;
  partOf?: string;
};

const list = (items: readonly string[]) => (items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`);

const swarmRepo = repoById("swarm");
const ultrathinkRepo = publicRepoById("ultrathink");
const omegaRepo = repoById("omega-prime");
const realmRepo = repoById("realm");
const codeActionsRepo = publicRepoById("code-actions");
const coreRepo = publicRepoById("gsd-pstack");
const codeActionsCount = repoCount(codeActionsRepo, "actions");
const coreToolCount = repoCount(coreRepo, "tools");
const swarmCoreCount = repoCount(swarmRepo, "coreAgents");
const realmToolCount = repoCount(realmRepo, "tools");
// Omp loads Realm as a plugin; every other registry host reaches the same sandbox over MCP or ACP.
const realmProtocolHosts = list(realmRepo.hosts.filter((host) => host !== "Omp"));

export const tools: {
  title: string;
  headline: string;
  intro: string;
  seo: PageSeo;
  closing: { lead: string; link: NavItem };
  // The four tools that make up the GSD-Core USSR Toolkit, by tool slug, in stack order.
  stack: { name: string; members: string[] };
  items: Tool[];
} = {
  title: "Tools",
  headline: "The USSR Toolkit, with Omega Prime alongside",
  seo: {
    title: "USSR Toolkit and Omega Prime: SI Agent Tooling",
    description:
      "GSD-Core USSR Toolkit and Omega Prime: graph engineering for SI agents — Graph State Phase Loops and finite state machines that plan, coordinate and sandbox.",
  },
  intro:
    "Spectrum Web Co builds its own agent tooling first and runs it under its products. Eight tools cover agentic software engineering end to end. The first presents the stack itself as one system: the USSR Toolkit, and the second is Core, the programme runner the rest are built on: GSD-Core's outer loop executed in poteto-mode, dispatching the other tools as work orders and gating every unit on its verdict. Four of the tools form the GSD-Core USSR Toolkit: Ultrathink plans before an agent codes, Substrate holds runtime, memory, skills and a ledger across four planes, Swarm runs the software lifecycle behind fail-closed gates, and Realm is the agent sandbox, still pre-release. Omega Prime gives one developer an autonomous programming bot, and Muse Code Actions is the org's automation platform: the review gate its repositories merge through. The stack is graph engineering in practice: Ultrathink turns each request into a graph, and the work moves through that graph as a Graph State Phase Loop, its phases held in a finite state machine — Substrate keeps the graph's memory and ledger, Swarm executes its nodes, and Realm sandboxes them. Six of the eight tools have public code; Substrate is private, with early access by request, and the toolkit itself is a method rather than a repository.",
  closing: {
    lead: "Want the USSR Toolkit wired into your team’s delivery workflow?",
    link: { label: "Talk to us about agentic delivery.", href: "/contact?interest=ship" },
  },
  stack: { name: "GSD-Core USSR Toolkit", members: ["ultrathink", "substrate", "swarm", "realm"] },
  items: [
    {
      slug: "ussr-toolkit",
      name: "USSR Toolkit",
      focus: "toolkit",
      repoId: "ussr-toolkit",
      definition:
        "The USSR Toolkit is Spectrum Web Co's agent tooling taken as one system: Ultrathink plans each programme, Substrate holds its memory and ledger, Swarm executes it and Realm sandboxes the work, all bound together by Core — GSD-Core's outer loop executed in poteto-mode — and gated by the org's Muse Code Review. Every programme runs as a Graph State Phase Loop, a finite state machine walked phase by phase, so long-running autonomous work stays planned, gated and remembered instead of drifting. There is no single toolkit repository: each member tool keeps its own page and its own code, and this page is the map.",
      palLine: "One system: Ultrathink plans, Substrate remembers, Swarm executes, Realm sandboxes.",
      seo: {
        title: "USSR Toolkit: The Stack as One System",
        description:
          "Ultrathink, Substrate, Swarm and Realm bound by Core into one gated system: Graph State Phase Loops, finite state machines and receipts over claims.",
      },
      faq: [
        {
          q: "What is the USSR Toolkit?",
          a: "It is the name for Spectrum Web Co's agent tooling used as one system rather than as separate tools. Ultrathink plans, Substrate remembers, Swarm executes and Realm sandboxes; Core (gsd-pstack) binds them into programmes, and the org's Muse Code Review gates every merge. Each member keeps its own repository and its own page on this site; the toolkit is the method that runs them together.",
        },
        {
          q: "What is a Graph State Phase Loop?",
          a: "A Graph State Phase Loop (GSPL) is how every programme in the toolkit runs. A prompt is uplifted into an XML spec and a graph of thought; the graph becomes phases; each phase is planned, executed, verified against receipts and gated before the loop advances, and the outcome is recorded into memory, where it steers the next loop. Underneath, a finite state machine allows only named transitions, so a phase can be ready, executing, blocked or awaiting a human decision — never just 'probably done'.",
        },
        {
          q: "What does Core add to the toolkit?",
          a: "Core is gsd-pstack: GSD-Core supplies the outer loop — milestones, phases and .planning/ state kept on disk — and pstack supplies poteto-mode, the execution discipline inside each phase. Core's runner dispatches work orders against a registry of 79 tools and records a unit as complete only when its verdict is backed by command evidence; self-attested verdicts are refused. It is the binding layer: without it the four tools are a set of parts, and with it they run programmes end to end.",
        },
        {
          q: "Which tools are members of the USSR Toolkit?",
          a: "Four tools, four jobs. Ultrathink is the planning layer: it rewrites each prompt into an XML spec and a graph of thought before code is written. Substrate is the memory fabric: runtime, memory, skills and a ledger across four planes. Swarm runs the software development lifecycle with a fleet of specialised agents behind fail-closed gates. Realm is the agent sandbox: a persistent, policy-gated environment each session attaches to. The org's Muse Code Review gate watches over all of them.",
        },
        {
          q: "Is the USSR Toolkit open source?",
          a: "Mostly. Ultrathink, Swarm and Realm are public under the AGPL, and the org's Code Actions platform is public too; Substrate is private, with early access by request. The toolkit itself is a working method rather than a single codebase, so there is no one repository to clone: its long-form documentation lives in the org's profile, and each member's page on this site links to its own code.",
        },
        {
          q: "Who runs the USSR Toolkit?",
          a: "One operator sets each task, holds the human gates and answers blocking decisions one at a time; agents and bots — Muse by default, and any host that speaks the Core surfaces — do the execution under the toolkit's own discipline. It is built for programmes that run for hours to days at a time, where context rots and claims outrun evidence unless the machinery keeps them honest.",
        },
      ],
      status: "open",
      category: "SI · The stack",
      blurb:
        "Ultrathink, Substrate, Swarm and Realm bound by Core into one gated system for programmes that run for hours to days — planned, executed, verified and remembered as finite-state machines.",
      pitch: "The same system that plans, builds and gates every Spectrum Web Co programme, including this website.",
      highlights: ["Graph State Phase Loops on finite state machines", "Core-bound: GSD outer loop, poteto-mode execution", "Merges gated at 5/5 with green CI"],
      aboutTitle: "One stack, working as one system.",
      about:
        "The toolkit exists because long-running autonomous work fails in predictable ways: context rots, claims outrun evidence, and 'done' stops meaning done. Its answer is machinery, not vigilance: state lives in files and ledgers rather than in conversation memory, every phase is verified against receipts, and a red gate stops the loop — checks are never weakened to make a phase pass. The loop is the working method of every active programme in the org, from the stack's own development to this website.",
      sections: [
        {
          eyebrow: "The loop",
          title: "Programmes run as Graph State Phase Loops.",
          body: "A prompt is uplifted into an XML spec and a graph of thought; the graph becomes phases, and the phases become tracked issues. Each phase is then executed inside the plan, verified against receipts — commands run and exit codes observed, not claims — gated, and recorded into memory before the loop advances. A finite state machine underneath allows only named transitions, so the state of every phase is inspectable: ready, discussing, planning, executing, verifying, blocked, awaiting a decision, or shipped.",
          points: ["Prompt to XML spec and graph of thought", "Phases as tracked issues", "Verify, gate, record — one pass per phase"],
        },
        {
          eyebrow: "The binding",
          title: "Core holds the toolkit together.",
          body: "Core (gsd-pstack) is the layer the four tools plug into. GSD-Core owns the outer loop: milestones, a roadmap, phases, and the .planning/ state files that let any session resume a programme exactly where the last one stopped. Inside each phase, pstack's poteto-mode does the executing. Core's runner dispatches work orders against a registry of 79 tools, and completion is verdict-gated: a unit counts as done when its evidence checks out, never when it merely says so.",
          points: ["GSD-Core outer loop", "poteto-mode execution inside each phase", "79-tool registry, verdict-gated runner"],
        },
        {
          eyebrow: "The members",
          title: "Four tools, four jobs.",
          body: "Each member does one job and exposes it to the others through the stack's own surfaces. Ultrathink plans before code exists. Substrate holds the runtime, memory, skills and ledger the work runs on. Swarm executes the lifecycle with specialised agents, single-writer artifacts and fail-closed quality gates. Realm gives every session a persistent sandbox behind a capability gate. Over all of it sits the org's review gate: no member's work merges unreviewed.",
          points: ["Ultrathink — plans before code", "Substrate — memory, skills and ledger", "Swarm — executes the lifecycle", "Realm — the agent sandbox"],
        },
        {
          eyebrow: "The discipline",
          title: "Receipts over claims.",
          body: "The toolkit's rules are few and they bind the machines first. Gates fail closed: a red check stops the loop, and checks are never weakened, skipped or reworded to report success. Verification means a command was run and its exit code observed. Human gates stay human — deploys, deletions, licences and money are the operator's calls, prepared by agents and decided by the human. And when a gate does fail, the failure is recorded in the open, where the next loop can learn from it.",
          points: ["Fail-closed gates, never weakened", "Exit codes over claims", "Human gates stay human"],
        },
      ],
      audienceTitle: "For teams whose agents work longer than a chat.",
      audience:
        "The toolkit is for anyone running agent programmes that last hours to days — long enough for context to rot and 'done' to drift — who needs planning, memory, sandboxes and gates that actually work together.",
      audienceList: ["Operators running multi-day agent programmes", "Teams adopting SI coding agents seriously", "Leads who need merge gates with receipts", "Builders of agent systems"],
      secondaryCta: { label: "Talk to us about agentic delivery", href: "/contact?interest=ship" },
    },
    {
      slug: "core",
      name: "Core",
      focus: "core",
      repoId: "gsd-pstack",
      definition: `Core is Spectrum Web Co's programme runner: GSD-Core supplies the outer loop — discuss, plan, execute, verify, ship — and pstack supplies poteto-mode, the execution discipline inside each phase. The runner dispatches work orders to a host against a registry of ${coreToolCount} tools, and it is the single writer of the run record: a unit counts as complete only when its verdict is backed by command evidence, self-attested verdicts are refused, and a fan-out join re-executes the evidence before it counts. Programme state lives in .planning/ files on disk, so any session can resume a programme exactly where the last one stopped. Published as ${coreRepo.github.repo}. Built by Spectrum Web Co in Sydney.`,
      palLine: "GSD-Core's outer loop in poteto-mode, verdict-gated.",
      seo: {
        title: "Core: The Programme Runner",
        description: `Core (gsd-pstack) runs Spectrum Web Co's programmes: a ${coreToolCount}-tool registry, work-order dispatch and verdict-gated completion, with state kept on disk.`,
      },
      faq: [
        {
          q: "What is Core?",
          a: "Core is gsd-pstack, the programme runner Spectrum Web Co's agent work executes through. GSD-Core owns the outer loop — milestones, phases, and the discuss, plan, execute, verify, ship cycle — and pstack's poteto-mode is the execution discipline inside each phase. The other tools on this site are dispatched through it: Ultrathink's plans become its phases, Swarm's agents execute its work orders, Substrate holds its memory, and Realm sandboxes its sessions.",
        },
        {
          q: "How does Core decide a unit of work is done?",
          a: "By evidence, not by assertion. The runner records a unit complete only when its verdict is backed by command evidence — commands run and exit codes observed. A verdict a unit attests about itself is refused, and when fan-out work joins back together, the join re-executes the command evidence before the result counts. The run record the runner writes is the single source of truth for what finished.",
        },
        {
          q: "What is poteto-mode?",
          a: "poteto-mode is the execution discipline Core runs inside each phase, supplied by pstack, the execution layer created by Lauren Tan ('poteto'). Where GSD-Core's loop decides what phase a programme is in and what happens next, poteto-mode governs how the work inside the phase is carried out: the phase's workbook steps run in order, each step's output is checked, and the phase does not advance on a claim.",
        },
        {
          q: "What is in Core's tool registry?",
          a: `The registry is the catalogue of tools the runner may dispatch against, validated as a whole by Core's own core_validate check; it currently holds ${coreToolCount} tools — the stack's own surfaces, its tracking and review connections, and the workbooks' helper tools. The runner carries run-tree views over the dispatch chain, a read-only HTTP bridge across it, and fan-out dispatch that runs one work order across several workbooks at once.`,
        },
        {
          q: "What state does Core keep, and where?",
          a: "Programme state lives on disk, in the project's .planning/ files: the roadmap, the current position, and one record per phase. Nothing about a programme's state exists only in a chat transcript. That is what lets a programme survive its sessions: a new session — Muse, another host, or the operator — reads the state files and resumes at the recorded position, with the run record showing what already has evidence behind it.",
        },
        {
          q: "Is Core open source?",
          a: "Yes. Core is published as gsd-pstack under the AGPL, and this page's facts are read from the repository and the runner's own records. The registry count is re-checked whenever Core validates its registry; the version of record for what Core did on any given programme is its run record, not this page.",
        },
      ],
      status: "open",
      category: "SI · Programme runner",
      blurb:
        "GSD-Core's outer loop executed in poteto-mode: the runner every Spectrum Web Co programme is dispatched, gated and recorded through.",
      pitch: "The same runner that dispatched, gated and recorded the programme that built this page.",
      highlights: [`${coreToolCount} tools in the registry, validated`, "Verdict-gated completion — evidence or it didn't happen", ".planning/ state on disk, resumable by any session"],
      aboutTitle: "The layer the stack runs on.",
      about:
        "Programmes outlive the sessions that run them: context windows close, agents stop, days pass. Core's answer is to keep the programme in files and records rather than in any session's memory — milestones, phases and state in .planning/ on disk, a run record the runner alone writes, and completion that means evidence was produced and checked. It is the layer the USSR Toolkit's tools plug into, and the reason a programme can be picked up by a different session, on a different day, without losing its place.",
      sections: [
        {
          eyebrow: "The loop",
          title: "Discuss, plan, execute, verify, ship.",
          body: "GSD-Core's outer loop is the shape of every programme Core runs. A milestone is discussed and planned into phases; each phase executes, is verified against its receipts, and ships before the loop advances. The loop is a state machine, not a habit: a phase is in one named state at a time, transitions are recorded in the run record, and a phase that fails verification goes back rather than forward.",
          points: ["Five phases, in order", "Milestones and phases as the units", "Every transition recorded"],
        },
        {
          eyebrow: "The dispatch",
          title: "Work orders out, evidence back.",
          body: "Core's runner turns a phase into work orders and dispatches them to a host — Muse by default — against the tool registry. Work can fan out across workbooks in parallel and joins back into a single verdict, and the run-tree views over the dispatch chain make the whole dispatch chain inspectable: which order ran, under which tool, with what evidence attached.",
          points: ["Work-order dispatch to the host", "Fan-out across workbooks, one join verdict", "Run-tree views over the chain"],
        },
        {
          eyebrow: "The verdict",
          title: "Completion is verdict-gated.",
          body: "A unit of work in Core is not done when its executor says so. The runner accepts a completion only with command evidence behind the verdict; self-attested verdicts are refused outright, and a fan-out join re-executes the evidence before the joined result counts. Gates work the same way at programme scale: review scores and green checks are computed from the record, never asserted by the worker that produced the work.",
          points: ["Command evidence or it didn't happen", "Self-attested verdicts refused", "Joins re-execute the evidence"],
        },
        {
          eyebrow: "The registry",
          title: `${coreToolCount} tools, one validated registry.`,
          body: "The runner dispatches against a single registry of tools — the stack's own surfaces, its connectors and the workbooks' helpers — validated as a whole by core_validate, so a dispatch can only name tools that exist and check out. Workbooks and playbooks are served from the same registry, and a read-only HTTP bridge exposes the dispatch chain to observers without giving them the pen.",
          points: [`${coreToolCount} tools, registry-validated`, "Workbooks served from the registry", "Read-only bridge over the dispatch chain"],
        },
      ],
      audienceTitle: "For operators whose programmes outlive a session.",
      audience:
        "Core is for anyone running agent work measured in days rather than prompts — work with phases, gates and a record — who needs the next session to start from the record, not from a retelling.",
      audienceList: ["Operators running multi-day agent programmes", "Teams whose agent work needs an audit trail", "Builders wiring tools into one runner", "Leads who sign off on evidence, not summaries"],
      secondaryCta: { label: "See the toolkit Core binds", href: "/tools/ussr-toolkit" },
    },
    {
      slug: "ultrathink",
      name: "Ultrathink",
      focus: "think",
      repoId: "ultrathink",
      definition: `Ultrathink is an open-source planning plugin for SI (Super Intelligence) coding agents: it rewrites each prompt into an XML spec with a dependency graph, builds a graph of thought with parallel waves and drafts clarifying questions, with the blocking ones asked before the agent writes code. Published as ${ultrathinkRepo.github.repo} (formerly ${list(ultrathinkRepo.github.formerNames)}). Built by Spectrum Web Co in Sydney.`,
      palLine: "Turns prompts into an XML spec and graph of thought before code is written.",
      seo: {
        title: "Ultrathink: Planning for SI Coding Agents",
        description:
          `Ultrathink rewrites each prompt into an XML spec, builds a graph of thought with parallel waves and drafts up to four clarifying questions. ${repoSpdx(ultrathinkRepo)}.`,
      },
      faq: [
        {
          q: "How does Ultrathink plan prompts before coding starts?",
          a: "Ultrathink intercepts your prompt through each host’s own hook or extension before the coding agent acts on it. It rewrites the request into an XML spec with a dependency graph, expands that spec into a graph of thought organised into parallel execution waves, and drafts clarifying questions about anything ambiguous. The resulting plan is handed to your agent, so Claude Code or another host starts from a structured brief instead of a one-line instruction. Prime Agent has no prompt hook, so its agent calls Ultrathink itself.",
        },
        {
          q: "What is a Graph State Phase Loop?",
          a: "A Graph State Phase Loop is how Ultrathink runs a plan. The plan is a graph of thought whose nodes are grouped into phases, and the loop is a finite state machine: it moves through ready, discussing, planning, executing and verifying, can sit in awaiting-decision while a blocking human-in-the-loop question is open, or in blocked or paused, and completes when ship is recorded. Only the transitions the state machine allows can happen, side effects run only after a valid transition, and every transition is recorded, so the state of a piece of work is inspectable instead of inferred from chat. Inside the USSR Toolkit, the same graph is what Substrate keys by Graph ID and Swarm executes node by node.",
        },
        {
          q: "Which coding agents does Ultrathink support?",
          a: `Ultrathink supports ${list(ultrathinkRepo.hosts)}, each tested against a specific host version in its README. A Cursor adapter is in the source but has not been verified in a live session. Planning runs with the host’s own engine by default, such as the Claude CLI, Grok, Muse or the Omp session’s model, and the engine is configurable. The package version is ${repoVersion(ultrathinkRepo)}. Bun 1.2 or newer is required. Each host has its own install step, listed in the README. Inside KanbanOS, Ultrathink is the planning layer.`,
        },
        {
          q: "How do I install and configure Ultrathink?",
          a: `Install Ultrathink by cloning the repository once. In Claude Code, run claude plugin marketplace add <clone>, then claude plugin install ultrathink@ultrathink. Every other host loads Ultrathink from the same clone, with its own step in the README: a symlink for Grok Build and Hermes Agent, muse plugins install for Muse Code, omp plugin link for Omp, and bun scripts/setup.ts apply for Prime Agent. You need Bun 1.2 or newer. Planning uses the host’s own engine by default. Configuration is optional: three JSON files are merged key by key, with later files winning, namely ~/.config/ultrathink/config.json, then ~/.claude/ultrathink.json, then a project’s .claude/ultrathink.json. Credentials are kept in a separate store. When a prompt does not need planning, skip it with the /ultrathink-quick command or a raw: prefix, and the message goes straight through to your agent unchanged.`,
        },
        {
          q: "What is Ultrathink’s licence, and which version is published?",
          a: `Ultrathink is free software licensed under ${repoSpdx(ultrathinkRepo)}. The package version is ${repoVersion(ultrathinkRepo)}. The latest GitHub Release is ${ultrathinkRepo.release}. Use /ultrathink-quick or the raw: prefix for trivial requests that do not need a plan. If you modify Ultrathink and offer it to others over a network, review the AGPL’s source-availability terms first.`,
        },
        {
          q: "How does Ultrathink connect to Linear, Notion and PR review?",
          a: "Ultrathink can optionally sync planned tasks to Linear and Notion, so the plan your agent works from is visible in the trackers your team already uses; tracking stays off until you configure it. Its Ship flow is optional and off by default: when enabled, it opens a pull request and runs the org’s Muse Code Review programme — review, fix and re-review until the review reaches 5/5, with CI verified green before it merges. The score is computed by the review driver from the findings ledger, not self-attested by the bot that wrote the code, and the gate's security stages — software composition analysis, an Opengrep stage and an AI chained-exploit pass — run in shadow alongside the review: reported on the pull request, not yet enforcing. It merges only if you enable auto-merge, and deletes the branch only if you enable branch deletion. Inside KanbanOS, Ultrathink is the planning layer, where each request gets one Graph ID, which reaches Linear and Notion once tracking is configured. Teams that do not need tracking or the Ship flow can leave both switched off and use Ultrathink purely for planning.",
        },
      ],
      status: "open",
      category: "SI · Planning tool",
      blurb: "Rewrites each prompt into an XML spec, builds a graph of thought with parallel waves and asks its blocking clarifying questions before code is written.",
      pitch:
        "An optional Ship flow takes the plan through to a pull request reviewed under the org’s Muse Code Review programme, with tasks tracked in Linear and Notion.",
      highlights: ["Prompt to XML spec and dependency graph", "Graph-of-thought parallel execution waves", "Optional Ship flow: PR and code review to 5/5"],
      aboutTitle: "What is Ultrathink?",
      about: `Ultrathink is the planning layer in KanbanOS, released as an open-source plugin under ${repoSpdx(ultrathinkRepo)}. The package version is ${repoVersion(ultrathinkRepo)}. It sits in front of the coding agent you already use, including ${list(ultrathinkRepo.hosts)}, and makes sure the work is understood before it is started.`,
      sections: [
        {
          eyebrow: "Plan",
          title: "Every prompt becomes a spec.",
          body: "Each host’s hook or extension intercepts your prompt before the coding agent acts on it and rewrites it into an XML spec with a dependency graph: what has to be built, in what order, and what depends on what. Your agent receives a structured brief, not a one-line instruction. The plan then runs as a Graph State Phase Loop: its phases advance through a finite state machine, and a blocking question holds the loop in an awaiting-decision state until a human answers.",
          points: ["Hook or extension interception", "XML specs", "Dependency graphs"],
        },
        {
          eyebrow: "Ask",
          title: "Up to four questions, blocking ones first.",
          body: "Ultrathink drafts up to four clarifying (HITL) questions. Blocking ones are asked once, before any code is written; the rest go ahead with their recommended default.",
        },
        {
          eyebrow: "Track",
          title: "Notion and Linear, when tracking is on.",
          body: "With tracking on, each prompt gets one Notion Task row on the Agent Task Graph board. Each graph node gets a Linear issue and a Notion Issue row, and each rationale step gets a Linear sub-issue and a Notion Sub-Issue row. A node’s Linear issue is blocked by the issues of the nodes it depends on.",
          points: ["One Notion Task row per prompt", "Linear issue and Notion Issue per graph node", "Blocked by the nodes it depends on"],
        },
        {
          eyebrow: "Ship",
          title: "From plan to reviewed PR.",
          body: "The Ship flow is optional and off by default. When enabled, it opens a pull request and runs the org’s Muse Code Review programme — review, fix and re-review until it reaches 5/5, with CI verified green before merge — and it merges only if you enable auto-merge. The score is computed by the review driver itself, from a findings ledger and rubric, with a knowledge-base context pack assembled for each pull request; the programme’s security stages run in shadow while they are calibrated. Linear and Notion integrations, also off until configured, keep tasks in step with the plan, so the tracker reflects what the agent is actually doing.",
        },
      ],
      audienceTitle: "For anyone who has watched an agent guess.",
      audience: "Ultrathink is for developers and engineering teams who want SI coding agents to plan, ask and then execute, with the plan visible in the tools the team already uses.",
      audienceList: ["Claude Code and Grok Build users", "Teams tracking work in Linear or Notion", "Leads who want pull requests reviewed before merge", "Anyone tired of rework from vague prompts"],
      secondaryCta: { label: "Talk to us about agentic delivery", href: "/contact?interest=ship" },
      partOf: "kanbanos",
    },
    {
      slug: "substrate",
      name: "Substrate",
      focus: "substrate",
      repoId: "substrate",
      definition:
        "Substrate is four planes for coding agents: runtime, memory, skills and ledger. The task key is the Graph ID. Agent-to-substrate is MCP and client-to-agent is ACP. Notion and Linear stay the source of truth. A Cognitive Nexus is rolling out across the planes in stages — shadow, parity, then enforce. It is private and in build, with no public repository. Built by Spectrum Web Co.",
      palLine: "Coding-agent planes: runtime, memory, skills and a ledger.",
      seo: {
        title: "Substrate: Four Planes for SI Agents",
        description:
          "Substrate: four planes (runtime, memory, skills, ledger) with Graph ID as the task key, MCP and ACP. Private and in build.",
      },
      faq: [
        {
          q: "What does Substrate do?",
          a: "Substrate holds agent work across four planes: runtime, memory, skills and ledger. Agent-to-substrate is MCP, the Model Context Protocol, and client-to-agent is ACP, the Agent Client Protocol. The task key is the Graph ID, and Notion and Linear stay the source of truth. The repository is private and the tool is in build.",
        },
        {
          q: "Which runtimes and protocols does Substrate support?",
          a: "Agent-to-substrate is MCP, the Model Context Protocol. Client-to-agent is ACP, the Agent Client Protocol, as the repository documents it. The task key is the Graph ID. Swarm reaches Substrate through a governed client whose writes carry provenance, using it for events, memory, leases, handoffs and the Graph ID when SUBSTRATE_URL is set, and it runs without it. There is no public repository.",
        },
        {
          q: "Does Substrate sandbox SI coding agents?",
          a: "Its source includes a sandbox host, with one sandbox per Graph ID and outbound network access denied by default. That host is not yet installed. Work is claimed through per-node leases, and the event ledger and hash-chained audit record what agents do.",
        },
        {
          q: "What has shipped in Substrate?",
          a: "v1.1 shipped swarm identities, graph_bind and governed swarm memory. v1.2 shipped swarm leases, where a lease reaches only its holder, signed handoffs, workspace install and a lessons bank. v1.3, build-plan completion, is closed with accepted debt. The current milestone line adds a verifiable ledger — receipts, as-of reads and anchor proofs — and time-travel recall, much of it behind feature flags, and Substrate now assembles the knowledge-base context packs that the org's Muse Code Review host serves on live pull requests.",
        },
        {
          q: "What is the Graph State Phase Loop in Substrate?",
          a: "Substrate is where the Graph State Phase Loop runs. Work arrives as a graph keyed by its Graph ID, and the loop cycles it through emit, parse, normalize, project, frontier, aggregate, batch, recall and replay: events are projected across the graph's stores — Hindsight, LightRAG, TimescaleDB, GreptimeDB and DragonflyDB — a DAG wave planner works out which nodes are on the frontier and can run next, and agents claim frontier nodes through per-node leases. Graph search lets an agent query the graph it is working in. The loop's first eight phases are built and covered by a nightly canary; live ledger anchoring for the loop is not switched on yet.",
        },
        {
          q: "Is Substrate available, and how do I get early access?",
          a: "Substrate is private and in build. There is no public repository. Use the contact link below to ask about access. Notion and Linear stay the source of truth.",
        },
      ],
      status: "build",
      category: "SI · Agent infrastructure",
      blurb: "Four planes (runtime, memory, skills and ledger), with Graph ID as the task key, MCP from agent to substrate and ACP from client to agent.",
      pitch:
        "One Graph ID keys a request across all four planes, while Notion and Linear stay the source of truth.",
      highlights: ["Runtime, memory, skills and ledger", "Graph ID as the task key", "MCP agent-to-substrate, ACP client-to-agent"],
      aboutTitle: "What is Substrate?",
      about:
        "Substrate is four planes under coding agents: runtime, memory, skills and ledger. It is private and in build. Notion and Linear stay the source of truth, and the task key is the Graph ID.",
      sections: [
        {
          eyebrow: "Four planes",
          title: "Runtime, memory, skills, ledger.",
          body: "Substrate organises agent work into four planes. Agent-to-substrate runs over MCP and client-to-agent over ACP. The task key is the Graph ID, which Ultrathink mints in the form ut-<token>-<8 hex>.",
          points: ["Runtime, memory, skills and ledger", "MCP from agent to substrate", "ACP from client to agent", "The Graph State Phase Loop runs over the graph"],
        },
        {
          eyebrow: "Ledger",
          title: "Claims, dispatch, shared proof.",
          body: "Work is claimed through per-node leases: a node has at most one holder, and a lease reaches only its holder, so parallel lanes stay independent. Every action is recorded in an append-only event ledger, and memory, skills and the ledger are shared through the substrate.",
          points: ["Per-node leases across parallel lanes", "Append-only event ledger and hash-chained audit", "Memory, skills and ledger shared through the substrate"],
        },
        {
          eyebrow: "Protocols",
          title: "MCP and ACP, end to end.",
          body: "Agent-to-substrate runs over the Model Context Protocol. Client-to-agent is the Agent Client Protocol, as the repository documents it. Runtimes that call the substrate share the same memory, skills and ledger.",
          points: ["Model Context Protocol (MCP)", "Agent Client Protocol (ACP), as documented", "One substrate for every runtime that calls it"],
        },
        {
          eyebrow: "Status",
          title: "Private, in build.",
          body: "Substrate is private and in build. There is no public repository. It can hold events, memory, leases and Graph ID, and Swarm can use it for them when SUBSTRATE_URL is set. Notion and Linear stay the source of truth. The Cognitive Nexus is rolling out across the four planes: its sidecars are deployed and answering, and Brain recall is running: the KIP 2.0 envelope dialect that blocked the enable is fixed, and the enable proceeds in stages — shadow, then parity, then enforce.",
        },
      ],
      audienceTitle: "For teams outgrowing one terminal.",
      audience: "Substrate is for teams running several SI coding agents in parallel who need shared memory, shared skills and an audit trail of who did what.",
      audienceList: ["Teams on multiple agent runtimes", "Platform teams building agent workflows", "Operators who need an auditable record of agent work", "Security teams that need attributable agent actions"],
      secondaryCta: { label: "Talk to us about early access", href: "/contact?interest=ship" },
      partOf: "kanbanos",
    },
    {
      slug: "swarm",
      name: "Swarm",
      focus: "swarm",
      repoId: "swarm",
      definition: `Swarm coordinates ${swarmAgentCount} specialised SI agents, A01 to A${swarmAgentCount}, across the software development lifecycle: one orchestrator, A01, that plans and delegates to ${swarmAgentCount - 1} specialists. ${swarmCoreCount - 1} of them are core SDLC specialists for requirements, design, engineering, QA, code review, security, DevOps, release, observability, maintenance and documentation, and ${swarmAgentCount - swarmCoreCount} are cloud-native, cluster and Web3 specialists. Each artifact type has one single writer, except source code, which several coding agents write in separate paths, and gate verdicts, which the four gate owners write. Quality gates fail closed. Work still unresolved after two automatic rework loops and arbitration, or high-risk work, escalates to a human. Public code ${repoLicenceClause(swarmRepo)}.`,
      palLine: "Specialised SI agents across the software lifecycle, behind fail-closed gates.",
      seo: {
        title: `Swarm: ${swarmAgentCount} SI Agents Across the SDLC`,
        description: `Swarm coordinates ${swarmAgentCount} SI coding agents across the SDLC with single-writer artifacts, fail-closed gates and human escalation. Public code, ${repoLicence(swarmRepo)}.`,
      },
      faq: [
        {
          q: "How does Swarm work?",
          a: `Swarm works as a roster of ${swarmAgentCount} specialised SI agents, A01 to A${swarmAgentCount}, that take a business request through the software development lifecycle: plan, build, verify, ship and maintain. The A01 Orchestrator plans the work and delegates to specialists. The ${swarmCoreCount} core agents, A01 to A${swarmCoreCount}, cover requirements, design, backend, frontend and data engineering, QA, code review, security, DevOps, release management, observability, maintenance and documentation. Three further groups extend the roster: cloud-native specialists (A16 to A20: cloud architecture, platform engineering, supply chain, event-driven systems and FinOps), cluster specialists (A21 to A25: Kubernetes operations, GitOps, mesh networking, cluster security and resilience) and Web3 specialists (A26 to A30: smart contracts, contract audit, chain infrastructure, dApp and wallet integration, and custody compliance). Independent tasks run in parallel, delegation happens autonomously within policy, and correlation tracking links every artifact back to the original business request, so any release can be traced to the reason it was built.`,
        },
        {
          q: "How many agents does Swarm have?",
          a: `Swarm has ${swarmAgentCount} specialised agents, A01 to A${swarmAgentCount}. The ${swarmCoreCount} core agents, A01 to A${swarmCoreCount}, cover the software lifecycle. Three further groups of five extend the roster: cloud-native (A16 to A20), cluster (A21 to A25) and Web3 (A26 to A30).`,
        },
        {
          q: "How does Swarm schedule runs and record telemetry?",
          a: "Command Center v2.2 runs a continuous scheduler, swarm_run.py. It defaults to 4 in parallel, with a ceiling of 32. Telemetry is written to .swarm/events.jsonl. The SWU programme has since landed its core alongside it: a Rust gsd-server with multithreading, admission control and a /v1/metrics surface, an XML envelope contract for tool calls, and a tool-use gate inside subagent loops.",
        },
        {
          q: "Which agent hosts does Swarm run on, including Claude Code?",
          a: `Swarm runs its agents as Omp or Claude Code subagents through its run script's runtime option, which accepts auto, claude, grok or omp. The default, auto, never picks omp, so omp must be requested. Grok is accepted as a name, but its dispatch is refused until its single-prompt interface supports the runner's stdin assignment, although the agents are also generated for Grok Build and Cursor. Cursor cloud sessions are advisory and unsigned, because they have no signing key. Task assignments and gate verdicts travel as swarm.v1 envelopes, signed when a signing key is configured, and task state is held in a SQLite Task Store with a lifecycle state machine you can inspect at any point. Orchestration is driven from the command line with plan and run scripts, with dry-run simulation to preview a plan. The repository includes an in-repo ACP message fabric, and parallel disjoint lanes are reviewed once with Greptile after they merge. Swarm's governed Substrate client is merged and live: with SUBSTRATE_URL set, Swarm writes to Substrate through it with provenance carried on every write, and uses it for leases, handoffs, governed memory and events — and it still runs without it.`,
        },
        {
          q: "How does Swarm use graph engineering?",
          a: "Swarm executes graphs. A graph plan can be fed to its orch_from_graph script, which routes each node to the specialist that owns that kind of work — a Solidity file to the smart-contract agent, a chart to the GitOps agent — and the run's correlation_id maps onto the Graph ID that Substrate keys the graph by. Task state is held in a lifecycle state machine in the SQLite Task Store, and quality gates decide whether work moves forward: work that cannot pass a gate loops back for rework, and work still unresolved after two automatic rework loops and arbitration escalates to a human.",
        },
        {
          q: "Is the Swarm code public, and is it ready for production teams?",
          a: `The Swarm code is public on GitHub ${repoLicenceClause(swarmRepo)} and in active development. Its manifest version is ${repoVersion(swarmRepo)} and it has no GitHub release. It does ship more than code: architecture documentation, a seven-level validation test protocol, and deployment and scalability guides, so a platform team can evaluate how it behaves before trusting it with real work. A sensible adoption path is to start with dry-run simulation, run at a low autonomy level on a contained repository, and raise autonomy only as the gates prove themselves on your codebase. Teams that want it wired into their own delivery workflow can talk to Spectrum Web Co about Ship a Product.`,
        },
      ],
      status: "open",
      category: "SI · Multi-agent orchestration",
      blurb: `A roster of ${swarmAgentCount} specialised SI agents runs the software lifecycle under one orchestrator, with fail-closed gates and human escalation.`,
      pitch:
        "When a signing key is configured, task assignments and gate verdicts are signed and checked, and runtime policy caps autonomy from L0 to L4, so every step stays traceable to the request.",
      highlights: [`${swarmAgentCount} specialised agents under the A01 Orchestrator`, "Single-writer artifacts and fail-closed gates", "Autonomy levels L0–L4 enforced at runtime"],
      aboutTitle: "What is Swarm?",
      about: `The code is public on GitHub ${repoLicenceClause(swarmRepo)}, and the manifest version is ${repoVersion(swarmRepo)} with no GitHub release. It covers the whole lifecycle in one governed system, from requirements and design through backend, frontend and data engineering to QA, code review, security, DevOps, release, observability, maintenance and documentation, and correlation tracking from business request to release.`,
      sections: [
        {
          eyebrow: "The team",
          title: `One orchestrator, ${swarmAgentCount - 1} specialists.`,
          body: "The A01 Orchestrator plans each request and delegates to specialist agents for requirements, design, engineering, QA, code review, security, DevOps, release management, observability, maintenance and documentation, with cloud-native, cluster and Web3 groups extending the roster. Each specialist owns its own artifacts, independent work runs in parallel, and correlation tracking ties every output back to the business request that started it.",
          points: ["Single-writer artifact ownership", "Parallel execution and autonomous delegation", "Correlation tracking from request to release"],
        },
        {
          eyebrow: "Scheduling",
          title: "A continuous scheduler.",
          body: "Command Center v2.2 runs a continuous scheduler, swarm_run.py. It defaults to 4 in parallel, with a ceiling of 32, and telemetry is written to .swarm/events.jsonl. Runs are organised by a Workpool object, with its own lifecycle state machine and persistence, and parallelism runs as scheduler waves inside the controller.",
          points: ["swarm_run.py continuous scheduler", "Default 4 in parallel, ceiling 32", "Telemetry in .swarm/events.jsonl", "Workpool object: lifecycle state machine and persistence"],
        },
        {
          eyebrow: "Run it",
          title: "Simulate first, then execute.",
          body: "Orchestration runs from the command line with plan and run scripts, as Omp or Claude Code subagents. Dry-run simulation shows the plan before anything executes, and task state lives in an inspectable SQLite state machine. The repository includes an in-repo ACP message fabric, and parallel disjoint lanes are reviewed once with Greptile after they merge. It ships architecture docs, a seven-level validation protocol and deployment and scalability guides. With SUBSTRATE_URL set, Swarm can also use Substrate for leases, handoffs, governed memory and events; it runs without it. Those connections are now governed and live: Swarm writes to Substrate with provenance, pulls retrieval into subagent briefs and ledgers its verified events there. Routing its intelligence through Substrate’s Nexus is the programme still in progress.",
          points: ["Dry-run simulation before execution", "Omp or Claude Code subagents", "Seven-level validation test protocol", "Graph plans routed to owning specialists"],
        },
        {
          eyebrow: "Traceability",
          title: "From request to release, one thread.",
          body: "Correlation tracking follows work from the business request that started it through to release. Because each artifact has a single writer, and task assignments and gate verdicts are signed when a signing key is configured, you can see which agent produced what and trace any release back to the request behind it, without reconstructing the story from terminal logs.",
          points: ["Correlation from business request to release", "Signed task assignments and gate verdicts, when keyed", "One owner per artifact"],
        },
      ],
      audienceTitle: "Built for engineering teams that ship with agents.",
      audience: "Swarm is for engineering organisations that want parallel SI agents across the software lifecycle without giving up code review, traceability or human control over what ships.",
      audienceList: ["Teams already running SI coding agents", "Platform and developer-experience teams", "Engineering leaders who need auditable agent governance", "Studios shipping several products at once"],
      secondaryCta: { label: "Talk to us about agentic delivery", href: "/contact?interest=ship" },
      partOf: "kanbanos",
    },
    {
      slug: "realm",
      name: "Realm",
      focus: "realm",
      repoId: "realm",
      definition: `Realm, the home of AI Generated Code, is the agent sandbox of the GSD-Core USSR Toolkit. It runs an agent’s execution and file mutations inside a locked-down sandbox. It is open source under ${repoSpdx(realmRepo)} and pre-release. Its default policy is fail-closed: while the realm is not active it refuses host edit and Realm write calls. That is a guard, not containment of Omp’s own tools. A Linux desktop inside the sandbox is in development. Built by Spectrum Web Co in Sydney.`,
      palLine: "The USSR Toolkit's agent sandbox: fail-closed, pre-release.",
      seo: {
        title: "Realm: Agent Sandbox for SI Coding Agents",
        description: `Realm is the agent sandbox in the GSD-Core USSR Toolkit: ${realmToolCount} tools, an Omp plugin, MCP and ACP, fail-closed by default, a Linux desktop in development.`,
      },
      faq: [
        {
          q: "What is Realm?",
          a: `Realm, the home of AI Generated Code, is the agent sandbox component of the GSD-Core USSR Toolkit, which is Ultrathink, Substrate, Swarm and Realm. It runs an agent’s execution and file mutations inside a locked-down sandbox. It ships an Omp plugin, a standalone realm command-line tool with a long-running local daemon, and MCP and ACP surfaces so other agent hosts can use the same sandbox. The code is public on GitHub under ${repoSpdx(realmRepo)}. In development is a Linux desktop inside the sandbox: an Ubuntu LTS desktop session that an agent can control programmatically and a human can open in a browser viewer.`,
        },
        {
          q: "Does Realm contain my agent by default?",
          a: "No. Realm’s default policy mode is fail-closed: while the realm is not active, the policy refuses host edit and Realm write calls, each with the code for the realm’s state. That is a guard, not containment of Omp’s own built-in tools. Under the fail-closed policy, every file mutation either lands inside the realm under policy or fails closed, and the user can see whether the realm is active or disconnected for the session. Advisory mode is an explicit opt-in: it warns and lets host edit calls through, and it lets a Realm write through with a warning while the daemon is reachable. With the daemon unreachable, a Realm write is refused.",
        },
        {
          q: "Can I run Realm today?",
          a: `Yes, but it is pre-release. It is on the ${repoReleaseLine(realmRepo)} release line: every green push to main publishes a new GitHub release, so see Releases on its GitHub repository for the current one. You can build and test it from a clone with npm ci, npm run build and npm test. Linux is the only verified platform. The Podman-gated live suite ran on one Podman 5.7.1 host on 2026-10-28, and other hosts are not verified live.`,
        },
        {
          q: "Which agents can use Realm?",
          a: `Realm ships an Omp plugin that autostarts per session, and MCP and ACP surfaces over stdio (realm mcp and realm acp) that let ${realmProtocolHosts} use the same sandbox. Per-host setup notes live in the repository’s docs, and for Claude Code the MCP route is claude mcp add realm -- realm mcp --host claude, because capability tokens are enforced by default and a launcher with no --host flag is refused. Hermes Agent’s launcher is realm mcp --host hermes. Muse Code, Prime Agent and Grok Build have the host ids muse-code, prime-agent and grok-build, and realm host install <id> registers each launcher with its --host flag. A Grok Build session that loads the shared Claude Code bundle is attributed claude. The opt-out, capabilityTokens.mode set to off, is only for a launcher that is still bare. ACP setup is not documented for every host, so check the host notes before relying on it. Connections now run through the rcap2 gate: a host attaches with a capability session (UCAN + SIWS), Realm verifies that session, and the host’s mutations stay gated on the live verified session — not just a valid token — with sessions failing closed and their records retained.`,
        },
        {
          q: "What does Realm need to run?",
          a: "Realm needs Node.js 22.13.0 or later. Linux is the only verified platform. The live sandbox suites need Podman 5.x, and Realm does not install it.",
        },
        {
          q: "How is Realm licensed and versioned?",
          a: `Realm is licensed ${repoSpdx(realmRepo)}. Versions follow 0.<milestone>.<part>, and each green push to main publishes the next part as a GitHub release with a packed tarball attached, several a day. The current line is ${repoReleaseLine(realmRepo)}; see Releases on its GitHub repository for the latest. The package is private: it is distributed as the release tarball, not on npm.`,
        },
        {
          q: "How does Realm relate to Ultrathink, Substrate and Swarm?",
          a: "Realm is the agent sandbox component of the GSD-Core USSR Toolkit, alongside Ultrathink (planning), Substrate (runtime, memory, skills and ledger) and Swarm (the SDLC agents). Each has its own page on this site. Realm’s README does not document a runtime coupling to the other three, so treat it as a component of the same toolkit rather than a dependency of them.",
        },
        {
          q: "What tools does an agent get inside Realm?",
          a: `An agent inside Realm gets ${realmToolCount} tools behind one frozen schema: exec, read, write, list, status and retry. Paths are workspace-relative, exec takes an argument vector first, and shell mode is gated by policy.`,
        },
      ],
      status: "open",
      category: "SI · Agent sandbox",
      blurb: `The agent sandbox for the GSD-Core USSR Toolkit: ${realmToolCount} tools, an Omp plugin, MCP and ACP, and a fail-closed default policy that is a guard, not containment of Omp’s own tools.`,
      pitch:
        "The user can see whether the realm is active or disconnected.",
      highlights: ["Agent execution and file mutations in a sandbox", "Fail-closed policy by default; advisory is an explicit opt-in", "Omp plugin, CLI, MCP and ACP surfaces"],
      aboutTitle: "What is Realm?",
      about: `Realm is the agent sandbox component of the GSD-Core USSR Toolkit. It is open source under ${repoSpdx(realmRepo)}, pre-release, and on the ${repoReleaseLine(realmRepo)} release line, with the current release under Releases on its GitHub repository. It sits between an agent and the files it changes. Under the default fail-closed policy, every file mutation either lands inside the realm under policy or fails closed. That guard is not containment of Omp’s own tools.`,
      sections: [
        {
          eyebrow: "What it is",
          title: "One sandbox, several ways in.",
          body: `Realm ships an Omp plugin that autostarts per session, a standalone realm command-line tool with a long-running local daemon (realm up, down, status, doctor, mcp and acp), and MCP and ACP surfaces over stdio. The MCP and ACP surfaces let ${realmProtocolHosts} use the same sandbox. Hosts now attach through the rcap2 gate: the launcher opens a capability session (UCAN + SIWS) and Realm verifies it before the host can act, so a host’s mutations are gated on its live verified session rather than a valid token alone. Sessions fail closed, and their records are retained. The daemon keeps a hash-chained checkpoint ledger of tool calls, with reverse-order replay from the chain, and checkpoints can be anchored on Solana devnet — live-proven on-chain there; mainnet anchoring is not claimed. A further surface is in development: a Linux desktop in the sandbox, an Ubuntu LTS session served over RDP from the sandbox image, with capability-gated keyboard and mouse input, so an agent can drive a desktop while a human watches in a browser viewer.`,
          points: ["Omp plugin, autostarted per session", "realm CLI with a local daemon", "MCP and ACP over stdio", "In development: an Ubuntu LTS desktop in the sandbox, over RDP"],
        },
        {
          eyebrow: "The guarantee",
          title: "A fail-closed guard by default.",
          body: "The default policy mode is fail-closed. While the realm is not active, the policy refuses host edit and Realm write calls, each with the code for its state: REALM_UNBOUND when no workspace is bound, REALM_STOPPING while stopping, and REALM_NOT_ACTIVE while connecting, degraded or in error. The user can see whether the realm is active or disconnected for the session. That is a guard, not containment: it does not contain Omp’s own built-in tools, and the live check for that is still pending. An explicit advisory mode in the policy file warns and lets host edit calls through, and lets Realm writes through with a warning while the daemon is reachable. With the daemon unreachable, a Realm write is refused with REALM_NOT_ACTIVE.",
          points: ["Fail-closed is the default", "Advisory is an explicit opt-in: warns, and Realm writes are refused when the daemon is unreachable", "Visible realm active or disconnected state"],
        },
        {
          eyebrow: "One contract",
          title: `${realmToolCount} tools, one schema.`,
          body: `An agent inside Realm gets ${realmToolCount} tools behind one frozen schema: exec, read, write, list, status and retry. Exec takes an argument vector or a shell form, and shell mode is gated by policy. The production stack is the OpenShell 0.1.5 gateway, the Realm compute driver and rootless Podman 5.x. Realm needs Podman 5.x and does not install it.`,
          points: ["exec, read, write, list, status, retry", "Argument vector or shell form for exec", "OpenShell gateway on rootless Podman 5.x"],
        },
        {
          eyebrow: "Status",
          title: "Pre-release, and plain about it.",
          body: `Realm is pre-release. It is on the ${repoReleaseLine(realmRepo)} release line, with a new GitHub release on every green push to main (see Releases on its GitHub repository), and the package is private: it ships as a release tarball, not on npm. Linux is the only verified platform. The Podman-gated live suite ran on one Podman 5.7.1 host on 2026-10-28, and other hosts are not verified live. The current milestone adds a Linux desktop in the sandbox: an Ubuntu LTS desktop over RDP, with persistent workspace volumes across desktop sessions and clipboard and file transfer denied by default. It is in development and not in a release yet, so the status line above does not cover it.`,
        },
      ],
      audienceTitle: "For teams whose agents write files.",
      audience: "Realm is for teams that run agents that execute commands and mutate files and want that work confined by policy. It is pre-release, so evaluate it on a Linux host with Podman 5.x and read the status notes before relying on it for anything important.",
      audienceList: ["Teams running agents that mutate files", `${list(realmRepo.hosts)} users`, "Platform and security teams who want policy-bound execution", "Evaluators comfortable with a pre-release on Linux"],
      secondaryCta: { label: "Talk to us about agentic delivery", href: "/contact?interest=ship" },
    },
    {
      slug: "omega",
      name: "Omega Prime",
      focus: "omega",
      repoId: "omega-prime",
      definition: `Omega Prime is one programming bot that works for Muse and Grok Bot: one Python process, omega-prime ${repoVersion(omegaRepo)}, ${repoSpdx(omegaRepo)}. It runs one conversation loop with an MCP tool host, Hermes and oh-my-pi behaviour ports, and Prime capability families that default off. Built by Spectrum Web Co.`,
      palLine: "Autonomous programming bot for Muse and Grok Bot.",
      seo: {
        title: "Omega Prime: One Muse Programming Bot",
        description: `Omega Prime is a programming bot for Muse in one Python process that also works for Grok Bot. Package omega-prime ${repoVersion(omegaRepo)} under ${repoSpdx(omegaRepo)}.`,
      },
      faq: [
        {
          q: "What is Omega Prime?",
          a: `Omega Prime is one programming bot for Muse: one agent in one Python process, with one conversation loop, an MCP tool host and one tool roster. Hermes and oh-my-pi are behaviour ports inside it. Work starts from operator commands and messages, scheduled cron prompt jobs, and the desk lead intake queue. Heartbeat timers never fire behind the Grok Bot template. Autonomous mode records its limits there but does not count turns or run quality gates; those run in the embedded runtime. It is package omega-prime ${repoVersion(omegaRepo)}, licensed ${repoSpdx(omegaRepo)}, and pre-release. It also works for Grok Bot — the same agent, roster and prompts in either host.`,
        },
        {
          q: "How does Omega Prime relate to Hermes and oh-my-pi?",
          a: "Hermes and oh-my-pi are behaviour ports inside Omega Prime, not imported upstream runtimes. Omega Prime does not import the Hermes runtime. One conversation loop combines the Hermes and Omp behaviour ports with selected Prime capabilities, so the default install has no separate runtime to wire together. The code is on GitHub.",
        },
        {
          q: "How do I configure Omega Prime?",
          a: "Omega Prime is one agent with one tool roster, shipped skills and routines, and prompts assembled from its omega_prime/prompts folder. The roster covers coding, browser, devices, X, Telegram and Discord connectors, domain packs, Ultrathink and substrate tools; enabled registrations, seat policy and approval gates decide which tools can be called. Prime capability families, such as harness, goals, heartbeat, autonomous, kernel, rlm and messaging, default off and are enabled per family in omega-prime.json or with an OMEGA_PRIME_PRIME_<FAMILY>_ENABLED=1 environment variable. It ships an MCP tool host and a Grok Bot template; that template is not proof of a connected Grok account or a published listing. The optional Red Team pack stays off unless switched on.",
        },
        {
          q: "What is the Omega Prime package version and licence?",
          a: `The package is omega-prime ${repoVersion(omegaRepo)}, licensed ${repoSpdx(omegaRepo)}. GitHub’s licence badge shows Other, and the LICENSE file begins with a custom header, but its text is the ${repoSpdx(omegaRepo)} licence. No GitHub Release has been published yet, so teams evaluating it should pin a known commit, review changes before upgrading and keep the tool roster limited to what each task needs. Prime capabilities default off, and the optional Red Team pack stays off unless switched on.`,
        },
        {
          q: "What does the Omega Prime Grok Bot template mean?",
          a: "Omega Prime ships an MCP tool host and a Grok Bot template. That template is not proof of a connected Grok account or a published listing. It is a starting point, not evidence that an account is linked or that a listing has been published, and Cursor and Grok Bot imports are unproven until user acceptance testing. Prime capabilities still default off, and the optional Red Team pack stays off unless switched on.",
        },
        {
          q: "How does Omega Prime use the USSR Toolkit's graph tooling?",
          a: "Through its one tool roster. The roster covers Ultrathink and Substrate tools alongside its coding, browser, device and connector tools, reached through its MCP tool host, so the same agent that writes code can plan with Ultrathink's graph of thought and work against Substrate's graph-keyed memory and ledger. Which of those tools can actually be called is decided by enabled registrations, seat policy and approval gates, and the Prime capability families still default off.",
        },
        {
          q: "Should I use Omega Prime or Swarm?",
          a: `Choose Omega Prime when one agent in one Python process should carry a programming task through one conversation loop with a tool roster, and Swarm when a team needs ${swarmAgentCount} specialised agents, A01 to A${swarmAgentCount}, coordinated across the software lifecycle. Swarm uses fail-closed gates and human escalation, and signs task assignments and gate verdicts when a signing key is configured. Its code is public on GitHub ${repoLicenceClause(swarmRepo)}. Omega Prime is licensed ${repoSpdx(omegaRepo)}.`,
        },
      ],
      status: "open",
      category: "SI · Programming agent",
      blurb: "One programming bot for Muse in one Python process: a conversation loop with an MCP tool host. The same bot also works for Grok Bot. Hermes and oh-my-pi are behaviour ports, and Prime capabilities default off.",
      pitch:
        "Hermes and oh-my-pi are behaviour ports, not imported runtimes, and Prime capabilities, including the optional Red Team pack, default off.",
      highlights: [`One Python process, package omega-prime ${repoVersion(omegaRepo)}`, "One conversation loop with an MCP tool host", "Prime capabilities off unless switched on"],
      aboutTitle: "What is Omega Prime?",
      about: `Omega Prime is one programming bot that works for Muse and Grok Bot, licensed ${repoSpdx(omegaRepo)} and pre-release. It is one agent in one Python process with one tool roster, shipped skills and routines, and prompts assembled from its own prompt folder. Hermes and oh-my-pi are behaviour ports, not imported upstream runtimes. The code is on GitHub.`,
      sections: [
        {
          eyebrow: "One process",
          title: "One agent, one process.",
          body: "Omega Prime is one Python process with one conversation loop. Hermes and oh-my-pi are behaviour ports, not imported upstream runtimes, and Omega Prime does not import the Hermes runtime. Prime capabilities default off.",
          points: [`Package omega-prime ${repoVersion(omegaRepo)}`, "Behaviour ports, not imported runtimes", repoSpdx(omegaRepo)],
        },
        {
          eyebrow: "Configure",
          title: "Roster, families, prompts.",
          body: "One tool roster covers coding, browser, devices, connectors, domain packs, Ultrathink and substrate tools; enabled registrations, seat policy and approval gates decide what can be called. Prime capability families are enabled one at a time in omega-prime.json or with an OMEGA_PRIME_PRIME_<FAMILY>_ENABLED=1 environment variable, and prompts are assembled from the omega_prime/prompts folder. It ships an MCP tool host and a Grok Bot template; that template is not proof of a connected Grok account or a published listing.",
          points: ["One tool roster with policy and approval gates", "Prime families opt-in, off by default", "MCP tool host"],
        },
        // Source (omega-prime, verified at main c1e1cf5 snapshot): docs/driving-the-bot.md:37-38; omega_prime/cron/scheduler.py:101-109, 740-748, 632-633; omega_prime/tools/autonomous.py:103-106; omega_prime/agent/autonomous.py:104-114.
        {
          eyebrow: "Run a task",
          title: "Work starts from a message or a job.",
          body: "Work starts from an operator command or message, from a scheduled cron prompt job, or from the lead intake queue. Heartbeat timers never fire behind the Grok Bot template. Autonomous mode records its limits there but does not count turns or run quality gates; those run in the embedded runtime. The optional Red Team pack stays off unless switched on.",
          points: ["Commands, messages, cron and intake", "Heartbeat never fires behind the Grok Bot", "Autonomous limits run in the embedded runtime"],
        },
        {
          eyebrow: "Status",
          title: "Prime capabilities default off.",
          body: `Omega Prime is package omega-prime ${repoVersion(omegaRepo)}, licensed ${repoSpdx(omegaRepo)}, and no GitHub Release has been published yet. Prime capabilities default off. The Grok Bot template is not proof of a connected Grok account or a published listing, and Cursor and Grok Bot imports are unproven until user acceptance testing. The code is on GitHub.`,
        },
      ],
      audienceTitle: "For developers who want one agent to run a task.",
      audience: "Omega Prime is for developers and teams who want one programming agent to run a task in one conversation loop, with its behaviour defined in files and policy rather than hidden in a dashboard.",
      audienceList: ["Python developers building with agents", "Teams that want Hermes and oh-my-pi as behaviour ports", "Engineers who prefer files and policy to dashboards"],
      secondaryCta: { label: "Talk to us about agentic delivery", href: "/contact?interest=ship" },
    },
    {
      slug: "claude-code-actions",
      name: "Muse Code Actions",
      focus: "actions",
      repoId: "code-actions",
      definition: `Muse Code Actions is the organisation's automation platform: GitHub Actions workflows and reusable building blocks that put a model inside the pipeline under deterministic control — Muse proposes, deterministic steps dispose. Its centre is the Muse Code Review gate, live across the org's repositories: review, a fix loop, a verdict check, and auto-merge only at a genuine 5/5 with CI green. The catalogue holds ${codeActionsCount} actions in seven families, each published at its own proof level — live, scaffold or designed — and the platform is published under ${repoSpdx(codeActionsRepo)}.`,
      palLine: "The org's Actions platform: the Muse Code Review merge gate.",
      seo: {
        title: "Muse Code Actions: The Org's Review Gate",
        description:
          "The org's automation platform: a 35-action catalogue at honest proof levels, the Muse Code Review gate merging at 5/5 with green CI, and Detection-as-Code.",
      },
      faq: [
        {
          q: "What is Muse Code Actions?",
          a: "It is the organisation's CI/CD automation platform: workflow templates, reusable workflows and composite actions, hosted in the org's .github repository, that put a model inside the pipeline under strict deterministic control. It is bot-agnostic — Muse is the default bot — and every action inherits the same laws: the model proposes and deterministic steps dispose, mutations land as pull requests rather than writes to protected branches, and the actor is always a named bot identity, never a personal token.",
        },
        {
          q: "How does the review gate decide whether a pull request merges?",
          a: "Each gated repository carries a small caller workflow that imports the one reviewer implementation, pinned by commit — there are no reviewer forks. The driver reviews the pull request, runs a fix loop on its own head, and posts the verdict as a check. It arms auto-merge only when the score is a genuine 5/5, computed by the driver itself from a findings ledger and a rubric, and the pull request's own CI is green on its own head. A knowledge-base context pack is assembled for each pull request, and the programme's security stages — SCA, Opengrep and an AI chained-exploit pass — run in shadow while they are calibrated.",
        },
        {
          q: "What is in the catalogue, and what is actually live?",
          a: "The catalogue holds 35 actions in seven families: Platform, Security, Compliance and policy, Release, Quality, Operations and Knowledge. Every entry carries a published proof level, and the levels are quoted per entry, never for a whole family. Live today: the Review gate, Work-Order Emission with its session-lane Drainer, and the Summons Router. Triage stands at scaffold — landed, design-stage code. The remaining entries, including the four Detection actions and the release and quality families, are designed: specified in the catalogue, with their build waves pending.",
        },
        {
          q: "What is Detection-as-Code?",
          a: "Detections live in their own public repository: Sigma rules with fixtures, bindings and coverage, checked by a five-stage pipeline that runs as CI. The four Detection actions in the catalogue — authoring, pipeline, deploy-and-promote and tuning — are that repository's automation surface, and they are designed tier today. Detection pull requests are human-merge-only: the platform's one deliberate exception to gate auto-merge, kept because a detection is a security judgement, not a style fix.",
        },
        {
          q: "Which bot acts on a repository, and under what identity?",
          a: "A named bot identity: by default the Muse Bot, muse-code-review[bot], acting through the GitHub App 'Muse Code Review' — never a personal access token. Behind the bot, the models form an ordered provider tier list: Muse first, then Qwen, then OpenRouter, with fallback on exhaustion only, so a rate limit degrades the reviewer instead of silently swapping it. Any agent or bot that runs Core can use the same gates.",
        },
        {
          q: "How does a repository adopt the gate?",
          a: "Three steps: add the caller workflow from the org's workflow templates, enrol the repository's auth profile, and the gate starts on the next pull request. Review-only is a supported first posture, and merge mode is switched on per repository. Copying a caller template into your repository does not relicense your code — the caller is a configuration that invokes the org's review machinery; the platform's AGPL terms govern the platform's own content and any derivatives of its reusable workflows.",
        },
      ],
      status: "open",
      category: "SI · Code automation",
      blurb:
        "The org's automation platform: models inside the pipeline under deterministic control, a review gate that merges only at 5/5 with green CI, and a 35-action catalogue at honest proof levels.",
      pitch: "The same gate that reviewed and merged the pull requests behind this website.",
      highlights: ["Review gate live across the org", "35 actions, seven families, proof levels published", "Detection-as-Code in a public repository"],
      aboutTitle: "Models propose. Deterministic steps dispose.",
      about: `Code Actions is hosted in the org's .github repository — its CI/CD home — and published under ${repoSpdx(codeActionsRepo)}. The repository distributes the org's workflow templates, reusable workflows and composite actions, and carries the organisation profile; it runs no pipelines itself. Each repository runs its own workflows, and the platform supplies the gates they share.`,
      sections: [
        {
          eyebrow: "Triage",
          title: "Work arrives, classified.",
          body: "Everything enters as an issue or a pull request, and the platform's first job is to sort it: classification, labels drawn only from an allowlist, deduplication and a first response. Labelled lanes route the work — a fix label sends a bug into reproduction, a feature label sends a request into an Ultrathink uplift that produces a tracked issue graph and no code. Honest tiering applies here as everywhere in the catalogue: triage itself stands at scaffold, landed design-stage code, and the fix and feature lanes are designed.",
          points: ["Allowlist labels only", "Dedupe before response", "Labelled lanes into the gate"],
        },
        {
          eyebrow: "Review",
          title: "One reviewer implementation, every repo.",
          body: "The review gate is the platform's core, and it is live. A per-repo caller workflow imports the single reviewer implementation from Ultrathink, pinned at an exact commit, so every repository is judged by the same code. The driver reviews, runs the fix loop on the pull request's own head, and posts its verdict as a check; behind it, a three-tier provider hierarchy — Muse, then Qwen, then OpenRouter — keeps the gate running on exhaustion-only fallback. A Substrate knowledge-base pack is assembled for each pull request, so the reviewer reads the estate's own record, not just the diff.",
          points: ["Review, fix loop, verdict check", "KB context pack per pull request", "Pinned reviewer — no forks"],
        },
        {
          eyebrow: "Detection",
          title: "Detection as code.",
          body: "The Security family's foundation is a repository of detections kept like code: Sigma rules, a vendored SigmaHQ subset under its own licence with attribution, fixtures that prove each rule fires, bindings and a coverage record. A five-stage pipeline runs as CI over every change. The four Detection actions — author, pipeline, deploy-and-promote, tune — are the automation surface over that repository, fed by intel intake; they are designed tier, and until they land, detection pull requests are written and merged by humans.",
          points: ["Sigma rules with fixtures and coverage", "Five-stage pipeline as CI", "Detection PRs: human merge only"],
        },
        {
          eyebrow: "Auto-merge",
          title: "Merges at 5/5, or not at all.",
          body: "Merge discipline is the platform's law, stated once and inherited by every action: a pull request merges only at a genuine 5/5 review score with all CI green on its own head — or at an explicit human gate where the catalogue says so, recorded in the open. Nothing writes to a protected branch directly; every mutation arrives as a pull request and earns its merge. The estate even red-teams its own pipeline: inert adversarial fixtures for pwn-requests, injection and gate abuse must be caught by the guards they name.",
          points: ["Genuine 5/5 and green CI", "Nothing writes to protected branches", "Red Team CI/CD fixtures"],
        },
      ],
      audienceTitle: "For orgs that let models near their pipeline.",
      audience:
        "Code Actions is for engineering organisations that want model-driven review, triage and detection with deterministic guardrails: named bot identities, published proof levels, and merges that happen only when the evidence says so.",
      audienceList: ["Orgs running GitHub Actions at scale", "Teams that want AI review behind a hard gate", "Security teams adopting Detection-as-Code", "Maintainers tired of bot noise without verdicts"],
      secondaryCta: { label: "Talk to us about agentic delivery", href: "/contact?interest=ship" },
    },
  ],
};
