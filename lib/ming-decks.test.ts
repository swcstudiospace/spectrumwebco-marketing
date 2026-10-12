import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { BUILD_PLANS } from "./ming-plans";

const DIR = path.join(process.cwd(), "docs", "ming", "presentations");
const PDFS = readdirSync(DIR)
  .filter((name) => name.endsWith(".pdf"))
  .sort();

// The decks are hand-built single-page PDF 1.4 files with uncompressed Tj
// content streams: extract by regex over latin1, joining wrapped lines with
// one space before comparing to the catalogue.
function deckText(file: string) {
  const raw = readFileSync(path.join(DIR, file), "latin1");
  return [...raw.matchAll(/\(((?:[^()\\]|\\.)*)\)\s*Tj/g)]
    .map((match) => match[1].replace(/\\([()\\])/g, "$1"))
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
}

// Longest first so "Vercel AI Gateway" is not double-counted as "Vercel".
const TECH = ["Vercel AI Gateway", "Next.js", "Vercel", "Convex", "Supabase", "Tavus", "Resend"];

function techIn(haystack: string): string[] {
  const found: string[] = [];
  let rest = haystack;
  for (const name of TECH) {
    if (rest.includes(name)) {
      found.push(name);
      rest = rest.split(name).join("");
    }
  }
  return found.sort();
}

// Same stale-venue phrases as lib/ming-venue.test.ts: no deck may name a
// technology outside its catalogue entry or a stale intro-call venue.
const VENUE: [string, RegExp][] = [
  ["Google Meet as venue", /(?<!\bnot )(?<!\bnever on )(?<!\bno )Google Meet/i],
  ["Meet link", /Meet link/i],
  ["Meet REST", /Meet REST/i],
  ["Meet space", /Meet space/i],
  ["calendar provisioning", /calendar provisioning/i],
  ["Google Calendar creates/event/invite", /Google Calendar (creates|event|invite)/i],
  ["on/this/the Meet", /\b(on|this|the) Meet\b/],
];

describe("ming chapter decks (D-11)", () => {
  it("serves exactly the catalogue plans plus the overview deck", () => {
    expect(PDFS).toEqual(
      [...Object.keys(BUILD_PLANS), "how-we-build"].map((id) => `${id}.pdf`).sort(),
    );
  });

  it.each(PDFS)("%s is a well-formed hand-built PDF", (file) => {
    const raw = readFileSync(path.join(DIR, file), "latin1");
    expect(raw.startsWith("%PDF-")).toBe(true);
    expect(raw).toContain("%%EOF");
  });

  describe.each(Object.keys(BUILD_PLANS))("%s deck", (id) => {
    const plan = BUILD_PLANS[id as keyof typeof BUILD_PLANS];
    const body = plan.firstSlice.replace(/^The first slice is /, "");
    // consented-voice carries a second sentence ("A real phone call stays
    // with Ove."): compare the first sentence, venue phrases cover the rest.
    const firstSentence = id === "consented-voice" ? `${body.split(". ")[0]}.` : body;

    it("states the catalogue first slice", () => {
      expect(deckText(`${id}.pdf`)).toContain(`First slice: ${firstSentence}`);
    });

    it("keeps the consented-voice second sentence", () => {
      if (id !== "consented-voice") return;
      expect(deckText(`${id}.pdf`)).toContain("A real phone call stays with Ove.");
    });

    it("names no technology outside its catalogue entry", () => {
      const catalogue = `${plan.spoken} ${plan.shapes.map((shape) => shape.spoken).join(" ")}`;
      const extra = techIn(deckText(`${id}.pdf`)).filter((name) => !catalogue.includes(name));
      expect(extra).toEqual([]);
    });

    it("names no stale intro-call venue", () => {
      const text = deckText(`${id}.pdf`);
      const hits = VENUE.filter(([, pattern]) => pattern.test(text)).map(([name]) => name);
      expect(hits).toEqual([]);
    });
  });

  it("how-we-build names no stale intro-call venue", () => {
    const text = deckText("how-we-build.pdf");
    const hits = VENUE.filter(([, pattern]) => pattern.test(text)).map(([name]) => name);
    expect(hits).toEqual([]);
  });
});
