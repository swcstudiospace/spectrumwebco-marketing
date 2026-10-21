import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FaqList } from "@/components/FaqList";
import { JsonLd } from "@/components/JsonLd";
import { PdfDownloadLink } from "@/components/PdfDownloadLink";
import { Chapter, IntroChapter, SpinePage } from "@/components/Spine";
import { caseStudyVariant, OMEGA_COMMISSIONED_SLUGS } from "@/lib/case-study-engine";
import { getProductCaseStudies, getProductCaseStudy } from "@/lib/product-case-studies";
import { caseStudySchema } from "@/lib/schema";
import { site } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

export const dynamicParams = false;

// The FAQ renders once, from the frontmatter list; a body section with an FAQ heading is not rendered.
const FAQ_HEADING = /^(frequently asked questions|faq)$/i;

export function generateStaticParams() {
  return getProductCaseStudies().map((study) => ({ slug: study.slug }));
}

export async function generateMetadata(props: PageProps<"/case-studies/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const study = getProductCaseStudy(slug);
  if (!study) return {};
  const studyPath = `/case-studies/${study.slug}`;
  return {
    ...pageMetadata({
      title: study.seoTitle,
      description: study.seoDescription,
      path: studyPath,
      type: "article",
      published: study.publishedOn,
      modified: study.modified,
      tags: study.tags,
    }),
    alternates: {
      canonical: new URL(studyPath, site.url).toString(),
      types: { "application/pdf": new URL(`/api/case-studies/${study.slug}/pdf`, site.url).toString() },
    },
  };
}

export default async function CaseStudyPage(props: PageProps<"/case-studies/[slug]">) {
  const { slug } = await props.params;
  const study = getProductCaseStudy(slug);
  if (!study) notFound();

  const sections = study.sections.filter((section) => section.title.trim() && section.html.trim() && !FAQ_HEADING.test(section.title.trim()));
  const related = getProductCaseStudies().filter((other) => other.slug !== study.slug);
  const dateFormat = new Intl.DateTimeFormat("en-AU", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  const publishedOn = study.publishedOn ? dateFormat.format(new Date(`${study.publishedOn}T00:00:00Z`)) : null;
  const modified = dateFormat.format(new Date(`${study.modified}T00:00:00Z`));

  return (
    <SpinePage rig="casestudy" mode={study.product} label={study.title} variant={caseStudyVariant(study.slug)}>
      <JsonLd data={caseStudySchema(study)} />

      <IntroChapter scene="hero" chapter={study.title} eyebrow={study.product} title={study.title} cue={false}>
        {study.summary.trim() ? (
          <p className="lede lede--wide" data-hero-item>
            {study.summary}
          </p>
        ) : null}
        <p className="case-study-byline" data-hero-item>
          By <span>{site.brand}</span>. {publishedOn ? <>Published <time dateTime={study.publishedOn}>{publishedOn}</time>. </> : null}
          Updated <time dateTime={study.modified}>{modified}</time>.
        </p>
        <nav aria-label="Breadcrumb" className="case-study-breadcrumb">
          <ol>
            <li>
              <Link href="/" className="text-link">
                Home
              </Link>
            </li>
            <li>
              <Link href="/case-studies" className="text-link">
                Product case studies
              </Link>
            </li>
            <li aria-current="page">{study.title}</li>
          </ol>
        </nav>
      </IntroChapter>

      {study.problem.trim() ? (
        <Chapter scene="problem" chapter="The problem" wide>
          <p className="eyebrow" data-reveal>
            The problem
          </p>
          <p className="body-copy" data-reveal>
            {study.problem}
          </p>
        </Chapter>
      ) : null}

      {sections.length >= 2 ? (
        <Chapter scene="toc" chapter="On this page" wide>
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
      ) : null}

      {sections.map((section, k) => (
        <Chapter key={section.id} id={section.id} scene={`s${k}`} chapter={section.title} wide>
          <p className="eyebrow" data-reveal>
            {String(k + 1).padStart(2, "0")} / {String(sections.length).padStart(2, "0")}
          </p>
          <h2 className="chapter__title" data-split>
            {section.title}
          </h2>
          <div className="prose" data-prose dangerouslySetInnerHTML={{ __html: section.html }} />
        </Chapter>
      ))}

      {study.faq.length ? (
        <Chapter id="faq" scene="faq" chapter="Frequently asked questions" wide faq>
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
        <Chapter scene="sources" chapter="Sources" wide>
          <p className="eyebrow" data-reveal>
            Sources
          </p>
          <h2 className="chapter__title" data-split>
            Sources
          </h2>
          <ul className="prose">
            {study.sources.map((source) => (
              <li key={source.path}>
                {source.title} <span>{source.path}</span>
              </li>
            ))}
          </ul>
        </Chapter>
      ) : null}

      {related.length ? (
        <Chapter scene="related" chapter="Related product use cases" wide>
          <h2 className="chapter__title" data-split>
            Related product use cases
          </h2>
          <ul className="prose">
            {related.map((other) => (
              <li key={other.slug}>
                <Link href={`/case-studies/${other.slug}`} className="text-link">
                  {other.title}
                </Link>
              </li>
            ))}
          </ul>
        </Chapter>
      ) : null}

      <Chapter scene="download" chapter="Download the PDF" wide>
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

      <Chapter scene="back" chapter="All product use cases" wide>
        <p className="back-link">
          <Link href="/case-studies" className="text-link">
            All product use cases
          </Link>
        </p>
      </Chapter>
    </SpinePage>
  );
}
