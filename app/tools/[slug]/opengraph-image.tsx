import { tools } from "@/lib/content";
import { OG_SIZE, OG_TYPE, ogImage } from "@/lib/og";
import { must } from "@/lib/must";

export const alt = "A tool built by Spectrum Web Co";
export const size = OG_SIZE;
export const contentType = OG_TYPE;

export function generateStaticParams() {
  return tools.items.map((t) => ({ slug: t.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const tool = tools.items.find((t) => t.slug === slug) ?? must(tools.items[0], "first tool");
  return ogImage({ eyebrow: `Tools · ${tool.category}`, title: tool.name, line: tool.seo.description });
}
