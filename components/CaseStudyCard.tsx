import Link from "next/link";
import type { ProductCaseStudy } from "@/lib/product-case-studies";
import "@/app/content-card.css";

type CaseStudyCardProps = {
  study: ProductCaseStudy;
  // A card in a list of related studies: title and product only.
  compact?: boolean;
};

// Every case-study card is a content card: the listing windows show the summary, a related list leaves it out.
export function CaseStudyCard({ study, compact }: CaseStudyCardProps) {
  return (
    <Link href={`/case-studies/${study.slug}`} className="product-card product-card--compact post-card content-card" data-reveal>
      <span className="content-card__meta">
        <span>{study.product}</span>
      </span>
      <span className="content-card__title">{study.title}</span>
      {compact ? null : <span className="content-card__excerpt">{study.summary}</span>}
      <span className="content-card__foot">
        <span className="content-card__more">
          Read the use case
          <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
            <path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      </span>
    </Link>
  );
}
