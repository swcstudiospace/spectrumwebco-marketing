import { afterAll, describe, expect, it, vi } from "vitest";
import { createElement } from "react";
import NewsArticlePage from "@/app/news/[slug]/page";
import { renderToStaticMarkup } from "react-dom/server";
import NewsPage from "@/app/news/page";
import type { XDraft } from "@/lib/x-draft";

// lib/news resolves its content directory when it loads, so point it at the e2e fixtures first.
const draft = vi.hoisted(() => {
  process.env.NEWS_CONTENT_DIR = "e2e/fixtures/news";
  return { current: null as XDraft | null };
});

vi.mock("@/lib/x-draft", () => ({ getXDraft: () => draft.current }));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: () => {} }),
  notFound: () => {
    throw new Error("NEXT_NOT_FOUND");
  },
}));

// EC-43 toggle: when set, the wire reads empty and the index must render its empty state.
const support = vi.hoisted(() => ({ emptyWire: false }));

vi.mock("@/lib/news", async (importOriginal) => {
  const actual = (await importOriginal()) as Record<string, unknown> & { getNewsWithMedia: () => Promise<never[]> };
  return {
    ...actual,
    getNewsWithMedia: () => (support.emptyWire ? Promise.resolve([]) : actual.getNewsWithMedia()),
  };
});

import { QueryProvider } from "@/components/QueryProvider";
import { news } from "@/lib/content";
import { must } from "@/lib/must";

afterAll(() => {
  delete process.env.NEWS_CONTENT_DIR;
});

type Chapter = { scene: string; dark: boolean };

function chapters(html: string): Chapter[] {
  return [...html.matchAll(/<section\b[^>]*\bdata-scene="[^"]*"[^>]*>/g)].map(([tag]) => ({
    scene: /data-scene="([^"]*)"/.exec(tag)?.[1] ?? "",
    dark: /class="[^"]*\bchapter--dark\b/.test(tag),
  }));
}

async function article(slug: string): Promise<string> {
  const props: Parameters<typeof NewsArticlePage>[0] = { params: Promise.resolve({ slug }), searchParams: Promise.resolve({}) };
  return renderToStaticMarkup(await NewsArticlePage(props));
}

describe("/news", () => {
  it("keeps the Newswire ground station and lights the lead story's desk", async () => {
  const html = renderToStaticMarkup(createElement(QueryProvider, null, await NewsPage()));
    expect(html).toContain('data-rig="wire"');
    // The lead card sits in the latest chapter, which opens with the lead's desk key before its link.
    const lead = html.indexOf('href="/news/e2e-lead-story"');
    expect(lead).toBeGreaterThan(-1);
    const scene = [...html.slice(0, lead).matchAll(/data-scene="([^"]*)"/g)].at(-1)?.[1];
    expect(scene).toBe("latest.tech");
  });
  it("renders the index empty state when the wire has no stories (EC-43 / REG-42)", async () => {
    support.emptyWire = true;
    try {
      const html = renderToStaticMarkup(createElement(QueryProvider, null, await NewsPage()));
      expect(html).toContain('data-rig="wire"');
      expect(html).toContain('data-scene="empty"');
      expect(html).toContain(news.empty.title);
      expect(html).toContain(news.empty.body);
    } finally {
      support.emptyWire = false;
    }
  });
});

describe("/news/[slug]", () => {
  it("renders the Rotary Press with the desk hero and one scene per section", async () => {
    draft.current = null;
    const html = await article("e2e-lead-story");
    expect(html).toContain('data-rig="paper"');
    const scenes = chapters(html).map((c) => c.scene);
    expect(scenes[0]).toBe("hero.tech");
    const sections = scenes.filter((scene) => /^s\d+$/.test(scene));
    expect(sections).toEqual(Array.from({ length: sections.length }, (_, k) => `s${k}`));
    expect(sections.length).toBeGreaterThan(1);
    expect(scenes).toEqual(expect.arrayContaining(["story", "sources", "faq", "end"]));
  });

  it("darkens only the post and end chapters and shows the draft copy when an X draft exists", async () => {
    draft.current = { slug: "e2e-lead-story", text: "Draft line one\nDraft line two", media: "/og.png", alt: "Draft art", link: "https://example.com/draft" };
    const html = await article("e2e-lead-story");
    const dark = chapters(html)
      .filter((c) => c.dark)
      .map((c) => c.scene);
    // The draft chapter is the post scene's first beat view, so it never shares a scene with the X post chapter.
    expect(dark).toEqual(["post~1", "end"]);
    expect(html).toContain(news.article.draftTitle);
    expect(html).toContain(news.article.draftBody);
  });

  it("shows the breadcrumb trail its BreadcrumbList structured data declares", async () => {
    draft.current = null;
    const html = await article("e2e-lead-story");
    const nav = /<nav aria-label="Breadcrumb"[^>]*>([\s\S]*?)<\/nav>/.exec(html)?.[1] ?? "";
    const visible = [...nav.matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/g)].map(([, li]) => must(li, "list item").replace(/<[^>]+>/g, ""));
    const ld = JSON.parse(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(html)?.[1] ?? "{}") as { "@graph": { "@type": string; itemListElement?: { name: string }[] }[] };
    const declared = ld["@graph"].find((node) => node["@type"] === "BreadcrumbList")?.itemListElement?.map((entry) => entry.name);

    expect(visible).toHaveLength(3);
    expect(visible).toEqual(declared);
    expect(nav).toMatch(/<li aria-current="page">/);
  });

  it("wraps the story in one article and links related stories instead of a positional next one", async () => {
    draft.current = null;
    const html = await article("e2e-lead-story");
    expect(html.match(/<article\b[^>]*data-spine/g)).toHaveLength(1);
    expect(html).toContain(news.article.related);
    expect(html).toContain("/news/e2e-second-story");
  });

  it("answers an unknown slug with 404, not a crash (EC-06 / REG-06)", async () => {
    await expect(article("no-such-story")).rejects.toThrow("NEXT_NOT_FOUND");
  });
});
