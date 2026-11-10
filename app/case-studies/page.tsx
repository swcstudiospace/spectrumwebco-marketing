import { Fragment } from "react";
import Link from "next/link";
import { ButtonLink } from "@/components/ButtonLink";
import { CaseStudyCard } from "@/components/CaseStudyCard";
import { JsonLd } from "@/components/JsonLd";
import { PdfDownloadLink } from "@/components/PdfDownloadLink";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { Breather, Chapter, IntroChapter, SpinePage } from "@/components/Spine";
import { getProductCaseStudies } from "@/lib/product-case-studies";
import { breatherGroups } from "@/lib/listing-breathers";
import { isDark } from "@/lib/rigs/states";
import { catalogueWindowScene } from "@/lib/rigs/states/catalogue";
import { caseStudiesIndexSchema } from "@/lib/schema";
import { pageMetadata, sectionTrail, trailItems } from "@/lib/seo";
import "./catalogue.css";

const title = "Product case studies";
const description =
  "Use cases for Spectrum Web Co products and desks, each with a downloadable PDF. Desk studies are commissioned by Omega Labs. No outcome figures are shown.";
const intro =
  "How Spectrum Web Co products and desks are built to work inside a team's operations. Each page has a downloadable PDF you can share with clients.";
const disclaimer =
  "The desk studies are commissioned by Omega Labs. The other studies name no customer. No outcome figures are shown in any study.";

export const metadata = pageMetadata({ title, description, path: "/case-studies" });

export default function CaseStudiesPage() {
  const studies = getProductCaseStudies();
  const count = studies.length;
  const labels = studies.map((study, n) => ({ key: `study-${n}`, text: study.product }));

  // A breather follows every third study, never the last, so the stage shows alone between the groups of cards.
  const groups = breatherGroups(studies);

  return (
    <SpinePage rig="catalogue" mode="Case Study Catalogue" labels={labels} label="Spectrum Web Co case studies">
      <JsonLd data={caseStudiesIndexSchema(studies)} />

      <IntroChapter scene="hero" chapter={title} eyebrow="Product use cases" title={title}>
        <p className="lede lede--wide" data-hero-item>
          {intro}
        </p>
        {count > 0 ? (
          <p className="body-copy">
            {count} {count === 1 ? "product case study" : "product case studies"}
          </p>
        ) : null}
        <Breadcrumbs items={trailItems(sectionTrail("caseStudies"))} />
      </IntroChapter>

      {count ? (
        groups.map((group, g) => (
          <Fragment key={group.map((study) => study.slug).join("|")}>
            <Chapter scene={catalogueWindowScene(2 * g)} chapter="Catalogue" wide>
              <div className="post-list">
                {group.map((study) => (
                  <div key={study.slug} className="case-study-entry">
                    <CaseStudyCard study={study} />
                    <PdfDownloadLink slug={study.slug} className="text-link case-study-entry__pdf">
                      Download the {study.product} PDF
                    </PdfDownloadLink>
                  </div>
                ))}
              </div>
              {g === groups.length - 1 ? (
                <p className="body-copy" data-reveal>
                  {disclaimer}
                </p>
              ) : null}
            </Chapter>
            {g < groups.length - 1 ? <Breather scene={catalogueWindowScene(2 * g + 1)} /> : null}
          </Fragment>
        ))
      ) : (
        <Chapter scene="catalogue" chapter="Catalogue" wide>
          <p className="body-copy">
            No product case studies are published yet. <Link href="/contact" className="text-link">Contact us</Link>.
          </p>
          <p className="body-copy" data-reveal>
            {disclaimer}
          </p>
        </Chapter>
      )}

      <Chapter scene="contact" chapter="Talk to Spectrum Web Co" wide dark={isDark("catalogue", "contact")}>
        <p className="body-copy" data-reveal>
          Want to talk about a build like these for your team? Get in touch.
        </p>
        <div className="actions" data-reveal>
          <ButtonLink href="/contact">Talk to Spectrum Web Co</ButtonLink>
        </div>
      </Chapter>
    </SpinePage>
  );
}
