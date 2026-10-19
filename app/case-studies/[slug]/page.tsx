import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FaqList } from "@/components/FaqList";
import { JsonLd } from "@/components/JsonLd";
import { getProductCaseStudies, getProductCaseStudy } from "@/lib/product-case-studies";
import { pageSchema } from "@/lib/schema";
import { pageMetadata } from "@/lib/seo";

export const dynamicParams = false;

export function generateStaticParams() {
  return getProductCaseStudies().map((study) => ({ slug: study.slug }));
}

export async function generateMetadata(props: PageProps<"/case-studies/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const study = getProductCaseStudy(slug);
  if (!study) return {};
  return pageMetadata({
    title: study.seoTitle,
    description: study.seoDescription,
    path: `/case-studies/${study.slug}`,
    type: "article",
    modified: study.modified,
    tags: study.tags,
  });
}

export default async function CaseStudyPage(props: PageProps<"/case-studies/[slug]">) {
  const { slug } = await props.params;
  const study = getProductCaseStudy(slug);
  if (!study) notFound();

  const path = `/case-studies/${study.slug}`;
  const sections = study.sections.filter((section) => section.title.trim() && section.html.trim());
  const related = getProductCaseStudies().filter((other) => other.slug !== study.slug);

  return (
    <main id="main" className="page-spine">
      <JsonLd data={pageSchema({ path, name: study.title, description: study.summary, trail: [{ name: study.title, path }] })} />

      <article className="chapter chapter--hero">
        <div className="chapter__inner">
          <p className="eyebrow">{study.product}</p>
          <h1 className="hero__title">{study.title}</h1>
          {study.summary.trim() ? <p className="lede lede--wide">{study.summary}</p> : null}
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
          <p className="body-copy">This is a product use case. No customer is named and no outcome figures are shown.</p>
          <div className="actions">
            <Link href="/contact" className="btn btn--primary">
              <span className="btn__label">Talk to Spectrum Web Co</span>
            </Link>
          </div>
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
