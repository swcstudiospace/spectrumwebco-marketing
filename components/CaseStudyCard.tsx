import Link from "next/link";
import type { ProductCaseStudy } from "@/lib/product-case-studies";

type CaseStudyCardProps = {
  study: ProductCaseStudy;
  // A card in a list of related studies: title and product only.
  compact?: boolean;
};

export function CaseStudyCard({ study, compact }: CaseStudyCardProps) {
  return (
    <Link href={`/case-studies/${study.slug}`} className={compact ? "product-card product-card--compact post-card" : "product-card post-card"} data-reveal>
      <span className="product-card__meta">
        <span className="product-card__index">{study.product}</span>
      </span>
      <span className="product-card__name">{study.title}</span>
      {compact ? null : <span className="product-card__blurb">{study.summary}</span>}
      <span className="product-card__more">
        Read the use case
        <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
          <path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
    </Link>
  );
}
