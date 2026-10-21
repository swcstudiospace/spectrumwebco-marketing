import Link from "next/link";
import { CaseStudyCard } from "@/components/CaseStudyCard";
import { JsonLd } from "@/components/JsonLd";
import { PdfDownloadLink } from "@/components/PdfDownloadLink";
import { getProductCaseStudies } from "@/lib/product-case-studies";
import { caseStudiesIndexSchema } from "@/lib/schema";
import { pageMetadata } from "@/lib/seo";

const title = "Product case studies";
const description =
  "Product case studies for OpenFlow, Purple Team, Autonogrammer, OmpOS and Business Automation Suites. Downloadable PDFs for client sharing. No customer is named and no outcome figures are shown.";
const intro =
  "How Spectrum Web Co products are built to work inside a team's operations. Each page has a downloadable PDF you can share with clients. This is a product use case. No customer is named and no outcome figures are shown.";

export const metadata = pageMetadata({ title, description, path: "/case-studies" });

export default function CaseStudiesPage() {
  const studies = getProductCaseStudies();
  const count = studies.length;

  return (
    <main id="main" className="page-spine">
      <JsonLd data={caseStudiesIndexSchema(studies)} />

      <article className="chapter chapter--wide">
        <div className="chapter__inner">
          <p className="eyebrow">Product use cases</p>
          <h1 className="hero__title">{title}</h1>
          <p className="lede lede--wide">{intro}</p>
          {count > 0 ? (
            <p className="body-copy">
              {count} {count === 1 ? "product case study" : "product case studies"}
            </p>
          ) : null}
        </div>
      </article>

      <article className="chapter chapter--wide">
        <div className="chapter__inner">
          {count ? (
            <div className="post-list">
              {studies.map((study) => (
                <div key={study.slug} className="case-study-entry">
                  <CaseStudyCard study={study} />
                  <PdfDownloadLink slug={study.slug} className="text-link case-study-entry__pdf">
                    Download the {study.product} PDF
                  </PdfDownloadLink>
                </div>
              ))}
            </div>
          ) : (
            <p className="body-copy">
              No product case studies are published yet. <Link href="/contact" className="text-link">Contact us</Link>.
            </p>
          )}
        </div>
      </article>
    </main>
  );
}
