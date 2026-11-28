import fs from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import matter from "gray-matter";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { JsonLd } from "@/components/JsonLd";
import { caseStudyMetadata, newsMetadata, postMetadata } from "@/lib/article-seo";
import { getPosts } from "@/lib/blog";
import { site } from "@/lib/content";
import { findToolMentions, toolPath } from "@/lib/entities";
import { must } from "@/lib/must";
import { getNews } from "@/lib/news";
import { getProductCaseStudies, parseProductCaseStudy } from "@/lib/product-case-studies";
import { caseStudySchema, newsArticleSchema, postSchema } from "@/lib/schema";
import { articleTrail, pageMetadata, trailItems, type Crumb } from "@/lib/seo";

type Node = Record<string, unknown>;
type Graph = { "@graph": Node[] };

const abs = (p: string) => new URL(p, site.url).toString();
const ISO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/;
const nodes = (graph: object) => (graph as Graph)["@graph"];
const nodeOf = (graph: object, type: string) => nodes(graph).find((n) => n["@type"] === type) as Node;

const news = getNews();
const posts = getPosts();
const studies = getProductCaseStudies();

type Article = {
  kind: "news" | "blog" | "case study";
  slug: string;
  title: string;
  seoTitle: string;
  seoDescription: string;
  faq: { q: string; a: string }[];
  graph: object;
  metadata: Metadata;
  type: string;
  path: string;
  section: string;
  words: number;
  minutes: number;
  trail: Crumb[];
  content: { intro?: string; sections: { html: string }[] };
};

const articles: Article[] = [
  ...news.map((item): Article => ({
    kind: "news",
    ...item,
    graph: newsArticleSchema(item, null),
    metadata: newsMetadata(item),
    type: "NewsArticle",
    path: `/news/${item.slug}`,
    section: item.category,
    trail: articleTrail("news", item.title, item.slug),
    content: item,
  })),
  ...posts.map((post): Article => ({
    kind: "blog",
    ...post,
    graph: postSchema(post),
    metadata: postMetadata(post),
    type: "BlogPosting",
    path: `/blog/${post.slug}`,
    section: post.tags[0] ?? "Blog",
    trail: articleTrail("blog", post.title, post.slug),
    content: post,
  })),
  ...studies.map((study): Article => ({
    kind: "case study",
    ...study,
    graph: caseStudySchema(study),
    metadata: caseStudyMetadata(study),
    type: "Article",
    path: `/case-studies/${study.slug}`,
    section: "Case study",
    trail: articleTrail("caseStudies", study.title, study.slug),
    content: study,
  })),
];

const articleNodeOf = (a: Article) => nodeOf(a.graph, a.type);

describe("real content is loaded", () => {
  it("covers news, blog and case studies", () => {
    expect(news.length).toBeGreaterThan(30);
    expect(posts.length).toBeGreaterThan(0);
    expect(studies.length).toBeGreaterThan(0);
  });
});

describe("search titles and descriptions", () => {
  it("fit a results page for every article", () => {
    for (const a of articles) {
      expect(a.seoTitle.length, `${a.path} title`).toBeGreaterThanOrEqual(20);
      expect(a.seoTitle.length, `${a.path} title`).toBeLessThanOrEqual(60);
      expect(a.seoDescription.length, `${a.path} description`).toBeGreaterThanOrEqual(120);
      expect(a.seoDescription.length, `${a.path} description`).toBeLessThanOrEqual(160);
    }
  });

  it("are unique across the whole site", () => {
    const titles = articles.map((a) => a.seoTitle);
    const descriptions = articles.map((a) => a.seoDescription);
    expect(new Set(titles).size).toBe(titles.length);
    expect(new Set(descriptions).size).toBe(descriptions.length);
  });

  it("cut a derived news title and description at a word boundary, never inside a word", () => {
    const explicit = (slug: string) => matter(fs.readFileSync(path.join(process.cwd(), "content", "news", `${slug}.md`), "utf8")).data;
    for (const item of news) {
      const { seo_title: seoTitle, seo_description: seoDescription } = explicit(item.slug);
      if (!seoTitle) {
        expect(item.title.startsWith(item.seoTitle), item.slug).toBe(true);
        expect(item.title.slice(item.seoTitle.length), item.slug).toMatch(/^(?:$|[\s,;:\-–—])/);
      }
      if (!seoDescription) {
        const head = item.seoDescription.endsWith("…") ? item.seoDescription.slice(0, -1) : item.seoDescription;
        expect(item.summary.startsWith(head), item.slug).toBe(true);
        expect(item.summary.slice(head.length), item.slug).toMatch(/^(?:$|[\s,;:\-–—])/);
      }
    }
  });

  it("show a news story's summary in full on the page while the snippet is shorter", () => {
    for (const item of news.filter((n) => n.summary.length > 160)) {
      expect(item.seoDescription).not.toBe(item.summary);
      expect(item.summary).toBeTruthy();
    }
  });
});

describe("article metadata", () => {
  it("has an absolute canonical, article Open Graph data and a section", () => {
    for (const a of articles) {
      const og = a.metadata.openGraph as Node;
      expect(a.metadata.alternates?.canonical, a.path).toBe(abs(a.path));
      expect(og.type, a.path).toBe("article");
      expect(og.url, a.path).toBe(abs(a.path));
      expect(og.section, a.path).toBe(a.section);
      expect(og.modifiedTime as string, a.path).toMatch(ISO);
      if (og.publishedTime) expect(og.publishedTime as string, a.path).toMatch(ISO);
      expect((og.authors as string[]).length, a.path).toBeGreaterThan(0);
      expect((og.tags as string[] | undefined) ?? [], a.path).not.toContain("");
    }
  });

  it("advertises its own section's feed and not another section's", () => {
    const feed = (a: Article) => (a.metadata.alternates?.types as Record<string, string>)["application/rss+xml"];
    for (const a of articles) {
      expect(feed(a), a.path).toBe(a.kind === "news" ? "/news/rss.xml" : a.kind === "blog" ? "/blog/rss.xml" : "/case-studies/rss.xml");
    }
  });

  it("keeps the PDF alternate on case studies only", () => {
    for (const a of articles) {
      const types = a.metadata.alternates?.types as Record<string, string>;
      if (a.kind === "case study") expect(types["application/pdf"], a.path).toBe(abs(`/api${a.path}/pdf`));
      else expect(types["application/pdf"], a.path).toBeUndefined();
    }
  });

  it("derives a section feed from the path and leaves every other page on the site default", () => {
    const feed = (p: string) => (pageMetadata({ title: "t", description: "d", path: p }).alternates?.types as Record<string, string>)["application/rss+xml"];
    expect(feed("/news")).toBe("/news/rss.xml");
    expect(feed("/blog")).toBe("/blog/rss.xml");
    expect(feed("/case-studies")).toBe("/case-studies/rss.xml");
    expect(feed("/newsroom")).toBe("/blog/rss.xml");
    expect(feed("/")).toBe("/blog/rss.xml");
  });

  it("points Open Graph authorship at a profile URL when one exists", () => {
    const founder = pageMetadata({ title: "t", description: "d", path: "/x", type: "article", authors: [site.founder.name] });
    const brand = pageMetadata({ title: "t", description: "d", path: "/x", type: "article", authors: [site.brand] });
    expect((founder.openGraph as Node).authors).toEqual([abs("/about#founder")]);
    expect((brand.openGraph as Node).authors).toEqual([abs("/")]);
  });
});

describe("Article structured data", () => {
  it("has one article node of the right type with the shared properties", () => {
    for (const a of articles) {
      expect(nodes(a.graph).filter((n) => n["@type"] === a.type), a.path).toHaveLength(1);
      const node = articleNodeOf(a);
      expect(node.url, a.path).toBe(abs(a.path));
      expect((node.headline as string).length, a.path).toBeLessThanOrEqual(110);
      expect(node.description, a.path).toBe(a.seoDescription);
      expect(node.inLanguage, a.path).toBe("en-AU");
      expect(node.isAccessibleForFree, a.path).toBe(true);
      expect(node.articleSection, a.path).toBe(a.section);
      expect(node.wordCount, a.path).toBe(a.words);
      expect(a.words, a.path).toBeGreaterThan(0);
      expect(node.timeRequired, a.path).toBe(`PT${a.minutes}M`);
      expect(node.publisher, a.path).toEqual({ "@id": abs("/#organization") });
      expect(node.mainEntityOfPage, a.path).toMatchObject({ "@type": "WebPage", "@id": abs(a.path) });
      expect(["Person", "Organization"], a.path).toContain((node.author as Node)["@type"]);
      expect((node.author as Node).url, a.path).toBeTruthy();
    }
  });

  it("states ISO dates with a time and never a modification before the publication", () => {
    for (const a of articles) {
      const node = articleNodeOf(a);
      expect(node.dateModified as string, a.path).toMatch(ISO);
      if (node.datePublished) {
        expect(node.datePublished as string, a.path).toMatch(ISO);
        expect(Date.parse(node.dateModified as string), a.path).toBeGreaterThanOrEqual(Date.parse(node.datePublished as string));
      } else {
        expect(a.kind, a.path).toBe("case study");
      }
    }
  });

  it("lists images with their size and a thumbnail", () => {
    for (const a of articles) {
      const node = articleNodeOf(a);
      const images = node.image as Node[];
      expect(images.length, a.path).toBeGreaterThan(0);
      for (const image of images) {
        expect(image["@type"], a.path).toBe("ImageObject");
        expect(image.url as string, a.path).toMatch(/^https?:\/\//);
        expect(image.width, a.path).toBeGreaterThan(0);
        expect(image.height, a.path).toBeGreaterThan(0);
      }
      expect(node.thumbnailUrl as string, a.path).toMatch(/^https?:\/\//);
    }
  });

  it("puts the story's own hero photo first when it has one", () => {
    const item = must(news[0], "first news item");
    const hero = { src: "/news/hero.jpg", alt: "A hero", width: 1600, height: 900, credit: "Credit" };
    const node = nodeOf(newsArticleSchema(item, hero), "NewsArticle");
    expect((node.image as Node[])[0]).toMatchObject({ url: abs("/news/hero.jpg"), width: 1600, height: 900 });
    expect((node.image as Node[]).at(-1)).toMatchObject({ url: `${abs(`/news/${item.slug}`)}/opengraph-image`, width: 1200, height: 630 });
  });

  it("scopes speakable to selectors that exist in the page", () => {
    for (const a of articles) {
      const speakable = articleNodeOf(a).speakable as { cssSelector: string[] };
      expect(speakable.cssSelector.length, a.path).toBeGreaterThan(0);
      expect(speakable.cssSelector, a.path).toContain(".hero__title");
      expect(speakable.cssSelector.join(" "), a.path).not.toContain("chapter__title");
    }
  });

  it("cites every news source and only case-study sources that have a public URL", () => {
    for (const item of news) {
      const citation = (nodeOf(newsArticleSchema(item, null), "NewsArticle").citation as Node[] | undefined) ?? [];
      expect(citation.map((c) => c.url)).toEqual(item.sources.map((s) => s.url));
      for (const c of citation) expect(c.url as string).toMatch(/^https?:\/\//);
    }
    const study = parseProductCaseStudy(
      "cited",
      `---
title: Cited study
product: Cited
summary: A summary.
problem: A problem.
seoTitle: Cited study
seoDescription: A cited case study describing how the product runs against its public sources, with a findings summary for search and answer engines.
modified: 2026-10-20
sources:
  - title: Public file
    path: README.md
    url: https://github.com/example/cited/blob/main/README.md
  - title: Private file
    path: private/notes.md
published: true
---

## One

Text.

## Two

Text.
`,
    );
    expect(nodeOf(caseStudySchema(study), "Article").citation).toEqual([
      { "@type": "CreativeWork", name: "Public file", url: "https://github.com/example/cited/blob/main/README.md" },
    ]);

  });

  it("names the tools an article mentions as the same entities the tool pages declare", () => {
    for (const a of articles) {
      const found = findToolMentions(a.content);
      const mentions = (articleNodeOf(a).mentions as Node[] | undefined) ?? [];
      expect(mentions.map((m) => m["@id"]), a.path).toEqual(found.map((tool) => `${abs(toolPath(tool))}#app`));
      for (const m of mentions) expect(m).toMatchObject({ "@type": "SoftwareApplication", name: expect.any(String), url: expect.stringContaining("/tools/") });
    }
  });

  it("mentions our tools where a post links them and not where another company's product shares a name", () => {
    const post = (slug: string) => posts.find((p) => p.slug === slug)!;
    expect(findToolMentions(post("bots-vs-agents")).map((tool) => tool.slug)).toEqual(expect.arrayContaining(["swarm", "substrate", "ultrathink", "omega"]));
    // The Moonshot sections of this post name Moonshot's own swarm product; only its closing section is about ours.
    const moonshot = post("cowork-applications").sections.filter((section) => section.html.includes("Moonshot"));
    expect(moonshot.length).toBeGreaterThan(0);
    expect(findToolMentions({ sections: moonshot })).toEqual([]);
  });
});

describe("BreadcrumbList", () => {
  it("is contiguous, absolute, ends on the article and equals the visible trail", () => {
    for (const a of articles) {
      const list = (nodeOf(a.graph, "BreadcrumbList").itemListElement as { position: number; name: string; item: string }[]) ?? [];
      expect(list.map((entry) => entry.position), a.path).toEqual(list.map((_, n) => n + 1));
      expect(list.at(-1)?.item, a.path).toBe(abs(a.path));
      for (const entry of list) {
        expect(entry.name, a.path).toBeTruthy();
        expect(entry.item, a.path).toMatch(/^https?:\/\//);
      }
      expect(list.map(({ name, item }) => ({ name, item })), a.path).toEqual(trailItems(a.trail).map(({ name, href }) => ({ name, item: abs(href) })));
      expect(must(list[0], "first crumb").name, a.path).toBe("Home");
      expect(trailItems(a.trail).at(-1)?.name, a.path).toBe(a.title);
    }
  });
});

describe("FAQPage", () => {
  it("repeats the frontmatter questions and answers exactly, without duplicates", () => {
    for (const a of articles.filter((x) => x.faq.length)) {
      const entities = nodeOf(a.graph, "FAQPage").mainEntity as { name: string; acceptedAnswer: { text: string } }[];
      expect(entities.map((e) => [e.name, e.acceptedAnswer.text]), a.path).toEqual(a.faq.map((f) => [f.q, f.a]));
      expect(new Set(a.faq.map((f) => f.q)).size, a.path).toBe(a.faq.length);
    }
  });

  it("is present on every news story with at least three questions", () => {
    for (const item of news) expect(item.faq.length, item.slug).toBeGreaterThanOrEqual(3);
  });
});

describe("JsonLd", () => {
  it("cannot be closed early by content containing a script end tag", () => {
    const markup = renderToStaticMarkup(createElement(JsonLd, { data: { headline: "</script><script>alert(1)</script>" } }));
    expect(markup.match(/<\/script>/g)).toHaveLength(1);
    expect(markup).toContain("\\u003c/script>");
    expect(JSON.parse(markup.replace(/^<script[^>]*>/, "").replace(/<\/script>$/, "")).headline).toBe("</script><script>alert(1)</script>");
  });
});
