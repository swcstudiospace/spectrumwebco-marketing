import { site, type Faq } from "@/lib/content";
import type { CaseStudySource } from "@/lib/product-case-studies";

// Shared by every crawler endpoint (sitemaps, RSS, llms.txt) so URL building and XML escaping live in one place.
export const absUrl = (path: string) => new URL(path, site.url).toString();

export const escapeXml = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");

// URL.toString() leaves "&" and "'" alone, so a slug containing either would break the document it is placed in.
export const xmlUrl = (path: string) => escapeXml(absUrl(path));

// An unparseable stamp must stop the render rather than ship as "Invalid Date" in a feed.
function utcDate(stamp: string, owner: string) {
  const date = new Date(stamp);
  if (Number.isNaN(date.getTime())) throw new Error(`${owner}: ${JSON.stringify(stamp)} is not a valid date`);
  return date.toUTCString();
}

// The largest timestamp of a set, or null when the set is empty; ISO strings sort lexicographically.
export const latest = (stamps: readonly string[]) => stamps.reduce<string | null>((max, stamp) => (max === null || stamp > max ? stamp : max), null);

// Section titles are plain text from markdown headings, so they are escaped before becoming markup.
export const sectionsHtml = (sections: readonly { title: string; html: string }[]) =>
  sections.map((section) => `<h2>${escapeXml(section.title)}</h2>${section.html}`).join("");

// A source anyone can open is cited by its link; a private path has no url, so only its title and path are shown.
export const sourceMarkdown = (source: CaseStudySource) => (source.url ? `[${source.title}](${source.url}) (${source.path})` : `${source.title} (${source.path})`);

const sourceHtml = (source: CaseStudySource) =>
  `<li>${source.url ? `<a href="${escapeXml(source.url)}">${escapeXml(source.title)}</a>` : escapeXml(source.title)} <span>${escapeXml(source.path)}</span></li>`;

// The whole article the page shows: lead, body sections, then the FAQ and sources that live in front matter.
export const articleHtml = (article: { lead: string; sections: readonly { title: string; html: string }[]; faq: readonly Faq[]; sources?: readonly CaseStudySource[] }) =>
  [
    article.lead,
    sectionsHtml(article.sections),
    article.faq.length ? `<h2>Frequently asked questions</h2>${article.faq.map((item) => `<h3>${escapeXml(item.q)}</h3><p>${escapeXml(item.a)}</p>`).join("")}` : "",
    article.sources?.length ? `<h2>Sources</h2><ul>${article.sources.map(sourceHtml).join("")}</ul>` : "",
  ].join("");

// A CDATA section ends at the first "]]>", so a literal one inside the payload is split across two sections.
const cdata = (html: string) => `<![CDATA[${html.replace(/]]>/g, "]]]]><![CDATA[>")}]]>`;

// Feed readers resolve relative links against the feed URL, not the page, so site-relative links are made absolute.
// Covers both quote styles and every srcset candidate; a protocol-relative "//host" is already absolute.
const absolutizeHtml = (html: string) => {
  const origin = absUrl("/");
  return html
    .replace(/(?<=\s)(href|src)=(["'])\/(?!\/)/gi, `$1=$2${origin}`)
    .replace(/(?<=\s)srcset=(["'])([^"']*)\1/gi, (_match, quote: string, candidates: string) => {
      const absolute = candidates.replace(/(^|,)(\s*)\/(?!\/)/g, (_candidate, lead: string, space: string) => `${lead}${space}${origin}`);
      return `srcset=${quote}${absolute}${quote}`;
    });
};

export type RssItem = {
  title: string;
  path: string;
  published: string;
  description: string;
  creator: string;
  categories?: readonly string[];
  // Full text for short feeds; omitted where a summary and a link are enough.
  html?: string;
  // Raw, already-escaped XML appended to the item (e.g. media:content).
  extra?: string;
};

export type RssChannel = {
  title: string;
  path: string;
  selfPath: string;
  description: string;
  lastBuild: string | null;
  // Raw, already-escaped XML appended after the channel metadata (e.g. an image).
  extra?: string;
  namespaces?: Readonly<Record<string, string>>;
};

function renderItem(item: RssItem) {
  const link = xmlUrl(item.path);
  const categories = (item.categories ?? []).map((tag) => `<category>${escapeXml(tag)}</category>`).join("");
  const content = item.html ? `<content:encoded>${cdata(absolutizeHtml(item.html))}</content:encoded>` : "";
  return `<item><title>${escapeXml(item.title)}</title><link>${link}</link><guid isPermaLink="true">${link}</guid><pubDate>${utcDate(item.published, item.path)}</pubDate><dc:creator>${escapeXml(item.creator)}</dc:creator><description>${escapeXml(item.description)}</description>${content}${categories}${item.extra ?? ""}</item>`;
}

export function rssResponse(channel: RssChannel, items: readonly RssItem[]) {
  const namespaces = {
    atom: "http://www.w3.org/2005/Atom",
    dc: "http://purl.org/dc/elements/1.1/",
    content: "http://purl.org/rss/1.0/modules/content/",
    ...channel.namespaces,
  };
  const declarations = Object.entries(namespaces)
    .map(([prefix, uri]) => ` xmlns:${prefix}="${uri}"`)
    .join("");
  const build = channel.lastBuild ? `<lastBuildDate>${utcDate(channel.lastBuild, channel.path)}</lastBuildDate>` : "";
  const xml = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"${declarations}><channel><title>${escapeXml(channel.title)}</title><link>${xmlUrl(channel.path)}</link><description>${escapeXml(channel.description)}</description><language>en-au</language>${build}${channel.extra ?? ""}<atom:link href="${xmlUrl(channel.selfPath)}" rel="self" type="application/rss+xml"/>${items.map(renderItem).join("")}</channel></rss>`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
