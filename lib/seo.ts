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
};

export function fullTitle(title: string, absolute = false) {
  return absolute || title.length + SUFFIX.length > MAX_TITLE ? title : `${title}${SUFFIX}`;
}

export function pageMetadata({ title, description, path, type = "website", absolute, noindex, published, modified, authors, tags }: PageSeo): Metadata {
  const social = title;
  const canonical = new URL(path, site.url).toString();
  return {
    title: fullTitle(title, absolute) === title ? { absolute: title } : title,
    description,
    alternates: { canonical, types: { "application/rss+xml": "/blog/rss.xml" } },
    ...(authors?.length ? { authors: authors.map((name) => (name === site.founder.name ? { name, url: "/about#founder" } : { name })) } : {}),
    ...(tags?.length ? { keywords: tags } : {}),
    robots: noindex ? { index: false, follow: true } : undefined,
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
