import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { ButtonLink } from "@/components/ButtonLink";
import { JsonLd } from "@/components/JsonLd";
import { CaseStudyCard } from "@/components/CaseStudyCard";
import { ListingGrid } from "@/components/listing/ListingGrid";
import { PdfDownloadLink } from "@/components/PdfDownloadLink";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { Chapter, IntroChapter, SpinePage } from "@/components/Spine";
import { caseStudiesCopy } from "@/lib/content";
import { getProductCaseStudies } from "@/lib/product-case-studies";
import { pageSlice, parsePage } from "@/lib/listing-pages";
import { isDark } from "@/lib/rigs/states";
import { catalogueWindowScene } from "@/lib/rigs/states/catalogue";
import { caseStudiesIndexSchema } from "@/lib/schema";
import { pageMetadata, sectionTrail, trailItems } from "@/lib/seo";
import "../../catalogue.css";

const { title, description, intro, disclaimer } = caseStudiesCopy;

export function generateStaticParams() {
  const { pages } = pageSlice(getProductCaseStudies(), 1);
  return Array.from({ length: pages - 1 }, (_, k) => ({ n: String(k + 2) }));
}

export async function generateMetadata(props: PageProps<"/case-studies/page/[n]">): Promise<Metadata> {
  const { n } = await props.params;
  const page = parsePage(n, pageSlice(getProductCaseStudies(), 1).pages);
  if (page < 2 || String(page) !== n) return {};
  return pageMetadata({ title: `${title} — page ${page}`, description, path: `/case-studies/page/${page}` });
}

export default async function CaseStudiesListingPage(props: PageProps<"/case-studies/page/[n]">) {
  const { n } = await props.params;
  const studies = getProductCaseStudies();
  if (n === "1") permanentRedirect("/case-studies");
  const page = parsePage(n, pageSlice(studies, 1).pages);
  if (page < 2 || String(page) !== n) notFound();
  const { items, pages } = pageSlice(studies, page);
  const labels = studies.map((study, k) => ({ key: `study-${k}`, text: study.product }));

  return (
    <SpinePage rig="catalogue" mode="Case Study Catalogue" labels={labels} label="Spectrum Web Co case studies">
      <JsonLd data={caseStudiesIndexSchema(studies, `/case-studies/page/${page}`)} />
      <IntroChapter scene="hero" chapter={title} eyebrow="Product use cases" title={`${title} — page ${page}`}>
        <p className="lede lede--wide" data-hero-item>
          {intro}
        </p>
        <Breadcrumbs items={trailItems(sectionTrail("caseStudies"))} />
      </IntroChapter>

      <Chapter scene={catalogueWindowScene(0)} chapter="Catalogue" wide>
        <ListingGrid
          basePath="/case-studies"
          page={page}
          pages={pages}
          cards={items.map((study) => (
            <div key={study.slug} className="case-study-entry">
              <CaseStudyCard study={study} />
              <PdfDownloadLink slug={study.slug} className="text-link case-study-entry__pdf">
                Download the {study.product} PDF
              </PdfDownloadLink>
            </div>
          ))}
        />
        <p className="body-copy" data-reveal>
          {disclaimer}
        </p>
      </Chapter>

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
