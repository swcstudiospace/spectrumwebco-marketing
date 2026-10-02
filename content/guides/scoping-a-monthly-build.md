---
title: Scoping a product for a monthly build
description: How we turn an idea or a stalled build into a first shippable slice, a written monthly scope and a release rhythm you can see.
date: 2026-10-01T09:00:00+10:00
author: Ove Govender
tags:
  - Process
  - Product
---

Most products don't fail because the code is hard. They stall because nobody agreed what "done" looks like. This guide walks through how we scope work for a monthly build, so the first month ships something real instead of a pile of half-finished features.

## Start with the outcome

Write one sentence that describes what's true when the product is working. Not a feature list — an outcome.

- **Weak:** "A dashboard with charts, filters and exports."
- **Strong:** "An operations lead can see yesterday's failed orders before 9am and reassign them in two clicks."

The strong version tells you who the user is, what they need to do and how you'll know it worked. Everything else in the scope should serve that sentence.

## Name the users and the one job

List the people who will use the first version, then pick the single job that matters most to them. If you have three user types, choose the one whose problem costs the most today and design the first slice around them.

Write down what they do now, without the product: the spreadsheet, the Slack thread, the manual check. That's your baseline, and it's usually the best source of acceptance criteria.

## Cut to the first shippable slice

A first slice is the smallest version a real user can use end to end, on a real domain. It should:

1. Solve the one job for the one user, even if roughly
2. Run in production, not just on a laptop
3. Be small enough to ship inside the first month

Anything that doesn't serve the slice goes into a "later" list. Keep that list — it becomes the backlog for the months that follow.

## Write the monthly scope

A good monthly scope fits on one page:

- **Outcome** for the month, in one sentence
- **In scope:** the specific screens, flows or integrations
- **Out of scope:** what we're deliberately not doing yet
- **Acceptance criteria:** how we'll both know it's done
- **Risks and unknowns:** what could change the plan, and when we'll know

We review it together before any build starts, then again at the end of the month. Scope can flex month to month — that's the point of running it as a service — but it never changes silently.

## Set the release rhythm

Decide how often you'll see working software. For most teams, a short demo every week and a production release at least every two weeks keeps everyone honest. Each release should be something you can click, not a status update.

At the end of each month, look at what shipped against the outcome, move the next most valuable items out of the "later" list, and write the next page.

## Bring this to your first call

If you're working with us, you don't need a perfect brief. Bring the outcome sentence, who the users are and what they do today — we'll shape the slice and the first monthly scope with you.
