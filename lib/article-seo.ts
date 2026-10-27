import type { Metadata } from "next";
import type { Post } from "@/lib/blog";
import { site } from "@/lib/content";
import type { NewsItem } from "@/lib/news";
import type { ProductCaseStudy } from "@/lib/product-case-studies";
import { CASE_STUDY_SECTION, caseStudyStamp, pageMetadata, postSection } from "@/lib/seo";

// Metadata for the three article types, built once so each page only names its content.

export function newsMetadata(item: NewsItem): Metadata {
  return pageMetadata({
    title: item.seoTitle,
    description: item.seoDescription,
    path: `/news/${item.slug}`,
    type: "article",
    published: item.published,
    modified: item.modified,
    authors: [item.author],
    tags: [item.category, ...item.tags],
    section: item.category,
  });
}

export function postMetadata(post: Post): Metadata {
  return pageMetadata({
    title: post.seoTitle,
    description: post.seoDescription,
    path: `/blog/${post.slug}`,
    type: "article",
    published: post.published,
    modified: post.modified,
    authors: [post.author],
    tags: post.tags,
    section: postSection(post.tags),
  });
}

// A case study also offers its PDF as an alternate representation of the page.
export function caseStudyMetadata(study: ProductCaseStudy): Metadata {
  const base = pageMetadata({
    title: study.seoTitle,
    description: study.seoDescription,
    path: `/case-studies/${study.slug}`,
    type: "article",
    published: study.publishedOn && caseStudyStamp(study.publishedOn),
    modified: caseStudyStamp(study.modified),
    authors: [site.brand],
    tags: study.tags,
    section: CASE_STUDY_SECTION,
  });
  return {
    ...base,
    alternates: {
      ...base.alternates,
      types: { ...base.alternates?.types, "application/pdf": new URL(`/api/case-studies/${study.slug}/pdf`, site.url).toString() },
    },
  };
}
