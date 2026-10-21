import { describe, expect, it } from "vitest";
import { footer, nav } from "./content";

const navHrefs = nav.map((item) => item.href);
const footerLinks = footer.columns.flat();
const footerHrefs = footerLinks.map((item) => item.href);

describe("header navigation", () => {
  it("links to Case Studies", () => {
    expect(navHrefs).toContain("/case-studies");
  });

  it("lists Case Studies after News and before Guides", () => {
    const news = navHrefs.indexOf("/news");
    const caseStudies = navHrefs.indexOf("/case-studies");
    const guides = navHrefs.indexOf("/guides");

    expect(news).toBeGreaterThanOrEqual(0);
    expect(caseStudies).toBe(news + 1);
    expect(guides).toBe(caseStudies + 1);
  });
});

describe("footer navigation", () => {
  it("links to Case Studies from a footer column", () => {
    expect(footerHrefs).toContain("/case-studies");
  });

  it("no longer links to the newsletter page", () => {
    expect(footerHrefs).not.toContain("/newsletter");
  });

  it("keeps every other footer link with its label", () => {
    expect(footerLinks.map((item) => item.label)).toEqual([
      "Services",
      "Products",
      "Tools",
      "Blog",
      "News",
      "Case Studies",
      "Talk to Us",
      "Book a Meeting",
      "Log In",
    ]);
  });

  it("keeps the footer newsletter block defined", () => {
    expect(footer.newsletter).toBeDefined();
  });
});
