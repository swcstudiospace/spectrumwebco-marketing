import { afterAll, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import type { XDraft } from "@/lib/x-draft";

// lib/news resolves its content directory when it loads, so point it at the e2e fixtures first.
const draft = vi.hoisted(() => {
  process.env.NEWS_CONTENT_DIR = "e2e/fixtures/news";
  return { current: null as XDraft | null };
});

vi.mock("@/lib/x-draft", () => ({ getXDraft: () => draft.current }));

import NewsArticlePage from "@/app/news/[slug]/page";
import NewsPage from "@/app/news/page";
import { news } from "@/lib/content";

afterAll(() => {
  delete process.env.NEWS_CONTENT_DIR;
});

type Chapter = { scene: string; dark: boolean };

function chapters(html: string): Chapter[] {
  return [...html.matchAll(/<article\b[^>]*>/g)].map(([tag]) => ({
    scene: /data-scene="([^"]*)"/.exec(tag)?.[1] ?? "",
    dark: /class="[^"]*\bchapter--dark\b/.test(tag),
  }));
}

async function article(slug: string): Promise<string> {
  const props: Parameters<typeof NewsArticlePage>[0] = { params: Promise.resolve({ slug }), searchParams: Promise.resolve({}) };
  return renderToStaticMarkup(await NewsArticlePage(props));
}

describe("/news", () => {
  it("keeps the Newswire Tower and lights the lead story's desk", async () => {
    const html = renderToStaticMarkup(await NewsPage());
    expect(html).toContain('data-rig="wire"');
    expect(chapters(html).map((c) => c.scene)).toContain("latest.tech");
  });
});

describe("/news/[slug]", () => {
  it("renders the Edition Stack with the desk hero and one scene per section", async () => {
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
    expect(dark).toEqual(["post", "end"]);
    expect(html).toContain(news.article.draftTitle);
    expect(html).toContain(news.article.draftBody);
  });
});
