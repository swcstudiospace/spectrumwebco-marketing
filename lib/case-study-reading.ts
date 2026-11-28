/**
 * Reading beats for the case study page: pure HTML in, pure plan out.
 *
 * Each markdown H2 section is rendered by `marked` as a run of top-level blocks. A tall section would sit as
 * one text card over the sticky 3D stage, so it is cut at block boundaries into shorter cards, and the plan
 * interleaves empty "breather" windows where the stage is unobstructed.
 *
 * Words are counted from visible text only: tags, comments and raw-text elements are dropped and entities are
 * decoded. Code text counts as words (a code block takes real vertical space); `<img>`-like media has no text
 * and instead weighs MEDIA_WEIGHT words when sizing cards.
 */

import { must } from "@/lib/must";

export type ReadingOptions = Partial<{
  /** Preferred card size in words. */
  targetWords: number;
  /** Cards stop growing past this size; a single block above it still stays whole. */
  maxWords: number;
  /** A card lighter than this is merged into a neighbour rather than left as a runt. */
  minTailWords: number;
  /** A breather follows every Nth card (never the last one); omitted, the page's size sets it (`breatherCadence`). */
  breatherEvery: number;
}>;

// The one place the page's rhythm is tuned. 120 words is a short card: the published studies grow from 59
// sections to 78 cards (150 gave 69), so the stage gets a breather after each paragraph group instead of
// after each section. maxWords is 1.75x the target, which still fits one phone screen at 390x844 (a
// 210-word card measures about 700px there), and minTailWords is a third of the target so a continuation
// card is never a sliver. How often a breather follows a card is `breatherCadence`.
export const READING_DEFAULTS = {
  targetWords: 120,
  maxWords: 210,
  minTailWords: 40,
} as const satisfies Required<Omit<ReadingOptions, "breatherEvery">>;

// The object between paragraphs is the point of the page, so a study up to FULL_CADENCE_CARDS cards keeps a
// breather after every card. Past that, each CARDS_PER_STEP extra cards widen the gap by one card, to at most
// MAX_CADENCE: a breather costs about 0.75 viewports, and one after every card stretched the 19-card study to
// 42 viewports. The steps land the two longest published studies (17 and 19 cards) at about 31 viewports
// at 1440x900 and 32 at 390x844 while the studies of 9 cards or fewer are untouched.
const FULL_CADENCE_CARDS = 9;
const CARDS_PER_STEP = 4;
const MAX_CADENCE = 4;

/** Cards between breathers for a page of `cardCount` cards: 1 up to 9 cards, then 2, 3 and at most 4. */
export function breatherCadence(cardCount: number): number {
  const steps = Math.max(0, Math.ceil((cardCount - FULL_CADENCE_CARDS) / CARDS_PER_STEP));
  return Math.min(MAX_CADENCE, 1 + steps);
}

/** Sections up to this multiple of `targetWords` stay a single card. */
const SINGLE_CARD_FACTOR = 1.4;

/** Stand-in word weight of one media element (it has no text but occupies a card's height). */
const MEDIA_WEIGHT = 60;

export type ReadingSection = { id: string; title: string; html: string };

// Ids the case study page owns (app/case-studies/[slug]/page.tsx): the FAQ chapter, the contents heading and the
// PDF heading. A section claiming one would duplicate a page id, so the planner rejects it instead of emitting a
// colliding anchor.
const FIXED_SECTION_IDS: Record<string, true> = { faq: true, "case-study-toc-heading": true, "case-study-pdf-heading": true };

export type ReadingCard = {
  kind: "card";
  sectionIndex: number;
  chunkIndex: number;
  chunkCount: number;
  /** True for the first card of a section: it carries the eyebrow and the H2. */
  lead: boolean;
  /** The section id for the lead card, `${sectionId}-part-N` for continuations. */
  id: string;
  title: string;
  html: string;
  /** Visible words in `html`. */
  words: number;
};

export type ReadingBreather = { kind: "breather"; afterCard: number };

export type ReadingItem = ReadingCard | ReadingBreather;

const VOID_TAGS = new Set([
  "area",
  "base",
  "br",
  "col",
  "embed",
  "hr",
  "img",
  "input",
  "link",
  "meta",
  "param",
  "source",
  "track",
  "wbr",
]);

// Their content is not markup, so a "<" inside must not be scanned as a tag.
const RAW_TEXT_TAGS = new Set(["script", "style", "textarea", "title"]);

const BLOCK_TAGS = new Set([
  "p",
  "ul",
  "ol",
  "dl",
  "li",
  "table",
  "pre",
  "blockquote",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "hr",
  "figure",
  "div",
  "section",
  "article",
  "aside",
  "details",
  "form",
  "fieldset",
  "header",
  "footer",
  "nav",
  "main",
  "address",
]);

// Tags that separate words in the rendered text even when the source has no whitespace around them.
const WORD_BREAK_TAGS = new Set([
  ...BLOCK_TAGS,
  "br",
  "dt",
  "dd",
  "tr",
  "td",
  "th",
  "thead",
  "tbody",
  "tfoot",
  "caption",
  "figcaption",
  "summary",
]);

const MEDIA_TAGS = new Set(["img", "video", "iframe", "svg", "canvas", "picture", "object", "embed"]);

const HEADING = /^h[1-6]$/;
const HTML_SPACE_EDGES = /^[ \t\r\n\f]+|[ \t\r\n\f]+$/g;
const HTML_SPACE = /^[ \t\r\n\f]*$/;

const ENTITIES: Readonly<Record<string, string>> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: "\u00a0",
  mdash: "\u2014",
  ndash: "\u2013",
  hellip: "\u2026",
  lsquo: "\u2018",
  rsquo: "\u2019",
  ldquo: "\u201c",
  rdquo: "\u201d",
  middot: "\u00b7",
  bull: "\u2022",
  times: "\u00d7",
  rarr: "\u2192",
  larr: "\u2190",
  copy: "\u00a9",
};

type TokenKind = "text" | "raw" | "open" | "close" | "void" | "comment" | "markup";
type Token = { kind: TokenKind; name: string; start: number; end: number };

/** End index (exclusive) of the tag whose body starts at `from`, or -1 when it never closes. */
function tagEnd(html: string, from: number): number {
  let quote = "";
  let previous = "";
  for (let i = from; i < html.length; i++) {
    const char = must(html[i], "html char");
    if (quote) {
      if (char === quote) quote = "";
    } else if ((char === '"' || char === "'") && previous === "=") {
      // Only a quote right after "=" opens an attribute value, so a stray apostrophe cannot swallow the tag.
      quote = char;
    } else if (char === ">") {
      return i + 1;
    }
    if (!quote && !/\s/.test(char)) previous = char;
  }
  return -1;
}

function readMarkup(html: string, start: number): Token | null {
  if (html.startsWith("<!--", start)) {
    const close = html.indexOf("-->", start + 4);
    return { kind: "comment", name: "", start, end: close < 0 ? html.length : close + 3 };
  }
  const next = html[start + 1];
  if (next === "!" || next === "?") {
    const close = html.indexOf(">", start);
    return close < 0 ? null : { kind: "markup", name: "", start, end: close + 1 };
  }
  const closing = next === "/";
  const nameStart = start + (closing ? 2 : 1);
  const name = /^[a-zA-Z][^\s/>]*/.exec(html.slice(nameStart, nameStart + 64))?.[0].toLowerCase();
  if (!name) return null;
  const end = tagEnd(html, nameStart + name.length);
  if (end < 0) return null;
  if (closing) return { kind: "close", name, start, end };
  const selfClosing = html[end - 2] === "/";
  return { kind: selfClosing || VOID_TAGS.has(name) ? "void" : "open", name, start, end };
}

function* tokenize(html: string): Generator<Token> {
  let i = 0;
  let textStart = -1;
  while (i < html.length) {
    const markup = html[i] === "<" ? readMarkup(html, i) : null;
    if (!markup) {
      if (textStart < 0) textStart = i;
      const next = html.indexOf("<", i + 1);
      i = next < 0 ? html.length : next;
      continue;
    }
    if (textStart >= 0) {
      yield { kind: "text", name: "", start: textStart, end: i };
      textStart = -1;
    }
    yield markup;
    i = markup.end;
    if (markup.kind === "open" && RAW_TEXT_TAGS.has(markup.name)) {
      const close = html.toLowerCase().indexOf(`</${markup.name}`, i);
      const rawEnd = close < 0 ? html.length : close;
      if (rawEnd > i) yield { kind: "raw", name: "", start: i, end: rawEnd };
      i = rawEnd;
    }
  }
  if (textStart >= 0) yield { kind: "text", name: "", start: textStart, end: html.length };
}

function decodeEntities(text: string): string {
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z][a-z0-9]*);/gi, (entity, body: string) => {
    if (body[0] !== "#") return ENTITIES[body.toLowerCase()] ?? entity;
    const code = body[1] === "x" || body[1] === "X" ? parseInt(body.slice(2), 16) : parseInt(body.slice(1), 10);
    return code > 0 && code <= 0x10ffff && !(code >= 0xd800 && code <= 0xdfff) ? String.fromCodePoint(code) : entity;
  });
}

type Measure = { text: string; words: number; media: number };

function measure(html: string): Measure {
  let text = "";
  let media = 0;
  for (const token of tokenize(html)) {
    if (token.kind === "text") text += html.slice(token.start, token.end);
    else if (token.kind === "open" || token.kind === "void") {
      if (MEDIA_TAGS.has(token.name)) media++;
      if (WORD_BREAK_TAGS.has(token.name)) text += " ";
    } else if (token.kind === "close" && WORD_BREAK_TAGS.has(token.name)) text += " ";
  }
  const decoded = decodeEntities(text);
  return { text: decoded, words: decoded.match(/\S+/g)?.length ?? 0, media };
}

/**
 * Splits section HTML into its top-level blocks (p, lists with nesting, table, pre, blockquote, headings, hr,
 * figures, raw html blocks). A scanner tracks tag depth, so voids, comments and quoted `>` never break a block.
 *
 * Whitespace between blocks is dropped and blocks are meant to be rejoined with "\n", which yields the same
 * DOM. Comments attach to the block that follows (or the last block when trailing); stray inline content
 * between block-level tags becomes one block that ends where the next block-level tag opens. Markup left
 * unclosed runs to the end of the input as one block, so nothing is ever cut mid-element.
 */
export function splitBlocks(html: string): string[] {
  const blocks: string[] = [];
  const stack: string[] = [];
  let start = -1;
  let end = 0;
  let inline = false;
  let comments = -1;
  let commentsEnd = 0;

  const flush = () => {
    if (start < 0) return;
    blocks.push(html.slice(start, end).replace(HTML_SPACE_EDGES, ""));
    start = -1;
  };

  for (const token of tokenize(html)) {
    const opensBlock = (token.kind === "open" || token.kind === "void") && BLOCK_TAGS.has(token.name);
    if (stack.length === 0) {
      if (start >= 0 && inline && opensBlock) flush();
      if (start < 0) {
        if (token.kind === "text" && HTML_SPACE.test(html.slice(token.start, token.end))) continue;
        if (token.kind === "comment") {
          if (comments < 0) comments = token.start;
          commentsEnd = token.end;
          continue;
        }
        start = comments >= 0 ? comments : token.start;
        comments = -1;
        inline = !opensBlock;
      }
    }
    end = token.end;
    if (token.kind === "open") stack.push(token.name);
    else if (token.kind === "close") {
      const index = stack.lastIndexOf(token.name);
      if (index >= 0) stack.length = index;
    }
    if (stack.length === 0 && !inline) flush();
  }
  flush();

  if (comments >= 0) {
    const trailing = html.slice(comments, commentsEnd);
    if (blocks.length > 0) blocks[blocks.length - 1] += `\n${trailing}`;
    else blocks.push(trailing);
  }
  return blocks;
}

type Block = {
  html: string;
  words: number;
  weight: number;
  /** Must stay with the block after it: a heading, a paragraph introducing something, or an empty separator. */
  sticky: boolean;
};

// The first tag that is not a comment. Comments attach to the block after them, so `<!-- x --><h3>` is a heading.
function leadingTag(source: string): string {
  for (const token of tokenize(source)) {
    if (token.kind === "comment") continue;
    return token.kind === "open" || token.kind === "void" ? token.name : "";
  }
  return "";
}

function analyse(html: string): Block[] {
  return splitBlocks(html).map((source) => {
    const { text, words, media } = measure(source);
    const tag = leadingTag(source);
    const introduces = (tag === "p" || tag === "") && /[:\uff1a]$/.test(text.trimEnd());
    const weight = words + media * MEDIA_WEIGHT;
    return { html: source, words, weight, sticky: HEADING.test(tag) || introduces || weight === 0 };
  });
}

type Chunk = { html: string; words: number; weight: number };

const join = (parts: readonly Chunk[]): Chunk => ({
  html: parts.map((part) => part.html).join("\n"),
  words: parts.reduce((sum, part) => sum + part.words, 0),
  weight: parts.reduce((sum, part) => sum + part.weight, 0),
});

type ResolvedOptions = Required<Omit<ReadingOptions, "breatherEvery">> & Pick<ReadingOptions, "breatherEvery">;

function resolve(options: ReadingOptions | undefined): ResolvedOptions {
  const resolved = { ...READING_DEFAULTS, ...options };
  const { targetWords, maxWords, minTailWords, breatherEvery } = resolved;
  if (
    !(targetWords > 0) ||
    !(maxWords >= targetWords) ||
    !(minTailWords >= 0) ||
    (breatherEvery !== undefined && (!Number.isInteger(breatherEvery) || breatherEvery < 1))
  ) {
    throw new RangeError(
      "Reading options need targetWords > 0, maxWords >= targetWords, minTailWords >= 0 and an integer breatherEvery >= 1",
    );
  }
  return resolved;
}

function chunks(html: string, options: ResolvedOptions): Chunk[] {
  const { targetWords, maxWords, minTailWords } = options;

  // Units are the indivisible runs: sticky blocks plus the block they lead into.
  const units: Chunk[] = [];
  let pending: Block[] = [];
  for (const block of analyse(html)) {
    pending.push(block);
    if (!block.sticky) {
      units.push(join(pending));
      pending = [];
    }
  }
  if (pending.length > 0) units.push(join(pending));

  const total = units.reduce((sum, unit) => sum + unit.weight, 0);
  if (total <= targetWords * SINGLE_CARD_FACTOR) return units.length > 0 ? [join(units)] : [];

  const cards: Chunk[][] = [];
  let current: Chunk[] = [];
  let weight = 0;
  for (const unit of units) {
    const grown = weight + unit.weight;
    const overshoot = grown - targetWords;
    const fits = current.length === 0 || (grown <= maxWords && (overshoot <= 0 || overshoot < targetWords - weight));
    if (!fits) {
      cards.push(current);
      current = [];
      weight = 0;
    }
    current.push(unit);
    weight += unit.weight;
  }
  cards.push(current);

  // A runt joins its lighter neighbour, even if that pushes the neighbour past maxWords: a short card over
  // the stage reads worse than a long one.
  const merged = cards.map(join);
  while (merged.length > 1) {
    const runt = merged.findIndex((card) => card.weight < minTailWords);
    if (runt < 0) break;
    const before = merged[runt - 1];
    const after = merged[runt + 1];
    const into = after && (!before || after.weight < before.weight) ? runt : runt - 1;
    const left = must(merged[into], "merged card");
    const right = must(merged[into + 1], "merged card");
    merged.splice(into, 2, join([left, right]));
  }
  return merged;
}

/**
 * Groups a section's blocks into cards of about `targetWords` words without splitting a block. A heading stays
 * with the block that follows it, as does a paragraph ending in ":". Runts merge into a neighbour; a block
 * above `maxWords` stays whole. A section within 1.4x `targetWords` is one card; blank input yields no cards.
 */
export function chunkSection(html: string, options?: ReadingOptions): string[] {
  return chunks(html, resolve(options)).map((chunk) => chunk.html);
}

/**
 * Plans the flat sequence of cards and breathers for the sections of one page. Every section yields at least
 * one card, even an empty one, because the lead card carries the H2 and the anchor the contents link to.
 * Continuation cards derive their id from the section id (`-part-N`), bumped on a clash, so ids stay unique.
 * An empty (or whitespace-only) id or an id the page already owns is a programming error and throws, rather
 * than emitting `id=""` with a dead `href="#"` anchor or a duplicate page id.
 */
export function planReading(sections: readonly ReadingSection[], options?: ReadingOptions): ReadingItem[] {
  const resolved = resolve(options);
  const taken = new Set<string>();
  for (const { id } of sections) {
    if (!id.trim()) throw new RangeError("Section id must not be empty");
    if (Object.hasOwn(FIXED_SECTION_IDS, id)) throw new Error(`Section id "${id}" collides with a fixed page id`);
    if (taken.has(id)) throw new Error(`Duplicate section id "${id}"`);
    taken.add(id);
  }

  const cards: ReadingCard[] = [];
  sections.forEach((section, sectionIndex) => {
    const parts = chunks(section.html, resolved);
    if (parts.length === 0) parts.push({ html: "", words: 0, weight: 0 });
    parts.forEach((part, chunkIndex) => {
      let id = section.id;
      if (chunkIndex > 0) {
        id = `${section.id}-part-${chunkIndex + 1}`;
        for (let bump = 2; taken.has(id); bump++) id = `${section.id}-part-${chunkIndex + 1}-${bump}`;
        taken.add(id);
      }
      cards.push({
        kind: "card",
        sectionIndex,
        chunkIndex,
        chunkCount: parts.length,
        lead: chunkIndex === 0,
        id,
        title: section.title,
        html: part.html,
        words: part.words,
      });
    });
  });

  const every = resolved.breatherEvery ?? breatherCadence(cards.length);
  const items: ReadingItem[] = [];
  cards.forEach((card, index) => {
    items.push(card);
    const last = index === cards.length - 1;
    if (!last && (index + 1) % every === 0) items.push({ kind: "breather", afterCard: index });
  });
  return items;
}
