import path from "node:path";
import { readCollection, type Post } from "@/lib/blog";

const DIR = path.join(process.cwd(), "content", "guides");

export type Guide = Post;

export function getGuides(): Guide[] {
  return readCollection(DIR);
}

export function getGuide(slug: string) {
  return getGuides().find((g) => g.slug === slug);
}
