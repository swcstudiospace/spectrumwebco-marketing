import { describe, expect, it } from "vitest";
import type { StageLabel } from "@/components/EngineStage";
import { news } from "@/lib/content";
import type { NewsCategory, NewsItem } from "@/lib/news";
import { SECTION_LABEL_MAX, clampLabel, deskCounts, deskKey, deskScene, newsArticleLabels, newsIndexLabels } from "@/lib/news-stage";
import { must } from "@/lib/must";

let serial = 0;

function story(overrides: Partial<NewsItem> = {}): NewsItem {
  serial += 1;
  return {
    slug: `story-${serial}`,
    title: `Story ${serial}`,
    summary: "Summary.",
    seoTitle: `Story ${serial}`,
    seoDescription: "Summary.",
    date: "2026-10-01",
    published: "2026-10-01T00:00:00.000Z",
    modified: "2026-10-01T00:00:00.000Z",
    author: "Spectrum Web Co",
    category: "SI",
    tags: [],
    minutes: 2,
    words: 440,
    intro: "Intro.",
    sections: [],
    faq: [],
    x: null,
    image: null,
    sources: [],
    ...overrides,
  };
}

const inDesk = (category: NewsCategory, n: number) => Array.from({ length: n }, () => story({ category }));

const labelText = (labels: StageLabel[], key: string) => labels.find((l) => l.key === key)?.text;

const source = (k: number) => ({ title: `Source ${k}`, url: `https://example.com/${k}`, domain: "example.com" });

const LONE_SURROGATE = /(^|[^\uD800-\uDBFF])[\uDC00-\uDFFF]|[\uD800-\uDBFF](?![\uDC00-\uDFFF])/;

describe("deskKey", () => {
  it("maps categories to desk keys case- and space-insensitively, with ai as an alias for SI", () => {
    expect(deskKey("SI")).toBe("ai");
    expect(deskKey("si")).toBe("ai");
    expect(deskKey(" Tech ")).toBe("tech");
    expect(deskKey("WEB3")).toBe("web3");
    expect(deskKey("ai")).toBe("ai");
  });

  it("returns null for unknown or non-string categories", () => {
    for (const value of ["", "Sports", null, 42, {}]) expect(deskKey(value), JSON.stringify(value)).toBeNull();
  });
});

describe("deskScene", () => {
  it("suffixes the base scene with the desk for known categories", () => {
    expect(deskScene("latest", "SI")).toBe("latest.ai");
    expect(deskScene("hero", "Web3")).toBe("hero.web3");
  });

  it("falls back to the plain base scene for unknown categories", () => {
    expect(deskScene("latest", "Sports")).toBe("latest");
    expect(deskScene("hero", undefined)).toBe("hero");
  });
});

describe("clampLabel", () => {
  it("collapses whitespace and trims", () => {
    expect(clampLabel("  Model \n launch\t day  ")).toBe("Model launch day");
  });

  it("returns an empty string for blank input", () => {
    expect(clampLabel("   \n\t ")).toBe("");
  });

  it("never exceeds 72 code points", () => {
    const words = Array.from({ length: 40 }, (_, k) => `word${k}`).join(" ");
    for (const text of [words, "a".repeat(200), "x ".repeat(120)]) expect(Array.from(clampLabel(text)).length).toBeLessThanOrEqual(72);
  });

  it("cuts long titles on a word boundary and appends an ellipsis", () => {
    const text = Array.from({ length: 30 }, (_, k) => `token${k}`).join(" ");
    const out = clampLabel(text);
    expect(out.endsWith("…")).toBe(true);
    const head = out.slice(0, -1);
    expect(text.startsWith(head)).toBe(true);
    expect(text[head.length]).toBe(" ");
  });

  it("caps a single 200-character word", () => {
    const out = clampLabel("a".repeat(200));
    expect(Array.from(out).length).toBeLessThanOrEqual(72);
    expect(out.endsWith("…")).toBe(true);
  });

  it("never splits emoji or astral CJK titles into broken surrogate pairs", () => {
    const titles = ["🚀".repeat(100), "𠮷野家".repeat(60), Array.from({ length: 40 }, () => "🚀🛰️").join(" "), "新しいモデル ".repeat(30)];
    for (const title of titles) {
      const out = clampLabel(title);
      expect(Array.from(out).length, title.slice(0, 12)).toBeLessThanOrEqual(72);
      expect(out, title.slice(0, 12)).not.toMatch(LONE_SURROGATE);
    }
  });
});

describe("deskCounts", () => {
  it("counts stories per desk", () => {
    expect(deskCounts([...inDesk("SI", 3), ...inDesk("Web3", 2)])).toEqual({ ai: 3, tech: 0, web3: 2 });
    expect(deskCounts([])).toEqual({ ai: 0, tech: 0, web3: 0 });
  });
});

describe("newsIndexLabels", () => {
  const handle = "@spectrumwebco";

  it("shows the board fallback and the archive ticker without a lead", () => {
    const labels = newsIndexLabels({ lead: null, moreCount: 0, items: [], handle });
    expect(labelText(labels, "board")).toBe(news.stage.board);
    expect(labelText(labels, "ticker")).toBe(news.archive);
    expect(labelText(labels, "uplink")).toBe(handle);
  });

  it("puts the clamped lead title on the board", () => {
    const lead = story({ title: `  ${Array.from({ length: 30 }, (_, k) => `headline${k}`).join("   ")}  ` });
    const labels = newsIndexLabels({ lead, moreCount: 0, items: [lead], handle });
    expect(labelText(labels, "board")).toBe(clampLabel(lead.title));
  });

  it("uses singular and plural ticker copy", () => {
    const lead = story();
    expect(labelText(newsIndexLabels({ lead, moreCount: 1, items: [lead], handle }), "ticker")).toBe(`1 ${news.stage.more} ${news.stage.story}`);
    expect(labelText(newsIndexLabels({ lead, moreCount: 2, items: [lead], handle }), "ticker")).toBe(`2 ${news.stage.more} ${news.stage.stories}`);
  });

  it("labels each desk with its story count", () => {
    const items = [...inDesk("SI", 2), ...inDesk("Tech", 1), ...inDesk("Web3", 4)];
    const labels = newsIndexLabels({ lead: must(items[0], "lead story"), moreCount: items.length - 1, items, handle });
    expect(labelText(labels, "ai")).toMatch(/^SI .* · 2$/);
    expect(labelText(labels, "tech")).toMatch(/^Tech .* · 1$/);
    expect(labelText(labels, "web3")).toMatch(/^Web3 .* · 4$/);
  });

  it("emits exactly the board, uplink, ticker and desk keys", () => {
    const labels = newsIndexLabels({ lead: null, moreCount: 0, items: [], handle });
    expect(labels.map((l) => l.key)).toEqual(["board", "uplink", "ticker", "ai", "tech", "web3"]);
  });
});

describe("newsArticleLabels", () => {
  const base = { sectionCount: 16, heroCredit: null, postHandle: null, siteHandle: "@spectrumwebco" };

  it("labels at most sectionCount sections", () => {
    const sections = Array.from({ length: 20 }, (_, k) => ({ id: `section-${k}`, title: `Section ${k}`, html: `<p>${k}</p>` }));
    const labels = newsArticleLabels({ ...base, item: story({ sections }) });
    const keys = labels.map((l) => l.key).filter((key) => key.startsWith("sec-"));
    expect(keys).toEqual(Array.from({ length: 16 }, (_, k) => `sec-${k}`));
    expect(labelText(labels, "sec-3")).toBe("Section 3");
  });

  it("caps long section labels on a word boundary so they clear the reading column", () => {
    const title = "Migration from version 4.1, including the plugin host contract and the new lockfile format";
    const labels = newsArticleLabels({ ...base, item: story({ sections: [{ id: "migration", title, html: "<p>x</p>" }] }) });
    const text = labelText(labels, "sec-0") ?? "";
    expect(Array.from(text).length).toBeLessThanOrEqual(SECTION_LABEL_MAX);
    expect(text.endsWith("…")).toBe(true);
    expect(title.startsWith(text.slice(0, -1))).toBe(true);
  });

  it("names the masthead after the story's desk", () => {
    const labels = newsArticleLabels({ ...base, item: story({ category: "Web3" }) });
    expect(labelText(labels, "masthead")).toContain("Web3");
  });

  it("falls back to the photo label without a credit", () => {
    expect(labelText(newsArticleLabels({ ...base, item: story() }), "photo")).toBe(news.article.photo);
    expect(labelText(newsArticleLabels({ ...base, heroCredit: "Reuters", item: story() }), "photo")).toContain("Reuters");
  });

  it("falls back to the site handle without a post handle", () => {
    expect(labelText(newsArticleLabels({ ...base, item: story() }), "post")).toBe(base.siteHandle);
    expect(labelText(newsArticleLabels({ ...base, postHandle: "openai", item: story() }), "post")).toBe("@openai");
  });

  it("uses singular and plural source counts", () => {
    expect(labelText(newsArticleLabels({ ...base, item: story({ sources: [source(1)] }) }), "sources")).toBe(`1 ${news.stage.source}`);
    expect(labelText(newsArticleLabels({ ...base, item: story({ sources: [source(1), source(2), source(3)] }) }), "sources")).toBe(`3 ${news.stage.sources}`);
  });

  it("includes the FAQ label", () => {
    expect(labelText(newsArticleLabels({ ...base, item: story() }), "faq")).toBe(news.article.faq);
  });
});
