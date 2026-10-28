import { OG_SIZE, OG_TYPE, ogImage } from "@/lib/og";

const title = "Product case studies";
const line = "Use cases for Spectrum Web Co products and desks, each with a downloadable PDF.";

export const alt = `${title} | Spectrum Web Co`;
export const size = OG_SIZE;
export const contentType = OG_TYPE;

export default function Image() {
  return ogImage({ eyebrow: "Case studies", title, line });
}
