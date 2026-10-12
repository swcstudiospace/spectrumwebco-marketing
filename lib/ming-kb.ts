import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

export type KbDocument = { slug: string; title: string; file: string };

export const DEFAULT_KB_DIR = path.join(process.cwd(), "docs", "ming");

export const KB_HEADERS = {
  "Cache-Control": "public, max-age=300, s-maxage=300",
  "X-Robots-Tag": "noindex",
};

const SLUG = /^[A-Za-z0-9][A-Za-z0-9._-]*$/;

export function validSlug(slug: string) {
  return SLUG.test(slug) && !slug.includes("..") && !slug.includes("/") && !slug.includes("\\");
}

function titleOf(markdown: string, fallback: string) {
  const match = markdown.match(/^#\s+(.+?)\s*$/m);
  return match ? match[1].trim() : fallback;
}

export async function listDocuments(dir = DEFAULT_KB_DIR): Promise<KbDocument[]> {
  let names: string[];
  try {
    names = await readdir(dir);
  } catch {
    return [];
  }
  const docs = await Promise.all(
    names
      .filter((name) => name.toLowerCase() !== "readme.md" && name.endsWith(".md") && validSlug(name.slice(0, -3)))
      .map(async (name) => {
        const file = path.join(dir, name);
        const slug = name.slice(0, -3);
        const markdown = await readFile(file, "utf8");
        return { slug, title: titleOf(markdown, slug), file };
      }),
  );
  return docs.sort((a, b) => a.slug.localeCompare(b.slug));
}

export async function readDocument(slug: string, dir = DEFAULT_KB_DIR): Promise<string | null> {
  if (!validSlug(slug)) return null;
  const doc = (await listDocuments(dir)).find((d) => d.slug === slug);
  if (!doc) return null;
  const resolved = path.resolve(doc.file);
  if (path.dirname(resolved) !== path.resolve(dir)) return null;
  try {
    return await readFile(resolved, "utf8");
  } catch {
    return null;
  }
}
