import type { ProductCaseStudy } from "@/lib/product-case-studies";
import { ContentCard } from "@/components/ContentCard";
import "@/app/content-card.css";

type CaseStudyCardProps = {
  study: ProductCaseStudy;
  // A card in a list of related studies: title and product only.
  compact?: boolean;
};

// Every case-study card is a content card: the listing windows show the summary, a related list leaves it out.
export function CaseStudyCard({ study, compact }: CaseStudyCardProps) {
  return (
    <ContentCard
      href={`/case-studies/${study.slug}`}
      title={study.title}
      excerpt={compact ? undefined : study.summary}
      meta={<span>{study.product}</span>}
      cta="Read the use case"
      cover={{ label: study.product, seed: study.slug }}
    />
  );
}
