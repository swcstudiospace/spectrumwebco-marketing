import { services } from "@/lib/content";
import { OG_SIZE, OG_TYPE, ogImage } from "@/lib/og";
import { must } from "@/lib/must";

export const alt = "A Spectrum Web Co service";
export const size = OG_SIZE;
export const contentType = OG_TYPE;

export function generateStaticParams() {
  return services.items.map((s) => ({ slug: s.id }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const n = services.items.findIndex((s) => s.id === slug);
  const service = must(services.items[Math.max(0, n)], "service");
  return ogImage({ eyebrow: `Services / ${String(n + 1).padStart(2, "0")} · ${service.name}`, title: service.headline, line: service.seo.description });
}
