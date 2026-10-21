import Link from "next/link";
import { ButtonLink } from "@/components/ButtonLink";
import { CaseStudyCard } from "@/components/CaseStudyCard";
import { FlatPage } from "@/components/FlatPage";
import { JsonLd } from "@/components/JsonLd";
import { PdfDownloadLink } from "@/components/PdfDownloadLink";
import { Chapter, IntroChapter } from "@/components/Spine";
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
    <FlatPage label="Case Studies">
      <JsonLd data={caseStudiesIndexSchema(studies)} />

      <IntroChapter scene="hero" chapter="Case Studies" eyebrow="Product use cases" title="Case Studies" cue={false}>
        <p className="lede lede--wide" data-hero-item>
          {intro}
        </p>
        {count > 0 ? (
          <p className="body-copy">
            {count} {count === 1 ? "product case study" : "product case studies"}
          </p>
        ) : null}
      </IntroChapter>

      <Chapter scene="catalogue" chapter="Catalogue" wide>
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
      </Chapter>

      <Chapter scene="contact" chapter="Talk to Spectrum Web Co" wide>
        <p className="body-copy" data-reveal>
          This is a product use case. No customer is named and no outcome figures are shown.
        </p>
        <div className="actions" data-reveal>
          <ButtonLink href="/contact">Talk to Spectrum Web Co</ButtonLink>
        </div>
      </Chapter>
    </FlatPage>
  );
}
