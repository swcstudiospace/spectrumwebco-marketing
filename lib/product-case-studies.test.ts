import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { planReading } from "./case-study-reading";
import { findPublishedBySlug, loadProductCaseStudies, parseProductCaseStudy, renderedSections, selectPublished } from "./product-case-studies";
import { must } from "@/lib/must";

const frontmatter = (product: string, published: boolean) => `---
title: ${product} use case
product: ${product}
summary: A product use case for ${product}, described by its mechanisms.
problem: Teams need a repeatable way to run agent work.
seoTitle: ${product} use case
seoDescription: How ${product} runs agent work end to end for reviewers, described in its own source files so every claim can be checked by anyone who opens them.
modified: 2026-10-19
tags:
  - agents
sources:
  - title: Product README
    path: packages/example/README.md
faq:
  - q: Is a customer named?
    a: No customer is named.
published: ${published}
---
`;

const body = `
## Where it stops

A card stops when its process exits or when a person cancels it.

## How a card runs

One card runs as **one agent process** and ends when the process exits.
`;

const valid = (product: string, published: boolean) => frontmatter(product, published) + body;

const dirs: string[] = [];

async function fixtureDir(files: Record<string, string>): Promise<string> {
  const dir = await mkdtemp(path.join(tmpdir(), "product-case-studies-"));
  dirs.push(dir);
  await Promise.all(Object.entries(files).map(([name, text]) => writeFile(path.join(dir, name), text)));
  return dir;
}

afterEach(async () => {
  await Promise.all(dirs.splice(0).map((dir) => rm(dir, { recursive: true, force: true })));
});

describe("product case studies", () => {
  it("parses a valid study with sections in source order and rendered html", () => {
    const study = parseProductCaseStudy("openflow", valid("OpenFlow", true));

    expect(study).toMatchObject({
      slug: "openflow",
      product: "OpenFlow",
      modified: "2026-10-19",
      published: true,
      tags: ["agents"],
      sources: [{ title: "Product README", path: "packages/example/README.md" }],
      faq: [{ q: "Is a customer named?", a: "No customer is named." }],
      minutes: 1,
    });
    expect(study.sections.map((section) => section.title)).toEqual(["Where it stops", "How a card runs"]);
    expect(must(study.sections[1], "second section").id).toBe("how-a-card-runs");
    expect(must(study.sections[1], "second section").html).toContain("<strong>one agent process</strong>");
    expect(must(study.sections[0], "first section").html).not.toContain("##");
  });

  it("renders every section except an FAQ-headed one, an untitled one and one without text", () => {
    const section = (title: string, html: string) => ({ id: title, title, html });
    const stops = section("Where it stops", "<p>A.</p>");
    const pricing = section("FAQ and pricing", "<p>B.</p>");
    const card = section("How a card runs", "<p>C.</p>");
    const kept = [stops, pricing, card];
    const sections = [stops, section("  Frequently Asked Questions  ", "<p>dup</p>"), pricing, section(" fAq ", "<p>dup</p>"), section("  ", "<p>x</p>"), section("Empty", " "), card];
    expect(renderedSections({ sections })).toEqual(kept);
  });

  it("disambiguates section titles that slugify alike, keeping them off the page's fixed faq id, so the reading plan still builds", () => {
    const twice = frontmatter("OpenFlow", true) + "\n## FAQ\n\nFirst answer.\n\n## FAQ?\n\nSecond answer.\n\n## FAQ\n\nThird answer.\n";
    const { sections } = parseProductCaseStudy("openflow", twice);

    expect(sections.map((section) => section.id)).toEqual(["faq-2", "faq-3", "faq-4"]);
    expect(() => planReading(sections)).not.toThrow();
  });

  it("keeps an https source url and counts the words of the body", () => {
    const linked = valid("OpenFlow", true).replace("    path: packages/example/README.md", "    path: packages/example/README.md\n    url: https://github.com/example/openflow/blob/main/README.md");
    const study = parseProductCaseStudy("openflow", linked);

    expect(study.sources).toEqual([{ title: "Product README", path: "packages/example/README.md", url: "https://github.com/example/openflow/blob/main/README.md" }]);
    expect(study.words).toBe(body.split(/\s+/).filter(Boolean).length);
  });

  it("rejects a source url that is not https", () => {
    const insecure = valid("OpenFlow", true).replace("    path: packages/example/README.md", "    path: packages/example/README.md\n    url: http://example.com/README.md");

    expect(() => parseProductCaseStudy("openflow", insecure)).toThrow('Case study "openflow": sources.0.url must be an https URL');
  });

  it.each(["https://", "https://example.com/a b", "not a url", "ftp://example.com/README.md"])("rejects the malformed source url %j", (url) => {
    const malformed = valid("OpenFlow", true).replace("    path: packages/example/README.md", `    path: packages/example/README.md\n    url: "${url}"`);

    expect(() => parseProductCaseStudy("openflow", malformed)).toThrow('Case study "openflow": sources.0.url must be an https URL');
  });

  it("names the slug and field when problem is missing", () => {
    const withoutProblem = valid("OpenFlow", true).replace(/^problem:.*\n/m, "");

    expect(() => parseProductCaseStudy("openflow", withoutProblem)).toThrow(
      'Case study "openflow": problem must be a non-empty string',
    );
  });

  it("rejects seoTitle longer than 60 characters", () => {
    const longTitle = valid("OpenFlow", true).replace(/^seoTitle:.*$/m, `seoTitle: ${"x".repeat(61)}`);

    expect(() => parseProductCaseStudy("openflow", longTitle)).toThrow(
      'Case study "openflow": seoTitle must be at most 60 characters',
    );
  });

  it("rejects seoDescription shorter than 120 characters", () => {
    const short = valid("OpenFlow", true).replace(/^seoDescription:.*$/m, "seoDescription: Too short to fill a snippet.");

    expect(() => parseProductCaseStudy("openflow", short)).toThrow('Case study "openflow": seoDescription must be 120-160 characters');
  });

  it("rejects seoDescription longer than 160 characters", () => {
    const long = valid("OpenFlow", true).replace(/^seoDescription:.*$/m, `seoDescription: ${"x".repeat(161)}`);

    expect(() => parseProductCaseStudy("openflow", long)).toThrow('Case study "openflow": seoDescription must be 120-160 characters');
  });

  it("rejects a body with only one H2 section", () => {
    const oneSection = frontmatter("OpenFlow", true) + "\n## Only section\n\nText.\n";

    expect(() => parseProductCaseStudy("openflow", oneSection)).toThrow(
      'Case study "openflow": body needs at least two H2 sections',
    );
  });

  it("rejects an H2 section with no text", () => {
    const emptySection = frontmatter("OpenFlow", true) + "\n## Filled\n\nText.\n\n## Empty\n\n";

    expect(() => parseProductCaseStudy("openflow", emptySection)).toThrow(
      'Case study "openflow": body section "Empty" has no text',
    );
  });

  it("rejects a body containing a [VERIFY placeholder", () => {
    const placeholder = valid("OpenFlow", true).replace("A card stops", "[VERIFY the stop rule] A card stops");

    expect(() => parseProductCaseStudy("openflow", placeholder)).toThrow(
      'Case study "openflow": body must not contain "[VERIFY"',
    );
  });

  it("rejects a body containing NEEDS CONFIRMATION in any letter case", () => {
    const pending = valid("OpenFlow", true).replace("A card stops", "[needs confirmation: the stop rule] A card stops");

    expect(() => parseProductCaseStudy("openflow", pending)).toThrow(
      'Case study "openflow": body must not contain "NEEDS CONFIRMATION"',
    );
  });

  it("rejects frontmatter containing NEEDS CONFIRMATION in any letter case", () => {
    const pending = valid("OpenFlow", true).replace(/^summary:.*$/m, "summary: Needs Confirmation before launch.");

    expect(() => parseProductCaseStudy("openflow", pending)).toThrow(
      'Case study "openflow": frontmatter must not contain "NEEDS CONFIRMATION"',
    );
  });

  it("validates unpublished files when loading a directory", async () => {
    const dir = await fixtureDir({
      "draft-study.md": valid("Draft", false).replace(/^problem:.*\n/m, ""),
    });

    expect(() => loadProductCaseStudies(dir)).toThrow('Case study "draft-study": problem must be a non-empty string');
  });

  it("loads every markdown file, skips underscore files, and keeps only published studies sorted by product", async () => {
    const dir = await fixtureDir({
      "purple-team.md": valid("Purple Team", true),
      "openflow.md": valid("OpenFlow", true),
      "draft-study.md": valid("Draft", false),
      "_notes.md": "not a case study",
      "readme.txt": "not markdown",
    });

    const records = loadProductCaseStudies(dir);

    expect(records.map((record) => record.slug)).toEqual(["draft-study", "openflow", "purple-team"]);
    expect(selectPublished(records).map((record) => record.slug)).toEqual(["openflow", "purple-team"]);
  });

  it("finds only published studies by slug and returns null for unknown or unpublished slugs", async () => {
    const dir = await fixtureDir({
      "openflow.md": valid("OpenFlow", true),
      "draft-study.md": valid("Draft", false),
    });
    const records = loadProductCaseStudies(dir);

    expect(findPublishedBySlug(records, "openflow")?.product).toBe("OpenFlow");
    expect(findPublishedBySlug(records, "draft-study")).toBeNull();
    expect(findPublishedBySlug(records, "unknown")).toBeNull();
  });
});
