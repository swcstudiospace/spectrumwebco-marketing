import { mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { listDocuments, readDocument, validSlug } from "./ming-kb";

let dir: string;

beforeAll(async () => {
  dir = await mkdtemp(path.join(tmpdir(), "ming-kb-"));
  await writeFile(path.join(dir, "01-what-we-build.md"), "# What we build\n\nNext.js on Vercel.\n");
  await writeFile(path.join(dir, "00-ming-brief.md"), "Intro line\n\n# Ming brief\n\nBody.\n");
  await writeFile(path.join(dir, "README.md"), "No heading here.\n");
  await writeFile(path.join(dir, "notes.txt"), "not markdown");
  await mkdir(path.join(dir, "nested"));
  await writeFile(path.join(dir, "nested", "hidden.md"), "# Hidden\n");
  await writeFile(path.join(path.dirname(dir), "outside-ming-kb.md"), "# Outside\n");
});

afterAll(async () => {
  await rm(dir, { recursive: true, force: true });
  await rm(path.join(path.dirname(dir), "outside-ming-kb.md"), { force: true });
});

describe("listDocuments", () => {
  it("lists only top-level .md files, sorted by slug, with the first H1 as title", async () => {
    const docs = await listDocuments(dir);
    expect(docs.map((d) => d.slug)).toEqual(["00-ming-brief", "01-what-we-build"]);
    expect(docs.map((d) => d.title)).toEqual(["Ming brief", "What we build"]);
    expect(docs.every((d) => d.file.startsWith(dir))).toBe(true);
  });

  it("never lists the operator README in any casing", async () => {
    await writeFile(path.join(dir, "readme.md"), "# Lowercase readme\n");
    try {
      const slugs = (await listDocuments(dir)).map((d) => d.slug);
      expect(slugs).not.toContain("README");
      expect(slugs).not.toContain("readme");
    } finally {
      await rm(path.join(dir, "readme.md"), { force: true });
    }
  });

  it("returns an empty list for a missing directory", async () => {
    expect(await listDocuments(path.join(dir, "does-not-exist"))).toEqual([]);
  });
});

describe("readDocument", () => {
  it("returns the markdown for a known slug", async () => {
    expect(await readDocument("01-what-we-build", dir)).toBe("# What we build\n\nNext.js on Vercel.\n");
  });

  it.each(["README", "readme", "../etc/passwd", "..", "%2e%2e", "%2e%2e/outside-ming-kb", "foo/bar", "nested/hidden", "..\\x", ".hidden", "", "01-what-we-build.md", "unknown"])(
    "rejects %j",
    async (slug) => {
      expect(await readDocument(slug, dir)).toBeNull();
    },
  );

  it("does not treat an encoded traversal as a valid slug", () => {
    expect(validSlug("%2e%2e")).toBe(false);
    expect(validSlug("a..b")).toBe(false);
    expect(validSlug("00-ming-brief")).toBe(true);
    expect(validSlug("v1.2_draft")).toBe(true);
  });
});

describe("shipped knowledge base corpus", () => {
  it("serves exactly the documents the operator README indexes, and never the README itself", async () => {
    const readme = await readFile(path.join(process.cwd(), "docs", "ming", "README.md"), "utf8");
    const indexed = [...readme.matchAll(/^- (\d\d-[a-z0-9-]+)\.md:/gm)].map((match) => match[1]);
    const heading = readme.match(/^## Documents \((\d+)\)$/m);
    if (!heading) throw new Error("README has no Documents heading");
    const slugs = (await listDocuments()).map((doc) => doc.slug);
    expect(slugs).toEqual(indexed);
    expect(slugs).toHaveLength(Number(heading[1]));
    expect(slugs.some((slug) => slug.toLowerCase() === "readme")).toBe(false);
    expect(await readDocument("README")).toBeNull();
  });
});
