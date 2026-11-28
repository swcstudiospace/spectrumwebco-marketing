// Search-result copy derived from a story's own headline and summary, so a story without explicit
// `seo_title` / `seo_description` still gets a title and snippet that fit a results page. Pure and
// deterministic: the visible headline and lede are never changed, only what search engines display.

export const SEO_TITLE_MAX = 60;
export const SEO_DESCRIPTION_MIN = 120;
export const SEO_DESCRIPTION_MAX = 160;

// A clause cut shorter than this reads as a fragment, so the next boundary down is tried instead.
const TITLE_CLAUSE_MIN = 28;

// Where a long headline can end without breaking a thought. Tried from the longest fit downwards.
const CLAUSE_BREAKS = [" — ", " – ", " - ", ": ", "; ", ", ", " and ", " but ", " as ", " while ", " after ", " amid ", " with "];

// A title that ends on one of these reads as cut off.
const DANGLING =
  /^(?:a|an|the|this|that|these|those|which|who|of|to|in|on|for|with|by|at|from|as|and|or|but|than|into|over|via|vs|per|its|their|our|is|are|was|be|can|will|not|same|more|most|new|first|every|each|all)$/i;

const squash = (text: string) => text.trim().replace(/\s+/g, " ");

const trimTail = (text: string) => text.replace(/[\s,;:\-–—]+$/, "");

// A cut inside a bracket or quotation would leave it open.
function balanced(text: string): boolean {
  const count = (char: string) => text.split(char).length - 1;
  return count("(") === count(")") && count('"') % 2 === 0 && count("“") === count("”");
}

// An empty candidate (all separators) is never a title.
const clean = (text: string) => text !== "" && balanced(text) && !DANGLING.test(text.split(" ").pop() ?? "");

// A cut straight through the text, for input with no usable word break. The ellipsis shows it is cut,
// and a surrogate pair is never split, so the result is at most `max` UTF-16 units.
function hardCut(text: string, max: number): string {
  return `${text.slice(0, max - 1).replace(/[\uD800-\uDBFF]$/, "").trimEnd()}…`;
}

// At most SEO_TITLE_MAX characters for any input. The last clause that fits wins, then the last whole
// words; a headline with no break that leaves a sensible title is cut through.
export function deriveSeoTitle(headline: string): string {
  const text = squash(headline);
  if (text.length <= SEO_TITLE_MAX && (clean(text) || text === "")) return text;

  for (let end = SEO_TITLE_MAX; end >= TITLE_CLAUSE_MIN; end--) {
    if (!CLAUSE_BREAKS.some((sep) => text.startsWith(sep, end))) continue;
    const clause = trimTail(text.slice(0, end));
    if (clause.length >= TITLE_CLAUSE_MIN && clean(clause)) return clause;
  }

  // Only the first 61 characters can matter, so a headline of any length costs the same.
  const words = text.slice(0, SEO_TITLE_MAX + 1).split(" ");
  while (words.length > 1 && (words.join(" ").length > SEO_TITLE_MAX || !clean(trimTail(words.join(" "))))) words.pop();
  const title = trimTail(words.join(" "));
  const fragment = words.length === 1 && (title.length < TITLE_CLAUSE_MIN || title.length > SEO_TITLE_MAX || !clean(title));
  return fragment ? hardCut(text, SEO_TITLE_MAX) : title;
}

// Abbreviations that end in a full stop without ending the sentence. A lone capital covers "U.S." and initials.
const ABBREVIATION = /(?:\b(?:[A-Z]|Mr|Mrs|Ms|Dr|Inc|Ltd|Corp|Co|vs|St|No)\.)$/;

function sentences(text: string): string[] {
  const parts: string[] = [];
  let start = 0;
  for (const match of text.matchAll(/[.!?]["”’)]*\s+(?=["“(]?[A-Z0-9$])/g)) {
    const end = match.index + match[0].trimEnd().length;
    if (ABBREVIATION.test(text.slice(start, end))) continue;
    parts.push(text.slice(start, end));
    start = match.index + match[0].length;
  }
  parts.push(text.slice(start));
  return parts.filter(Boolean);
}

// Ends at a word boundary when one leaves a snippet of at least SEO_DESCRIPTION_MIN, otherwise cuts through.
function ellipsize(text: string, max: number): string {
  let end = max - 1;
  if (!/\s/.test(text[end] ?? " ")) end = text.lastIndexOf(" ", end);
  const cut = `${trimTail(text.slice(0, Math.max(end, 0)))}…`;
  return cut.length >= SEO_DESCRIPTION_MIN ? cut : hardCut(text, max);
}

// Whole sentences of the summary that fit in 160 characters. When they fall short of 120 (or the
// first sentence alone is too long) the summary is cut at a word boundary and ends with an ellipsis.
// A summary under 120 characters is returned whole: there is nothing more to say truthfully. Any
// longer summary yields 120 to 160 characters.
export function deriveSeoDescription(summary: string): string {
  const text = squash(summary);
  if (text.length <= SEO_DESCRIPTION_MAX) return text;

  let fitted = "";
  for (const sentence of sentences(text)) {
    const next = fitted ? `${fitted} ${sentence}` : sentence;
    if (next.length > SEO_DESCRIPTION_MAX) break;
    fitted = next;
  }
  return fitted.length >= SEO_DESCRIPTION_MIN ? fitted : ellipsize(text, SEO_DESCRIPTION_MAX);
}

export const seoTitleIssue = (title: string): string | null =>
  !title.trim() ? "must be a non-empty string" : title.length > SEO_TITLE_MAX ? `must be at most ${SEO_TITLE_MAX} characters` : null;

export const seoDescriptionIssue = (description: string): string | null =>
  description.length < SEO_DESCRIPTION_MIN || description.length > SEO_DESCRIPTION_MAX
    ? `must be ${SEO_DESCRIPTION_MIN}-${SEO_DESCRIPTION_MAX} characters`
    : null;


// Derivation promises its bounds; loaders enforce them so a regression fails the build, not a page.
// A summary too short to fill a snippet is returned whole, so only the ceiling applies to it.
function derivedDescriptionIssue(summary: string, description: string): string | null {
  if (squash(summary).length >= SEO_DESCRIPTION_MIN) return seoDescriptionIssue(description);
  return description.length > SEO_DESCRIPTION_MAX ? `must be at most ${SEO_DESCRIPTION_MAX} characters` : null;
}

export function deriveValidSeoTitle(headline: string, fail: (rule: string) => Error): string {
  const title = deriveSeoTitle(headline);
  const issue = seoTitleIssue(title);
  if (issue) throw fail(issue);
  return title;
}

export function deriveValidSeoDescription(summary: string, fail: (rule: string) => Error): string {
  const description = deriveSeoDescription(summary);
  const issue = derivedDescriptionIssue(summary, description);
  if (issue) throw fail(issue);
  return description;
}

// One rule for every loader: an explicit seo_title / seo_description must fit a results page; without one the headline
// and summary are cut to fit, and the cut is checked against the same bounds. `fail` names the owner of the field.
export function resolveSeoFields(
  data: Readonly<Record<string, unknown>>,
  headline: string,
  summary: string,
  fail: (field: string, rule: string) => Error,
): { seoTitle: string; seoDescription: string } {
  const seoTitle = typeof data.seo_title === "string" ? data.seo_title.trim() : "";
  const seoDescription = typeof data.seo_description === "string" ? data.seo_description.trim() : "";
  const titleIssue = seoTitle && seoTitleIssue(seoTitle);
  if (titleIssue) throw fail("seo_title", titleIssue);
  const descriptionIssue = seoDescription && seoDescriptionIssue(seoDescription);
  if (descriptionIssue) throw fail("seo_description", descriptionIssue);
  return {
    seoTitle: seoTitle || deriveValidSeoTitle(headline, (rule) => fail("derived seo_title", rule)),
    seoDescription: seoDescription || deriveValidSeoDescription(summary, (rule) => fail("derived seo_description", rule)),
  };
}
