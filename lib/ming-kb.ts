import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { must } from "@/lib/must";

export type KbDocument = { slug: string; title: string; file: string };

// Keep filesystem inputs rooted at the shipped corpus so Next.js can trace them narrowly.
const KB_DIR = path.join(process.cwd(), "docs", "ming");

export const KB_HEADERS = {
  "Cache-Control": "public, max-age=300, s-maxage=300",
  "X-Robots-Tag": "noindex",
};

const SLUG = /^[A-Za-z0-9][A-Za-z0-9._-]*$/;

export function validSlug(slug: string) {
  return SLUG.test(slug) && !slug.includes("..") && !slug.includes("/") && !slug.includes("\\");
}

export function documentSlug(name: string): string | null {
  if (name.toLowerCase() === "readme.md" || !name.endsWith(".md")) return null;
  const slug = name.slice(0, -3);
  return validSlug(slug) ? slug : null;
}

function titleOf(markdown: string, fallback: string) {
  const match = markdown.match(/^#\s+(.+?)\s*$/m);
  return match ? must(match[1], "document title").trim() : fallback;
}

export async function listDocuments(): Promise<KbDocument[]> {
  let names: string[];
  try {
    names = await readdir(KB_DIR);
  } catch {
    return [];
  }
  const docs = await Promise.all(
    names
      .map(documentSlug)
      .filter((slug) => slug !== null)
      .map(async (slug) => {
        const file = path.join(KB_DIR, `${slug}.md`);
        const markdown = await readFile(file, "utf8");
        return { slug, title: titleOf(markdown, slug), file };
      }),
  );
  return docs.sort((a, b) => a.slug.localeCompare(b.slug));
}

export async function readDocument(slug: string): Promise<string | null> {
  if (!validSlug(slug)) return null;
  const doc = (await listDocuments()).find((d) => d.slug === slug);
  if (!doc) return null;
  try {
    // A validated top-level slug cannot escape the fixed corpus root.
    return await readFile(path.join(KB_DIR, `${slug}.md`), "utf8");
  } catch {
    return null;
  }
}
