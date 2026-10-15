import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

const DIR = path.join(process.cwd(), "content", "x-posts");

export type XDraft = {
  slug: string;
  text: string;
  media: string;
  alt: string;
  link: string;
};

export function getXDraft(slug: string): XDraft | null {
  const file = path.join(DIR, `${slug}.md`);
  if (!fs.existsSync(file)) return null;
  const { data, content } = matter(fs.readFileSync(file, "utf8"));
  const text = content.trim();
  const media = String(data.media ?? "").trim();
  const link = String(data.link ?? "").trim();
  if (!text || !media.startsWith("/") || !link.startsWith("https://")) return null;
  return {
    slug,
    text,
    media,
    alt: String(data.alt ?? text.split("\n")[0]),
    link,
  };
}
