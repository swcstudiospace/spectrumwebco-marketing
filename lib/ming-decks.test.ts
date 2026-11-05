import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { CAMERA_CHAPTERS } from "./camera-deck";
import { BUILD_PLANS } from "./ming-plans";
import { must } from "@/lib/must";

const DIR = path.join(process.cwd(), "docs", "ming", "presentations");
const PDFS = readdirSync(DIR)
  .filter((name) => name.endsWith(".pdf"))
  .sort();

// The decks are hand-built PDF 1.4 files with uncompressed Tj
// content streams: extract by regex over latin1, joining wrapped lines with
// one space before comparing to the catalogue.
function deckText(file: string) {
  const raw = readFileSync(path.join(DIR, file), "latin1");
  return [...raw.matchAll(/\(((?:[^()\\]|\\.)*)\)\s*Tj/g)]
    .map((match) => must(match[1], "deck text").replace(/\\([()\\])/g, "$1"))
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

// Structural guard for the hand-built PDF 1.4 decks (classic xref table and
// trailer, no object streams). Plan 29-04 byte-patched the deck streams, so
// the header/EOF check alone would pass a wrong /Length or xref offset.
// latin1 keeps one char per byte, so string indices are byte offsets.
function checkPdfStructure(raw: string): string[] {
  const errors: string[] = [];
  // startxref points at the xref keyword.
  const sxPos = raw.lastIndexOf("startxref");
  const sxNum = sxPos < 0 ? null : /startxref\s+(\d+)/.exec(raw.slice(sxPos))?.[1];
  if (!sxNum) {
    errors.push("missing startxref offset");
  } else if (raw.slice(Number(sxNum), Number(sxNum) + 4) !== "xref") {
    errors.push(`startxref ${sxNum} does not point at xref`);
  }
  // Every in-use xref entry points exactly at "<n> 0 obj".
  const xrefPos = raw.lastIndexOf("\nxref\n");
  const xrefHead = xrefPos < 0 ? null : /^xref\n(\d+) (\d+)\n/.exec(raw.slice(xrefPos + 1));
  if (!xrefHead) {
    errors.push("missing xref table");
  } else {
    const first = Number(xrefHead[1]);
    const count = Number(xrefHead[2]);
    const entries = /(\d{10}) (\d{5}) ([fn]) (?:\r\n|\n)/gy;
    entries.lastIndex = xrefPos + 1 + xrefHead[0].length;
    for (let i = 0; i < count; i++) {
      const match = entries.exec(raw);
      if (!match) {
        errors.push(`xref entry ${first + i} is malformed`);
        break;
      }
      if (match[3] === "n" && match[2] === "00000") {
        const objNum = first + i;
        const head = `${objNum} 0 obj`;
        if (raw.slice(Number(match[1]), Number(match[1]) + head.length) !== head) {
          errors.push(`xref offset for object ${objNum} does not point at "${head}"`);
        }
      }
    }
  }
  // Every stream's /Length equals the bytes between "stream" + newline and
  // the newline + "endstream".
  for (const match of raw.matchAll(/(\d+) 0 obj\s*<<([\s\S]*?)>>\s*stream(\r?\n)/g)) {
    const length = /\/Length\s+(\d+)/.exec(must(match[2], "stream dictionary"))?.[1];
    const start = (match.index ?? 0) + match[0].length;
    const endMark = /\r?\nendstream/.exec(raw.slice(start));
    if (length === undefined || !endMark) {
      errors.push(`stream in object ${match[1]} has no /Length or endstream`);
      continue;
    }
    if (endMark.index !== Number(length)) {
      errors.push(`stream in object ${match[1]}: /Length ${length} but ${endMark.index} bytes to endstream`);
    }
  }
  // The /Type /Page count equals the pages node /Count (streams stripped so
  // deck copy can never inflate the count).
  const dicts = raw.replace(/stream\r?\n[\s\S]*?\r?\nendstream/g, "stream\nendstream");
  const pages = dicts.match(/\/Type \/Page(?!s)/g) ?? [];
  const counts = [...dicts.matchAll(/\/Count\s+(\d+)/g)].map((match) => Number(match[1]));
  if (counts.length !== 1 || pages.length !== counts[0]) {
    errors.push(`/Type /Page objects (${pages.length}) disagree with /Count (${counts.join(", ") || "none"})`);
  }
  // Nothing past %%EOF except a trailing newline.
  const eofPos = raw.lastIndexOf("%%EOF");
  if (eofPos < 0 || !/^\n?$/.test(raw.slice(eofPos + 5))) {
    errors.push("bytes past %%EOF");
  }
  return errors;
}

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

  it.each(PDFS)("%s passes the structural xref/stream/page guard", (file) => {
    const raw = readFileSync(path.join(DIR, file), "latin1");
    expect(checkPdfStructure(raw)).toEqual([]);
  });

  it.each(PDFS)("%s /Count equals its chapter page count", (file) => {
    const raw = readFileSync(path.join(DIR, file), "latin1");
    const dicts = raw.replace(/stream\r?\n[\s\S]*?\r?\nendstream/g, "stream\nendstream");
    const counts = [...dicts.matchAll(/\/Count\s+(\d+)/g)].map((match) => Number(match[1]));
    const pages = CAMERA_CHAPTERS.find((chapter) => `${chapter.slug}.pdf` === file)?.pages;
    expect(counts).toEqual([pages]);
  });

  it("reports a corrupted /Length digit, then a corrupted xref offset", () => {
    const raw = readFileSync(path.join(DIR, "video-intake.pdf"), "latin1");
    expect(checkPdfStructure(raw)).toEqual([]);
    // Same length, wrong value: bump the last /Length digit.
    const badLength = raw.replace(/\/Length (\d+)/, (_, digits: string) => {
      const bumped = (Number(digits.slice(-1)) + 1) % 10;
      return `/Length ${digits.slice(0, -1)}${bumped}`;
    });
    expect(badLength).not.toBe(raw);
    expect(checkPdfStructure(badLength).some((error) => error.includes("/Length"))).toBe(true);
    // Then shift the first in-use xref offset by 10 bytes as well.
    const badBoth = badLength.replace(/^(\d{10}) (00000 n )$/m, (_, offset: string, tail: string) => {
      return `${String(Number(offset) + 10).padStart(10, "0")} ${tail}`;
    });
    expect(badBoth).not.toBe(badLength);
    const errors = checkPdfStructure(badBoth);
    expect(errors.some((error) => error.includes("/Length"))).toBe(true);
    expect(errors.some((error) => error.includes("xref"))).toBe(true);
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
