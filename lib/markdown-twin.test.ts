import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { absUrl } from "@/lib/feed";
import { markdownTwin, TWIN_COLLECTIONS, twinSlugs } from "@/lib/markdown-twin";
import { getNews } from "@/lib/news";
import { getProductCaseStudies, loadProductCaseStudies } from "@/lib/product-case-studies";
import { must } from "@/lib/must";

const roots: string[] = [];

afterEach(async () => {
  vi.restoreAllMocks();
  await Promise.all(roots.splice(0).map((root) => rm(root, { recursive: true, force: true })));
});

describe("markdownTwin", () => {
  // Walks every published page: about 3 s locally, slower on the CI runner, which timed out at the 5 s default.
  // The budget is longer; the assertions are unchanged.
  it("has a twin for every published page, titled and canonicalised to its HTML page", () => {
    for (const collection of TWIN_COLLECTIONS) {
      const slugs = twinSlugs(collection);
      expect(slugs.length, collection).toBeGreaterThan(0);
      for (const slug of slugs) {
        const twin = markdownTwin(collection, slug);
        expect(twin, `${collection}/${slug}`).toMatch(/^# .+\n\n> .+/);
        expect(twin).toContain(`- Canonical page: ${absUrl(`/${collection}/${slug}`)}\n`);
      }
    }
  }, 30_000);

  it("appends each news story's FAQ and numbered sources, which live in front matter rather than the body", () => {
    const story = getNews().find((item) => item.faq.length && item.sources.length);
    expect(story).toBeDefined();
    const twin = markdownTwin("news", story?.slug ?? "") ?? "";
    const faq = must(story?.faq[0], "news faq");
    const source = must(story?.sources[0], "news source");
    expect(twin).toContain(`### ${faq.q}\n\n${faq.a}\n`);
    expect(twin).toContain(`1. [${source.title}](${source.url})`);
  });

  it("links every case study source that has a public url, and keeps title and path for one that has none", () => {
    const linked = getProductCaseStudies().filter((study) => study.sources.some((source) => source.url));
    expect(linked.length).toBeGreaterThan(0);
    for (const study of getProductCaseStudies()) {
      const twin = markdownTwin("case-studies", study.slug) ?? "";
      for (const source of study.sources) {
        expect(twin, source.path).toContain(source.url ? `[${source.title}](${source.url}) (${source.path})` : `${source.title} (${source.path})`);
      }
    }
  });

  it("prints one FAQ section per case study twin, with each question once in it", () => {
    const studies = getProductCaseStudies();
    expect(studies.some((study) => study.faq.length)).toBe(true);
    for (const study of studies) {
      // An authored body may discuss a question under its own heading, so the count is over the appended FAQ section only.
      const [, ...faqSections] = (markdownTwin("case-studies", study.slug) ?? "").split(/\n## (?:Frequently asked questions|FAQ)\n/i);
      expect(faqSections, study.slug).toHaveLength(study.faq.length ? 1 : 0);
      for (const { q } of study.faq) expect(must(faqSections[0], "faq section").split(`\n### ${q}\n`), `${study.slug}: ${q}`).toHaveLength(2);
    }
  });

  it("cuts a body section with an FAQ heading from a case study twin and leaves a body without one as authored", async () => {
    const root = await mkdtemp(path.join(tmpdir(), "twin-"));
    roots.push(root);
    await mkdir(path.join(root, "content", "case-studies"), { recursive: true });
    const head = "---\ntitle: T\nproduct: P\nsummary: S.\nproblem: Q.\nseoTitle: T\nseoDescription: A twin fixture describing how the product runs, where it stops, and which sources support each claim in the authored body.\nmodified: 2026-10-19\nsources:\n  - title: R\n    path: a.md\nfaq:\n  - q: Why once?\n    a: Because.\npublished: true\n---\n";
    const authored = "\nIntro.\n\n## One\n\nFirst.\n\n## Two\n\nSecond.\n";
    await writeFile(path.join(root, "content", "case-studies", "plain.md"), head + authored);
    await writeFile(path.join(root, "content", "case-studies", "dup.md"), `${head}${authored}\n## faq\n\nWhy once? Because.\n`);
    vi.spyOn(process, "cwd").mockReturnValue(root);
    vi.resetModules();
    // The loaders resolve content/ from cwd when first imported, so the fixture tree needs a fresh module graph.
    const { markdownTwin: fixtureTwin } = await import("@/lib/markdown-twin");
    const plain = fixtureTwin("case-studies", "plain") ?? "";
    const dup = fixtureTwin("case-studies", "dup") ?? "";
    expect(plain).toContain(authored.trim());
    expect(dup).toContain(authored.trim());
    expect(dup).not.toContain("Why once? Because.");
    expect(dup.split("### Why once?")).toHaveLength(2);
  });

  it("returns null for slugs the loaders do not publish", () => {
    const unpublished = loadProductCaseStudies(path.join(process.cwd(), "content", "case-studies")).filter((record) => !record.published);
    expect(unpublished.length).toBeGreaterThan(0);
    for (const record of unpublished) expect(markdownTwin("case-studies", record.slug)).toBeNull();
    expect(markdownTwin("news", "_template")).toBeNull();
    expect(markdownTwin("blog", "no-such-post")).toBeNull();
  });
});
