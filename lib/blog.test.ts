import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { readCollection, toHtml } from "@/lib/blog";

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
    const [post] = readCollection(collection(`title: "${"T".repeat(90)}"\ndescription: "${"d".repeat(300)}"\n`));
    expect(post.seoTitle.length).toBeLessThanOrEqual(60);
    expect(post.seoDescription.length).toBeGreaterThanOrEqual(120);
    expect(post.seoDescription.length).toBeLessThanOrEqual(160);
  });

  it("fails the build, naming the file, when no title can be derived", () => {
    expect(() => readCollection(collection('title: ""\ndescription: "A description."\n'))).toThrow(
      'Content file "post.md": derived seo_title must be a non-empty string',
    );
  });
});
