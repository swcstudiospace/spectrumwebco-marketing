import { describe, expect, it } from "vitest";
import { getPosts } from "@/lib/blog";
import { products, services, tools } from "@/lib/content";
import { absUrl } from "@/lib/feed";
import { getGuides } from "@/lib/guides";
import { getNews } from "@/lib/news";
import { getProductCaseStudies } from "@/lib/product-case-studies";
import { GITHUB_OWNER } from "@/lib/repos";
import { GET as full } from "../llms-full.txt/route";
import { GET as index } from "./route";

// Registry no longer holds private repository identifiers, so the guard names them literally.
const privateRepoLinks = ["substrate"].map((name) => `github.com/${GITHUB_OWNER}/${name}`);

describe("/llms.txt", () => {
  it("lists every published page exactly once", async () => {
    const text = await index().text();
    const paths = [
      "/news",
      "/blog",
      "/case-studies",
      ...services.items.map((s) => `/services/${s.id}`),
      ...products.items.map((p) => `/products/${p.slug}`),
      ...tools.items.map((t) => `/tools/${t.slug}`),
      ...getProductCaseStudies().map((c) => `/case-studies/${c.slug}`),
      ...getPosts().map((p) => `/blog/${p.slug}`),
      ...getNews().map((n) => `/news/${n.slug}`),
      ...getGuides().map((g) => `/guides/${g.slug}`),
    ];
    for (const path of paths) {
      const link = `](${absUrl(path)})`;
      expect(text.split(link).length - 1, path).toBe(1);
    }
  });

  it("stays an index: answers live in /llms-full.txt, which it points to", async () => {
    const text = await index().text();
    const everything = await full().text();
    expect(text).toContain(absUrl("/llms-full.txt"));
    expect(text.length).toBeLessThan(everything.length);
    for (const item of getNews()) {
      for (const { q } of item.faq) expect(text).not.toContain(q);
    }
  });

  it("never links a private repository, in either file", async () => {
    expect(privateRepoLinks.length).toBeGreaterThan(0);
    for (const text of [await index().text(), await full().text()]) {
      for (const link of privateRepoLinks) expect(text).not.toContain(link);
    }
  });

  it("never links a tool by its retired /tools/agent-* URL, in either file", async () => {
    for (const text of [await index().text(), await full().text()]) expect(text).not.toContain(absUrl("/tools/agent-"));
  });
});
