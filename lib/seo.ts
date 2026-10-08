import type { Metadata } from "next";
import { site } from "@/lib/content";

const SUFFIX = ` — ${site.brand}`;
const MAX_TITLE = 62;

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
  feed?: string;
};

export function fullTitle(title: string, absolute = false) {
  return absolute || title.length + SUFFIX.length > MAX_TITLE ? title : `${title}${SUFFIX}`;
}

export const ROBOTS = { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 } as const;

export function pageMetadata({ title, description, path, type = "website", absolute, noindex, published, modified, authors, tags, feed = "/blog/rss.xml" }: PageSeo): Metadata {
  const social = title;
  const canonical = new URL(path, site.url).toString();
  return {
    title: fullTitle(title, absolute) === title ? { absolute: title } : title,
    description,
    alternates: { canonical, types: { "application/rss+xml": feed } },
    ...(authors?.length ? { authors: authors.map((name) => (name === site.founder.name ? { name, url: "/about#founder" } : { name })) } : {}),
    ...(tags?.length ? { keywords: tags } : {}),
    robots: noindex ? { index: false, follow: true } : ROBOTS,
    openGraph: {
      type,
      url: canonical,
      siteName: site.brand,
      locale: "en_AU",
      title: social,
      description,
      ...(type === "article" ? { publishedTime: published, modifiedTime: modified ?? published, authors, tags } : {}),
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
