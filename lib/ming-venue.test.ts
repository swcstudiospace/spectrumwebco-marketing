import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const DIR = path.join(process.cwd(), "docs", "ming");
const DOCS = readdirSync(DIR)
  .filter((name) => name.endsWith(".md"))
  .sort();
// The venue fix also rewrote the launch blog post, which carries the same
// intro-call venue claim, so the same forbidden-phrase table guards it.
// No legitimate historical mention exists in the blog (checked 2026-10-12:
// no Google Meet or Calendar-as-venue line), so no scoping is needed.
const BLOG = path.join(process.cwd(), "content", "blog", "introducing-spectrum-web-co.md");
const FILES = [...DOCS.map((name) => path.join(DIR, name)), BLOG];

// Negation-aware: "Google Meet" is allowed only after "not " / "never on " / "no "
// (docs/ming/09 states the venue as "not Google Meet, Calendar, Zoom or Teams"
// and "never on Google Meet"). A customer's own calendar as an integration of
// THEIR product (docs/ming/13, the video-intake sample plan) stays allowed:
// only Google Calendar as the intro-call venue is forbidden.
const FORBIDDEN: [string, RegExp][] = [
  ["Google Meet as venue", /(?<!\bnot )(?<!\bnever on )(?<!\bno )Google Meet/i],
  ["Meet link", /Meet link/i],
  ["Meet REST", /Meet REST/i],
  ["Meet space", /Meet space/i],
  ["calendar provisioning", /calendar provisioning/i],
  ["Google Calendar creates/event/invite", /Google Calendar (creates|event|invite)/i],
  ["on/this/the Meet", /\b(on|this|the) Meet\b/],
];

describe("ming venue wording (D-11)", () => {
  it("scans at least one knowledge document, so the venue check below is never vacuous", () => {
    expect(DOCS.length).toBeGreaterThan(0);
  });

  describe.each(FILES)("%s", (file) => {
    it("names no stale intro-call venue", () => {
      const text = readFileSync(file, "utf8");
      const hits: string[] = [];
      text.split("\n").forEach((line, index) => {
        for (const [name, pattern] of FORBIDDEN) {
          if (pattern.test(line)) hits.push(`${file}:${index + 1} [${name}] ${line.trim()}`);
        }
      });
      expect(hits).toEqual([]);
    });
  });
});
