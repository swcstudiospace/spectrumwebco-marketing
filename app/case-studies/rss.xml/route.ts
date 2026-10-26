import { site } from "@/lib/content";
import { escapeXml, latest, rssResponse, sectionsHtml } from "@/lib/feed";
import { getProductCaseStudies } from "@/lib/product-case-studies";

export const dynamic = "force-static";

export function GET() {
  const studies = getProductCaseStudies();
  return rssResponse(
    {
      title: `${site.brand} — Product case studies`,
      path: "/case-studies",
      selfPath: "/case-studies/rss.xml",
      description: "Use cases for Spectrum Web Co products and desks, each with a downloadable PDF.",
      lastBuild: latest(studies.map((study) => study.modified)),
    },
    studies.map((study) => ({
      title: study.title,
      path: `/case-studies/${study.slug}`,
      // A study without a recorded first-publication date falls back to its last edit so the item still has a pubDate.
      published: study.publishedOn ?? study.modified,
      description: study.summary,
      creator: site.brand,
      categories: study.tags,
      html: `<p>${escapeXml(study.summary)}</p>${sectionsHtml(study.sections)}`,
    })),
  );
}
