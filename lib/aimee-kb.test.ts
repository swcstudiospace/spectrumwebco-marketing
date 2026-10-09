import { mkdtemp, mkdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { listDocuments, readDocument, validSlug } from "./aimee-kb";

let dir: string;

beforeAll(async () => {
  dir = await mkdtemp(path.join(tmpdir(), "aimee-kb-"));
  await writeFile(path.join(dir, "01-what-we-build.md"), "# What we build\n\nNext.js on Vercel.\n");
  await writeFile(path.join(dir, "00-aimee-brief.md"), "Intro line\n\n# Aimee brief\n\nBody.\n");
  await writeFile(path.join(dir, "README.md"), "No heading here.\n");
  await writeFile(path.join(dir, "notes.txt"), "not markdown");
  await mkdir(path.join(dir, "nested"));
  await writeFile(path.join(dir, "nested", "hidden.md"), "# Hidden\n");
  await writeFile(path.join(path.dirname(dir), "outside-aimee-kb.md"), "# Outside\n");
});

afterAll(async () => {
  await rm(dir, { recursive: true, force: true });
  await rm(path.join(path.dirname(dir), "outside-aimee-kb.md"), { force: true });
});

describe("listDocuments", () => {
  it("lists only top-level .md files, sorted by slug, with the first H1 as title", async () => {
    const docs = await listDocuments(dir);
    expect(docs.map((d) => d.slug)).toEqual(["00-aimee-brief", "01-what-we-build", "README"]);
    expect(docs.map((d) => d.title)).toEqual(["Aimee brief", "What we build", "README"]);
    expect(docs.every((d) => d.file.startsWith(dir))).toBe(true);
  });

  it("returns an empty list for a missing directory", async () => {
    expect(await listDocuments(path.join(dir, "does-not-exist"))).toEqual([]);
  });
});

describe("readDocument", () => {
  it("returns the markdown for a known slug", async () => {
    expect(await readDocument("01-what-we-build", dir)).toBe("# What we build\n\nNext.js on Vercel.\n");
    expect(await readDocument("README", dir)).toBe("No heading here.\n");
  });

  it.each(["../etc/passwd", "..", "%2e%2e", "%2e%2e/outside-aimee-kb", "foo/bar", "nested/hidden", "..\\x", ".hidden", "", "01-what-we-build.md", "unknown"])(
    "rejects %j",
    async (slug) => {
      expect(await readDocument(slug, dir)).toBeNull();
    },
  );

  it("does not treat an encoded traversal as a valid slug", () => {
    expect(validSlug("%2e%2e")).toBe(false);
    expect(validSlug("a..b")).toBe(false);
    expect(validSlug("00-aimee-brief")).toBe(true);
    expect(validSlug("v1.2_draft")).toBe(true);
  });
});
