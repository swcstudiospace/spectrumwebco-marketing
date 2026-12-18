import { describe, expect, it } from "vitest";
import { products } from "@/lib/content";

// Every product page renders hero, about, one scene per section, audience and faq chapters;
// the content model carries exactly this many sections and FAQs per product.
const SECTIONS_PER_PRODUCT = 5;
const FAQS_PER_PRODUCT = 5;

describe("product pages", () => {
  it("keeps search titles and descriptions short enough not to be truncated", () => {
    for (const seo of [products.seo, ...products.items.map((product) => product.seo)]) {
      expect(seo.title.length, seo.title).toBeLessThanOrEqual(62);
      expect(seo.description.length, seo.description).toBeLessThanOrEqual(160);
    }
  });

  it("gives every product exactly the sections its page renders", () => {
    for (const product of products.items) expect(product.sections, product.slug).toHaveLength(SECTIONS_PER_PRODUCT);
  });

  it("keeps answer-engine FAQs at the model's count, distinct per product", () => {
    for (const product of products.items) {
      expect(product.faq.length, product.slug).toBe(FAQS_PER_PRODUCT);
      expect(new Set(product.faq.map((item) => item.q)).size, product.slug).toBe(product.faq.length);
    }
  });

  it("never repeats a product slug", () => {
    expect(new Set(products.items.map((product) => product.slug)).size).toBe(products.items.length);
  });
});
