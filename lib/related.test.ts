import { describe, expect, it } from "vitest";
import type { Post } from "@/lib/blog";
import type { NewsCategory, NewsItem } from "@/lib/news";
import type { ProductCaseStudy } from "@/lib/product-case-studies";
import { relatedNews, relatedPosts, relatedStudies } from "@/lib/related";

const story = (slug: string, tags: string[], category: NewsCategory, published: string) => ({ slug, tags, category, published }) as NewsItem;
const post = (slug: string, tags: string[], published: string) => ({ slug, tags, published }) as Post;
const study = (slug: string, tags: string[], product: string, modified: string) => ({ slug, tags, product, modified }) as ProductCaseStudy;

describe("relatedNews", () => {
  const subject = story("subject", ["Claude", "Agents"], "SI", "2026-10-10T00:00:00Z");
  const pool = [
    subject,
    story("same-desk-new", [], "SI", "2026-10-20T00:00:00Z"),
    story("one-tag-other-desk", ["claude"], "Web3", "2026-10-01T00:00:00Z"),
    story("two-tags", ["Agents", "Claude"], "Tech", "2026-09-01T00:00:00Z"),
    story("same-desk-old", [], "SI", "2026-10-02T00:00:00Z"),
    story("other-desk-newest", [], "Tech", "2026-10-25T00:00:00Z"),
  ];

  it("ranks shared tags first, then the same desk, then the newest", () => {
    expect(relatedNews(subject, pool, 5).map((s) => s.slug)).toEqual(["two-tags", "one-tag-other-desk", "same-desk-new", "same-desk-old", "other-desk-newest"]);
  });

  it("never returns the story itself and honours the limit", () => {
    expect(relatedNews(subject, pool, 3)).toHaveLength(3);
    expect(relatedNews(subject, pool, 99).map((s) => s.slug)).not.toContain("subject");
    expect(relatedNews(subject, pool, 0)).toEqual([]);
  });

  it("gives the same answer whatever order the pool arrives in", () => {
    const shuffled = [...pool].reverse();
    expect(relatedNews(subject, shuffled, 5)).toEqual(relatedNews(subject, pool, 5));
  });

  it("breaks a full tie by slug", () => {
    const a = story("a", [], "SI", "2026-10-01T00:00:00Z");
    const b = story("b", [], "SI", "2026-10-01T00:00:00Z");
    expect(relatedNews(subject, [b, a], 2).map((s) => s.slug)).toEqual(["a", "b"]);
  });

  it("returns what exists when there are fewer stories than asked for", () => {
    expect(relatedNews(subject, [subject], 3)).toEqual([]);
  });
});

describe("relatedPosts", () => {
  it("ranks shared tags first, then the newest", () => {
    const subject = post("subject", ["agents"], "2026-10-01T00:00:00Z");
    const pool = [subject, post("new", [], "2026-10-20T00:00:00Z"), post("tagged-old", ["Agents"], "2026-01-01T00:00:00Z")];
    expect(relatedPosts(subject, pool, 2).map((p) => p.slug)).toEqual(["tagged-old", "new"]);
  });
});

describe("relatedStudies", () => {
  it("ranks shared tags, then the same product, then the most recently updated", () => {
    const subject = study("subject", ["agents"], "KanbanOS", "2026-10-01");
    const pool = [
      subject,
      study("recent", [], "Other", "2026-10-20"),
      study("same-product", [], "KanbanOS", "2026-01-01"),
      study("tagged", ["Agents"], "Other", "2026-01-01"),
    ];
    expect(relatedStudies(subject, pool, 3).map((s) => s.slug)).toEqual(["tagged", "same-product", "recent"]);
  });
});
