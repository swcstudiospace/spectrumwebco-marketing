import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FaqList } from "@/components/FaqList";
import { JsonLd } from "@/components/JsonLd";
import { PdfDownloadLink } from "@/components/PdfDownloadLink";
import { getProductCaseStudies, getProductCaseStudy } from "@/lib/product-case-studies";
import { caseStudySchema } from "@/lib/schema";
import { site } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

export const dynamicParams = false;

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

  const sections = study.sections.filter((section) => section.title.trim() && section.html.trim());
  const related = getProductCaseStudies().filter((other) => other.slug !== study.slug);
  const dateFormat = new Intl.DateTimeFormat("en-AU", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  const publishedOn = study.publishedOn ? dateFormat.format(new Date(`${study.publishedOn}T00:00:00Z`)) : null;
  const modified = dateFormat.format(new Date(`${study.modified}T00:00:00Z`));

  return (
    <main id="main" className="page-spine">
      <JsonLd data={caseStudySchema(study)} />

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

      <article className="chapter chapter--hero">
        <div className="chapter__inner">
          <p className="eyebrow">{study.product}</p>
          <h1 className="hero__title">{study.title}</h1>
          {study.summary.trim() ? <p className="lede lede--wide">{study.summary}</p> : null}
          <p className="case-study-byline">
            By <span>{site.brand}</span>. {publishedOn ? <>Published <time dateTime={study.publishedOn}>{publishedOn}</time>. </> : null}
            Updated <time dateTime={study.modified}>{modified}</time>.
          </p>
        </div>
      </article>

      {study.problem.trim() ? (
        <article className="chapter chapter--wide">
          <div className="chapter__inner">
            <p className="eyebrow">The problem</p>
            <p className="body-copy">{study.problem}</p>
          </div>
        </article>
      ) : null}

      {sections.length >= 2 ? (
        <article className="chapter chapter--wide">
          <div className="chapter__inner">
            <nav aria-labelledby="case-study-toc-heading" className="case-study-toc">
              <p id="case-study-toc-heading" className="eyebrow">On this page</p>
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
          </div>
        </article>
      ) : null}

      {sections.map((section, k) => (
        <article key={section.id} id={section.id} className="chapter chapter--wide">
          <div className="chapter__inner">
            <p className="eyebrow">
              {String(k + 1).padStart(2, "0")} / {String(sections.length).padStart(2, "0")}
            </p>
            <h2 className="chapter__title">{section.title}</h2>
            <div className="prose" dangerouslySetInnerHTML={{ __html: section.html }} />
          </div>
        </article>
      ))}

      {study.faq.length ? (
        <article id="faq" className="chapter chapter--wide chapter--faq">
          <div className="chapter__inner">
            <p className="eyebrow">Questions</p>
            <h2 className="chapter__title">Frequently asked questions</h2>
            <FaqList items={study.faq} name={`faq-${study.slug}`} />
          </div>
        </article>
      ) : null}

      {study.sources.length ? (
        <article className="chapter chapter--wide">
          <div className="chapter__inner">
            <p className="eyebrow">Sources</p>
            <h2 className="chapter__title">Sources</h2>
            <ul className="prose">
              {study.sources.map((source) => (
                <li key={source.path}>
                  {source.title} <span>{source.path}</span>
                </li>
              ))}
            </ul>
          </div>
        </article>
      ) : null}

      <article className="chapter chapter--wide">
        <div className="chapter__inner">
          <section aria-labelledby="case-study-pdf-heading">
            <h2 id="case-study-pdf-heading" className="chapter__title">Download the PDF</h2>
            <p className="body-copy">This is a product use case. No customer is named and no outcome figures are shown.</p>
            <div className="actions">
              <Link href="/contact" className="btn btn--primary">
                <span className="btn__label">Talk to Spectrum Web Co</span>
              </Link>
              <PdfDownloadLink slug={study.slug} className="btn btn--secondary">
                <span className="btn__label">Download PDF</span>
              </PdfDownloadLink>
            </div>
          </section>
          {related.length ? (
            <>
              <h2 className="chapter__title">Related product use cases</h2>
              <ul className="prose">
                {related.map((other) => (
                  <li key={other.slug}>
                    <Link href={`/case-studies/${other.slug}`} className="text-link">
                      {other.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          ) : null}
          <p className="back-link">
            <Link href="/case-studies" className="text-link">
              All product use cases
            </Link>
          </p>
        </div>
      </article>
    </main>
  );
}
