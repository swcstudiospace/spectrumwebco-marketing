import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { Marked } from "marked";
import { describe, expect, it } from "vitest";
import { contentFiles, parseCollection, toHtml } from "@/lib/blog";
import { must } from "@/lib/must";
import { repoById, repoUrl, repoVersion } from "@/lib/repos";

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

  it("renders a link to anything but http(s), mailto, a site path or a fragment as its label", () => {
    expect(toHtml("[click](javascript:alert(1))")).toBe("<p>click</p>");
    expect(toHtml("[img](data:text/html,hi)")).toBe("<p>img</p>");
    expect(toHtml("[away](//evil.example/x)")).toBe("<p>away</p>");
    expect(toHtml("[near](other-page)")).toBe("<p>near</p>");
    expect(toHtml("[mail](mailto:hi@example.com)")).toContain('<a href="mailto:hi@example.com">mail</a>');
    expect(toHtml("[tools](/tools)")).toContain('<a href="/tools">tools</a>');
    expect(toHtml("[faq](#faq)")).toContain('<a href="#faq">faq</a>');
    expect(toHtml("[web](http://example.com)")).toContain('<a href="http://example.com" target="_blank"');
  });
});

describe("toHtml raw HTML", () => {
  it("shows a script block as inert text", () => {
    const html = toHtml('Before\n\n<script>alert(document.cookie)</script>\n\nAfter');
    expect(html).not.toContain("<script");
    expect(html).toContain("&lt;script&gt;alert(document.cookie)&lt;/script&gt;");
    expect(html).toContain("Before");
    expect(html).toContain("After");
  });

  it("shows inline handlers and tags as text inside a paragraph", () => {
    const html = toHtml('Click <img src=x onerror="alert(1)"> and <b>bold</b>.');
    expect(html).not.toContain("<img");
    expect(html).not.toContain("<b>");
    expect(html).toContain("&lt;img src=x onerror=");
  });

  it("leaves markdown, entities and code untouched", () => {
    expect(toHtml("A **bold** word, `<div>` in code, and R&D.")).toBe("<p>A <strong>bold</strong> word, <code>&lt;div&gt;</code> in code, and R&amp;D.</p>");
    expect(toHtml("- one\n- two")).toBe("<ul>\n<li>one</li>\n<li>two</li>\n</ul>");
  });

  // toHtml shows raw HTML as text, so a tag in a content file would surface as literal "<br>" on the page.
  it("finds no raw HTML in any content file", () => {
    const root = path.join(process.cwd(), "content");
    const lexer = new Marked({ gfm: true });
    const raw = fs
      .readdirSync(root, { recursive: true, encoding: "utf8" })
      .filter((file) => file.endsWith(".md"))
      .flatMap((file) => {
        const found: string[] = [];
        lexer.walkTokens(lexer.lexer(matter(fs.readFileSync(path.join(root, file), "utf8")).content), (token) => {
          if (token.type === "html") found.push(`${file}: ${token.raw.trim()}`);
        });
        return found;
      });
    expect(raw).toEqual([]);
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

describe("parseCollection search copy", () => {
  const collection = (frontmatter: string) => [{ file: "post.md", text: `---\n${frontmatter}date: 2026-10-20\n---\nBody text.\n` }];

  it("derives a title and description within bounds from a headline and description with no breaks", () => {
    const post = must(parseCollection(collection(`title: "${"T".repeat(90)}"\ndescription: "${"d".repeat(300)}"\n`))[0], "blog post");
    expect(post.seoTitle.length).toBeLessThanOrEqual(60);
    expect(post.seoDescription.length).toBeGreaterThanOrEqual(120);
    expect(post.seoDescription.length).toBeLessThanOrEqual(160);
  });

  it("fails the build, naming the file, when no title can be derived", () => {
    expect(() => parseCollection(collection('title: ""\ndescription: "A description."\n'))).toThrow(
      'Content file "post.md": derived seo_title must be a non-empty string',
    );
  });

  it("names the file and field when an explicit seo_title is too long", () => {
    expect(() => parseCollection(collection(`title: Post\ndescription: A description.\nseo_title: "${"x".repeat(61)}"\n`))).toThrow(
      'Content file "post.md": seo_title must be at most 60 characters',
    );
  });

  it("names the file and field when an explicit seo_description is out of range", () => {
    expect(() => parseCollection(collection('title: Post\ndescription: A description.\nseo_description: "Too short."\n'))).toThrow(
      'Content file "post.md": seo_description must be 120-160 characters',
    );
  });

  it.each(["true", '"true"', "yes", "1"])("skips a draft (draft: %s) whose seo fields, derived copy and date are unfinished", (draft) => {
    const files = [
      { file: "post.md", text: `---\ntitle: ""\ndescription: "Too short."\ndate: TBD\ndraft: ${draft}\n---\nBody text.\n` },
      { file: "live.md", text: "---\ntitle: Live\ndescription: A description.\ndate: 2026-10-20\n---\nBody text.\n" },
    ];
    expect(parseCollection(files).map((p) => p.slug)).toEqual(["live"]);
  });

  it("still fails the build, naming the file, for the same fields on a published post", () => {
    expect(() => parseCollection(collection(`draft: false\ntitle: ""\ndescription: "A description."\n`))).toThrow(
      'Content file "post.md": derived seo_title must be a non-empty string',
    );
  });
});

describe("parseCollection registry tokens", () => {
  const post = (body: string, frontmatter = "") => [{ file: "post.md", text: `---\ntitle: Post\ndescription: A description.\n${frontmatter}date: 2026-10-20\n---\n${body}\n` }];

  it("resolves a repository token in the body and the front matter from the registry", () => {
    const realm = repoById("realm");
    const parsed = must(parseCollection(post("Realm {{repo:realm.version}} lives at {{repo:realm.url}}.", 'faq:\n  - q: "Where?"\n    a: "{{repo:realm.url}}"\n'))[0], "blog post");
    const url = must(repoUrl(realm) ?? undefined, "Realm URL");
    expect(parsed.intro).toContain(`Realm ${repoVersion(realm)} lives at`);
    expect(parsed.intro).toContain(`href="${url}"`);
    expect(parsed.intro).not.toContain("{{repo:");
    expect(parsed.faq).toEqual([{ q: "Where?", a: url }]);
  });

  it("fails, naming the file and the token, on an unknown token rather than dropping the post", () => {
    expect(() => parseCollection(post("See {{repo:no-such-repo.url}}."))).toThrow(/Content file "post\.md": Repository token \{\{repo:no-such-repo\.url\}\}.*unknown repository id/);
  });
});

describe("contentFiles", () => {
  it("fails, naming the directory, when the content directory is missing", () => {
    const dir = path.join(process.cwd(), "content", "no-such-collection");
    const source = { dir, list: () => fs.readdirSync(dir), read: () => "" };
    expect(() => contentFiles(source)).toThrow(`Content directory "${dir}" does not exist`);
  });
});
