import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { readCollection, toHtml } from "@/lib/blog";
import { must } from "@/lib/must";

describe("toHtml links", () => {
  it("names the source a numbered footnote points to", () => {
    expect(toHtml('Revenue rose [[1]](https://www.example.com/report "Q3 report").')).toContain('aria-label="Source 1: Q3 report"');
    expect(toHtml("Revenue rose [[2]](https://www.example.com/report).")).toContain('aria-label="Source 2: example.com"');
  });

  it("leaves descriptive links and internal links without an extra label", () => {
    expect(toHtml("Read [the report](https://www.example.com/report).")).not.toContain("aria-label");
    expect(toHtml("See [[3]](/tools/omega).")).not.toContain("aria-label");
  });

  it("still opens external links safely", () => {
    expect(toHtml("[[1]](https://example.com/a)")).toContain('target="_blank" rel="noopener noreferrer"');
  });
});

describe("toHtml table regions", () => {
  it("names a table after the h2 heading before it", () => {
    expect(toHtml("## Pricing\n\n| Plan | Cost |\n| --- | --- |\n| Basic | $1 |\n")).toContain(
      '<div class="prose-table" role="region" aria-label="Table: Pricing" tabindex="0"><table>',
    );
  });

  it("labels a table with no preceding heading as Table", () => {
    expect(toHtml("| Plan | Cost |\n| --- | --- |\n| Basic | $1 |\n")).toContain(
      '<div class="prose-table" role="region" aria-label="Table" tabindex="0"><table>',
    );
  });

  it("uses the nearest preceding h3 and labels it with its decoded text", () => {
    expect(toHtml("## Pricing\n\n### Q&A\n\n| Plan |\n| --- |\n| Basic |\n")).toContain('aria-label="Table: Q&A"');
  });

  it("keeps a double quote in a heading from ending the attribute", () => {
    expect(toHtml('## Say "hi"\n\n| Plan |\n| --- |\n| Basic |\n')).toContain('aria-label="Table: Say &quot;hi&quot;"');
  });
});

describe("readCollection search copy", () => {
  const dirs: string[] = [];
  const collection = (frontmatter: string) => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "blog-loader-"));
    dirs.push(dir);
    fs.writeFileSync(path.join(dir, "post.md"), `---\n${frontmatter}date: 2026-10-20\n---\nBody text.\n`);
    return dir;
  };
  afterEach(() => {
    for (const dir of dirs.splice(0)) fs.rmSync(dir, { recursive: true, force: true });
  });

  it("derives a title and description within bounds from a headline and description with no breaks", () => {
    const post = must(readCollection(collection(`title: "${"T".repeat(90)}"\ndescription: "${"d".repeat(300)}"\n`))[0], "blog post");
    expect(post.seoTitle.length).toBeLessThanOrEqual(60);
    expect(post.seoDescription.length).toBeGreaterThanOrEqual(120);
    expect(post.seoDescription.length).toBeLessThanOrEqual(160);
  });

  it("fails the build, naming the file, when no title can be derived", () => {
    expect(() => readCollection(collection('title: ""\ndescription: "A description."\n'))).toThrow(
      'Content file "post.md": derived seo_title must be a non-empty string',
    );
  });

  it.each(["true", '"true"', "yes", "1"])("skips a draft (draft: %s) whose seo fields, derived copy and date are unfinished", (draft) => {
    const dir = collection("");
    fs.writeFileSync(path.join(dir, "post.md"), `---\ntitle: ""\ndescription: "Too short."\ndate: TBD\ndraft: ${draft}\n---\nBody text.\n`);
    fs.writeFileSync(path.join(dir, "live.md"), "---\ntitle: Live\ndescription: A description.\ndate: 2026-10-20\n---\nBody text.\n");
    expect(readCollection(dir).map((p) => p.slug)).toEqual(["live"]);
  });

  it("still fails the build, naming the file, for the same fields on a published post", () => {
    expect(() => readCollection(collection(`draft: false\ntitle: ""\ndescription: "A description."\n`))).toThrow(
      'Content file "post.md": derived seo_title must be a non-empty string',
    );
  });
});
