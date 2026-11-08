import { products } from "@/lib/content";
import { must } from "@/lib/must";
import { OG_SIZE, OG_TYPE, ogImage } from "@/lib/og";

export const alt = "A product built by Spectrum Web Co";
export const size = OG_SIZE;
export const contentType = OG_TYPE;

export function generateStaticParams() {
  return products.items.map((p) => ({ slug: p.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = must(products.items.find((p) => p.slug === slug) ?? products.items[0], "product");
  return ogImage({ eyebrow: `Products · ${product.category}`, title: product.name, line: product.seo.description });
}
