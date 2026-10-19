import Link from "next/link";
import { CaseStudyCard } from "@/components/CaseStudyCard";
import { JsonLd } from "@/components/JsonLd";
import { getProductCaseStudies } from "@/lib/product-case-studies";
import { pageSchema } from "@/lib/schema";
import { pageMetadata } from "@/lib/seo";

const title = "Product case studies";
const description = "Product use cases for OpenFlow and Purple Team. No customer is named and no outcome figures are shown.";
const intro = "How OpenFlow and Purple Team are built to work inside a team's operations. This is a product use case. No customer is named and no outcome figures are shown.";

export const metadata = pageMetadata({ title, description, path: "/case-studies" });

export default function CaseStudiesPage() {
  const studies = getProductCaseStudies();
  const count = studies.length;

  return (
    <main id="main" className="page-spine">
      <JsonLd data={pageSchema({ path: "/case-studies", name: title, description, trail: [{ name: title, path: "/case-studies" }] })} />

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
                <CaseStudyCard key={study.slug} study={study} />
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
