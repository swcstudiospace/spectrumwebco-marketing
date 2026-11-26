import fs from "node:fs";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

// lib/news resolves its content directory when it loads, so point it at a scratch directory first.
const dir = vi.hoisted(() => {
  const scratch = `${process.env.TMPDIR ?? "/tmp"}/news-loader-${process.pid}`;
  process.env.NEWS_CONTENT_DIR = scratch;
  return scratch;
});

import { getNews, parseStory } from "@/lib/news";
import { must } from "@/lib/must";
import { PAPER } from "@/lib/rigs/states/paper";

beforeAll(() => {
  fs.mkdirSync(dir, { recursive: true });
});

afterAll(() => {
  delete process.env.NEWS_CONTENT_DIR;
  fs.rmSync(dir, { recursive: true, force: true });
});

const SUMMARY = "Acme has released Orbit 2, an agent runtime that runs in one process and starts in under a second. It ships under the MIT licence for any use. Early users report smaller images.";
const LONG_TITLE = "Acme releases Orbit 2, an agent runtime that starts in milliseconds and runs on any laptop";

function story(extra: string, title = LONG_TITLE) {
  fs.writeFileSync(path.join(dir, "orbit.md"), `---\ntitle: "${title}"\nsummary: "${SUMMARY}"\ndate: 2026-10-20T09:00:00+11:00\ncategory: SI\n${extra}---\nBody text of the story.\n`);
  return () => must(getNews()[0], "news story");
}

describe("news seo fields", () => {
  it("derives a title and description that fit when the story sets none", () => {
    const item = story("")();
    expect(item.title).toBe(LONG_TITLE);
    expect(item.seoTitle).toBe("Acme releases Orbit 2, an agent runtime that starts");
    expect(item.seoDescription).toBe(SUMMARY.slice(0, SUMMARY.indexOf("any use.") + "any use.".length));
    expect(item.summary).toBe(SUMMARY);
  });

  it("uses an explicit seo_title and seo_description unchanged", () => {
    const explicit = "An explicit description that is written by hand, long enough to be a proper snippet for the story, and within the limit.";
    const item = story(`seo_title: "Orbit 2 starts in milliseconds"\nseo_description: "${explicit}"\n`)();
    expect(item.seoTitle).toBe("Orbit 2 starts in milliseconds");
    expect(item.seoDescription).toBe(explicit);
  });

  it("names the story and field when an explicit title is too long", () => {
    const load = story(`seo_title: "${"x".repeat(61)}"\n`);
    expect(load).toThrow('News story "orbit": seo_title must be at most 60 characters');
  });

  it("names the story and field when an explicit description is out of range", () => {
    expect(story('seo_description: "Too short."\n')).toThrow('News story "orbit": seo_description must be 120-160 characters');
  });

  it("exposes the word count that the reading time comes from", () => {
    const item = story("")();
    expect(item.words).toBe(SUMMARY.split(" ").length + 5);
    expect(item.minutes).toBe(1);
  });

  it("keeps a derived title within bounds for a headline with no word break", () => {
    const item = story("", "T".repeat(90))();
    expect(item.seoTitle.length).toBeLessThanOrEqual(60);
    expect(item.seoTitle.length).toBeGreaterThan(0);
  });

  it("fails the build, naming the story, when no title can be derived", () => {
    const blank = path.join(dir, "-.md");
    fs.writeFileSync(blank, "---\nsummary: Orbit.\ndate: 2026-10-20\n---\nBody.\n");
    try {
      expect(() => getNews()).toThrow('News story "-": derived seo_title must be a non-empty string');
    } finally {
      fs.rmSync(blank);
    }
  });
});

describe("news drafts", () => {
  const UNFINISHED = `seo_title: "${"x".repeat(61)}"\nseo_description: "Too short."\n`;

  it.each(["true", '"true"', "yes", "1"])("skips a draft (draft: %s) whose seo fields, derived copy and date are unfinished", (draft) => {
    const published = path.join(dir, "live.md");
    fs.writeFileSync(path.join(dir, "wip.md"), `---\ntitle: ""\nsummary: ""\ndate: TBD\ndraft: ${draft}\n${UNFINISHED}---\nBody.\n`);
    fs.writeFileSync(path.join(dir, "wip-seo.md"), `---\ntitle: "${LONG_TITLE}"\nsummary: "${SUMMARY}"\ndate: 2026-10-20\ndraft: ${draft}\n${UNFINISHED}---\nBody.\n`);
    fs.writeFileSync(published, `---\ntitle: "${LONG_TITLE}"\nsummary: "${SUMMARY}"\ndate: 2026-10-20\n---\nBody.\n`);
    try {
      const slugs = getNews().map((n) => n.slug);
      expect(slugs).toContain("live");
      expect(slugs.filter((s) => s.startsWith("wip"))).toEqual([]);
    } finally {
      fs.rmSync(path.join(dir, "wip.md"));
      fs.rmSync(path.join(dir, "wip-seo.md"));
      fs.rmSync(published);
    }
  });

  it("still fails the build, naming the story, when the same fields are on a published story", () => {
    expect(story(`draft: false\n${UNFINISHED}`)).toThrow('News story "orbit": seo_title must be at most 60 characters');
    expect(() => {
      fs.writeFileSync(path.join(dir, "orbit.md"), `---\ntitle: "${LONG_TITLE}"\nsummary: "${SUMMARY}"\ndate: TBD\n---\nBody.\n`);
      getNews();
    }).toThrow('News story "orbit": date "TBD" is not a valid date');
  });
});

describe("news x post", () => {
  const parse = (x: string) => must(parseStory({ file: "orbit.md", text: `---\ntitle: Orbit\nsummary: Orbit.\ndate: 2026-10-20\nx: "${x}"\n---\nBody.\n` }) ?? undefined, "story").x;

  it("stores a bare post id as the canonical post URL, so the RSS <comments> element is a link", () => {
    expect(parse("1850000000000000001")).toBe("https://x.com/i/status/1850000000000000001");
  });

  it("stores any post URL form as the same canonical URL, and drops what is not a post", () => {
    expect(parse("https://twitter.com/acme/status/1850000000000000001?s=20")).toBe("https://x.com/i/status/1850000000000000001");
    expect(parse("https://example.com/status/1")).toBeNull();
  });
});

describe("news image", () => {
  const image = (fields: string) =>
    must(parseStory({ file: "orbit.md", text: `---\ntitle: Orbit\nsummary: Orbit.\ndate: 2026-10-20\nimage:\n${fields}---\nBody.\n` }) ?? undefined, "story").image;

  it("rejects a protocol-relative src, which a browser loads from another host", () => {
    expect(image('  src: "//evil.example/a.png"\n')).toBeNull();
    expect(image('  src: "/\\\\evil.example/a.png"\n')).toBeNull();
    expect(image('  src: "/images/a.png"\n')?.src).toBe("/images/a.png");
  });

  it("keeps an https or site-path href and drops any other", () => {
    expect(image('  src: /a.png\n  href: "https://example.com/a"\n')?.href).toBe("https://example.com/a");
    expect(image('  src: /a.png\n  href: "/news"\n')?.href).toBe("/news");
    expect(image('  src: /a.png\n  href: "javascript:alert(1)"\n')?.href).toBeUndefined();
    expect(image('  src: /a.png\n  href: "//evil.example"\n')?.href).toBeUndefined();
  });
});

describe("news content directory", () => {
  it("fails, naming the directory, when it is missing", () => {
    fs.rmSync(dir, { recursive: true, force: true });
    try {
      expect(() => getNews()).toThrow(`Content directory "${path.resolve(dir)}" does not exist`);
    } finally {
      fs.mkdirSync(dir, { recursive: true });
    }
  });
});

describe("news sections cap", () => {
  it("caps a story with more sections than the article rig has states, and warns naming the story", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    try {
      const body = Array.from({ length: PAPER.sections + 4 }, (_, k) => `## Section ${k}\n\nBody ${k}.`).join("\n\n");
      const item = must(
        parseStory({ file: "long.md", text: `---\ntitle: Orbit\nsummary: Orbit.\ndate: 2026-10-20\n---\nLead.\n\n${body}\n` }) ?? undefined,
        "story",
      );
      expect(item.sections).toHaveLength(PAPER.sections);
      expect(item.sections.at(-1)?.title).toBe(`Section ${PAPER.sections - 1}`);
      expect(warn).toHaveBeenCalledTimes(1);
      const message = String(warn.mock.calls[0]?.[0] ?? "");
      expect(message).toContain('"long"');
      expect(message).toContain(String(PAPER.sections + 4));
    } finally {
      warn.mockRestore();
    }
  });
});
