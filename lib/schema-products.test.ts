import { describe, expect, it } from "vitest";
import { products, site, type Product } from "@/lib/content";
import { productSchema, productsSchema } from "@/lib/schema";

type Node = Record<string, unknown>;
const nodes = (graph: { "@graph": object[] }): Node[] => graph["@graph"].map((node) => ({ ...node }));
const abs = (p: string) => new URL(p, site.url).toString();
const appOf = (product: Product): Node => {
  const app = nodes(productSchema(product)).find((node) => String(node["@id"]).endsWith("#app"));
  if (!app) throw new Error(`${product.slug} has no #app node`);
  return app;
};
const nodeOfType = (graph: { "@graph": object[] }, type: string): Node => {
  const node = nodes(graph).find((candidate) => candidate["@type"] === type);
  if (!node) throw new Error(`No ${type} node`);
  return node;
};

describe("product JSON-LD", () => {
  it("describes every product as a SoftwareApplication drawn from its content entry", () => {
    for (const product of products.items) {
      const app = appOf(product);
      expect(app["@type"], product.slug).toBe("SoftwareApplication");
      expect(app.name, product.slug).toBe(product.name);
      expect(app.applicationCategory, product.slug).toBe(product.appCategory);
      expect(app.description, product.slug).toBe(product.definition);
      expect(app.featureList, product.slug).toEqual(product.highlights);
      expect(app.url, product.slug).toBe(product.url);
      expect(app.sameAs, product.slug).toEqual([abs(`/products/${product.slug}`)]);
    }
  });

  it("marks up every product's FAQs as a FAQPage", () => {
    for (const product of products.items) {
      const faq = nodeOfType(productSchema(product), "FAQPage");
      const questions = (faq.mainEntity as Node[]).map((q) => q.name);
      expect(questions, product.slug).toEqual(product.faq.map((item) => item.q));
    }
  });

  it("carries a breadcrumb trail from Home through Products to the product", () => {
    for (const product of products.items) {
      const crumbs = nodeOfType(productSchema(product), "BreadcrumbList");
      const trail = (crumbs.itemListElement as Node[]).map((item) => item.name);
      expect(trail, product.slug).toEqual(["Home", "Products", product.name]);
    }
  });

  it("lists every product on the index CollectionPage", () => {
    const page = nodeOfType(productsSchema(), "CollectionPage");
    const list = page.mainEntity as Node;
    const names = (list.itemListElement as Node[]).map((item) => item.name);
    expect(names).toEqual(products.items.map((product) => product.name));
  });
});
