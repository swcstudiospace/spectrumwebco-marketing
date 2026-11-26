import { describe, expect, it } from "vitest";
import {
  deriveSeoDescription,
  deriveSeoTitle,
  deriveValidSeoDescription,
  deriveValidSeoTitle,
  SEO_DESCRIPTION_MAX,
  SEO_DESCRIPTION_MIN,
  SEO_TITLE_MAX,
  seoDescriptionIssue,
  seoTitleIssue,
} from "@/lib/seo-text";

const LONE_SURROGATE = /[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/;
const squash = (text: string) => text.trim().replace(/\s+/g, " ");

describe("deriveSeoTitle", () => {
  it("keeps a headline that already fits", () => {
    expect(deriveSeoTitle("Tether backs AIsa, a payments and access layer for AI agents")).toBe("Tether backs AIsa, a payments and access layer for AI agents");
  });

  it("ends a long headline at its last natural break that fits in 60 characters", () => {
    const headline = "Anthropic ships Claude Opus 5 with a 2M-token window — and a new pricing tier for agents";
    expect(deriveSeoTitle(headline)).toBe("Anthropic ships Claude Opus 5 with a 2M-token window");
  });

  it("prefers the later of two breaks", () => {
    const headline = "Replit makes OpenAI its default, Anthropic is out, and developers react to the change";
    expect(deriveSeoTitle(headline)).toBe("Replit makes OpenAI its default, Anthropic is out");
  });

  it("does not cut inside brackets or quotation marks", () => {
    const headline = "Acme (formerly Beta Labs, now part of Gamma) launches an agent platform for banks";
    const title = deriveSeoTitle(headline);
    expect(title.length).toBeLessThanOrEqual(60);
    expect(title.split("(").length).toBe(title.split(")").length);
  });

  it("falls back to a word boundary and never ends on a dangling word", () => {
    const headline = "Google researchers publish a long study of harness scaffolding for frontier language model agents";
    const title = deriveSeoTitle(headline);
    expect(title.length).toBeLessThanOrEqual(60);
    expect(headline.startsWith(`${title} `)).toBe(true);
    expect(title).not.toMatch(/\b(?:a|an|the|of|for|to|in|on|with)$/i);
  });

  it("does not ship a short headline that ends on a dangling word or an open bracket", () => {
    expect(deriveSeoTitle("All you need to know about AI in the")).toBe("All you need to know about AI");
    expect(deriveSeoTitle("A guide to (our approach")).toBe("A guide");
  });

  it("does not take a clause break that would leave a fragment", () => {
    const headline = "Hi, this is a headline with a very long second clause that carries the meaning of the story";
    expect(deriveSeoTitle(headline).length).toBeGreaterThan(28);
  });

  it("cuts a single over-long token to the limit and shows that it is cut", () => {
    const title = deriveSeoTitle("supercalifragilisticexpialidocious".repeat(3));
    expect(title).toHaveLength(SEO_TITLE_MAX);
    expect(title.endsWith("…")).toBe(true);
  });

  it("keeps a long first word whole when it still fits", () => {
    expect(deriveSeoTitle(`${"x".repeat(58)} tail`)).toBe("x".repeat(58));
  });

  it("does not collapse to a dangling article when the only long token is further in", () => {
    const title = deriveSeoTitle(`${"a ".repeat(10)}${"x".repeat(80)} end`);
    expect(title.length).toBeGreaterThan(1);
    expect(title.length).toBeLessThanOrEqual(SEO_TITLE_MAX);
  });

  it("never splits a surrogate pair at the cut", () => {
    for (const lead of ["", "x"]) {
      const title = deriveSeoTitle(`${lead}${"😀".repeat(40)}`);
      expect(title.length).toBeLessThanOrEqual(SEO_TITLE_MAX);
      expect(title).not.toMatch(LONE_SURROGATE);
    }
  });

  it("ignores surrounding and repeated whitespace", () => {
    expect(deriveSeoTitle("  \n Short \t headline  ")).toBe("Short headline");
    expect(deriveSeoTitle("   ")).toBe("");
  });

  it("keeps a punctuation-only headline within the limit and non-empty", () => {
    for (const mark of ["-", "- ", "!", ", ", "— "]) {
      const title = deriveSeoTitle(mark.repeat(100));
      expect(title.trim()).not.toBe("");
      expect(title.length).toBeLessThanOrEqual(SEO_TITLE_MAX);
    }
  });

  it("stays within the limit for an extremely long headline", () => {
    expect(deriveSeoTitle("word ".repeat(20_000)).length).toBeLessThanOrEqual(SEO_TITLE_MAX);
  });
});

describe("deriveSeoDescription", () => {
  const sentence = (n: number) => `Sentence ${n} says something specific about the story for readers.`;

  it("returns a summary that already fits unchanged", () => {
    const summary = "Visa has moved stablecoin prefunding on Visa Direct out of pilots and into commercial use, with processor Inyo Global first to offer it.";
    expect(deriveSeoDescription(summary)).toBe(summary);
  });

  it("keeps whole sentences up to 160 characters", () => {
    expect(deriveSeoDescription(`${sentence(1)} ${sentence(2)} ${sentence(3)}`)).toBe(`${sentence(1)} ${sentence(2)}`);
  });

  it("does not split a sentence after an abbreviation", () => {
    const summary = `U.S. regulators have opened an inquiry into the new model's safety claims, citing public filings. ${sentence(2)} ${sentence(3)}`;
    expect(deriveSeoDescription(summary).startsWith("U.S. regulators have opened an inquiry into the new model's safety claims, citing public filings.")).toBe(true);
  });

  it("cuts at a word boundary with an ellipsis when whole sentences fall short of 120 characters", () => {
    const summary = `Short opening sentence. ${"A very long second sentence keeps going without stopping ".repeat(6)}and then ends.`;
    const description = deriveSeoDescription(summary);
    expect(description.length).toBeLessThanOrEqual(160);
    expect(description.length).toBeGreaterThanOrEqual(120);
    expect(description.endsWith("…")).toBe(true);
    expect(summary.startsWith(description.slice(0, -1))).toBe(true);
    expect(summary[description.length - 1]).toBe(" ");
  });

  it("cuts a spaceless summary to the limit instead of keeping most of it", () => {
    const description = deriveSeoDescription("x".repeat(300));
    expect(description).toHaveLength(SEO_DESCRIPTION_MAX);
    expect(description.endsWith("…")).toBe(true);
  });

  it("does not cut right after a short first word when that would leave too little", () => {
    const description = deriveSeoDescription(`Hi ${"x".repeat(300)}`);
    expect(description.length).toBeGreaterThanOrEqual(SEO_DESCRIPTION_MIN);
    expect(description.length).toBeLessThanOrEqual(SEO_DESCRIPTION_MAX);
  });

  it("never splits a surrogate pair at the cut", () => {
    for (const lead of ["", "x"]) {
      const description = deriveSeoDescription(`${lead}${"😀".repeat(200)}`);
      expect(description.length).toBeLessThanOrEqual(SEO_DESCRIPTION_MAX);
      expect(description.length).toBeGreaterThanOrEqual(SEO_DESCRIPTION_MIN);
      expect(description).not.toMatch(LONE_SURROGATE);
    }
  });

  it("returns a short, empty or whitespace-only summary as cleaned, never padded", () => {
    expect(deriveSeoDescription("  Too   short.\n")).toBe("Too short.");
    expect(deriveSeoDescription("")).toBe("");
    expect(deriveSeoDescription(" \n\t ")).toBe("");
  });

  it("stays within the limit for an extremely long summary", () => {
    const description = deriveSeoDescription("word ".repeat(50_000));
    expect(description.length).toBeGreaterThanOrEqual(SEO_DESCRIPTION_MIN);
    expect(description.length).toBeLessThanOrEqual(SEO_DESCRIPTION_MAX);
  });
});

describe("derivation bounds for any input", () => {
  // Seeded so a failure reproduces; the pieces mix long tokens, break words, brackets, quotes and astral characters.
  const PIECES = ["a", "the", "and", "of", "—", " - ", ", ", ": ", "(", ")", '"', "“", "”", ".", ". ", "!", "😀", "é", "U.S.", "\n", "\t", "  ", " ", " "];
  function inputs(count: number): string[] {
    let state = 20_261_026;
    const next = (bound: number) => {
      state = (Math.imul(state, 1_664_525) + 1_013_904_223) >>> 0;
      return Math.floor((state / 2 ** 32) * bound);
    };
    return Array.from({ length: count }, () => {
      const pieces = next(400);
      let text = "";
      for (let i = 0; i < pieces; i++) text += next(5) === 0 ? "x".repeat(next(120) + 1) : PIECES[next(PIECES.length)];
      return text;
    });
  }
  const corpus = inputs(3000);

  it("gives a title of at most 60 characters that is a prefix of the headline, never empty for real text", () => {
    for (const input of corpus) {
      const text = squash(input);
      const title = deriveSeoTitle(input);
      expect(title.length, JSON.stringify(input)).toBeLessThanOrEqual(SEO_TITLE_MAX);
      expect(text.startsWith(title) || (title.endsWith("…") && text.startsWith(title.slice(0, -1))), JSON.stringify(input)).toBe(true);
      expect(title === "", JSON.stringify(input)).toBe(text === "");
      expect(title, JSON.stringify(input)).not.toMatch(LONE_SURROGATE);
    }
  });

  it("gives a description of 120 to 160 characters when the summary is long enough, else the summary whole", () => {
    for (const input of corpus) {
      const text = squash(input);
      const description = deriveSeoDescription(input);
      if (text.length >= SEO_DESCRIPTION_MIN) {
        expect(seoDescriptionIssue(description), JSON.stringify(input)).toBeNull();
      } else {
        expect(description, JSON.stringify(input)).toBe(text);
      }
      expect(description, JSON.stringify(input)).not.toMatch(LONE_SURROGATE);
    }
  });

  it("ends a derived description at a word boundary when the words are ordinary", () => {
    let state = 7;
    const next = (bound: number) => {
      state = (Math.imul(state, 1_664_525) + 1_013_904_223) >>> 0;
      return Math.floor((state / 2 ** 32) * bound);
    };
    for (let n = 0; n < 500; n++) {
      const text = Array.from({ length: 30 + next(60) }, () => "w".repeat(1 + next(12)) + [" ", " ", ", ", ". "][next(4)]).join("").trim();
      const description = deriveSeoDescription(text);
      if (!description.endsWith("…")) continue;
      expect(text.slice(description.length - 1)[0], JSON.stringify(text)).toMatch(/[\s,;:\-–—]/);
    }
  });
});

describe("validated derivation", () => {
  const fail = (rule: string) => new Error(`bad: ${rule}`);

  it("returns the derived value when it is within bounds", () => {
    expect(deriveValidSeoTitle("A short headline", fail)).toBe("A short headline");
    expect(deriveValidSeoDescription("x".repeat(300), fail)).toHaveLength(SEO_DESCRIPTION_MAX);
  });

  it("throws the caller's error when the headline leaves no title", () => {
    expect(() => deriveValidSeoTitle("   ", fail)).toThrow("bad: must be a non-empty string");
  });

  it("accepts a summary that is too short to fill a snippet, which is returned whole", () => {
    expect(deriveValidSeoDescription("Too short.", fail)).toBe("Too short.");
    expect(deriveValidSeoDescription("", fail)).toBe("");
  });
});

describe("seo overrides", () => {
  it("accepts a title up to 60 characters and rejects longer or empty ones", () => {
    expect(seoTitleIssue("x".repeat(60))).toBeNull();
    expect(seoTitleIssue("x".repeat(61))).toMatch(/at most 60/);
    expect(seoTitleIssue("  ")).toMatch(/non-empty/);
  });

  it("accepts a description of 120 to 160 characters only", () => {
    expect(seoDescriptionIssue("x".repeat(119))).toMatch(/120-160/);
    expect(seoDescriptionIssue("x".repeat(120))).toBeNull();
    expect(seoDescriptionIssue("x".repeat(160))).toBeNull();
    expect(seoDescriptionIssue("x".repeat(161))).toMatch(/120-160/);
  });
});
