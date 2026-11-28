import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { getPost, getPosts } from "@/lib/blog";
import { getNews, getNewsItem } from "@/lib/news";
import { findPublishedBySlug, getProductCaseStudy, loadProductCaseStudies } from "@/lib/product-case-studies";

// Slugs no lookup may resolve: an empty name, a missing file, the template and the underscore prefix, and path traversal.
const UNRESOLVABLE = ["", "no-such-entry", "_template", "..", "../x", "a/b", "../news/_template", "live/../x"];

const roots: string[] = [];

afterEach(async () => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  await Promise.all(roots.splice(0).map((root) => rm(root, { recursive: true, force: true })));
});

describe("per-slug lookups against the content directories", () => {
  it("returns the same news story as the full list for every slug, and nothing for an unresolvable slug", () => {
    const stories = getNews();
    expect(stories.length).toBeGreaterThan(0);
    for (const story of stories) expect(getNewsItem(story.slug), story.slug).toStrictEqual(story);
    for (const slug of UNRESOLVABLE) expect(getNewsItem(slug), slug).toBeUndefined();
  }, 60_000); // content-dir rescan per slug; ~5s solo, suite CPU contention

  it("returns the same post as the full list for every slug, and nothing for an unresolvable slug", () => {
    const posts = getPosts();
    expect(posts.length).toBeGreaterThan(0);
    for (const post of posts) expect(getPost(post.slug), post.slug).toStrictEqual(post);
    for (const slug of UNRESOLVABLE) expect(getPost(slug), slug).toBeUndefined();
  }, 60_000); // content-dir rescan per slug; ~5s solo, suite CPU contention

  it("returns the same case study as the published lookup for every slug, unpublished ones included as null", () => {
    const records = loadProductCaseStudies(path.join(process.cwd(), "content", "case-studies"));
    expect(records.length).toBeGreaterThan(0);
    for (const record of records) expect(getProductCaseStudy(record.slug), record.slug).toStrictEqual(findPublishedBySlug(records, record.slug));
    for (const slug of UNRESOLVABLE) expect(getProductCaseStudy(slug), slug).toBeNull();
  }, 60_000); // content-dir rescan per slug; ~5s solo, suite CPU contention
});

const STORY = `title: "Acme releases Orbit 2, an agent runtime that starts in milliseconds and runs on any laptop"
summary: "Acme has released Orbit 2, an agent runtime that runs in one process and starts in under a second. It ships under the MIT licence for any use. Early users report smaller images."
date: 2026-10-20T09:00:00+11:00
category: SI`;

const POST = `---
title: Live post
description: A live post description.
date: 2026-10-20
---

Intro.

## One

Text.
`;

const STUDY = (published: boolean) => `---
title: Live use case
product: Live
summary: A product use case for Live, described by its mechanisms.
problem: Teams need a repeatable way to run agent work.
seoTitle: Live use case
seoDescription: How Live runs agent work as described in its source files, including where the run stops and which sources support each claim made.
modified: 2026-10-19
sources:
  - title: Product README
    path: packages/example/README.md
published: ${published}
---

## Where it stops

A card stops when its process exits or when a person cancels it.

## How a card runs

One card runs as one agent process and ends when the process exits.
`;

describe("per-slug lookups in a fixture tree", () => {
  it("returns no entry for a draft, an unpublished study or an underscore file, and the list's entry for a live one", async () => {
    const root = await mkdtemp(path.join(tmpdir(), "content-lookup-"));
    roots.push(root);
    const write = async (dir: string, name: string, source: string) => {
      await mkdir(path.join(root, "content", dir), { recursive: true });
      await writeFile(path.join(root, "content", dir, name), source);
    };
    await write("news", "live.md", `---\n${STORY}\n---\nBody text of the story.\n`);
    await write("news", "draft.md", `---\n${STORY}\ndraft: true\n---\nBody text of the story.\n`);
    await write("news", "_hidden.md", `---\n${STORY}\n---\nBody text of the story.\n`);
    await write("blog", "live.md", POST);
    await write("blog", "draft.md", `---\ntitle: Draft post\ndescription: A draft post description.\ndate: 2026-10-20\ndraft: true\n---\n\nIntro.\n`);
    await write("case-studies", "live.md", STUDY(true));
    await write("case-studies", "hidden.md", STUDY(false));

    vi.stubEnv("NEWS_CONTENT_DIR", "");
    vi.spyOn(process, "cwd").mockReturnValue(root);
    vi.resetModules();
    // The loaders resolve content/ from cwd when first imported, so the fixture tree needs a fresh module graph.
    const news = await import("@/lib/news");
    const blog = await import("@/lib/blog");
    const studies = await import("@/lib/product-case-studies");

    const liveStory = news.getNews().find((story) => story.slug === "live");
    expect(liveStory).toBeDefined();
    expect(news.getNewsItem("live")).toStrictEqual(liveStory);
    expect(news.getNewsItem("draft")).toBeUndefined();
    expect(news.getNewsItem("_hidden")).toBeUndefined();

    const livePost = blog.getPosts().find((post) => post.slug === "live");
    expect(livePost).toBeDefined();
    expect(blog.getPost("live")).toStrictEqual(livePost);
    expect(blog.getPost("draft")).toBeUndefined();

    const records = studies.loadProductCaseStudies(path.join(root, "content", "case-studies"));
    expect(studies.getProductCaseStudy("live")).toStrictEqual(studies.findPublishedBySlug(records, "live"));
    expect(studies.getProductCaseStudy("live")).not.toBeNull();
    expect(studies.getProductCaseStudy("hidden")).toBeNull();
  });
});
