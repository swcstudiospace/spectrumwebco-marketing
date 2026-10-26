---
title: "Headline in sentence case; shorter reads better"
summary: "One or two sentences that say what happened and why it matters. Shown under the headline and on social cards; search results show its first whole sentences."
date: 2026-10-08T09:00:00+11:00
category: SI
x: https://x.com/spectrumwebco/status/0000000000000000000
tags: ["Claude", "Agents"]
sources:
  - title: "Official announcement"
    url: https://example.com/announcement
faq:
  - q: "A question people search for about this story?"
    a: "A complete, self-contained answer in two to four sentences."
---
Files whose names start with an underscore are never published. Copy this file to content/news/your-slug.md to start a story.

How a story goes live:

1. Write the story here. The file name is the URL: content/news/claude-opus-5-5.md becomes spectrumweb.co/news/claude-opus-5-5.
2. Commit and push to main. Vercel deploys it.
3. Post on X from @spectrumwebco with your photos and the link https://www.spectrumweb.co/news/your-slug.
4. Run `node scripts/news-from-x.mjs <the X post URL>`. It reads the link in the post, finds this file and adds the `x:` line.
5. Commit and push again. The page now pulls the photos, video poster, text, likes and replies from the X post, uses the first photo as the hero image and on the social card, and shows the post with Reply, Repost and Like buttons.
6. Optional: run `node scripts/indexnow.mjs` so Bing and other IndexNow engines crawl the new page straight away.

Already posted on X first? Run `node scripts/news-from-x.mjs <the X post URL> --slug your-slug` and it creates the file for you with the title, summary, date, category, hashtags and linked sources filled in from the post.

Fields:

- `title` is the headline readers see. Search results show at most 60 characters, so a longer headline is cut at its last natural break (a dash, colon, comma or "and") to make the page title.
- `seo_title` is optional and sets the page title yourself. It must be 60 characters or fewer; the build fails otherwise.
- `summary` is shown under the headline. The search snippet is made from its first whole sentences, up to 160 characters.
- `seo_description` is optional and sets the search snippet yourself. It must be 120 to 160 characters; the build fails otherwise.
- `category` is one of SI, Tech or Web3. The SI desk is what this newsroom used to file as artificial intelligence: model releases, agents, coding assistants, pricing and regulation.
- `x` is the X post URL. Photos come from the post itself, or from the post it quotes, or from its link preview.
- `image` is optional and overrides the photo from X. Use a full https URL or a path in public/, for example `/news/opus.jpg`, with optional `image_alt` and `image_credit`.
- `modified` is optional. Set it when you correct or update a story.
- `sources` lists the primary sources. They are linked at the end of the story and in the structured data.
- `faq` is optional and adds an FAQ block with FAQPage structured data.
- `draft: true` keeps a story off the site.

Write the body in Markdown. Text before the first `##` heading is the opening; each `##` heading starts a new section.
