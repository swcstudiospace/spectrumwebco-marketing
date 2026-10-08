import { deck } from "@/lib/deck";
import { OG_SIZE, OG_TYPE, ogImage } from "@/lib/og";

export const alt = deck.seo.title;
export const size = OG_SIZE;
export const contentType = OG_TYPE;

export default function Image() {
  return ogImage({ eyebrow: "Daytona Startup Grid", title: deck.headline, line: deck.seo.description });
}
