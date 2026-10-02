import { newsletterPage } from "@/lib/content";
import { OG_SIZE, OG_TYPE, ogImage } from "@/lib/og";

export const alt = newsletterPage.seo.title;
export const size = OG_SIZE;
export const contentType = OG_TYPE;

export default function Image() {
  return ogImage({ eyebrow: "Newsletter", title: newsletterPage.title, line: newsletterPage.seo.description });
}
