import { terms } from "@/lib/legal";
import { OG_SIZE, OG_TYPE, ogImage } from "@/lib/og";

export const alt = terms.title;
export const size = OG_SIZE;
export const contentType = OG_TYPE;

export default function Image() {
  return ogImage({ eyebrow: `Legal · Updated ${terms.updated}`, title: terms.title, line: terms.summary });
}
