import { privacy } from "@/lib/legal";
import { OG_SIZE, OG_TYPE, ogImage } from "@/lib/og";

export const alt = privacy.title;
export const size = OG_SIZE;
export const contentType = OG_TYPE;

export default function Image() {
  return ogImage({ eyebrow: `Legal · Updated ${privacy.updated}`, title: privacy.title, line: privacy.summary });
}
