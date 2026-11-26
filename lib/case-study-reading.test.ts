import { describe, expect, it } from "vitest";
import { getPosts } from "./blog";
import {
  breatherCadence,
  chunkSection,
  planReading,
  READING_DEFAULTS,
  splitBlocks,
  type ReadingCard,
  type ReadingItem,
  type ReadingOptions,
} from "./case-study-reading";
import { getProductCaseStudies, parseProductCaseStudy, renderedSections } from "./product-case-studies";
import { must } from "@/lib/must";

const VOIDS = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "param", "source", "track", "wbr"]);
const TAG = /<(\/?)([a-z][a-z0-9-]*)((?:"[^"]*"|'[^']*'|[^>"'])*)>/gi;

// Independent of the implementation: comments go first, then every tag must close in order.
function isBalanced(html: string): boolean {
  const stack: string[] = [];
  for (const [, closing, rawName, rest] of html.replace(/<!--[\s\S]*?-->/g, "").matchAll(TAG)) {
    const name = must(rawName, "tag name").toLowerCase();
    if (VOIDS.has(name) || must(rest, "tag attributes").trimEnd().endsWith("/")) continue;
    if (!closing) stack.push(name);
    else if (stack.pop() !== name) return false;
  }
  return stack.length === 0;
}

const squash = (html: string) => html.replace(/>\s+</g, "><").trim();
const visible = (html: string) => html.replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean);
const wordsOf = (html: string) => visible(html).length;
const para = (words: number, tag = "p") => `<${tag}>${Array.from({ length: words }, (_, i) => `w${i}`).join(" ")}</${tag}>`;

const studies = getProductCaseStudies();
const corpus = [
  ...studies.flatMap((study) => study.sections.map((section) => ({ label: `${study.slug}/${section.id}`, ...section }))),
  ...getPosts().flatMap((post) => post.sections.map((section) => ({ label: `${post.slug}/${section.id}`, ...section }))),
];

const OPTION_SETS: ReadingOptions[] = [{}, { targetWords: 40, maxWords: 80, minTailWords: 15 }, { targetWords: 300, maxWords: 500 }];

const cardsOf = (items: ReadingItem[]) => items.filter((item): item is ReadingCard => item.kind === "card");

// The most cards the reader scrolls through in a row with no breather between them.
const longestRun = (items: ReadingItem[]) =>
  Math.max(...items.map((item) => (item.kind === "card" ? "c" : "b")).join("").split("b").map((run) => run.length));

describe("splitBlocks", () => {
  it("returns one entry per top-level block, keeping nested structure inside it", () => {
    const html = "<p>a</p>\n<ul><li>x<ul><li>y</li></ul></li></ul>\n\n<table><tr><td>1</td></tr></table>\n<pre><code>if (a < b) {}</code></pre>\n<blockquote><p>q</p></blockquote>\n<h3>h</h3>\n<hr>";
    expect(splitBlocks(html)).toEqual([
      "<p>a</p>",
      "<ul><li>x<ul><li>y</li></ul></li></ul>",
      "<table><tr><td>1</td></tr></table>",
      "<pre><code>if (a < b) {}</code></pre>",
      "<blockquote><p>q</p></blockquote>",
      "<h3>h</h3>",
      "<hr>",
    ]);
  });

  it("returns nothing for empty or whitespace-only input", () => {
    expect(splitBlocks("")).toEqual([]);
    expect(splitBlocks(" \n\t ")).toEqual([]);
  });

  it("is not fooled by '>' inside quoted attributes, comments, or unclosed void tags", () => {
    const html = '<p data-x="a>b" title=\'1 > 0\'>one</p>\n<!-- <p>not a block</p> -->\n<p>two<br>three<img src="a.png" alt="x>y"></p>\n<p>four</p>';
    expect(splitBlocks(html)).toEqual([
      '<p data-x="a>b" title=\'1 > 0\'>one</p>',
      "<!-- <p>not a block</p> -->\n<p>two<br>three<img src=\"a.png\" alt=\"x>y\"></p>",
      "<p>four</p>",
    ]);
  });

  it("keeps a trailing comment with the last block and never drops stray inline content", () => {
    expect(splitBlocks("<p>a</p>\n<!-- end -->")).toEqual(["<p>a</p>\n<!-- end -->"]);
    expect(splitBlocks("<!-- only -->")).toEqual(["<!-- only -->"]);
    expect(splitBlocks("loose <b>text</b>\n<p>a</p>")).toEqual(["loose <b>text</b>", "<p>a</p>"]);
  });

  it("keeps an unclosed element as one block to the end instead of cutting inside it", () => {
    expect(splitBlocks("<p>a</p><div><p>b</p><p>c</p>")).toEqual(["<p>a</p>", "<div><p>b</p><p>c</p>"]);
  });

  it("does not scan markup inside raw-text elements", () => {
    const html = "<div><script>if (a < b && '</p>') {}</script></div>\n<p>after</p>";
    expect(splitBlocks(html)).toEqual(["<div><script>if (a < b && '</p>') {}</script></div>", "<p>after</p>"]);
  });
});

describe("real content", () => {
  it("has sections to exercise", () => {
    expect(studies.length).toBeGreaterThan(0);
    expect(corpus.length).toBeGreaterThan(studies.length);
  });

  it.each(OPTION_SETS)("rebuilds every section with balanced chunks (%o)", (options) => {
    for (const section of corpus) {
      const chunks = chunkSection(section.html, options);
      expect(squash(chunks.join("\n")), section.label).toBe(squash(section.html));
      for (const chunk of chunks) expect(isBalanced(chunk), `${section.label}: ${chunk.slice(0, 60)}`).toBe(true);
    }
  });

  it.each(OPTION_SETS)("only cuts between whole blocks (%o)", (options) => {
    for (const section of corpus) {
      const blocks = splitBlocks(section.html);
      const chunks = chunkSection(section.html, options);
      expect(chunks.flatMap(splitBlocks), section.label).toEqual(blocks);
      // Every list, table, code block and quote sits in exactly one chunk, whole.
      for (const block of blocks.filter((b) => /^<(ul|ol|table|pre|blockquote)\b/.test(b))) {
        expect(chunks.filter((chunk) => chunk.includes(block)), `${section.label}: ${block.slice(0, 40)}`).toHaveLength(1);
      }
    }
  });

  it.each(OPTION_SETS)("leaves no runt card except a whole short section (%o)", (options) => {
    const minTail = { ...READING_DEFAULTS, ...options }.minTailWords;
    for (const section of corpus) {
      const chunks = chunkSection(section.html, options);
      if (chunks.length > 1) for (const chunk of chunks) expect(wordsOf(chunk), section.label).toBeGreaterThanOrEqual(minTail);
    }
  });

  it.each(OPTION_SETS)("never ends a card on a heading or an introducing colon (%o)", (options) => {
    for (const section of corpus) {
      for (const chunk of chunkSection(section.html, options).slice(0, -1)) {
        const last = splitBlocks(chunk).at(-1) ?? "";
        expect(last, section.label).not.toMatch(/^<h[1-6]\b/);
        expect(visible(last).join(" "), section.label).not.toMatch(/:$/);
      }
    }
  });

  it("is deterministic and stable when its own output is chunked again", () => {
    for (const section of corpus) {
      const once = chunkSection(section.html);
      expect(chunkSection(section.html)).toEqual(once);
      expect(chunkSection(once.join("\n"))).toEqual(once);
    }
  });

  it("plans unique ids whose lead card keeps the section id, with the page's cadence between cards", () => {
    for (const study of studies) {
      const items = planReading(study.sections);
      const cards = cardsOf(items);
      expect(new Set(cards.map((card) => card.id)).size).toBe(cards.length);
      for (const card of cards) expect(card.id).toMatch(/^[a-z][a-z0-9-]*$/);
      expect(cards.filter((card) => card.lead).map((card) => card.id)).toEqual(study.sections.map((section) => section.id));
      expect(items.filter((item) => item.kind === "breather")).toHaveLength(Math.floor((cards.length - 1) / breatherCadence(cards.length)));
    }
  });

  // The default plan must beat one-card-per-section, or the page is not more spaced out. The published
  // studies currently grow from 59 sections to 78 cards (x1.3); a long section still yielding one card
  // (a 440-word list is a single block) holds the ratio down. Bounds are loose enough for content edits and
  // tight enough to fail if chunking stops splitting, or splits into slivers.
  it("yields more cards than sections at the default size, and more again at a smaller one", () => {
    const sections = studies.flatMap((study) => study.sections);
    const count = (options?: ReadingOptions) => studies.reduce((sum, study) => sum + cardsOf(planReading(study.sections, options)).length, 0);
    expect(count() / sections.length).toBeGreaterThanOrEqual(1.1);
    expect(count()).toBeLessThanOrEqual(sections.length * 2.2);
    expect(count({ targetWords: 90, maxWords: 160 })).toBeGreaterThan(count());
    expect(count({ targetWords: 90, maxWords: 160 })).toBeLessThanOrEqual(sections.length * 2.2);
  });
});

describe("chunkSection", () => {
  it("returns no cards for blank input and one card for a short section", () => {
    expect(chunkSection("")).toEqual([]);
    expect(chunkSection("  \n ")).toEqual([]);
    expect(chunkSection(para(20))).toEqual([para(20)]);
  });

  it("keeps a section of up to 1.4x the target as one card, and splits one just past it", () => {
    const fits = [para(70), para(70)];
    expect(chunkSection(fits.join("\n"), { targetWords: 150, maxWords: 260, minTailWords: 10 })).toHaveLength(1);
    const over = [para(70), para(71), para(70)];
    expect(chunkSection(over.join("\n"), { targetWords: 150, maxWords: 260, minTailWords: 10 })).toHaveLength(2);
  });

  it("merges a short tail into the previous card", () => {
    const html = [para(100), para(100), para(20)].join("\n");
    expect(chunkSection(html, { targetWords: 100, maxWords: 160, minTailWords: 45 })).toEqual([para(100), `${para(100)}\n${para(20)}`]);
  });

  it("merges a short leading card into its lighter neighbour", () => {
    const html = [para(10), para(300, "div")].join("\n");
    expect(chunkSection(html, { targetWords: 100, maxWords: 160, minTailWords: 45 })).toEqual([html]);
  });

  it("keeps a heading with the block after it, and an introducing colon with its list", () => {
    const heading = `<h3>Heading</h3>\n${para(120)}`;
    const intro = "<p>These are the checks:</p>";
    const list = `<ul><li>${"item ".repeat(40).trim()}</li></ul>`;
    const html = [para(120), heading, intro, list, para(120)].join("\n");
    const chunks = chunkSection(html, { targetWords: 130, maxWords: 200, minTailWords: 30 });
    expect(chunks.length).toBeGreaterThan(2);
    expect(chunks.filter((chunk) => chunk.includes(heading))).toHaveLength(1);
    expect(chunks.filter((chunk) => chunk.includes(`${intro}\n${list}`))).toHaveLength(1);
  });

  it("lets a trailing heading or colon paragraph close the section when nothing follows", () => {
    const html = [para(200), para(200), "<h3>Last</h3>"].join("\n");
    const chunks = chunkSection(html, { targetWords: 100, maxWords: 220, minTailWords: 10 });
    expect(chunks.at(-1)?.endsWith("<h3>Last</h3>")).toBe(true);
    expect(squash(chunks.join("\n"))).toBe(squash(html));
  });

  it("keeps one huge table whole", () => {
    const rows = Array.from({ length: 80 }, (_, i) => `<tr><td>row ${i}</td><td>some more words here</td></tr>`).join("");
    const table = `<table><tbody>${rows}</tbody></table>`;
    expect(chunkSection(table)).toEqual([table]);
    const html = [para(100), table, para(100)].join("\n");
    expect(chunkSection(html).filter((chunk) => chunk.includes("<table>") && chunk.includes("</table>"))).toHaveLength(1);
  });

  it("keeps deeply nested lists whole", () => {
    const list = "<ul><li>a<ol><li>b<ul><li>c</li></ul></li></ol></li><li>d</li></ul>";
    const html = [para(120), list, para(120)].join("\n");
    const chunks = chunkSection(html, { targetWords: 100, maxWords: 150, minTailWords: 5 });
    expect(chunks.filter((chunk) => chunk.includes(list))).toHaveLength(1);
    for (const chunk of chunks) expect(isBalanced(chunk)).toBe(true);
  });

  it("counts visible text only: tags, comments, and entities do not add or hide words", () => {
    const filler = `<p ${"data-a=\"x y z\" ".repeat(60)}>one two</p>`;
    const commented = `<!-- ${"hidden ".repeat(400)} --><p>one two</p>`;
    expect(chunkSection(filler)).toHaveLength(1);
    expect(chunkSection(commented)).toHaveLength(1);
    const plan = planReading([{ id: "s", title: "S", html: "<p>fish&nbsp;&amp;&nbsp;chips</p><ul><li>a</li><li>b</li></ul>" }]);
    expect(must(cardsOf(plan)[0], "first card").words).toBe(5);
  });

  it("weighs media so an image-only block does not make a card look empty", () => {
    const html = [para(100), '<p><img src="a.png" alt=""></p>', para(100), '<p><img src="b.png" alt=""></p>'].join("\n");
    expect(chunkSection(html, { targetWords: 100, maxWords: 200, minTailWords: 45 }).length).toBeGreaterThan(1);
  });

  it("attaches an hr or a comment to the block after it instead of making an empty card", () => {
    const html = [para(200), "<hr>", para(200)].join("\n");
    const chunks = chunkSection(html, { targetWords: 100, maxWords: 250, minTailWords: 10 });
    expect(chunks).toEqual([para(200), `<hr>\n${para(200)}`]);
    for (const chunk of chunks) expect(wordsOf(chunk)).toBeGreaterThan(0);
  });

  it("rejects options that cannot produce a sane plan", () => {
    expect(() => chunkSection("<p>a</p>", { targetWords: 0 })).toThrow(RangeError);
    expect(() => chunkSection("<p>a</p>", { targetWords: 200, maxWords: 100 })).toThrow(RangeError);
    expect(() => planReading([], { breatherEvery: 0 })).toThrow(RangeError);
    expect(() => planReading([], { breatherEvery: 1.5 })).toThrow(RangeError);
  });
});

describe("planReading", () => {
  const long = (id: string) => ({ id, title: id.toUpperCase(), html: [para(120), para(120), para(120), para(120)].join("\n") });
  const options = { targetWords: 130, maxWords: 260, minTailWords: 45 };

  it("marks lead cards, numbers the chunks, and derives continuation ids", () => {
    const cards = cardsOf(planReading([long("alpha"), { id: "beta", title: "Beta", html: para(30) }], options));
    expect(cards.map(({ id, lead, chunkIndex, chunkCount, sectionIndex }) => ({ id, lead, chunkIndex, chunkCount, sectionIndex }))).toEqual([
      { id: "alpha", lead: true, chunkIndex: 0, chunkCount: 4, sectionIndex: 0 },
      { id: "alpha-part-2", lead: false, chunkIndex: 1, chunkCount: 4, sectionIndex: 0 },
      { id: "alpha-part-3", lead: false, chunkIndex: 2, chunkCount: 4, sectionIndex: 0 },
      { id: "alpha-part-4", lead: false, chunkIndex: 3, chunkCount: 4, sectionIndex: 0 },
      { id: "beta", lead: true, chunkIndex: 0, chunkCount: 1, sectionIndex: 1 },
    ]);
    expect(cards.every((card, i) => card.title === (i < 4 ? "ALPHA" : "Beta"))).toBe(true);
    expect(must(cards[0], "first card").words).toBe(120);
  });

  it("never lets a derived id collide with another section's id", () => {
    const cards = cardsOf(planReading([long("alpha"), { id: "alpha-part-2", title: "Clash", html: para(30) }], options));
    const ids = cards.map((card) => card.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toContain("alpha-part-2");
    expect(cards.filter((card) => card.lead).map((card) => card.id)).toEqual(["alpha", "alpha-part-2"]);
  });

  it("rejects duplicate section ids rather than emitting colliding anchors", () => {
    expect(() => planReading([long("a"), long("a")])).toThrow(/Duplicate section id "a"/);
  });

  it("rejects an empty section id rather than emitting a dead anchor", () => {
    expect(() => planReading([{ id: "", title: "Blank", html: para(10) }])).toThrow(/Section id must not be empty/);
    expect(() => planReading([{ id: "   ", title: "Blank", html: para(10) }])).toThrow(/Section id must not be empty/);
  });

  it("rejects a section id that collides with a fixed page id", () => {
    for (const id of ["faq", "case-study-toc-heading", "case-study-pdf-heading"]) {
      expect(() => planReading([{ id, title: id, html: para(10) }])).toThrow(new RegExp(`Section id "${id}" collides with a fixed page id`));
    }
  });

  const fixtureFrontmatter = `---
title: Fixture use case
product: Fixture
summary: A fixture use case, described by its mechanisms.
problem: Teams need a repeatable way to run agent work.
seoTitle: Fixture use case
seoDescription: How Fixture runs agent work as described in its source files, including where the run stops and which sources support each claim made.
modified: 2026-10-19
tags:
  - agents
sources:
  - title: Product README
    path: packages/example/README.md
faq:
  - q: Is a customer named?
    a: No customer is named.
published: true
---
`;

  it("never lets a punctuation-variant FAQ heading claim the page's faq id", () => {
    const study = parseProductCaseStudy("fixture", fixtureFrontmatter + "\n## Where it stops\n\nText.\n\n## FAQ?\n\nSecond answer.\n");
    const sections = renderedSections(study);
    expect(sections.map((section) => section.id)).not.toContain("faq");
    expect(sections.at(-1)).toMatchObject({ title: "FAQ?", id: "faq-2" });
    expect(cardsOf(planReading(sections)).map((card) => card.id)).not.toContain("faq");
  });

  it("gives a punctuation-only title a positional id instead of an empty one", () => {
    const study = parseProductCaseStudy("fixture", fixtureFrontmatter + "\n## Where it stops\n\nText.\n\n## ???\n\nSecond answer.\n");
    const sections = renderedSections(study);
    expect(sections.at(-1)).toMatchObject({ title: "???", id: "section-2" });
    expect(cardsOf(planReading(sections)).map((card) => card.id)).not.toContain("");
    expect(() => planReading(sections)).not.toThrow();
  });

  it("keeps a lead card for a section with no content", () => {
    const cards = cardsOf(planReading([{ id: "empty", title: "Empty", html: " " }]));
    expect(cards).toEqual([expect.objectContaining({ id: "empty", lead: true, html: "", words: 0, chunkCount: 1 })]);
  });

  it.each([1, 2, 3])("places a breather after every %i cards and never after the last", (every) => {
    const items = planReading([long("a"), long("b")], { ...options, breatherEvery: every });
    const cards = cardsOf(items);
    const breathers = items.flatMap((item, index) => (item.kind === "breather" ? [{ index, afterCard: item.afterCard }] : []));
    expect(breathers.map((b) => b.afterCard)).toEqual(cards.map((_, i) => i).filter((i) => (i + 1) % every === 0 && i < cards.length - 1));
    expect(items.at(-1)?.kind).toBe("card");
    expect(must(items[0], "first item").kind).toBe("card");
    // A breather sits directly after the card it names.
    for (const { index, afterCard } of breathers) expect(items[index - 1]).toBe(cards[afterCard]);
  });

  it("spaces breathers by the page's size unless the caller sets the cadence", () => {
    const sections = Array.from({ length: 16 }, (_, i) => ({ id: `s${i}`, title: `S${i}`, html: para(120) }));
    expect(breatherCadence(16)).toBeGreaterThan(1);
    expect(longestRun(planReading(sections))).toBe(breatherCadence(16));
    expect(longestRun(planReading(sections, { breatherEvery: 1 }))).toBe(1);
  });

  it("returns no items for no sections and no breather for a single card", () => {
    expect(planReading([])).toEqual([]);
    expect(planReading([{ id: "a", title: "A", html: para(10) }])).toHaveLength(1);
  });

  it("is deterministic", () => {
    const sections = [long("a"), long("b")];
    expect(planReading(sections, options)).toEqual(planReading(sections, options));
  });
});

describe("breatherCadence", () => {
  it("keeps a breather after every card for a short study", () => {
    for (let cards = 0; cards <= 9; cards++) expect(breatherCadence(cards)).toBe(1);
  });

  it("steps up past nine cards and stops at four", () => {
    expect([10, 13, 14, 17, 18, 21, 22, 500].map(breatherCadence)).toEqual([2, 2, 3, 3, 4, 4, 4, 4]);
  });

  it("is a whole number of at least 1 that never shrinks as the study grows", () => {
    let previous = 1;
    for (let cards = 0; cards <= 200; cards++) {
      const cadence = breatherCadence(cards);
      expect(Number.isInteger(cadence)).toBe(true);
      expect(cadence).toBeGreaterThanOrEqual(previous);
      previous = cadence;
    }
  });

  it("leaves at most four cards in a row without a breather, whatever the study's size", () => {
    for (const cardCount of [1, 9, 10, 19, 40, 120]) {
      const sections = Array.from({ length: cardCount }, (_, i) => ({ id: `s${i}`, title: `S${i}`, html: para(60) }));
      expect(longestRun(planReading(sections)), `${cardCount} cards`).toBeLessThanOrEqual(4);
    }
  });
});
