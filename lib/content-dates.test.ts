import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { getPosts, readCollection, toStamp } from "@/lib/blog";
import { getGuides } from "@/lib/guides";
import { getNews } from "@/lib/news";

const ISO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/;

describe("toStamp", () => {
  it("normalises a Date, an offset timestamp and a bare day to UTC ISO", () => {
    expect(toStamp(new Date("2026-10-20T09:00:00+11:00"), "x")).toBe("2026-10-19T22:00:00.000Z");
    expect(toStamp("2026-10-20T09:00:00+11:00", "x")).toBe("2026-10-19T22:00:00.000Z");
    expect(toStamp("2026-10-20", "x")).toBe("2026-10-20T00:00:00.000Z");
  });

  it.each(["TBD", "", undefined, null, new Date("nope")])("throws naming the owner for %j", (value) => {
    expect(() => toStamp(value, 'Content file "late.md"')).toThrow(/^Content file "late\.md": date .* is not a valid date$/);
  });
});

describe("collections", () => {
  it("fails loading, naming the file, when a post's date does not parse", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "content-dates-"));
    try {
      fs.writeFileSync(path.join(dir, "late.md"), "---\ntitle: Late\ndate: TBD\n---\nBody.\n");
      expect(() => readCollection(dir)).toThrow('Content file "late.md": date "TBD" is not a valid date');
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  it("skips a draft whose date does not parse, and still fails the published file beside it", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "content-dates-"));
    try {
      fs.writeFileSync(path.join(dir, "wip.md"), "---\ntitle: Wip\ndate: TBD\ndraft: true\n---\nBody.\n");
      expect(readCollection(dir)).toEqual([]);
      fs.writeFileSync(path.join(dir, "late.md"), "---\ntitle: Late\ndate: TBD\n---\nBody.\n");
      expect(() => readCollection(dir)).toThrow('Content file "late.md": date "TBD" is not a valid date');
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  it("loads every shipped blog post, guide and news story with parseable dates", () => {
    for (const entry of [...getPosts(), ...getGuides(), ...getNews()]) {
      expect(entry.published, entry.slug).toMatch(ISO);
      expect(entry.modified, entry.slug).toMatch(ISO);
    }
  });
});
