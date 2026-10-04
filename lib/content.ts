export type NavItem = { label: string; href: string; locked?: boolean };

export type Faq = { q: string; a: string };

export type PageSeo = { title: string; description: string };

export const site = {
  brand: "Spectrum Web Co",
  tagline: "Software Engineering Collective",
  location: "Sydney, Australia",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.spectrumweb.co",
  meta: {
    title: "Spectrum Web Co — AI & Web3 Software Engineering Collective, Sydney",
    description:
      "Sydney Software Engineering Collective building AI and Web3 products for teams across Australia. Ship a product or hire talent as a monthly service.",
  },
  updated: "2026-10-01",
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
  { label: "About", href: "/about" },
  { label: "Blog", href: "/blog" },
  { label: "Guides", href: "/guides", locked: true },
];

export const footer = {
  primary: [
    { label: "Services", href: "/services" },
    { label: "Products", href: "/products" },
    { label: "About", href: "/about" },
    { label: "Blog", href: "/blog" },
    { label: "Talk to us", href: "/contact" },
    { label: "Book a meeting", href: "/book" },
  ] as NavItem[],
  members: [
    { label: "Guides", href: "/guides", locked: true },
    { label: "Sign up / Log in", href: "/login" },
    { label: "Newsletter", href: "/newsletter" },
  ] as NavItem[],
  social: socials.map((s) => ({ label: s.label, href: s.href })),
  legal: [
    { label: "Privacy", href: "/privacy" },
    { label: "Terms", href: "/terms" },
  ] as NavItem[],
  newsletter: {
    title: "The newsletter",
    line: "AI updates, trends and shipping notes. Roughly monthly.",
  },
};

export const home = {
  hero: {
    title: "AI & Web3 Software Engineering Collective.",
    sub: "A Sydney-based Software Engineering Collective building AI and Web3 products. We ship products, place talent and build social narratives — sold as monthly services.",
  },
  about: {
    eyebrow: "Who we are",
    title: "What is Spectrum Web Co?",
    answer:
      "Spectrum Web Co is a Software Engineering Collective based in Sydney, Australia. We design, build and launch AI and Web3 software, and we sell the work as monthly services — so every engagement is tied to an outcome, not a pile of hours.",
    facts: [
      "Headquartered in Sydney, working with teams across Australia",
      "Specialists in AI and Web3 software",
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
        line: "Discovery, build, launch and a monthly release rhythm for new or half-built products.",
      },
      {
        label: "Recruiting & Talent Placement",
        href: "/services/recruiting",
        line: "Role intake, sourced pipelines and interview-ready shortlists on a monthly retainer.",
      },
      {
        label: "Social Narratives",
        href: "/services/social-narratives",
        line: "Business-first short-form stories tied to real product proof. Launching soon.",
      },
    ],
  },
  build: {
    eyebrow: "What we build",
    title: "AI, Web3 and modern web software.",
    line: "The same stack we ship our own products on.",
    items: [
      {
        title: "AI agents and agentic workflows",
        line: "Agents that plan, build and verify their own work — with humans keeping the irreversible calls.",
      },
      {
        title: "AI features and automations",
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
    line: "Spectrum Web Co works with founders, teams and businesses across Australia that need AI or Web3 software to actually ship — new ideas, stalled builds, teams adding AI, and companies hiring engineers and operators.",
    items: [
      "Founders with an idea and a deadline",
      "Teams with a half-built product that stalled",
      "Businesses adding AI or Web3 to an existing product",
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
        a: "Spectrum Web Co is a Software Engineering Collective based in Sydney, Australia, that designs, builds and launches AI and Web3 software for teams across Australia. We sell the work as three monthly services: Ship a Product for product development, Recruiting & Talent Placement for hiring engineers and operators, and Social Narratives for short-form video, which is launching soon. Every engagement is tied to a shipped outcome, not a pile of hours.",
      },
      {
        q: "Where is Spectrum Web Co based?",
        a: "Spectrum Web Co is headquartered in Sydney, Australia, and works with founders, startups and businesses right across Australia. Discovery calls, monthly planning and releases all run remotely, so teams in Melbourne, Brisbane, Perth or regional Australia get the same service as teams in Sydney. If you prefer to meet in person, working sessions can be arranged in Sydney.",
      },
      {
        q: "What kind of software do you build?",
        a: "We build AI agents and agentic workflows, AI features and automations, Web3 and Solana-native products, and modern web apps, dashboards and internal tools. Our stack is the same one our own products run on: Next.js and three.js for the web, AI agent tooling for autonomous operations, and Solana when the product needs a ledger. If your brief mixes several of these — for example an AI feature inside a Web3 product — that is exactly what Ship a Product exists for.",
      },
      {
        q: "How do your monthly services work?",
        a: "Every engagement starts with a conversation and a written monthly scope, so you know what the month buys before it begins. Each month we plan together, ship work you can see — live releases, sourced shortlists or published stories, depending on the service — and then adjust the scope as the product earns it. There is no lock-in beyond the month: scale the scope up, down or sideways as priorities change.",
      },
      {
        q: "How much does it cost?",
        a: "It depends on what needs to ship. Spectrum Web Co doesn’t publish price lists, because a stalled build, a first product and a hiring retainer are genuinely different engagements. Tell us what you need built or who you need to hire through the contact page or a 30-minute intro call, and we’ll reply with a clear written monthly scope — what’s included, what ships, and what it costs.",
      },
      {
        q: "Can you take over a half-built product?",
        a: "Yes — taking over stalled builds is one of the main reasons teams call Spectrum Web Co. Through Ship a Product, we review what exists, agree the first shippable slice with you, finish it, launch it on a real domain, and keep releasing every month after that. You keep ownership of the code, the accounts and the documentation throughout.",
      },
      {
        q: "Do you help teams hire?",
        a: "Yes. Recruiting & Talent Placement is our monthly recruitment retainer: we run role intake, scorecards, targeted sourcing and interview-ready shortlists for engineering, product, operations and growth roles, including AI and Web3 talent. Your team interviews fewer, better candidates while we handle outreach, scheduling, references and offer support until the seat is filled.",
      },
      {
        q: "Who owns the code you write?",
        a: "You do — full stop. When Spectrum Web Co builds your product, you keep ownership of the code, the accounts and the documentation from day one. We handle deployment, monitoring and handover inside the monthly service, but there is no platform lock-in and no hostage code: if you ever take the build in-house or elsewhere, everything goes with you.",
      },
      {
        q: "What products has Spectrum Web Co built?",
        a: "Spectrum Web Co has built four live products: KanbanOS, an agentic software-delivery platform; ClippyOS, an operating system for clipping agencies; Desk Lanes, a pay-to-rank board for Grok Bots; and Auctioning, play-to-rank business racing on Solana. All four are live on real domains, and they were scoped, built and launched by the same Sydney team that works with clients — they’re the proof behind our services.",
      },
      {
        q: "What happens on an intro call?",
        a: "You book a 30-minute Google Meet — or start one straight away from the booking page. Our AI video agent, powered by Tavus, hosts the call: it joins on time, asks about what you’re building or hiring for, and captures the detail. The call is transcribed (video isn’t recorded), founder Ove Govender reads every transcript, and follows up personally — usually within one business day — with next steps or a written monthly scope.",
      },
      {
        q: "What do members get?",
        a: "A free Spectrum Web Co account unlocks our members-only guides on scoping, building and shipping AI and Web3 software, and lets you request access to private repositories in our GitHub organisation. Sign-up takes seconds with no passwords: use Google, X, an email magic link, your mobile number, or a Solana or Ethereum wallet. Members can also opt into the newsletter for AI updates and shipping notes.",
      },
      {
        q: "How do we get started?",
        a: "Three ways: book a 30-minute intro call on Google Meet, send us a message through the contact page — telling us whether you’d prefer a reply by email or a call — or reach us on X at @spectrumwebco. Whichever you choose, we’ll reply with a clear written monthly scope for your build or hire. Most engagements start with a conversation and can kick off within days, not months.",
      },
    ],
  },
  newsletter: {
    eyebrow: "Newsletter",
    title: "AI updates, straight to your inbox.",
    line: "What’s changing in AI and Web3 and what it means for teams that ship — roughly once a month. Double opt-in, and you can unsubscribe any time.",
  },
  latest: {
    eyebrow: "From the blog",
    title: "AI updates, trends and shipping notes.",
    line: "What’s changing in AI and Web3, and what it means for teams that ship software.",
    cta: { label: "Read the blog", href: "/blog" },
  },
  final: {
    title: "Ready to talk?",
    sub: "Tell us what you need shipped, who you need hired, or the narrative you need built. We’ll reply with a clear monthly scope.",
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
  headline: "AI & Web3 development services",
  intro:
    "Spectrum Web Co sells solved problems. Three monthly offers: two open for booking conversations, one launching after we prove it on our own products.",
  seo: {
    title: "AI & Web3 Development Services, Sydney",
    description:
      "AI and Web3 development services from a Sydney software collective: ship a product, hire engineers and operators, and (soon) short-form video.",
  },
  items: [
    {
      id: "ship-a-product",
      name: "Ship a Product",
      headline: "MVP & AI product development",
      definition:
        "Ship a Product is a monthly product-development service from Spectrum Web Co, a Sydney Software Engineering Collective. We take new or stalled AI and Web3 products to launch, then keep releasing every month.",
      seo: {
        title: "MVP & AI Product Development, Sydney",
        description:
          "Monthly product development from a Sydney team. We scope, build and launch new or half-built AI and Web3 products, then keep shipping releases.",
      },
      faq: [
        {
          q: "Can you take over a half-built product?",
          a: "Yes. Ship a Product is built for new ideas and stalled builds alike. We start by reviewing your existing code, docs and infrastructure, then agree the first shippable slice — the smallest release that proves value. We finish it, launch it on a real domain with monitoring from day one, and keep shipping visible releases every month. You own the code, accounts and documentation throughout.",
        },
        {
          q: "What do you build with?",
          a: "We build with the same stack our own products run on: Next.js and three.js for modern web apps, dashboards and real-time surfaces; AI features, agents and automations for products that need intelligence; and Solana-native development when the product needs a ledger. Because we ship KanbanOS, ClippyOS, Desk Lanes and Auctioning on this stack, your build inherits patterns we’ve already proven in production.",
        },
        {
          q: "Who owns the code?",
          a: "You do. With Ship a Product, you own the code, the accounts and the documentation from the first month. We handle deployment, domains, monitoring and handover as part of the monthly service, and we document as we build — so if you ever take the product in-house or to another team, the whole build goes with you. No lock-in, no hostages.",
        },
        {
          q: "How is Ship a Product priced?",
          a: "Ship a Product runs as a monthly service with a written scope, and every engagement starts with a conversation — we don’t publish price lists because a rescue, a first build and an ongoing release rhythm cost genuinely different amounts. Tell us what needs to ship through the contact page or a 30-minute intro call, and we’ll reply with what a month looks like: what’s included, what ships, and what it costs.",
        },
        {
          q: "Do you work with teams outside Sydney?",
          a: "Yes. Spectrum Web Co is headquartered in Sydney, Australia, and Ship a Product serves teams right across Australia. Discovery, monthly planning, demos and releases all run remotely, so a team in Melbourne, Brisbane, Perth or regional Australia gets exactly the same service. If you’re Sydney-based and prefer a face-to-face kickoff, that can be arranged.",
        },
      ],
      status: "Booking conversations",
      category: "Product engineering · Monthly",
      problem: "An idea or half-built product needs to go live and keep shipping.",
      outcomeLabel: "Outcome",
      outcomeTitle: "What does Ship a Product deliver?",
      outcome: "Ship a Product delivers a live product on a real domain, visible releases every month, and a roadmap you steer.",
      getLabel: "What you get",
      get: ["Discovery → build → launch", "Iterative releases you can see", "Operator owns the roadmap with us"],
      ctas: [{ label: "Talk about shipping", href: "/contact?interest=ship" }],
      pitch:
        "You bring the problem; we ship the product. Discovery, build, launch and a steady release rhythm — run as one monthly service by a small senior team that owns the outcome with you.",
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
          title: "Modern stacks. Senior hands.",
          body: "We build on the tools we use for our own products — modern web, AI and Web3 — and work in short, visible cycles so you can see progress every week instead of waiting for a big reveal.",
          points: ["Web apps, dashboards and real-time surfaces", "AI features, agents and automations", "Solana-native when the product needs a ledger"],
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
          body: "KanbanOS, ClippyOS, Desk Lanes and Auctioning were all shipped this way — scoped, built and launched by the same team. They’re live, and you can try every one of them.",
        },
      ],
      audienceTitle: "Who is Ship a Product for?",
      audience: "Ship a Product is for founders, teams and businesses that need software live — new ideas, stalled builds, internal tools, and AI or Web3 additions to existing products.",
      audienceList: [
        "Founders with an idea and a deadline",
        "Teams with a half-built product that stalled",
        "Businesses that need an internal tool that actually ships",
        "Companies adding AI or Web3 to an existing product",
      ],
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
      headline: "AI & Web3 tech recruitment",
      definition:
        "Recruiting & Talent Placement is a monthly recruitment retainer from Spectrum Web Co in Sydney. We run role intake, targeted sourcing and interview-ready shortlists for engineering, product, operations and growth roles, including AI and Web3 talent.",
      seo: {
        title: "AI & Web3 Tech Recruitment, Sydney",
        description:
          "Sourced shortlists for AI, Web3, engineering and product roles, run as a monthly retainer by a Sydney team. Interview fewer, better candidates.",
      },
      faq: [
        {
          q: "Which roles do you recruit for?",
          a: "We recruit for engineering, product, operations and growth roles — from a startup’s first key hires to scale-ups building out engineering and operations teams. That includes hard-to-fill AI and Web3 talent: agent engineers, ML practitioners, Solana developers and technical operators. If your role sits outside these bands, ask anyway — the intake session will tell us quickly whether we’re the right team for the search.",
        },
        {
          q: "How does the monthly retainer work?",
          a: "The retainer keeps us working your roles every week: sourcing, screening, outreach and shortlists move continuously instead of racing other agencies for a placement fee. You get clear weekly progress updates, and you can add, swap or pause roles month to month as hiring priorities change. Most clients start with intake for their hardest role and expand from the first shortlist.",
        },
        {
          q: "What does a shortlist include?",
          a: "A shortlist is a small set of screened candidates with written notes against your scorecard: why each person fits, where the risks are, and what to probe in interview. Every candidate has been screened against the bar we agreed in intake — never CV piles or keyword matches. We also book the interviews for you, so your loop runs on rails from first call to final round.",
        },
        {
          q: "Do you stay involved after the shortlist?",
          a: "Yes — we stay involved through interviews, references and the offer. We brief candidates before each round, gather honest feedback after, keep warm candidates warm, and help shape offers that close. The process keeps moving until the seat is filled, and if a search stalls we’ll tell you what the market is saying and adjust the scorecard or strategy with you.",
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
        "We run intake, sourcing and shortlisting as a monthly retainer, so your team interviews fewer, better people — and spends its time on the conversations that matter.",
      sections: [
        {
          beat: "swarm",
          eyebrow: "The problem",
          title: "Hiring is drowning in noise.",
          body: "A job post can pull in hundreds of applications and very little signal. Hiring managers lose weeks to screening, and the strongest candidates drift away while the process catches up.",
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
          points: ["Targeted, personal outreach", "Engineering, product, operations and growth roles", "Weekly pipeline updates"],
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
          body: "We stay involved through interviews, references and the offer — keeping candidates warm and the process moving until the seat is filled.",
        },
        {
          beat: "orbit",
          eyebrow: "The retainer",
          title: "Working your roles every week.",
          body: "A monthly retainer keeps us focused on your roles with clear weekly updates, instead of racing other agencies for a fee. Add, swap or pause roles month to month.",
          points: ["Weekly progress updates", "Roles added or paused monthly", "One team that learns your culture"],
        },
      ],
      audienceTitle: "Who is Recruiting & Talent Placement for?",
      audience: "Recruiting & Talent Placement is for startups, scale-ups and hiring managers that need the right people — engineering, product, operations and growth roles, including AI and Web3 talent.",
      audienceList: [
        "Startups making their first key hires",
        "Scale-ups hiring engineers and operators",
        "Teams looking for Web3 and AI talent",
        "Hiring managers without time to screen",
      ],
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
        "Social Narratives is a planned short-form video service from Spectrum Web Co that turns real product moments into stories for Shorts, Reels, TikTok and X. It isn’t bookable yet — join the waitlist.",
      seo: {
        title: "Short-Form Video for Tech Products",
        description:
          "Short-form video for tech products across Shorts, Reels, TikTok and X, tied to real product proof. Launching soon from Spectrum Web Co; join the waitlist.",
      },
      faq: [
        {
          q: "Can I book Social Narratives now?",
          a: "Not yet. Social Narratives is still in development: we’re proving the formats on our own products first, so every story points at something real before we sell a single slot. Join the waitlist through the contact page by choosing “Social Narratives interest” — tell us about your product and we’ll contact you when the first bookable slots open.",
        },
        {
          q: "Which platforms will it cover?",
          a: "Social Narratives is planned to cover YouTube Shorts, Instagram Reels, TikTok and X, with scripts and cuts made for each platform rather than one video cross-posted everywhere. Publishing runs on a weekly rhythm, so your product builds a steady drumbeat of proof instead of occasional spikes. Platform mix can flex toward wherever your buyers actually watch.",
        },
        {
          q: "What kind of videos?",
          a: "Three formats, all business-first: usage walkthroughs that show the product working, ranking and race updates drawn from live boards and leaderboards, and desk-in-action clips that put real operations on screen. Every format is designed to point viewers at a real offer — a seat, a board, a release — instead of chasing vanity views with nothing behind them.",
        },
        {
          q: "Why launch it on your own products first?",
          a: "Because every story has to point at something real. Desk Lanes creates public rankings and Auctioning creates race weekends — exactly the moving moments short-form stories are made from. Proving the pipeline on our own products means the service launches with formats, cadence and pricing tested in public, not theorised in a deck. Waitlist members will see the proof before they pay for it.",
        },
      ],
      badge: "Coming soon",
      status: "Coming soon",
      category: "Content · Launching soon",
      problem:
        "Products need a business-first story across Shorts, Reels, TikTok, and X — rankings, races, proof of shipping — not vanity fluff.",
      outcomeLabel: "Outcome (when live)",
      outcomeTitle: "What will Social Narratives deliver?",
      outcome:
        "Social Narratives will deliver an ongoing pipeline of usage videos, ranking updates and desk-in-action clips that point attention at real offers.",
      getLabel: "What you get (planned)",
      get: ["Narrative system, not one-off posts", "Multi-platform shorts", "Tied to real product proof"],
      note: "Launching after we prove it on our own products. Not bookable yet.",
      ctas: [
        { label: "Join the waitlist", href: "/contact?interest=social" },
        { label: "Talk to us (interest only)", href: "/contact?interest=social" },
      ],
      pitch:
        "We’re building a narrative pipeline that turns real product moments — a ranking changing, a race finishing, a release going live — into short-form stories that point people at real offers.",
      sections: [
        {
          beat: "swarm",
          eyebrow: "The problem",
          title: "Vanity content doesn’t sell.",
          body: "Most short-form content chases views with nothing behind it. Business audiences respond to proof: a product in use, a leaderboard moving, a feature shipping on schedule.",
        },
        {
          beat: "blueprint",
          eyebrow: "The system (planned)",
          title: "A pipeline, not one-off posts.",
          body: "The service is designed as a system: find the moments worth telling, script them, cut them and publish them on a steady schedule across every platform — the same way we ship software.",
          points: ["Story-finding from real product activity", "Scripts and cuts made per platform", "A weekly publishing rhythm"],
        },
        {
          beat: "network",
          eyebrow: "Formats (planned)",
          title: "Made for the feed.",
          body: "Usage videos, ranking updates and desk-in-action clips for Shorts, Reels, TikTok and X — formats that show the product working instead of talking about it.",
          points: ["Usage walkthroughs", "Ranking and race updates", "Desk-in-action clips"],
        },
        {
          beat: "dock",
          eyebrow: "Proof first",
          title: "Tied to real proof.",
          body: "Every story points at something real — a live product, a public board, a shipped release. That’s why we’re proving it on our own products first: Desk Lanes and Auctioning create the rankings and races these stories are made from.",
        },
        {
          beat: "gate",
          eyebrow: "Status",
          title: "Launching after we prove it.",
          body: "Social Narratives isn’t bookable yet. Join the waitlist and we’ll tell you when the first slots open — or talk to us now if you want to shape it.",
        },
      ],
      audienceTitle: "Who is Social Narratives for?",
      audience: "Social Narratives is for products with something real to show — live usage, public boards and shipped releases worth turning into short-form stories.",
      audienceList: [
        "Products with real usage worth showing",
        "Businesses on public boards and leaderboards",
        "Founders who would rather show than tell",
      ],
      engagement: {
        eyebrow: "Waitlist",
        title: "Be first when it opens.",
        body: "Register interest through the contact form. Pick “Social Narratives interest” and tell us about your product — we’ll reach out when the service is ready.",
        points: ["Join the waitlist", "Tell us about your product", "Hear first when slots open"],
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
  headline: "AI & Web3 products we built",
  seo: {
    title: "KanbanOS, ClippyOS, Desk Lanes & Auctioning",
    description:
      "Four live products from Spectrum Web Co: KanbanOS for AI coding agents, ClippyOS for clipping agencies, Desk Lanes for Grok Bots and Auctioning on Solana.",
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
        "KanbanOS is an agentic software-delivery platform: it plans work before AI coding agents start, gives every agent the same memory and skills, and runs delivery on a kanban board your team controls. Built by Spectrum Web Co in Sydney.",
      appCategory: "DeveloperApplication",
      seo: {
        title: "KanbanOS: Agentic SDLC Platform",
        description:
          "KanbanOS plans work before your AI coding agents start, shares memory and skills across every runtime, and runs delivery on a board your team controls.",
      },
      faq: [
        {
          q: "Which coding agents does KanbanOS work with?",
          a: "KanbanOS works with the AI coding agents your team already runs — including Claude Code, Grok Build, Hermes and more. Its Agent Substrate layer is MCP and ACP native, so every runtime shares the same memory, skills and ledger no matter which agent wrote the brief. New runtimes plug into the same substrate instead of starting from a blank session every time.",
        },
        {
          q: "Do humans stay in control?",
          a: "Yes. Every handoff in the KanbanOS 15-agent swarm is a signed, fail-closed gate: if a verification step fails or an agent is unsure, work stops instead of proceeding on a guess. Humans approve merges, releases and anything else that can’t be undone, and the board shows exactly what agents claimed versus what passed review.",
        },
        {
          q: "Does it replace Linear or Notion?",
          a: "No — KanbanOS works alongside the trackers you already use. Every request gets one Graph ID that follows the work across the KanbanOS board, Linear and Notion, so status stays consistent everywhere instead of drifting between tools. Teams keep their existing rituals; KanbanOS adds the planning, substrate and agent execution underneath.",
        },
        {
          q: "How do I get access?",
          a: "Early access to KanbanOS is open now at kanbanos.app. Teams join as each layer of the OS comes online — planning injection first, then the shared substrate, the agent swarm and the board. Joining early means your team’s workflow shapes what ships next, and Spectrum Web Co onboards each team directly.",
        },
      ],
      tag: "Live",
      category: "AI · Agentic SDLC",
      blurb: "The operating system for agentic software delivery — planning, one shared substrate, an SDLC swarm and a board humans can operate.",
      oneLiner: "A focused kanban and delivery surface for teams that ship.",
      pitch:
        "KanbanOS plans before your agents code, gives every runtime the same memory and skills, and runs the whole delivery lifecycle on a board your team can actually operate. Agents do the work. Humans keep the irreversible calls.",
      highlights: ["Planning injected into the agents you already run", "A 15-agent SDLC swarm with signed gates", "A Kanban board agents can move, not just decorate"],
      aboutTitle: "What is KanbanOS?",
      about:
        "KanbanOS helps operators see work, owners, and progress without drowning in process. Built by Spectrum Web Co for clarity and cadence — and for teams whose developers now include AI agents.",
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
      audience: "KanbanOS is for product and engineering teams that run AI coding agents and need plans, shared context and gated delivery on one board they control.",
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
          q: "Which networks does ClippyOS publish to?",
          a: "ClippyOS publishes to X, YouTube, Instagram and TikTok from a Social Machine inside the OS — a persistent machine that holds your logins and windows, so you can hibernate it between sessions instead of rebuilding browser profiles. Scheduling and publishing run from the same Command screen as the pipeline and the money, not a separate tool.",
        },
        {
          q: "How do clients talk to the studio?",
          a: "Clients talk to the studio through Telegram, WhatsApp and Discord threads that sit inside ClippyOS, right next to the work they refer to. Briefs, revisions and approvals live beside the pipeline stages they affect, and clients get status updates against production stages — no more decisions lost in scattered group chats someone has to copy into a brief.",
        },
        {
          q: "Can a clip go public without approval?",
          a: "No. In ClippyOS every cut needs an explicit client sign-off before it can be published, and each approval keeps an audit trail showing who signed what and when. Brands and creators get proof that nothing shipped unsigned, and studios get a paper trail that settles “we never approved that” disputes before they start.",
        },
        {
          q: "Where are clips stored?",
          a: "Every clip in ClippyOS lands in immutable, globally reachable cloud storage — never on an editor’s machine disk — so footage, cuts and finals survive hardware failures and team changes. Storage is content-addressed with optional pinning on publish, which means links stay valid and any version can be retrieved exactly as it shipped.",
        },
      ],
      tag: "Live",
      category: "AI · Creative operations",
      blurb: "The autonomous operating system for clipping agencies — clip, approve, publish and liaise with clients from one place.",
      oneLiner: "Creative and agency ops — from jobs to approvals to publish.",
      pitch:
        "ClippyOS runs a clipping agency end to end: footage in, captioned cuts out, approved and published to X, YouTube, Instagram and TikTok — with clients on Telegram, WhatsApp and Discord in the same system, and an AI agent doing the repetitive work.",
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
          q: "How does a seat work?",
          a: "Pick one of twelve lanes, paste your Grok Bot’s official share link, and pay the current price for the seat. An empty lane opens for $5, every raise adds $5, and the latest raise holds the #1 seat until someone raises again. Every paid seat stays visible on the board at its price, so buyers see the whole ladder — not just the winner.",
        },
        {
          q: "Which bots can be listed?",
          a: "Only bots with official x.ai or grok.x.ai share links can take a seat on Desk Lanes — screenshots, clones and unofficial copies don’t make the board. A seat appears only after payment is confirmed, and discovery links straight out to the bot itself: Desk Lanes never hosts bots, it ranks them.",
        },
        {
          q: "What are the twelve lanes?",
          a: "The twelve Desk Lanes are Sales, Recruiting, Engineering, Marketing, Operations, Content, Support, Research, Agency, Trading, Personal and Other. Each lane has one #1 seat up for grabs, so builders compete inside their category instead of against the whole board. If your bot doesn’t fit the eleven named lanes, Other is a lane with the same rules.",
        },
        {
          q: "Do lower seats stay visible?",
          a: "Yes. Every paid seat on Desk Lanes stays on the board at the price it paid, ranked below the current #1. That visible ladder is the point: buyers can see who’s competing in a lane, sellers keep their presence even when outbid, and every raise becomes a public moment worth talking about.",
        },
      ],
      tag: "Live",
      category: "AI · Pay-to-rank",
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
          q: "Do I need a wallet to watch?",
          a: "No. The Auctioning catalogue is fully public — anyone can see the grid, the rankings and who’s leading without logging in or connecting anything. A Phantom wallet is only needed when you want to add fuel: claiming weekly community RP or buying paid fuel both happen through your own wallet, on Solana.",
        },
        {
          q: "What is RP?",
          a: "RP (race points) is the fuel of Auctioning. Connect a Phantom wallet to claim 50 free community RP every week and vote for the businesses you back — community RP isn’t money and never cashes out. Paid fuel is optional: $1 buys 1 RP, signed on-chain on Solana, so every paid vote leaves a public, verifiable record on the ledger.",
        },
        {
          q: "How do race weekends work?",
          a: "Auctioning race weekends run like a Formula One weekend: Sprints, Grands Prix and a season championship, shown on a live calendar rail. Championship points go to P1 through P10, sprints score the podium, and the fastest pace earns a bonus — scored separately from RP, so race craft and community fuel are two different games on the same grid.",
        },
        {
          q: "Can my business join the grid?",
          a: "Yes — any business can join the Auctioning grid with a URL, and everyone starts at zero RP with no inherited rank. The first fuel your backers add writes your first position, and race weekends decide where you finish. Listing takes minutes; climbing the board takes a community willing to fuel the car.",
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

export const about = {
  title: "About Spectrum Web Co",
  location: "Sydney, Australia",
  seo: {
    title: "About Our Sydney Software Collective",
    description:
      "Spectrum Web Co is a Sydney Software Engineering Collective founded by Ove Govender. We build AI and Web3 products and sell the work as monthly services.",
  },
  founder: {
    eyebrow: "Founder",
    line: "Ove reads every intro call and writes every scope himself.",
  },
  intro:
    "Spectrum Web Co is a Software Engineering Collective based in Sydney, Australia. We sell monthly services that ship outcomes: products that go live, talent that gets placed, and (soon) social narratives tied to real proof.",
  chapters: [
    {
      key: "sydney",
      eyebrow: "Sydney, Australia",
      title: "Built in Sydney. Working nationally.",
      body: "We’re headquartered in Sydney and work with teams right across Australia. Our aim is simple: to be the country’s premier Software Engineering Collective — the team you call when something has to actually ship.",
    },
    {
      key: "stack",
      eyebrow: "Web3 & AI",
      title: "Modern by default.",
      body: "We specialise in Web3 and AI software. That means agentic systems that plan, build and verify their own work, autonomous operations for creative teams, and on-chain products where the ledger is the source of truth.",
      points: [
        "AI — agent orchestration, autonomous operations, Grok and Hermes agent tooling",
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
    title: "Contact Sydney AI & Web3 Developers",
    description:
      "Contact Spectrum Web Co in Sydney about an AI or Web3 build, a hire or Social Narratives. Choose a reply by email or phone, or book an intro call.",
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
    body: "Book a 30-minute intro call on Google Meet — or start one right now. Our AI host takes the call, and Ove follows up personally.",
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
    title: "Book an Intro Call on Google Meet",
    description:
      "Book a 30-minute intro call on Google Meet with Spectrum Web Co. Our AI host takes the brief, and founder Ove Govender follows up personally.",
  },
  intro:
    "A 30-minute intro call on Google Meet, hosted by our AI video agent. Tell it what you’re building or who you need to hire — Ove reads every call and follows up personally.",
  host: {
    eyebrow: "Your host",
    title: "An AI host. A human follow-up.",
    body: "Our AI video agent, powered by Tavus, joins the Google Meet on time, asks the right questions and captures the detail. It won’t quote prices or make commitments — scope comes from Ove, in writing.",
    points: [
      "Hosted in Google Meet — join from any browser",
      "Transcribed so nothing gets lost; video isn’t recorded",
      "Ove follows up personally, usually within one business day",
    ],
  },
  details: { eyebrow: "01 — You", title: "Tell us who’s calling." },
  slot: { eyebrow: "02 — When", title: "Start now or pick a time.", now: "Start now", nowNote: "Our AI host joins in about a minute.", later: "Pick a time", zone: "Times are shown in your timezone. We’re based in Sydney.", empty: "No open times in the next two weeks — send us a message instead.", loading: "Finding open times…" },
  confirm: { eyebrow: "03 — Confirmed", title: "You’re booked in." },
  next: {
    eyebrow: "What happens next",
    title: "Invite, call, follow-up.",
    points: [
      "A Google Calendar invite with the Meet link lands in your inbox",
      "The AI host joins about a minute before your time",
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
  consent: "I understand the call is hosted by an AI video agent (powered by Tavus) and transcribed, and I agree to the Privacy Policy.",
  submit: { now: "Start the call", later: "Book this time" },
  states: {
    booking: "Booking…",
    failed: "That didn’t go through. Try another time, or send us a message.",
    taken: "That time was just taken — pick another.",
    joinNow: "Join Google Meet",
    pending: "We’ve got your request and will email your Google Meet invite shortly.",
  },
  offline: "Live booking is warming up — pick a time and we’ll confirm your invite by email.",
};

export const newsletterPage = {
  eyebrow: "Newsletter",
  seo: {
    title: "AI & Web3 Newsletter for Builders",
    description:
      "A roughly monthly email on AI and Web3 for teams that ship: new models, agentic delivery and notes from our own products. Double opt-in, no ads.",
  },
  title: "AI updates, in your inbox.",
  intro:
    "A short, roughly monthly email from the Spectrum Web Co collective: what changed in AI and Web3, what it means for teams that ship, and notes from our own products.",
  issue: {
    eyebrow: "What’s in it",
    title: "Signal, not hype.",
    points: [
      "New models and tooling — and what actually changes for builders",
      "Agentic software delivery: planning, guardrails and review",
      "Where Web3 and AI meet",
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
  fields: { email: "Email", phone: "Mobile number (with country code)", code: "6-digit code" },
  states: {
    working: "One moment…",
    emailSent: "Check your inbox — we’ve sent you a sign-in link.",
    codeSent: "We’ve texted you a code.",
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
      "Members-only guides on how we scope, build and ship AI and Web3 software",
      "Requests for access to private repositories in our GitHub organisation",
      "Optional newsletter — AI updates, trends and shipping notes",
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
    title: "AI updates, roughly monthly.",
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
  title: "Guides to shipping AI & Web3 software",
  seo: {
    title: "Guides to Scoping & Shipping AI Software",
    description:
      "Step-by-step guides from Spectrum Web Co on scoping, building and shipping AI and Web3 software. Free to read with a member account.",
  },
  intro:
    "Practical, step-by-step guides from the Spectrum Web Co collective on how we scope, build and ship AI and Web3 software. Free with a member account.",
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
    endBody: "Spectrum Web Co ships products, places talent and builds social narratives as monthly services.",
  },
};

export const blog = {
  eyebrow: "Blog",
  title: "AI updates, trends and shipping notes",
  seo: {
    title: "AI Updates & Trends for Software Teams",
    description:
      "AI updates, trends and shipping notes from a Sydney software collective: new models, agentic delivery and where Web3 meets AI, written for builders.",
  },
  intro:
    "What’s changing in AI — models, agents and developer tooling — and what it means for teams that ship. Written by the Spectrum Web Co collective in Sydney.",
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
      "AI in creative and operations work",
      "Where Web3 and AI meet",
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
    endBody: "Spectrum Web Co ships products, places talent and builds social narratives as monthly services.",
    share: "Share on X",
    next: "Next post",
  },
};
