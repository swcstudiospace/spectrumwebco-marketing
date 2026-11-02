import type * as FsPromises from "node:fs/promises";
import { mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { documentSlug, listDocuments, readDocument, validSlug } from "./ming-kb";

const fixture = vi.hoisted(() => ({ dir: "" }));

vi.mock("node:fs/promises", async (importOriginal) => {
  const actual = await importOriginal<typeof FsPromises>();
  // This hoisted filesystem mock loads path before the test module's imports initialize.
  const { default: path } = await import("node:path");
  const root = path.join(process.cwd(), "docs", "ming");
  return {
    ...actual,
    readdir: (dir: string) => actual.readdir(fixture.dir && dir === root ? fixture.dir : dir),
    readFile: (file: string, encoding: "utf8") => actual.readFile(
      fixture.dir && path.dirname(file) === root ? path.join(fixture.dir, path.basename(file)) : file,
      encoding,
    ),
  };
});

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

afterEach(() => {
  fixture.dir = "";
});

describe("documentSlug", () => {
  it.each([
    ["01-what-we-build.md", "01-what-we-build"],
    ["v1.2_draft.md", "v1.2_draft"],
    ["README.md", null],
    ["readme.md", null],
    ["ReAdMe.md", null],
    ["notes.txt", null],
    ["notes.MD", null],
    ["../outside.md", null],
    ["nested/hidden.md", null],
    ["..\\outside.md", null],
    [".hidden.md", null],
    ["%2e%2e.md", null],
  ] as const)("maps %j to %j", (name, slug) => {
    expect(documentSlug(name)).toBe(slug);
  });
});

describe("listDocuments", () => {
  beforeEach(() => {
    fixture.dir = dir;
  });

  it("lists only top-level .md files, sorted by slug, with the first H1 as title", async () => {
    const docs = await listDocuments();
    expect(docs.map((d) => d.slug)).toEqual(["00-ming-brief", "01-what-we-build"]);
    expect(docs.map((d) => d.title)).toEqual(["Ming brief", "What we build"]);
    expect(docs.map((d) => d.file)).toEqual(docs.map((d) => path.join(process.cwd(), "docs", "ming", `${d.slug}.md`)));
  });

  it("never lists the operator README in any casing", async () => {
    await writeFile(path.join(dir, "readme.md"), "# Lowercase readme\n");
    try {
      const slugs = (await listDocuments()).map((d) => d.slug);
      expect(slugs).not.toContain("README");
      expect(slugs).not.toContain("readme");
    } finally {
      await rm(path.join(dir, "readme.md"), { force: true });
    }
  });

  it("returns an empty list for a missing directory", async () => {
    fixture.dir = path.join(dir, "does-not-exist");
    expect(await listDocuments()).toEqual([]);
  });
});

describe("readDocument", () => {
  beforeEach(() => {
    fixture.dir = dir;
  });

  it("returns the markdown for a known slug", async () => {
    expect(await readDocument("01-what-we-build")).toBe("# What we build\n\nNext.js on Vercel.\n");
  });

  it.each(["README", "readme", "../etc/passwd", "..", "%2e%2e", "%2e%2e/outside-ming-kb", "foo/bar", "nested/hidden", "..\\x", ".hidden", "", "01-what-we-build.md", "unknown"])(
    "rejects %j",
    async (slug) => {
      expect(await readDocument(slug)).toBeNull();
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
