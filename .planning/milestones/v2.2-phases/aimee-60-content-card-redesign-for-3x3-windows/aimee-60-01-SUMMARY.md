---
phase: 60
plan: aimee-60-01
status: complete
completed: 2026-11-16
linear: [SPE-32672]
---

# aimee-60-01 Summary: Content cards for 3x3 listing windows

Owner request: the blog, news and other content cards "aren't super well designed for our 3x3 Grid".

## Changes
- **New compact card.** `app/content-card.css` adds a compact content card. It is a flex column: meta row, then a title clamped to 3 lines, then an excerpt clamped to 3 lines (2 when there is a photo), then a footer pinned to the bottom. Titles wrap only between words. Unbreakable tokens fall back to `overflow-wrap: break-word`.
- **Card components.** `PostCard` and `GuideCard` render the content card when `compact` (listing windows and related lists). `CaseStudyCard` always renders it. `NewsCard` renders it for compact non-lead cards. A news story with a photo gets a 16/9 lazy media slot with its size reserved; a story with no photo gets no empty slot. Featured, lead and home cards are unchanged.
- **Listing windows (`app/listing.css`).** Each window is a size container. When the news window is narrower than 780px (it is capped at 70vw at 900-1114px), it drops to 2 columns. On 900px and up, each case-study item is a 2-row subgrid, so the PDF link never shortens its card. Skeletons take the cards' cut-corner shape.
- **Interaction.** Each card is a single link with no nested interactive elements. It shows a visible focus ring. The hover lift uses `translate` rather than `transform`, so it never fights the scroll reveal, and it is off under reduced motion.

## Verification
- Measured with Playwright on /blog, /news, /guides and /case-studies at 900, 1024, 1280, 1440 and 1920: cards in a row have equal height, footers line up, and no title breaks mid-word.
- A window of 9 news cards is 1.50 viewports tall at 1440x900 (before: about 3).
- Phone cards are readable.
- tsc and lint are clean, and the listing unit tests pass.
