import { AGENT } from "../convex/lib/site";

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
        a: "Yes. Recruiting & Talent Placement is Spectrum Web Co’s monthly hiring retainer for every industry, from engineering and product roles to the professional industries it names. Each role starts with an intake session and a written scorecard, followed by targeted, personal sourcing and interview-ready shortlists with notes on fit and risk. The team stays involved through interviews, references and the offer. Roles can be added, swapped or paused month to month, with weekly progress updates throughout.",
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
        a: `A Spectrum Web Co intro call is a 30-minute video call in an embedded room on this site that you can book for later or start straight away. ${AGENT} joins on time, asks about what you are building or who you need to hire, captures the detail and sketches a candidate architecture and first slice as a draft. The call is transcribed but video is not recorded, and ${AGENT} never quotes prices or makes commitments. Founder Ove Govender reads every transcript and follows up personally, usually within one business day, with next steps and, where it fits, a written monthly scope.`,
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
          a: "Ship a Product covers discovery, build, launch and an ongoing monthly release rhythm, run as one service by a senior team that owns the outcome with you. Discovery produces a written scope covering the users, the one job the product must do, the first shippable slice and the stack and architecture choices, with the reasoning explained. Build runs in short, visible cycles so you see progress every week. Launch means real users on a real domain, with production deployment and monitoring and analytics from day one. After launch, the service keeps planning and releasing each month.",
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
          a: "After launch, Ship a Product keeps running as a monthly release rhythm rather than ending in a hand-off. Each month we plan together, ship releases you can see, and adjust the roadmap you steer. You keep ownership of the code, the accounts and the documentation throughout.",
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
        "You bring the problem; we ship the product. Discovery, build, launch and a steady release rhythm, run as one monthly service by a senior team that owns the outcome with you.",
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
          body: "We build in short, visible cycles so you can see progress every week instead of waiting for a big reveal.",
          points: ["Short, visible build cycles", "Progress you can see every week", "Stack and architecture choices explained"],
        },
        {
          beat: "gate",
          eyebrow: "Launch",
          title: "Live, not “nearly done”.",
          body: "Launch means real users on a real domain. We handle deployment, monitoring and the hand-over, and you keep ownership of the code, the accounts and the documentation.",
          points: ["Production deployment and domains", "Monitoring and analytics from day one", "You own the code and the accounts"],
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
          body: "KanbanOS, ClippyOS, Desk Lanes and Auctioning were all shipped this way, scoped, built and launched by the same team. They’re live or in early access, and you can see each one.",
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
        "Recruiting & Talent Placement is a monthly recruitment retainer from Spectrum Web Co in Sydney. It covers all industries, including accounting and finance, legal, engineering and architecture, healthcare and life sciences, and information technology. We run role intake, targeted sourcing and interview-ready shortlists.",
      seo: {
        title: "Talent Placement for All Industries, Sydney",
        description:
          "Monthly recruitment retainer for all industries, from accounting and legal to engineering and IT. Sourced, interview-ready shortlists from Sydney.",
      },
      faq: [
        {
          q: "Which industries and roles does Recruiting & Talent Placement cover?",
          a: "Recruiting & Talent Placement covers all industries. The professional industries we name are accounting and finance, legal, engineering and architecture, construction and property, healthcare and life sciences, insurance, consulting and professional services, marketing and advertising, information technology, education and training, logistics and supply chain, and energy and utilities. Every role starts with an intake session that defines the outcomes the hire must deliver and the skills that genuinely matter, written up as a scorecard every candidate is judged against.",
        },
        {
          q: "How does the Recruiting & Talent Placement retainer work?",
          a: "A Recruiting & Talent Placement retainer runs under a written monthly scope. Each month covers sourcing, screening, outreach, shortlists and interview scheduling for the roles in scope, with clear weekly progress updates. Roles can be added, swapped or paused month to month as priorities change. One team works your roles throughout, so it learns your culture and the hiring bar set in each scorecard.",
        },
        {
          q: "How does Recruiting & Talent Placement screen candidates?",
          a: "Recruiting & Talent Placement screens every candidate against a written scorecard agreed at intake. The intake session turns the role into the outcomes the hire must deliver, the must-have skills and the signals to look for, plus an agreed interview loop, so everyone judges candidates against the same bar. Sourcing is targeted and personal, through communities, networks and direct outreach written for each person. The shortlist you receive is short, with notes on why each candidate fits, where the risks are and what to probe in interview, and the interviews are booked for you.",
        },
        {
          q: "Does Recruiting & Talent Placement cover interviews, references and offers?",
          a: "Yes. Recruiting & Talent Placement stays involved after the shortlist, through interviews, references and the offer, until the seat is filled. Spectrum Web Co briefs candidates, gathers feedback, keeps pipelines warm and helps shape offers that close. Throughout, you receive clear weekly progress updates on every role in scope.",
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
          points: ["Targeted, personal outreach", "Roles across every industry we serve", "Weekly pipeline updates"],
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
          title: "Working your roles every week.",
          body: "A monthly retainer keeps us focused on your roles with clear weekly updates. Add, swap or pause roles month to month.",
          points: ["Weekly progress updates", "Roles added or paused monthly", "One team that learns your culture"],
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
          a: "Social Narratives covers YouTube Shorts, Instagram Reels, TikTok and X. Each story is scripted and cut for the platform it runs on, rather than cross-posted as one file. Publishing runs on a steady rhythm built to show consistent proof over time, instead of chasing one-off spikes. The service works as a pipeline: find the moments worth telling, script them, cut them and publish them on schedule.",
        },
        {
          q: "What short-form videos does Social Narratives produce?",
          a: "Social Narratives produces three formats: usage walkthroughs that show a product doing its job, ranking and race updates when a leaderboard moves or a race finishes, and desk-in-action clips that show real work being done. Every format is tied to real product proof and points viewers at a real offer, such as a seat, a board or a release, never at vanity views. Stories are found in real product activity rather than invented.",
        },
        {
          q: "Where do the stories come from?",
          a: "Every story points at something real: a live product, a public board or a shipped release. Spectrum Web Co’s own Desk Lanes and Auctioning produce public rankings and races, and those are the kinds of moments the service turns into short-form stories.",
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
          body: "The service is a system: find the moments worth telling, script them, cut them and publish them on a steady schedule across every platform — the same way we ship software.",
          points: ["Story-finding from real product activity", "Scripts and cuts made per platform", "A steady publishing rhythm"],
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
          body: "Every story points at something real: a live product, a public board, a shipped release. Desk Lanes and Auctioning create the rankings and races these stories are made from.",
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
          body: "Internal tools, workflows and admin software are built in short, visible cycles, so you can see the tool take shape as it is built.",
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
    title: "KanbanOS, ClippyOS, Desk Lanes & Auctioning",
    description:
      "Four live products from Spectrum Web Co: KanbanOS for SI coding agents, ClippyOS for clipping agencies, Desk Lanes for Grok Bots and Auctioning on Solana.",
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
          a: "KanbanOS works with the SI coding agents your team already runs, including Claude Code, Grok Build and Hermes Agent, rather than replacing them. Ultrathink injects planning into each agent, so every request becomes a graph-of-thought brief before code is written. Agent Substrate, which is MCP and ACP native, gives every runtime the same memory, skills and ledger, so a brief written for one agent is understood by all of them. Agents then claim and move cards on the KanbanOS board, and work is dispatched across parallel lanes without two agents claiming the same task.",
        },
        {
          q: "How does KanbanOS keep humans in control of SI agents?",
          a: "KanbanOS keeps humans in control by placing gates where mistakes are expensive. Before work starts, planning raises human-in-the-loop questions so ambiguity is settled up front. During delivery, every handoff in the 15-agent SDLC swarm is a signed, fail-closed gate: uncertain work stops instead of guessing. At the end, humans keep the merge gate and approve releases and anything else that cannot be undone. Because the board is the operator surface, people can see work, owners and progress, including every card an agent has claimed and moved.",
        },
        {
          q: "Does KanbanOS replace Linear or Notion?",
          a: "No. KanbanOS works alongside Linear and Notion rather than replacing them. Each request receives one Graph ID when it is planned, and that ID follows the work across the KanbanOS board, Linear and Notion, so status stays consistent wherever your team looks. Product and engineering leads keep their existing tracking and documentation habits while agents work from the same plan. On top of them, KanbanOS adds the agent layer: planning injected into coding agents, shared memory and skills across every runtime, and a gated delivery swarm, all on a board agents can actually move.",
        },
        {
          q: "How does KanbanOS turn a request into a merged pull request?",
          a: "KanbanOS takes a request through four layers. Planning turns a plain ask into a graph-of-thought brief with clarifying questions and a Graph ID, and it fails open, so planning never blocks a run. Agent Substrate gives every agent the same context, skills and ledger. The 15-agent SDLC swarm then works the lifecycle from scoping to verification in parallel worktrees, with signed, fail-closed verdicts at each handoff. Finally, the ship loop opens a pull request and drives review until it passes, and a human approves the merge, with each stage visible as cards moving through dependency chains.",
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
      highlights: ["Planning injected into the agents you already run", "A 15-agent SDLC swarm with signed gates", "A Kanban board agents can move, not just decorate"],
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
          body: "Ultrathink injects planning into the agents your team already uses — Claude Code, Grok Build, Hermes and more. Each request is turned into a graph-of-thought brief with one Graph ID that follows the work across every tracker.",
          points: ["One Graph ID across the board, Linear and Notion", "Human-in-the-loop questions before a line is written", "Fails open — planning never blocks a run"],
        },
        {
          beat: "orbit",
          eyebrow: "One shared substrate",
          title: "Every runtime, the same context.",
          body: "Agent Substrate gives every runtime shared memory, skills and a ledger, so a brief written for one agent is understood by all of them — and nothing important lives only in a terminal scrollback.",
          points: ["Runtime, memory, skills and ledger", "MCP and ACP native", "Claims and dispatch across parallel lanes"],
        },
        {
          beat: "gate",
          eyebrow: "A swarm with guardrails",
          title: "Autonomy with a ceiling.",
          body: "Fifteen specialised agents cover the lifecycle from scoping to verification. Every handoff is a signed, fail-closed gate, and the ship loop can open a pull request and drive review until it passes.",
          points: ["15-agent SDLC swarm", "Fail-closed, signed verdicts", "Parallel worktrees without parallel noise"],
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
        "Ming is the face-to-face agent: a Tavus persona in an embedded video room on this site, live on booked calls. Ming works from the Ming knowledge base with thirteen fixed tools, twelve during the call and one after it. The attendee receives the Build Plan PDF by email after the call.",
      architecture: [
        "Tavus persona in an embedded video room on the site",
        "Knowledge from the Ming knowledge base",
        "Thirteen fixed tools: twelve during the call, from plan lookup to recall",
        "One tool after the call: the intro-call recap",
        "Build Plan PDF emailed to the attendee, with a blind copy to Ove",
      ],
      buildPlan:
        "Ming drafts one build plan from the catalogue of ten plan ids, and the Build Plan PDF follows by email. This build plan is a draft, not a commitment; Ove confirms the plan in writing.",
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
        "Plan link texted when a call ends, only if the caller opted in; otherwise Ove follows up in writing",
        "Live phone calls and SMS (pending owner sign-off)",
      ],
      buildPlan:
        "Aimee drafts one build plan from the same catalogue of ten plan ids, and the plan link is texted when the call ends only to callers who opted in to plan texts. This build plan is a draft, not a commitment; Ove confirms the plan in writing.",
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
        "Karen is built to draft one build plan in chat from the same catalogue of ten plan ids. This build plan is a draft, not a commitment; Ove confirms the plan in writing.",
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
      "Book an intro call in our embedded video room with Spectrum Web Co. Our SI Solutions Architect host takes the brief, and Ove Govender follows up personally.",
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
    noWallet: "No wallet found in this browser. Install a Solana or Ethereum wallet and try again.",
    failed: "That didn’t work. Try again or pick another method.",
    unavailable: "That sign-in method isn’t switched on yet — please pick another.",
  },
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
  latest: "Latest post",
  archive: "All posts",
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
    next: "Next post",
    faq: "FAQ",
    faqTitle: "Questions, answered.",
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
  latest: "Top story",
  archive: "More stories",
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
    sourcesTitle: "Where this comes from.",
    faq: "FAQ",
    faqTitle: "Questions, answered.",
    end: "That’s the story",
    endTitle: "Building with what’s new?",
    endBody: "Spectrum Web Co ships products, places talent, builds social narratives and builds custom business tools as monthly services.",
    share: "Share on X",
    next: "Next story",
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

export type Tool = {
  slug: string;
  name: string;
  focus: "swarm" | "substrate" | "omega" | "think" | "realm";
  repo: string;
  definition: string;
  seo: PageSeo;
  faq: Faq[];
  tag: string;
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
  url?: string;
  primaryCta: string;
  secondaryCta: NavItem;
  license?: { name: string; url: string };
  version?: string;
  partOf?: string;
};

export const tools: { title: string; headline: string; intro: string; seo: PageSeo; closing: { lead: string; link: NavItem }; items: Tool[] } = {
  title: "Tools",
  headline: "The USSR Stack, with Omega Prime alongside",
  seo: {
    title: "USSR Stack and Omega Prime: SI Agent Tooling",
    description:
      "Ultrathink, Agent Substrate, Agent Swarm and Realm make up the USSR Stack, with Omega Prime alongside. Spectrum Web Co tooling for SI coding agents.",
  },
  intro:
    "Spectrum Web Co builds tooling for SI (Super Intelligence) coding agents. The USSR Stack has four parts. Ultrathink plans each prompt into an XML spec and a graph of thought before an agent codes. Agent Substrate holds runtime, memory, skills and ledger planes, with the Graph ID as its task key. Agent Swarm covers the software development lifecycle with 15 agents on public main. Realm runs agent execution and file changes inside a sandbox. Omega Prime sits alongside the stack as one Python process.",
  closing: {
    lead: "Want the USSR Stack wired into your team’s delivery workflow?",
    link: { label: "Talk to us about agentic delivery.", href: "/contact?interest=ship" },
  },
  items: [
    {
      slug: "agent-swarm",
      name: "Agent Swarm",
      focus: "swarm",
      repo: "https://github.com/swcstudiospace/agent-swarm",
      definition:
        "Agent Swarm is a set of SI (Super Intelligence) coding agents for the software development lifecycle. Public main still says 15 agents, A01 to A15, which cover the lifecycle. The v2.3 branch adds A16 to A30, for 30 agents on the v2.3 branch (pending merge). The code is public on GitHub, and the repository has no licence yet. Built by Spectrum Web Co in Sydney.",
      seo: {
        title: "Agent Swarm: SI Agents Across the SDLC",
        description:
          "Agent Swarm: 15 agents on public main (A01 to A15) and 30 agents on the v2.3 branch (pending merge). Public code, no licence yet.",
      },
      faq: [
        {
          q: "What does Agent Swarm cover?",
          a: "Agent Swarm is a set of SI coding agents for the software development lifecycle. A01 to A15 cover the lifecycle on public main, and the v2.3 branch extends the roster to A30 (pending merge).",
        },
        {
          q: "How many agents does Agent Swarm have?",
          a: "Public main still says 15 agents, and its README title is “15-Agent”. The 30-agent roster is on the feat/v2.3-thirty-agent-swarm branch, which is not yet merged: 30 agents on the v2.3 branch (pending merge). Its additional agents, A16 to A30, are three domains of five: cloud-native (A16 to A20), cluster (A21 to A25) and Web3 (A26 to A30).",
        },
        {
          q: "How does Agent Swarm schedule runs and record telemetry?",
          a: "Command Center v2.2 runs a continuous scheduler, swarm_run.py. It defaults to 4 in parallel, with a ceiling of 32. Telemetry is written to .swarm/events.jsonl.",
        },
        {
          q: "Is Agent Swarm managed with GSD?",
          a: "Yes. The swarm has been a GSD-managed project since v2.0. GSD-Core multithreading is planned, and work on it is in progress.",
        },
        {
          q: "Is the Agent Swarm code public, and does it have a licence?",
          a: "The code is public on GitHub at github.com/swcstudiospace/agent-swarm. Neither main nor the v2.3 branch has a LICENSE file, so the repository has no licence yet. To talk about adopting it, contact Spectrum Web Co.",
        },
      ],
      tag: "Public code · no licence yet",
      status: "open",
      category: "SI · Multi-agent SDLC",
      blurb: "15 SI agents on public main cover the software development lifecycle, with 30 agents on the v2.3 branch (pending merge).",
      pitch:
        "Agent Swarm is a set of SI coding agents for the software development lifecycle. Public main has 15 agents, A01 to A15, and Command Center v2.2 adds a continuous scheduler. The v2.3 branch adds cloud-native, cluster and Web3 domains: 30 agents on the v2.3 branch (pending merge).",
      highlights: ["15 agents on public main, A01 to A15", "30 agents on the v2.3 branch (pending merge)", "Public code · no licence yet"],
      aboutTitle: "What is Agent Swarm?",
      about:
        "Agent Swarm is a GSD-managed project from v2.0. Its public code is on GitHub and has no licence yet. Public main still says 15 agents, A01 to A15, covering the software development lifecycle. The v2.3 branch carries the 30-agent roster: 30 agents on the v2.3 branch (pending merge).",
      sections: [
        {
          eyebrow: "The roster",
          title: "Fifteen on main, thirty on the v2.3 branch.",
          body: "Public main still says 15 agents: A01 to A15 cover the software development lifecycle. The v2.3 branch carries the 30-agent roster, 30 agents on the v2.3 branch (pending merge), with A16 to A30 in three domains of five: cloud-native (A16 to A20), cluster (A21 to A25) and Web3 (A26 to A30).",
          points: ["A01 to A15 on public main", "Cloud-native, cluster and Web3 domains", "30 agents on the v2.3 branch (pending merge)"],
        },
        {
          eyebrow: "Scheduling",
          title: "A continuous scheduler.",
          body: "Command Center v2.2 runs a continuous scheduler, swarm_run.py. It defaults to 4 in parallel, with a ceiling of 32, and telemetry is written to .swarm/events.jsonl.",
          points: ["swarm_run.py continuous scheduler", "Default 4 in parallel, ceiling 32", "Telemetry in .swarm/events.jsonl"],
        },
        {
          eyebrow: "Planning",
          title: "Managed with GSD.",
          body: "The swarm has been a GSD-managed project since v2.0. GSD-Core multithreading is planned, and work on it is in progress.",
          points: ["GSD-managed project from v2.0", "GSD-Core multithreading: planned"],
        },
        {
          eyebrow: "Licence",
          title: "Public code, no licence yet.",
          body: "The code is public on GitHub at github.com/swcstudiospace/agent-swarm. There is no LICENSE file on main or on the v2.3 branch, so the repository has no licence yet.",
          points: ["Public repository on GitHub", "No LICENSE on main or the v2.3 branch", "Labelled Public code · no licence yet"],
        },
      ],
      audienceTitle: "For engineering teams that ship with agents.",
      audience: "Agent Swarm is for engineering teams that want to read and evaluate an SI agent roster for the software development lifecycle, with public code that has no licence yet.",
      audienceList: ["Teams already running SI coding agents", "Platform and developer-experience teams", "Engineering leaders mapping agents onto the delivery lifecycle", "Studios shipping several products at once"],
      primaryCta: "View the repo on GitHub",
      url: "https://github.com/swcstudiospace/agent-swarm",
      secondaryCta: { label: "Talk to us about agentic delivery", href: "/contact?interest=ship" },
      partOf: "kanbanos",
    },
    {
      slug: "agent-substrate",
      name: "Agent Substrate",
      focus: "substrate",
      repo: "",
      definition:
        "Agent Substrate is four planes for SI (Super Intelligence) coding agents: runtime, memory, skills and ledger. Agent-to-substrate is MCP and client-to-agent is ACP. The task key is the Graph ID, minted by Ultrathink, and Notion and Linear stay the source of truth. The repository is private and the tool is in build, with early access by request. Built by Spectrum Web Co in Sydney.",
      seo: {
        title: "Agent Substrate: Four Planes for SI Agents",
        description:
          "Four planes for SI agents: runtime, memory, skills and ledger, with the Graph ID as task key. In build, private repository, early access by request.",
      },
      faq: [
        {
          q: "What does Agent Substrate do?",
          a: "Agent Substrate holds agent work across four planes: runtime, memory, skills and ledger. Agent-to-substrate is MCP, the Model Context Protocol, and client-to-agent is ACP, the Agent Client Protocol. The task key is the Graph ID, and Notion and Linear stay the source of truth. The repository is private, the tool is in build, and early access is by request.",
        },
        {
          q: "How does Agent Substrate handle memory and skills?",
          a: "Memory and skills are two of the four planes. The memory index runs on Postgres with Timescale, and Hindsight provides memory. Sessions ingest each registered repository’s docs/, README.md and .planning/PROJECT.md, not every .planning folder.",
        },
        {
          q: "What does Agent Substrate run on?",
          a: "The stack is a Postgres and Timescale memory index, a Greptime append-only events ledger, a DragonflyDB cache, Hindsight memory and RAGFlow documents. Five Railway services run in two projects over Tailscale.",
        },
        {
          q: "What has shipped in Agent Substrate?",
          a: "v1.1 shipped swarm identities, graph_bind and governed swarm memory. v1.2 shipped swarm leases, where a lease reaches only its holder, signed handoffs, workspace install and a lessons bank. v1.3, build-plan completion, is in progress.",
        },
        {
          q: "Is Agent Substrate available, and how do I get early access?",
          a: "Agent Substrate is private and in build. There is no public repository and no public URL. Early access is by request, and Notion and Linear stay the source of truth.",
        },
      ],
      tag: "In build · Early access by request",
      status: "build",
      category: "SI · Agent infrastructure",
      blurb: "Four planes (runtime, memory, skills and ledger), with Graph ID as the task key, MCP from agent to substrate and ACP from client to agent.",
      pitch:
        "Agent Substrate holds agent work across four planes: runtime, memory, skills and ledger. The task key is the Graph ID, minted by Ultrathink. Agent-to-substrate is MCP and client-to-agent is ACP, and Notion and Linear stay the source of truth. The repository is private, and the tool is in build with early access by request.",
      highlights: ["Runtime, memory, skills and ledger", "Graph ID as the task key, minted by Ultrathink", "MCP agent-to-substrate, ACP client-to-agent"],
      aboutTitle: "What is Agent Substrate?",
      about:
        "Agent Substrate is four planes under SI coding agents: runtime, memory, skills and ledger. It is private and in build, with early access by request. Shipped so far: v1.1 and v1.2. Notion and Linear stay the source of truth, and the task key is the Graph ID.",
      sections: [
        {
          eyebrow: "Four planes",
          title: "Runtime, memory, skills, ledger.",
          body: "Agent Substrate organises agent work into four planes. Agent-to-substrate runs over MCP and client-to-agent over ACP. The task key is the Graph ID, which Ultrathink mints in the form ut-, then a base-36 timestamp and eight hex characters.",
          points: ["Runtime, memory, skills and ledger", "MCP from agent to substrate", "ACP from client to agent"],
        },
        {
          eyebrow: "Shipped and in progress",
          title: "v1.1 and v1.2 are shipped.",
          body: "v1.1 added swarm identities, graph_bind and governed swarm memory. v1.2 added swarm leases, where a lease reaches only its holder, signed handoffs, workspace install and a lessons bank. v1.3, build-plan completion, is in progress.",
          points: ["v1.1: swarm identities, graph_bind, governed swarm memory", "v1.2: swarm leases, signed handoffs, workspace install, lessons bank", "v1.3: build-plan completion, in progress"],
        },
        {
          eyebrow: "Stack",
          title: "The stack behind the planes.",
          body: "The memory index runs on Postgres with Timescale, the events ledger is an append-only Greptime store, the cache runs on DragonflyDB, memory runs on Hindsight and documents on RAGFlow. Five Railway services run in two projects over Tailscale.",
          points: ["Postgres and Timescale memory index", "Greptime append-only events ledger", "DragonflyDB cache, Hindsight memory, RAGFlow documents"],
        },
        {
          eyebrow: "Status",
          title: "Private, in build.",
          body: "Agent Substrate is private and in build. There is no public repository or public URL. Early access is by request, and Notion and Linear stay the source of truth.",
        },
      ],
      audienceTitle: "For teams outgrowing one terminal.",
      audience: "Agent Substrate is for teams running several SI coding agents who want shared memory and skills across runtimes, a ledger plane for their work, and the Graph ID as the task key, with Notion and Linear as the source of truth.",
      audienceList: ["Teams on multiple agent runtimes", "Platform teams building agent workflows", "Operators who want a ledger plane for agent work", "Teams that want Notion and Linear as the source of truth"],
      primaryCta: "Request early access",
      secondaryCta: { label: "Talk to us about early access", href: "/contact?interest=ship" },
      partOf: "kanbanos",
    },
    {
      slug: "omega",
      name: "Omega Prime",
      focus: "omega",
      repo: "https://github.com/swcstudiospace/omes-bot",
      definition:
        "Omega Prime is one Python process, package omega-prime 0.1.0, licensed AGPL-3.0-only. Hermes and oh-my-pi run inside it as behaviour ports, with Prime Agent logic alongside them. Prime capabilities default off. It ships an MCP tool host and a Grok Bot template; that template is not proof of a connected Grok account or a published listing. Built by Spectrum Web Co in Sydney.",
      seo: {
        title: "Omega Prime: One Python Process, AGPL-3.0-only",
        description:
          "Omega Prime is one Python process, package omega-prime 0.1.0, AGPL-3.0-only. Hermes and oh-my-pi run as behaviour ports; Prime capabilities default off.",
      },
      faq: [
        {
          q: "How does Omega Prime relate to Hermes and oh-my-pi?",
          a: "Omega Prime runs Hermes and oh-my-pi inside one Python process, package omega-prime 0.1.0. Hermes provides the conversation loop and oh-my-pi provides the harness, both as behaviour ports. Prime Agent logic sits alongside them as a Rust workspace pinned in the repository as a read-only submodule.",
        },
        {
          q: "What is the Omega Prime package version and licence?",
          a: "The package is omega-prime 0.1.0, licensed AGPL-3.0-only. The licence is in the LICENSE file, and the package metadata is in pyproject.toml, both in the repository on GitHub.",
        },
        {
          q: "How many tools does Omega Prime have?",
          a: "Omega Prime lists 121 tools (pending count; the generated catalogue lists 168). The catalogue has 168 entries, and 14 of them are optional Red Team tools that stay off unless switched on.",
        },
        {
          q: "Are Prime capabilities and the Red Team pack on by default?",
          a: "No. Prime capabilities default off, and the optional Red Team pack stays off unless switched on. Verification gates run in an OpenShell sandbox when sandboxing is enabled, under a policy file. With no sandbox binary, gates fail closed (sandbox_unavailable).",
        },
        {
          q: "Does Omega Prime connect to Grok Bot?",
          a: "Omega Prime ships a Grok Bot template. That template is not proof of a connected Grok account or a published listing. Grok Bot connection pending owner confirmation.",
        },
      ],
      tag: "AGPL-3.0-only · 0.1.0",
      status: "open",
      category: "SI · Python agent",
      blurb: "One Python process with Hermes and oh-my-pi as behaviour ports. Prime capabilities default off, and the Red Team pack stays off unless switched on.",
      pitch:
        "Omega Prime is one Python process, package omega-prime 0.1.0, licensed AGPL-3.0-only. It runs Hermes and oh-my-pi as behaviour ports, with Prime Agent logic alongside them, and it ships an MCP tool host. Prime capabilities default off, and the Grok Bot template is not proof of a connected Grok account or a published listing.",
      highlights: ["One Python process, package omega-prime 0.1.0", "121 tools (pending count; the generated catalogue lists 168)", "Prime capabilities default off; Red Team pack optional"],
      aboutTitle: "What is Omega Prime?",
      about:
        "Omega Prime is one Python process, licensed AGPL-3.0-only. Hermes and oh-my-pi run inside it as behaviour ports, and its Prime Agent logic is a Rust workspace pinned in the repository as a read-only submodule. Prime capabilities default off. The code is on GitHub.",
      sections: [
        {
          eyebrow: "One process",
          title: "One Python process.",
          body: "Omega Prime is package omega-prime 0.1.0, one Python process. Hermes runs its conversation loop and oh-my-pi runs its harness, both as behaviour ports, with Prime Agent logic alongside them.",
          points: ["Package omega-prime 0.1.0", "Hermes (conversation loop) and oh-my-pi (harness)", "Prime Agent logic pinned as a read-only submodule"],
        },
        {
          eyebrow: "Tools",
          title: "An MCP tool host.",
          body: "Omega Prime ships an MCP tool host. Its tool count is 121 tools (pending count; the generated catalogue lists 168), and 14 of the catalogue’s entries are optional Red Team tools that stay off unless switched on.",
          points: ["MCP tool host", "121 tools (pending count; the generated catalogue lists 168)", "14 optional Red Team tools, off unless switched on"],
        },
        {
          eyebrow: "Gates and surfaces",
          title: "Gates fail closed.",
          body: "Verification gates run in an OpenShell sandbox when sandboxing is enabled, under a policy file. With no sandbox binary, gates fail closed (sandbox_unavailable). Prime reports session state to herdr panes. Concurrent runs in herdr (pending).",
          points: ["OpenShell sandbox under a policy file", "Gates fail closed without a sandbox binary", "Concurrent runs in herdr (pending)"],
        },
        {
          eyebrow: "Status",
          title: "Off by default, pending where marked.",
          body: "Prime capabilities default off. The Grok Bot template ships, but it is not proof of a connected Grok account or a published listing. Grok Bot connection pending owner confirmation. Omega Prime installs a Notion task dashboard from a template. A standalone dashboard UI (pending).",
          points: ["Prime capabilities default off", "Grok Bot connection pending owner confirmation", "Standalone dashboard UI (pending)"],
        },
      ],
      audienceTitle: "For developers who want one clean desk.",
      audience: "Omega Prime is for developers who want one Python process for agent work, with Hermes and oh-my-pi as behaviour ports and Prime capabilities switched on only when they choose.",
      audienceList: ["Python developers building with agents", "Teams that want Hermes and oh-my-pi as behaviour ports", "Engineers who want capabilities off until they switch them on"],
      primaryCta: "View the repo on GitHub",
      url: "https://github.com/swcstudiospace/omes-bot",
      secondaryCta: { label: "Talk to us about agentic delivery", href: "/contact?interest=ship" },
      license: { name: "AGPL-3.0-only", url: "https://www.gnu.org/licenses/agpl-3.0.html" },
      version: "0.1.0",
    },
    {
      slug: "ultrathink",
      name: "Ultrathink",
      focus: "think",
      repo: "https://github.com/swcstudiospace/claude-ultrathink",
      definition:
        "Ultrathink is a planning tool for SI (Super Intelligence) coding agents. It rewrites each non-trivial prompt into an XML spec, builds a graph of thought that ends in parallel waves, and asks up to four clarifying questions before code is written. It is published as claude-ultrathink under AGPL-3.0-or-later. Built by Spectrum Web Co in Sydney.",
      seo: {
        title: "Ultrathink: Planning for SI Coding Agents",
        description:
          "Ultrathink rewrites each prompt into an XML spec, builds a graph of thought with parallel waves and asks up to four clarifying questions. AGPL-3.0-or-later.",
      },
      faq: [
        {
          q: "How does Ultrathink plan a prompt before coding starts?",
          a: "Ultrathink rewrites each non-trivial prompt into an XML spec. It builds a graph of thought from that spec, and the graph ends in parallel execution waves. Up to four clarifying (HITL) questions are asked before code is written, so ambiguity is settled first. Ultrathink also mints the Graph ID that Agent Substrate uses as its task key.",
        },
        {
          q: "Which coding agents does Ultrathink run in?",
          a: "Ultrathink runs in Claude Code, Grok Build, Hermes Agent, Muse Code, Omp and Prime Agent. A native Grok Bot host exists at bin/ultrathink-grokbot, but its compatibility is not verified. GPT Dot is pending.",
        },
        {
          q: "What does tracking add in Notion and Linear?",
          a: "With tracking on, each prompt gets one Notion Task row on the Agent Task Graph board. Each graph node gets a Linear issue and a Notion Issue row, and each rationale step gets a Linear sub-issue and a Notion Sub-Issue row. A node’s Linear issue is blocked by the issues of the nodes it depends on. Greptile-gated shipping is optional.",
        },
        {
          q: "What has Ultrathink produced in our own tracker?",
          a: "In one graph in our tracker, Ultrathink produced 8 node issues and 57 sub-issues. That is a single graph, shown as an example.",
        },
        {
          q: "What licence and version is Ultrathink on?",
          a: "Ultrathink is licensed AGPL-3.0-or-later, as stated in the LICENSE file in the repository. The package version is 1.4.0, and the latest GitHub release is v0.3.0.",
        },
      ],
      tag: "AGPL-3.0-or-later · 1.4.0",
      status: "open",
      category: "SI · Planning tool",
      blurb: "Rewrites each prompt into an XML spec, builds a graph of thought with parallel waves and asks clarifying questions before code is written.",
      pitch:
        "Ultrathink gives SI coding agents a plan before they write code. Each non-trivial prompt becomes an XML spec, the spec becomes a graph of thought that ends in parallel waves, and up to four clarifying questions are asked first. With tracking on, prompts, graph nodes and rationale steps get rows and issues in Notion and Linear.",
      highlights: [
        "XML specs and a graph of thought with parallel waves",
        "Up to four clarifying (HITL) questions before code",
        "Optional tracking in Notion and Linear, and Greptile-gated shipping",
      ],
      aboutTitle: "What is Ultrathink?",
      about:
        "Ultrathink is published as claude-ultrathink under AGPL-3.0-or-later, with the LICENSE file in the repository. The package version is 1.4.0, and the latest GitHub release is v0.3.0. It runs in Claude Code, Grok Build, Hermes Agent, Muse Code, Omp and Prime Agent, and it mints the Graph ID that Agent Substrate uses as its task key.",
      sections: [
        {
          eyebrow: "Plan",
          title: "Every prompt becomes a spec.",
          body: "Each non-trivial prompt is rewritten into an XML spec. The spec is expanded into a graph of thought that ends in parallel execution waves.",
          points: ["XML spec for each non-trivial prompt", "Graph of thought", "Parallel execution waves"],
        },
        {
          eyebrow: "Ask",
          title: "Up to four questions first.",
          body: "Ultrathink asks up to four clarifying (HITL) questions before any code is written, so ambiguity is settled before the work starts.",
        },
        {
          eyebrow: "Track",
          title: "Notion and Linear, when tracking is on.",
          body: "With tracking on, each prompt gets one Notion Task row on the Agent Task Graph board. Each graph node gets a Linear issue and a Notion Issue row, and each rationale step gets a Linear sub-issue and a Notion Sub-Issue row. A node’s Linear issue is blocked by the issues of the nodes it depends on.",
          points: ["One Notion Task row per prompt", "Linear issue and Notion Issue per graph node", "Blocked by the nodes it depends on"],
        },
        {
          eyebrow: "Hosts and shipping",
          title: "Where it runs.",
          body: "Ultrathink runs in Claude Code, Grok Build, Hermes Agent, Muse Code, Omp and Prime Agent. A native Grok Bot host exists, but its compatibility is not verified. GPT Dot is pending. Greptile-gated shipping is optional.",
          points: ["Hosts: Claude Code, Grok Build, Hermes Agent, Muse Code, Omp, Prime Agent", "Grok Bot host: compatibility not verified", "GPT Dot (pending)"],
        },
      ],
      audienceTitle: "For anyone who has watched an agent guess.",
      audience: "Ultrathink is for developers and engineering teams who want SI coding agents to plan and ask before they write code, with tracking in Notion and Linear when they want it.",
      audienceList: ["Claude Code and Grok Build users", "Teams tracking work in Linear or Notion", "Teams that want Greptile-gated shipping", "Anyone tired of rework from vague prompts"],
      primaryCta: "View the repo on GitHub",
      url: "https://github.com/swcstudiospace/claude-ultrathink",
      secondaryCta: { label: "Talk to us about agentic delivery", href: "/contact?interest=ship" },
      license: { name: "AGPL-3.0-or-later", url: "https://www.gnu.org/licenses/agpl-3.0.html" },
      version: "1.4.0",
      partOf: "kanbanos",
    },
    {
      slug: "realm",
      name: "Realm",
      focus: "realm",
      repo: "https://github.com/swcstudiospace/realm",
      definition:
        "Realm is the agent sandbox of the USSR Stack, alongside Ultrathink, Agent Substrate and Agent Swarm. It runs an agent’s execution and file mutations inside a digest-pinned rootless Podman container running NVIDIA OpenShell, which runs AgentOS. The code is public on GitHub with no licence yet, and Realm is in build. Built by Spectrum Web Co in Sydney.",
      seo: {
        title: "Realm: Agent Sandbox for the USSR Stack",
        description:
          "Realm runs agent execution and file changes inside a sandbox: a rootless Podman container running NVIDIA OpenShell. In build, public code, no licence yet.",
      },
      faq: [
        {
          q: "What is Realm?",
          a: "Realm is the agent sandbox of the USSR Stack, alongside Ultrathink, Agent Substrate and Agent Swarm. It runs an agent’s execution and file mutations inside a sandbox. Realm is greenfield and in build, and no v1 requirement is validated yet.",
        },
        {
          q: "How does Realm sandbox an agent?",
          a: "Realm runs an agent’s execution and file mutations inside a digest-pinned rootless Podman container, which runs NVIDIA OpenShell and AgentOS. A TypeScript client reaches Anda Engine components. Podman is the only supported container engine in v1.",
        },
        {
          q: "What happens when the policy requires the realm?",
          a: "Every file mutation lands inside the realm or fails closed. Advisory policy is the default, and fail-closed is opt-in.",
        },
        {
          q: "How do I reach Realm?",
          a: "Realm has three surfaces. An Omp plugin autostarts per session and shows whether the realm is active or disconnected. A standalone CLI runs a long-running local daemon, with up, down, status and doctor commands. The third surface is MCP and ACP.",
        },
        {
          q: "Which platforms does Realm support, and what is its licence?",
          a: "Linux is the only verified target. The code is public on GitHub at github.com/swcstudiospace/realm, and the repository has no licence yet.",
        },
      ],
      tag: "In build · Public code, no licence yet",
      status: "build",
      category: "SI · Agent sandbox",
      blurb: "The agent sandbox of the USSR Stack. Every file change lands inside the realm or fails closed when the policy requires it.",
      pitch:
        "Realm is the agent sandbox of the USSR Stack. It runs an agent’s execution and file mutations inside a digest-pinned rootless Podman container running NVIDIA OpenShell, and it is reached through an Omp plugin, a standalone CLI with a local daemon, and MCP and ACP surfaces. Realm is in build, and Linux is the only verified target.",
      highlights: ["Execution and file mutations inside a sandbox", "Omp plugin, standalone CLI, MCP and ACP surfaces", "Linux verified; Podman the only engine in v1"],
      aboutTitle: "What is Realm?",
      about:
        "Realm is the agent sandbox of the USSR Stack. It is greenfield and in build, and no v1 requirement is validated yet. The code is public on GitHub, and the repository has no licence yet.",
      sections: [
        {
          eyebrow: "Sandbox",
          title: "Execution inside the realm.",
          body: "Realm runs an agent’s execution and file mutations inside a digest-pinned rootless Podman container. NVIDIA OpenShell runs inside it and runs AgentOS, and a TypeScript client reaches Anda Engine components.",
          points: ["Digest-pinned rootless Podman container", "NVIDIA OpenShell running AgentOS", "TypeScript client to Anda Engine components"],
        },
        {
          eyebrow: "Surfaces",
          title: "Three ways in.",
          body: "An Omp plugin autostarts per session and shows whether the realm is active or disconnected. A standalone CLI with a long-running local daemon offers up, down, status and doctor. MCP and ACP surfaces complete the set.",
          points: ["Omp plugin, autostarts per session", "Standalone CLI with a local daemon", "MCP and ACP surfaces"],
        },
        {
          eyebrow: "The rule",
          title: "Land inside, or fail closed.",
          body: "When the policy requires the realm, every file mutation lands inside it or fails closed. Advisory policy is the default, and fail-closed is opt-in.",
          points: ["Advisory policy by default", "Fail-closed is opt-in", "Every file mutation lands inside or fails closed"],
        },
        {
          eyebrow: "Status",
          title: "In build, Linux first.",
          body: "Realm is greenfield and in build, and no v1 requirement is validated yet. Linux is the only verified target, and Podman is the only supported container engine in v1. The code is public on GitHub, with no licence yet.",
          points: ["Public code · no licence yet", "Linux is the only verified target", "Podman is the only supported engine in v1"],
        },
      ],
      audienceTitle: "For teams that want agent execution contained.",
      audience: "Realm is for teams that want an agent’s execution and file changes kept inside a sandbox, with a policy that can require the realm. Linux is the only verified target today.",
      audienceList: ["Teams running agents that change files", "Platform teams that want execution kept inside a sandbox", "Teams that want an advisory policy now and fail-closed later", "Linux teams running Podman"],
      primaryCta: "View the repo on GitHub",
      url: "https://github.com/swcstudiospace/realm",
      secondaryCta: { label: "Talk to us about agentic delivery", href: "/contact?interest=ship" },
    },
  ],
};
