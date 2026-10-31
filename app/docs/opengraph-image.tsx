import { OG_SIZE, OG_TYPE, ogImage } from "@/lib/og";

const title = "Documentation";
const description = "Spectrum Web Co documentation for services, products, and tools.";

export const alt = title;
export const size = OG_SIZE;
export const contentType = OG_TYPE;

export default function Image() {
  return ogImage({ eyebrow: "Documentation", title, line: description });
}
