import { guidesCopy } from "@/lib/content";
import { OG_SIZE, OG_TYPE, ogImage } from "@/lib/og";

export const alt = guidesCopy.seo.title;
export const size = OG_SIZE;
export const contentType = OG_TYPE;

export default function Image() {
  return ogImage({ eyebrow: "Guides · Members", title: guidesCopy.title, line: guidesCopy.seo.description });
}
