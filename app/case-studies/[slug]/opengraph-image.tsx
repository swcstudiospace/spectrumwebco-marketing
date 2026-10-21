import { notFound } from "next/navigation";
import { getProductCaseStudies, getProductCaseStudy } from "@/lib/product-case-studies";
import { OG_SIZE, OG_TYPE, ogImage } from "@/lib/og";

export const dynamicParams = false;
export const alt = "Spectrum Web Co product case study";
export const size = OG_SIZE;
export const contentType = OG_TYPE;

export function generateStaticParams() {
  return getProductCaseStudies().map((study) => ({ slug: study.slug }));
}

export default async function Image(props: { params: Promise<{ slug: string }> }) {
  const { slug } = await props.params;
  const study = getProductCaseStudy(slug);
  if (!study) notFound();
  return ogImage({ eyebrow: study.product, title: study.title, line: study.seoDescription });
}
