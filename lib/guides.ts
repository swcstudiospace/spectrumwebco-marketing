import fs from "node:fs";
import path from "node:path";
import { contentFiles, parseCollection, type ContentSource, type Post } from "@/lib/blog";

// A module-level constant beside its fs calls, so Turbopack traces content/guides alone (see ContentSource).
const GUIDES_DIR = path.join(process.cwd(), "content", "guides");

const GUIDES_SOURCE: ContentSource = {
  dir: GUIDES_DIR,
  list: () => fs.readdirSync(GUIDES_DIR),
  read: (file) => fs.readFileSync(path.join(GUIDES_DIR, file), "utf8"),
};

export type Guide = Post;

export function getGuides(): Guide[] {
  return parseCollection(contentFiles(GUIDES_SOURCE));
}

export function getGuide(slug: string) {
  return getGuides().find((g) => g.slug === slug);
}
