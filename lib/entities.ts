import { site, tools } from "@/lib/content";

// Spectrum Web Co's own tools, found in an article's rendered HTML so its structured data can say which
// of them it mentions. A mention is a claim about our product, so a false positive is worse than a miss:
//
//   1. A link to the tool's own page (`/tools/<slug>`, relative or on this site) always counts. The author
//      pointed at our tool.
//   2. Elsewhere the full product name must appear, case-sensitively and on word boundaries, in a passage
//      that says it is ours ("our", "we", "Spectrum Web Co"). This keeps "Kimi's Agent Swarm" (a different
//      product with the same name) and the ordinary noun "Realm" out.
//   3. Text inside a link to another site and inside code is ignored: a link attributes the name to its
//      target, and a command or repository name is not prose.
//   4. Short forms ("Swarm", "Substrate") never count on their own: they are everyday nouns, and a story
//      that really means the tool names it in full or links it, which rules 1 and 2 already catch.
//
// Lower-case spellings never match, so "a shared substrate" and "the realm of" are not mentions.

export type ToolEntity = { slug: string; name: string };

export const TOOL_ENTITIES: readonly ToolEntity[] = tools.items.map(({ slug, name }) => ({ slug, name }));

export const toolPath = ({ slug }: ToolEntity) => `/tools/${slug}`;

export type ArticleText = { intro?: string; sections: readonly { html: string }[] };

const OWNERSHIP = /\b(?:our|ours|we|we['’](?:ve|re|ll|d)|Spectrum Web Co)\b/i;
const BLOCK_END = /<\/(?:p|li|tr|h[1-6]|blockquote|div|ul|ol|table)>|<br\s*\/?>/i;
const ANCHOR = /<a\s[^>]*?href=["']([^"']*)["'][^>]*>([\s\S]*?)<\/a>/gi;
const OWN_HOST = new URL(site.url).hostname.replace(/^www\./, "");

// The tool slug a link points at, or null when it points anywhere else.
function ownToolSlug(href: string): string | null {
  try {
    const url = new URL(href, site.url);
    if (url.hostname.replace(/^www\./, "") !== OWN_HOST) return null;
    return /^\/tools\/([^/]+)\/?$/.exec(url.pathname)?.[1] ?? null;
  } catch {
    return null;
  }
}

function namedIn(text: string, name: string): boolean {
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(?<![\\w-])${escaped}(?![\\w-])`).test(text);
}

// Tools mentioned in the article, in the registry's order so the result never depends on text order.
export function findToolMentions(article: ArticleText, entities: readonly ToolEntity[] = TOOL_ENTITIES): ToolEntity[] {
  const html = [article.intro ?? "", ...article.sections.map((s) => s.html)].join("\n").replace(/<(pre|code)\b[^>]*>[\s\S]*?<\/\1>/gi, "");
  const linked = new Set<string>();
  const prose: string[] = [];

  for (const block of html.split(BLOCK_END)) {
    const text = block
      .replace(ANCHOR, (_, href: string, label: string) => {
        const slug = ownToolSlug(href);
        if (slug) linked.add(slug);
        return slug ? label : " ";
      })
      .replace(/<[^>]+>/g, "");
    if (OWNERSHIP.test(text)) prose.push(text);
  }

  const owned = prose.join("\n");
  return entities.filter((entity) => linked.has(entity.slug) || namedIn(owned, entity.name));
}
