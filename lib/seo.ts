import type { Metadata } from "next";
import { site } from "@/lib/content";

const SUFFIX = ` — ${site.brand}`;
const MAX_TITLE = 62;

export type Crumb = { name: string; path: string };

// The one source of every breadcrumb trail. The visible <Breadcrumbs> and the BreadcrumbList JSON-LD
// are both built from these, so what a reader sees and what a crawler is told cannot drift apart.
export const HOME: Crumb = { name: "Home", path: "/" };

const SECTIONS = {
  news: { name: "News", path: "/news" },
  blog: { name: "Blog", path: "/blog" },
  caseStudies: { name: "Product case studies", path: "/case-studies" },
} as const satisfies Record<string, Crumb>;

export type Section = keyof typeof SECTIONS;

// Trail below Home for a section index page.
export const sectionTrail = (section: Section): Crumb[] => [SECTIONS[section]];

// Trail below Home for one article in a section.
export const articleTrail = (section: Section, title: string, slug: string): Crumb[] => [
  SECTIONS[section],
  { name: title, path: `${SECTIONS[section].path}/${slug}` },
];

// The full trail as the visible breadcrumb renders it; the last item is the current page.
export const trailItems = (trail: readonly Crumb[]) => [HOME, ...trail].map(({ name, path }) => ({ name, href: path }));

export const CASE_STUDY_SECTION = "Case study";

// A case study carries a date, not a time; structured data and Open Graph tags state it as midnight UTC like news and blog do.
export const caseStudyStamp = (date: string) => `${date}T00:00:00Z`;

// A post has no category, so its first tag is the nearest thing to a section.
export const postSection = (tags: readonly string[]) => tags[0] ?? "Blog";

type PageSeo = {
  title: string;
  description: string;
  path: string;
  type?: "website" | "article";
  absolute?: boolean;
  noindex?: boolean;
  published?: string;
  modified?: string;
  authors?: string[];
  tags?: string[];
  section?: string;
};

export function fullTitle(title: string, absolute = false) {
  return absolute || title.length + SUFFIX.length > MAX_TITLE ? title : `${title}${SUFFIX}`;
}

export const ROBOTS = { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 } as const;

const DEFAULT_FEED = "/blog/rss.xml";

// A section's pages advertise that section's feed; every other page keeps the site-wide default.
function feedFor(path: string): string {
  for (const { path: root } of Object.values(SECTIONS)) {
    if (path === root || path.startsWith(`${root}/`)) return `${root}/rss.xml`;
  }
  return DEFAULT_FEED;
}

// Open Graph wants an author's profile URL; a name with no profile page stays a name.
function authorProfile(name: string): string {
  if (name === site.founder.name) return new URL("/about#founder", site.url).toString();
  return name === site.brand ? new URL("/", site.url).toString() : name;
}

export function pageMetadata({ title, description, path, type = "website", absolute, noindex, published, modified, authors, tags, section }: PageSeo): Metadata {
  const social = title;
  const canonical = new URL(path, site.url).toString();
  return {
    title: fullTitle(title, absolute) === title ? { absolute: title } : title,
    description,
    alternates: { canonical, types: { "application/rss+xml": feedFor(path) } },
    ...(authors?.length ? { authors: authors.map((name) => (name === site.founder.name ? { name, url: "/about#founder" } : name === site.brand ? { name, url: "/" } : { name })) } : {}),
    ...(tags?.length ? { keywords: tags } : {}),
    robots: noindex ? { index: false, follow: true } : ROBOTS,
    openGraph: {
      type,
      url: canonical,
      siteName: site.brand,
      locale: "en_AU",
      title: social,
      description,
      ...(type === "article"
        ? { publishedTime: published, modifiedTime: modified ?? published, authors: authors?.map(authorProfile), tags, section }
        : {}),
    },
    twitter: {
      card: "summary_large_image",
      site: site.social.x.handle,
      creator: site.social.x.handle,
      title: social,
      description,
    },
  };
}
