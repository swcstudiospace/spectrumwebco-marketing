import { formatDate } from "@/lib/blog";
import { getGuide, getGuides } from "@/lib/guides";
import { OG_SIZE, OG_TYPE, ogImage } from "@/lib/og";

export const alt = "A members-only guide from Spectrum Web Co";
export const size = OG_SIZE;
export const contentType = OG_TYPE;

export function generateStaticParams() {
  return getGuides().map((guide) => ({ slug: guide.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const guide = getGuide(slug) ?? getGuides()[0];
  return ogImage({ eyebrow: `Guide · ${formatDate(guide.date)}`, title: guide.title, line: `By ${guide.author} · Free with a member account` });
}
