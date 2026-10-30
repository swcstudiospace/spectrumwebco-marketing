export type LegalSection = { id: string; title: string; body: string[]; points?: string[] };

export type LegalDoc = {
  title: string;
  eyebrow: string;
  updated: string;
  summary: string;
  intro: string[];
  sections: LegalSection[];
};

export const terms: LegalDoc = {
  title: "Terms of Service",
  eyebrow: "Legal",
  updated: "1 October 2026",
  summary:
    "The rules for using spectrumweb.co — accounts, members-only Guides, private repositories and SI intro calls — in plain English, under NSW law.",
  intro: [
    "These terms set out the rules for using spectrumweb.co, the website of Spectrum Web Co (sometimes written Spectrum Web Co(llective)), a Software Engineering Collective based in Sydney, New South Wales. “We”, “us” and “our” mean Spectrum Web Co. “You” means the person using the site — and, if you’re using it for work, the organisation you represent.",
    "We’ve kept them in plain English so they’re actually worth reading. They sit alongside our Privacy Policy, which explains how we handle personal information. If anything here is unclear, email ove@spectrumweb.co and we’ll talk you through it.",
  ],
  sections: [
    {
      id: "accepting-these-terms",
      title: "Accepting these terms",
      body: [
        "By using spectrumweb.co — browsing it, sending us a message, subscribing to our newsletter, creating an account or booking a call — you agree to these terms. If you don’t agree with them, please don’t use the site.",
        "If you use the site on behalf of a business or other organisation, you confirm that you’re allowed to accept these terms for it.",
        "These terms cover spectrumweb.co only. Our products — KanbanOS, ClippyOS, Desk Lanes and Auctioning — run on their own domains under their own terms and policies. If you use one of them, its terms apply to that product, not these.",
      ],
    },
    {
      id: "services-and-engagements",
      title: "Services and paid work",
      body: [
        "We offer our services as monthly services: Ship a Product, Recruiting & Talent Placement, Social Narratives (live), and Business Suite Engineering. The descriptions on this site explain what each service is for and how we usually work, but they’re general in nature and may change.",
        "Using the site doesn’t create an engagement. We don’t publish a price list, and nothing on the site — including anything said during an SI intro call — is an offer you can accept. Paid work only starts once you and Spectrum Web Co have agreed a separate written scope or agreement that sets out the work, the fees and the terms that apply.",
        "If that written agreement says something different from these terms, the written agreement applies to the engagement.",
      ],
    },
    {
      id: "accounts",
      title: "Accounts and signing in",
      body: [
        "You can create an account and sign in with Google, with X, with a magic link sent to your email, with a one-time code sent by SMS to your mobile, or with a Solana or Ethereum wallet by signing a message. Membership gives you access to members-only Guides and lets you request access to some of our private GitHub repositories.",
        "Your account is for you alone. Please give us accurate details, don’t share your access with anyone else, and keep the things you sign in with secure — your Google or X account, your email inbox, your phone and your wallet. If you think someone else has got into your account, let us know straight away.",
        "We will never ask for your wallet’s private key or seed phrase, and you should never enter them on our site. Signing in with a wallet only proves that you control the address — it doesn’t move any funds or give us permission to spend anything. If someone claiming to be us asks for a seed phrase, it isn’t us.",
        "You can delete your account at any time by emailing ove@spectrumweb.co. We may ask you to confirm that the account is yours before we delete it.",
      ],
    },
    {
      id: "guides-and-repositories",
      title: "Guides and private repositories",
      body: [
        "Members-only Guides are licensed to you, not sold. While you’re a member, you may read and use them for your own personal use or for internal use in your own work. You may not resell, republish, redistribute or share them — including by passing on your login, copying them into a course or posting them publicly — without our written permission. We may update, replace or retire Guides at any time.",
        "Members can also ask for access to some of our private GitHub repositories by giving us their GitHub username. It’s up to us whether to grant access, and we may decline a request without giving a reason. If we do grant access:",
      ],
      points: [
        "Access is personal to you and your GitHub account. You can’t transfer it or share it with anyone else.",
        "We can change or revoke your access at any time.",
        "Unless a repository’s own licence says otherwise, its contents are our confidential information. Keep them confidential, and don’t copy, publish or redistribute them.",
        "Where a repository includes a licence, that licence sets out how you may use the code in it.",
        "Your use of GitHub itself is governed by GitHub’s own terms.",
      ],
    },
    {
      id: "ai-intro-calls",
      title: "SI intro calls",
      body: [
        "You can book a 30-minute intro call with us, or start one straight away. These calls take place in an embedded video room on this site and are hosted by an SI video agent powered by Tavus, a third-party video provider. We tell you this before you book, and a call only goes ahead once you’ve agreed to it.",
        "The conversation is transcribed, and the transcript and your booking details are sent to Ove at Spectrum Web Co, who follows up with you personally. We don’t enable video recording of these calls. Booking confirmations arrive by email with a calendar file you can add to any calendar. Our Privacy Policy explains how transcripts and booking details are handled.",
        "The SI host is there to understand what you need and answer general questions. It can make mistakes, misunderstand you or get details wrong. Nothing it says is a binding offer, a quote, a commitment or professional advice. Scope and pricing only ever come in writing from a person at Spectrum Web Co.",
        "Please treat the call like any other business meeting. Don’t share anything you wouldn’t want in a written transcript, such as passwords or private keys, and please don’t make bookings you don’t intend to keep.",
      ],
    },
    {
      id: "acceptable-use",
      title: "Using the site lawfully",
      body: [
        "Please use the site lawfully and with consideration for others. If you don’t, we may remove your access, as explained under “Suspending or closing accounts”.",
        "In particular, you must not:",
      ],
      points: [
        "Break the law, or infringe anyone’s rights, while using the site.",
        "Scrape, crawl or harvest content or data from members-only or other private areas of the site.",
        "Try to breach, probe or get around our security, sign-in or access controls.",
        "Abuse our contact form, newsletter sign-up or meeting booking — for example, by sending spam, making fake or bulk bookings, or entering someone else’s details without their permission.",
        "Impersonate any person or organisation, or misrepresent your connection with anyone, including us.",
        "Upload or send malware, or anything else designed to damage or interfere with systems or data.",
        "Use our SI host to generate content that is harmful, abusive, misleading or unlawful, or try to manipulate it into doing so.",
        "Reverse-engineer, bulk-download, copy or strip protections from gated content, including Guides and private repositories.",
        "Overload, disrupt or interfere with the site, or with anyone else’s use of it.",
      ],
    },
    {
      id: "intellectual-property",
      title: "Intellectual property",
      body: [
        "The content on this site — including its text, 3D designs and illustrations, blog posts, Guides, code, and our name and logos — belongs to Spectrum Web Co or to the people who license it to us, and is protected by copyright and other laws. © Spectrum Web Co. Any rights not expressly granted in these terms are reserved.",
        "You’re welcome to quote brief extracts, such as a few sentences from a blog post, as long as you credit Spectrum Web Co and link back to the original page. For anything more — republishing whole articles, reusing our 3D designs or images, or using our brand — please ask us first.",
        "KanbanOS, ClippyOS, Desk Lanes and Auctioning are the names of our products. Please don’t use them, or our name, in a way that suggests we endorse or are connected with something when we aren’t.",
        "When you send us something — a message, a brief or some feedback — you keep ownership of it. You give us permission to use it to respond to you and, in the case of feedback, to improve our work without owing you anything for it.",
      ],
    },
    {
      id: "third-party-services",
      title: "Third-party links and services",
      body: [
        "The site relies on, and links to, services run by other companies — including Google and X for signing in, Tavus for our SI host, GitHub for repositories, and whichever wallet software you choose to use. It may also link to other websites, including those of our own products.",
        "We don’t control those services and aren’t responsible for their content, availability or practices. Your use of them is governed by their own terms and privacy policies, so it’s worth reading those too. A link to another site isn’t an endorsement of it.",
        "You’re responsible for the wallet software you use and for anything you sign with it. Always read what you’re being asked to sign before you approve it.",
      ],
    },
    {
      id: "general-information",
      title: "General information, not advice",
      body: [
        "Our blog, Guides, service pages and anything said on an intro call are general information. They’re written to be useful, but they don’t take your particular circumstances into account and aren’t legal, financial, tax, investment or other professional advice. Nothing on the site about SI, Web3, crypto, tokens or blockchains is a recommendation to buy, sell or hold anything.",
        "We work to keep the site accurate, but technology moves quickly and some content may be out of date or incomplete. Before relying on something for an important decision, check it independently or get advice that suits your situation.",
        "We aim to keep the site running smoothly, but we can’t promise it will always be available, uninterrupted or free of errors. We may change, pause or remove any part of it — including Guides, sign-in options and meeting booking — at any time.",
      ],
    },
    {
      id: "consumer-law-and-liability",
      title: "Consumer law and liability",
      body: [
        "Nothing in these terms excludes, restricts or changes any consumer guarantee, right or remedy you have under the Australian Consumer Law, or any other law, that can’t lawfully be excluded, restricted or changed. Where the law lets us limit our liability for failing to meet a consumer guarantee, our liability is limited — at our option — to supplying the relevant services again or paying the cost of having them supplied again.",
        "Liability for paid work is set out in your written agreement with us. The rest of this section is about the website itself, which is free to use.",
        "Subject to those rights, and to the extent permitted by law, we aren’t liable for any loss or damage arising from your use of, or inability to use, the site, including:",
      ],
      points: [
        "Indirect or consequential loss, or loss of profit, revenue, data, opportunity or goodwill.",
        "Loss caused by relying on general information on the site, in a Guide or during an SI intro call.",
        "Loss caused by third-party services, including sign-in providers, Tavus, GitHub or your wallet software.",
        "Loss caused by events outside our reasonable control, such as outages, cyber attacks or failures at our hosting and service providers.",
      ],
    },
    {
      id: "suspension-and-termination",
      title: "Suspending or closing accounts",
      body: [
        "You can stop using the site at any time, and you can ask us to delete your account by emailing ove@spectrumweb.co.",
        "We may suspend or close an account, remove access to Guides, revoke access to private repositories or block access to the site if we reasonably believe you’ve broken these terms, if we need to in order to protect the site, our members or anyone else, or if the law requires it. Where it’s appropriate and safe to do so, we’ll tell you why.",
        "We may also stop offering membership features altogether. If we do, we’ll give members reasonable notice where we can.",
        "When an account is closed, your access to members-only Guides and any private repositories ends. Anything in these terms that by its nature should continue — such as the confidentiality of repository content, the limits on sharing Guides and the section on consumer law and liability — continues to apply.",
      ],
    },
    {
      id: "changes-to-these-terms",
      title: "Changes to these terms",
      body: [
        "We may update these terms from time to time — for example, when we add features, change how the site works or respond to changes in the law. The date at the top of this page shows when they were last updated.",
        "If we make a significant change, we’ll take reasonable steps to let members know, such as by email or with a notice on the site. Changes apply from the date they’re published and don’t apply retrospectively. If you keep using the site after a change, you accept the updated terms. If you don’t agree with them, please stop using the site and let us know if you’d like your account deleted.",
      ],
    },
    {
      id: "governing-law",
      title: "Governing law",
      body: [
        "These terms are governed by the laws of New South Wales, Australia. You and we submit to the non-exclusive jurisdiction of the courts of New South Wales and the courts that can hear appeals from them.",
        "If you use the site from outside Australia, you’re responsible for complying with your local laws. Nothing in this section takes away rights you have under laws that can’t be excluded.",
        "If a dispute comes up, please contact us first — most things can be sorted out with a conversation. If any part of these terms turns out to be unenforceable, the rest still applies.",
      ],
    },
    {
      id: "contact",
      title: "Contact us",
      body: [
        "For questions about these terms, a request to delete your account, or to report something on the site that shouldn’t be there, email ove@spectrumweb.co.",
        "Spectrum Web Co is a Software Engineering Collective based in Sydney, New South Wales. Our website is https://www.spectrumweb.co.",
      ],
    },
  ],
};

export const privacy: LegalDoc = {
  title: "Privacy Policy",
  eyebrow: "Legal",
  updated: "28 October 2026",
  summary:
    "How Spectrum Web Co collects, uses, stores and protects personal information on spectrumweb.co, under the Privacy Act 1988 (Cth).",
  intro: [
    "This policy explains what personal information Spectrum Web Co collects through spectrumweb.co, why we collect it, who helps us handle it and the choices you have. We’re a Software Engineering Collective based in Sydney, and we handle personal information in line with the Privacy Act 1988 (Cth) and the Australian Privacy Principles.",
    "The short version: we collect only what we need to reply to you, run member accounts, send the newsletter you asked for and hold intro calls. We don’t sell personal information, we don’t use advertising networks and we only use essential cookies.",
  ],
  sections: [
    {
      id: "about-this-policy",
      title: "About this policy",
      body: [
        "“We”, “us” and “our” mean Spectrum Web Co (sometimes written Spectrum Web Co(llective)). This policy covers personal information collected through our website, https://www.spectrumweb.co, including the contact form, newsletter, member accounts and SI intro calls.",
        "Our own products — KanbanOS, ClippyOS, Desk Lanes and Auctioning — run on their own domains and have their own privacy policies. If you engage us for paid work, how we handle information during that engagement may also be covered by our written agreement with you.",
        "You can browse the site without telling us who you are. The name field on our contact form is optional, and you don’t need an account to read our public pages or blog. We do need an email address or phone number if you want a reply, and some features, such as Guides, need an account.",
      ],
    },
    {
      id: "contact-and-newsletter",
      title: "Contact form and newsletter",
      body: [
        "When you use our contact form, we collect your email address, your name (if you give it), your phone number (only if you choose to be called), your preferred contact method — email or a call — what you need, and your message. We use these details to reply to you and to discuss the work you’ve asked about. Your enquiry is stored in our database, and a copy is emailed to our inbox so we can respond quickly.",
        "When you subscribe to our newsletter, we collect your email address. We then send you a confirmation email, and you’re only subscribed once you click the link in it. This double opt-in means nobody can sign you up without your say-so. The newsletter arrives roughly monthly, with SI updates, trends and notes on what we’ve been shipping.",
        "We follow the Spam Act 2003 (Cth). In plain terms, that means:",
      ],
      points: [
        "We only send you the newsletter if you’ve agreed to receive it.",
        "Every newsletter clearly identifies Spectrum Web Co and how to contact us.",
        "Every newsletter includes an unsubscribe link, and unsubscribing is free.",
        "We act on unsubscribe requests promptly, and always within the five working days the law allows.",
        "Unsubscribing stops the newsletter, but we may still send messages you need, such as sign-in links or meeting details.",
      ],
    },
    {
      id: "accounts-and-sign-in",
      title: "Accounts and sign-in",
      body: [
        "Membership gives you access to members-only Guides and lets you request access to some of our private GitHub repositories. We use your account details to sign you in, keep your account secure, provide those member features and contact you about your account. You can ask us to delete your account at any time by emailing ove@spectrumweb.co.",
        "If you sign in with a wallet, we never ask for your private key or seed phrase, and you should never share them with anyone. Signing the message only proves that you control the address — it doesn’t move any funds or give us permission to spend anything. Keep in mind that wallet addresses, and any on-chain activity linked to them, are public by nature. That’s how blockchains work, and it isn’t something we control.",
        "If you ask for access to a private repository, we collect your GitHub username so we can consider your request and, if we approve it, add you to the repository on GitHub.",
        "When you sign in, what we receive depends on the method you choose:",
      ],
      points: [
        "Google or X: your basic profile — such as your name, email address, profile picture and account ID — to the extent you allow Google or X to share it with us.",
        "Email magic link: your email address.",
        "Mobile number: your phone number, which we use to send you a one-time code by SMS.",
        "Crypto wallet (Solana or Ethereum): your public wallet address and the signed message that proves you control it.",
      ],
    },
    {
      id: "ai-intro-calls",
      title: "SI intro calls",
      body: [
        "You can book a 30-minute intro call, or start one straight away. The call takes place in an embedded video room on this site and is hosted by an SI video agent powered by Tavus, a third-party video provider. We tell you this before you book, and a call only goes ahead with your consent.",
        "To arrange the call, we collect booking details such as your name, email address and chosen time, and we send a booking confirmation by email with a calendar file. During the call, Tavus processes the conversation in real time so the SI host can listen and respond. You’re welcome to keep your camera off.",
        "The conversation is transcribed. The transcript and your booking details are sent to Ove at Spectrum Web Co, who reads them and follows up with you personally. We don’t enable video recording of these calls.",
        "The SI host can make mistakes, and nothing it says is a binding offer, quote or advice. Please don’t share anything during the call that you wouldn’t want in a written transcript, such as passwords, private keys, or health or financial details.",
      ],
    },
    {
      id: "how-we-use-it",
      title: "How we use your information",
      body: [
        "We use personal information only for the purposes we collected it for, or for closely related purposes you’d reasonably expect. That means:",
      ],
      points: [
        "Replying to your enquiry in the way you asked — by email or a call.",
        "Creating and running your account, signing you in, and providing Guides and repository access.",
        "Sending the newsletter, once you’ve confirmed your subscription.",
        "Arranging intro calls, sending booking confirmations and following up on what we discussed.",
        "Sending messages you need, such as sign-in links, one-time codes, subscription confirmations and meeting details.",
        "Keeping the site secure, and preventing spam, fraud and abuse of our forms, accounts and calls.",
        "Meeting our legal obligations and dealing with complaints.",
      ],
    },
    {
      id: "who-we-share-it-with",
      title: "Who we share it with",
      body: [
        "We don’t sell personal information, we don’t work with advertising networks and we don’t let anyone use your information to target ads.",
        "We may disclose personal information where the law requires or authorises it — for example, in response to a valid legal request — or where it’s needed to protect people’s safety or the security of the site.",
        "Otherwise, we share personal information only with the service providers who help us run the site, and only as much as each one needs to do its job:",
      ],
      points: [
        "Vercel — hosts the website on its global edge network. Based in the United States.",
        "Supabase — our database and authentication provider. Our project is hosted in Sydney, Australia.",
        "Resend — delivers the emails that go out from the site. Based in the United States.",
        "Tavus — powers the SI host and transcription for intro calls. Based in the United States.",
        "Google — sign-in with Google, and Gmail for inbox messages.",
        "X — sign-in with X.",
        "An SMS delivery provider — sends one-time sign-in codes to your mobile.",
        "Cloudflare Turnstile — checks that a visitor isn’t a bot before a text code is sent, when that check is switched on. Based in the United States.",
        "GitHub — hosts our private repositories. If we grant you access, your GitHub username is added there.",
        "WalletConnect (Reown) — if you choose “Other wallets”, connects your wallet app to the site, and receives your IP address and device details when you do. Based in the United States.",
        "Your chosen wallet — the Solana or Ethereum wallet software you pick and control, which has its own terms and policies.",
      ],
    },
    {
      id: "storage-outside-australia",
      title: "Storage outside Australia",
      body: [
        "Our database is hosted in Sydney, but some of our providers are based overseas and may store or process personal information outside Australia — mainly in the United States. Vercel serves the site from a global network, so your visit may be handled in whichever region is closest to you. Resend, Tavus, Cloudflare and Reown are based in the United States. Google, X, GitHub and SMS delivery providers operate in many countries, and the wallet software you choose may too.",
        "Before personal information goes overseas, we take reasonable steps to make sure the provider handles it consistently with the Australian Privacy Principles — by choosing established providers whose terms include privacy and security commitments, and by sharing only what they need. We remain accountable under the Privacy Act for how they handle personal information on our behalf.",
        "The laws in other countries may not protect personal information in the same way Australian law does. If you have questions about where your information is handled, email ove@spectrumweb.co.",
      ],
    },
    {
      id: "cookies",
      title: "Cookies and analytics",
      body: [
        "We use only essential cookies. When you’re signed in, we set an authentication cookie to keep your session active. Our hosting provider may also set basic cookies for security and performance, such as protecting the site from attacks.",
        "We don’t use advertising cookies or cross-site tracking cookies, and we don’t use third-party analytics tools at this time. If that changes, we’ll update this policy first.",
        "Like any website, our hosting provider processes technical details such as your IP address, browser type and the pages you request, so it can deliver the site and protect it from abuse.",
        "You can block or delete cookies in your browser settings, but if you block the authentication cookie, you won’t be able to stay signed in.",
      ],
    },
    {
      id: "security",
      title: "Keeping it secure",
      body: [
        "No website can promise perfect security, but we take reasonable steps to protect personal information from misuse, interference and loss, and from unauthorised access, changes or disclosure. If we become aware of a data breach that’s likely to cause serious harm, we’ll let the people affected know and notify the Office of the Australian Information Commissioner where the law requires it.",
        "The steps we take include:",
      ],
      points: [
        "Encrypting connections to the site with HTTPS.",
        "Offering only sign-in methods that don’t need us to store passwords.",
        "Limiting access to personal information to the people at Spectrum Web Co who need it.",
        "Using established providers for hosting, our database, email and calls.",
        "Never asking for, or storing, wallet private keys or seed phrases.",
      ],
    },
    {
      id: "retention",
      title: "How long we keep it",
      body: [
        "We keep personal information only for as long as we need it for the purposes in this policy, or for as long as the law requires. When we no longer need it, we delete it or de-identify it, although it can take a little time to clear from our providers’ systems and backups. As a guide:",
      ],
      points: [
        "Contact form enquiries and intro call transcripts: up to 24 months, unless an engagement follows — in which case we keep them for as long as the engagement and our record-keeping obligations need them.",
        "Newsletter subscriptions: until you unsubscribe. After that, we keep a minimal suppression record — essentially your email address and the fact that you unsubscribed — so we don’t email you again.",
        "Account details, including any GitHub username you’ve given us: until your account is deleted.",
      ],
    },
    {
      id: "your-rights",
      title: "Access, correction and deletion",
      body: [
        "You can ask for a copy of the personal information we hold about you, and ask us to correct anything that’s inaccurate, out of date or incomplete. You can also ask us to delete your account or other information we hold. Email your request to ove@spectrumweb.co.",
        "We’ll respond within 30 days. We may need to confirm your identity first — for example, by asking you to reply from the email address linked to your account, or to sign a message with your wallet. We won’t charge you for making a request. If we can’t do what you’ve asked — for instance, because the law requires us to keep something — we’ll explain why in writing and tell you how to complain.",
        "You can unsubscribe from the newsletter at any time using the link in any issue, or by emailing us.",
        "If you’re outside Australia, we’ll handle your requests — to access, correct or delete your information, or to object to how we use it — in the same way as anyone else’s. We’re an Australian business and follow Australian law, but if your local law gives you additional rights, let us know and we’ll work with you to respect them.",
      ],
    },
    {
      id: "children",
      title: "Children",
      body: [
        "Our site is designed for businesses and professionals and isn’t directed to children under 16. We don’t knowingly collect personal information from anyone under 16.",
        "If you believe a child has given us personal information, email ove@spectrumweb.co and we’ll delete it.",
      ],
    },
    {
      id: "questions-and-complaints",
      title: "Questions and complaints",
      body: [
        "If you have a question about this policy, or a concern about how we’ve handled your personal information, please contact us first at ove@spectrumweb.co. Tell us what happened and how you’d like it resolved. We’ll acknowledge your complaint, look into it and aim to respond within 30 days.",
        "If you’re not satisfied with our response, you can complain to the Office of the Australian Information Commissioner (OAIC). You can find out how at oaic.gov.au.",
      ],
    },
    {
      id: "changes-to-this-policy",
      title: "Changes to this policy",
      body: [
        "We’ll update this policy when our practices change — for example, if we add a new service provider or start using analytics. The date at the top of this page shows when it was last updated.",
        "If a change significantly affects how we handle information we already hold, we’ll take reasonable steps to let you know, such as by emailing members and subscribers or with a notice on the site.",
        "Questions about this policy? Email ove@spectrumweb.co. Spectrum Web Co is based in Sydney, New South Wales, and our website is https://www.spectrumweb.co.",
      ],
    },
  ],
};
