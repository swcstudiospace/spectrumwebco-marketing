import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { CaseStudyCard } from "@/components/CaseStudyCard";
import { FaqList } from "@/components/FaqList";
import { JsonLd } from "@/components/JsonLd";
import { PdfDownloadLink } from "@/components/PdfDownloadLink";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { RelatedLinks } from "@/components/seo/RelatedLinks";
import { Breather, Chapter, IntroChapter, SpinePage } from "@/components/Spine";
import { caseStudyMetadata } from "@/lib/article-seo";
import { caseStudyVariant, OMEGA_COMMISSIONED_SLUGS } from "@/lib/case-study-engine";
import { planReading } from "@/lib/case-study-reading";
import { bayLabels, beatScene, CASESTUDY_SCENES } from "@/lib/case-study-stage";
import { site } from "@/lib/content";
import { findToolMentions, toolPath } from "@/lib/entities";
import { getProductCaseStudies, getProductCaseStudy } from "@/lib/product-case-studies";
import { relatedStudies } from "@/lib/related";
import { caseStudySchema } from "@/lib/schema";
import { articleTrail, trailItems } from "@/lib/seo";
import "../case-studies.css";

export const dynamicParams = false;

// The FAQ renders once, from the frontmatter list; a body section with an FAQ heading is not rendered.
const FAQ_HEADING = /^(frequently asked questions|faq)$/i;

const pad = (n: number) => String(n).padStart(2, "0");

export function generateStaticParams() {
  return getProductCaseStudies().map((study) => ({ slug: study.slug }));
}

export async function generateMetadata(props: PageProps<"/case-studies/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const study = getProductCaseStudy(slug);
  if (!study) return {};
  return caseStudyMetadata(study);
}

export default async function CaseStudyPage(props: PageProps<"/case-studies/[slug]">) {
  const { slug } = await props.params;
  const study = getProductCaseStudy(slug);
  if (!study) notFound();

  const sections = study.sections.filter((section) => section.title.trim() && section.html.trim() && !FAQ_HEADING.test(section.title.trim()));
  const related = relatedStudies(study, getProductCaseStudies(), 3);
  const mentions = findToolMentions({ intro: study.problem, sections: study.sections }).map((tool) => ({ name: tool.name, href: toolPath(tool) }));
  const variant = caseStudyVariant(study.slug);
  const dateFormat = new Intl.DateTimeFormat("en-AU", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  const publishedOn = study.publishedOn ? dateFormat.format(new Date(`${study.publishedOn}T00:00:00Z`)) : null;
  const modified = dateFormat.format(new Date(`${study.modified}T00:00:00Z`));

  // The reading flow: every card and every breather is one beat of the stage, numbered in reading order.
  const flow: ReactNode[] = [];
  const beat = (render: (scene: string) => ReactNode) => flow.push(render(beatScene(flow.length)));
  const breather = () => beat((scene) => <Breather key={`breather-${flow.length}`} scene={scene} />);

  if (study.problem.trim()) {
    beat((scene) => (
      <Chapter key="problem" scene={scene} chapter="The problem" wide>
        <p className="eyebrow" data-reveal>
          The problem
        </p>
        <p className="body-copy" data-reveal>
          {study.problem}
        </p>
      </Chapter>
    ));
    breather();
  }

  if (sections.length >= 2) {
    beat((scene) => (
      <Chapter key="toc" scene={scene} chapter="On this page" wide>
        <nav aria-labelledby="case-study-toc-heading" className="case-study-toc">
          <p id="case-study-toc-heading" className="eyebrow">
            On this page
          </p>
          <ol>
            {sections.map((section) => (
              <li key={section.id}>
                <a href={`#${section.id}`} className="text-link">
                  {section.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>
      </Chapter>
    ));
    breather();
  }

  const plan = planReading(sections);
  for (const item of plan) {
    if (item.kind === "breather") {
      breather();
      continue;
    }
    const position = `${pad(item.sectionIndex + 1)} / ${pad(sections.length)}`;
    beat((scene) => (
      <Chapter key={item.id} id={item.id} scene={scene} chapter={item.title} wide>
        <p className="eyebrow" data-reveal>
          {item.lead ? position : `${position}, cont.`}
        </p>
        {item.lead ? (
          <h2 className="chapter__title" data-split>
            {item.title}
          </h2>
        ) : null}
        <div className="prose" data-prose dangerouslySetInnerHTML={{ __html: item.html }} />
      </Chapter>
    ));
  }
  if (plan.length) breather();

  return (
    <SpinePage rig="casestudy" mode={study.product} label={study.title} variant={variant} labels={variant && bayLabels(variant.labels)} story>
      <JsonLd data={caseStudySchema(study)} />

      <IntroChapter scene={CASESTUDY_SCENES.hero} chapter={study.title} eyebrow={study.product} title={study.title}>
        {study.summary.trim() ? (
          <p className="lede lede--wide" data-hero-item>
            {study.summary}
          </p>
        ) : null}
        <p className="case-study-byline" data-hero-item>
          By <span>{site.brand}</span>. {publishedOn ? <>Published <time dateTime={study.publishedOn}>{publishedOn}</time>. </> : null}
          Updated <time dateTime={study.modified}>{modified}</time>.
        </p>
        <Breadcrumbs items={trailItems(articleTrail("caseStudies", study.title, study.slug))} />
      </IntroChapter>

      {flow}

      {study.faq.length ? (
        <Chapter id="faq" scene={CASESTUDY_SCENES.faq} chapter="Frequently asked questions" wide faq>
          <p className="eyebrow" data-reveal>
            Questions
          </p>
          <h2 className="chapter__title" data-split>
            Frequently asked questions
          </h2>
          <FaqList items={study.faq} name={`faq-${study.slug}`} />
        </Chapter>
      ) : null}

      {study.sources.length ? (
        <Chapter scene={CASESTUDY_SCENES.sources} chapter="Sources" wide>
          <p className="eyebrow" data-reveal>
            Sources
          </p>
          <h2 className="chapter__title" data-split>
            Sources
          </h2>
          <ul className="prose">
            {study.sources.map((source) => (
              <li key={source.path}>
                {source.url ? (
                  <a href={source.url} target="_blank" rel="noopener noreferrer">
                    {source.title}
                  </a>
                ) : (
                  source.title
                )}{" "}
                <span>{source.path}</span>
              </li>
            ))}
          </ul>
        </Chapter>
      ) : null}

      {related.length || mentions.length ? (
        <Chapter scene={CASESTUDY_SCENES.related} chapter="Related reading" wide>
          <h2 className="chapter__title" data-split>
            Related reading
          </h2>
          {related.length ? (
            <div className="post-list">
              {related.map((other) => (
                <CaseStudyCard key={other.slug} study={other} compact />
              ))}
            </div>
          ) : null}
          <RelatedLinks title="Tools mentioned" links={mentions} />
        </Chapter>
      ) : null}

      <Chapter scene={CASESTUDY_SCENES.download} chapter="Download the PDF" wide>
        <section aria-labelledby="case-study-pdf-heading">
          <h2 id="case-study-pdf-heading" className="chapter__title" data-reveal>
            Download the PDF
          </h2>
          <p className="body-copy">
            {OMEGA_COMMISSIONED_SLUGS[study.slug] === true
              ? "This is a product use case commissioned by Omega Labs. No outcome figures are shown."
              : "This is a product use case. No customer is named and no outcome figures are shown."}
          </p>
          <div className="actions">
            <Link href="/contact" className="btn btn--primary">
              <span className="btn__label">Talk to Spectrum Web Co</span>
            </Link>
            <PdfDownloadLink slug={study.slug} className="btn btn--secondary">
              <span className="btn__label">Download PDF</span>
            </PdfDownloadLink>
          </div>
        </section>
      </Chapter>

      <Chapter scene={CASESTUDY_SCENES.back} chapter="All product use cases" wide>
        <p className="back-link">
          <Link href="/case-studies" className="text-link">
            All product use cases
          </Link>
        </p>
      </Chapter>
    </SpinePage>
  );
}
