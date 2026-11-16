// Route list for the visual audit. Slugs come from content/ and lib/content.ts so the audit follows the site as written.
// AUDIT_ROUTES_REF reads them from a git ref instead of the working tree. A baseline taken against production must use
// the commit production serves, because the working tree may already carry renamed slugs that production does not have.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

export type AuditRoute = {
  path: string;
  /** Core routes run on every project; the rest only on projects whose route set is "all". */
  core: boolean;
};

const REPO = path.resolve(__dirname, "..", "..");
const REF = process.env.AUDIT_ROUTES_REF?.trim() || null;

// Reads several files at once. A git ref is read with one `git cat-file --batch` so the news collection, about two
// hundred files, costs one process per worker rather than one each.
function readFiles(rels: string[]): string[] {
  if (!REF) return rels.map((rel) => fs.readFileSync(path.join(REPO, rel), "utf8"));
  const raw = execFileSync("git", ["cat-file", "--batch"], {
    cwd: REPO,
    input: rels.map((rel) => `${REF}:${rel}`).join("\n") + "\n",
    maxBuffer: 256 * 1024 * 1024,
  });
  const texts: string[] = [];
  let at = 0;
  for (const rel of rels) {
    // Each object is "<sha> blob <size>\n<bytes>\n"; size counts bytes, so the buffer is sliced, not the string.
    const headerEnd = raw.indexOf(0x0a, at);
    const header = raw.subarray(at, headerEnd).toString("utf8");
    const size = Number(header.split(" ")[2]);
    if (!header.includes(" blob ") || Number.isNaN(size)) throw new Error(`git cat-file could not read ${REF}:${rel}: ${header}`);
    texts.push(raw.subarray(headerEnd + 1, headerEnd + 1 + size).toString("utf8"));
    at = headerEnd + 1 + size + 1;
  }
  return texts;
}

function listMarkdown(dir: string): string[] {
  const names = REF
    ? execFileSync("git", ["ls-tree", "--name-only", `${REF}:${dir}`], { cwd: REPO, encoding: "utf8" }).split("\n")
    : fs.readdirSync(path.join(REPO, dir));
  // Underscore files are templates and never published, matching lib/news.ts and lib/blog.ts.
  return names.filter((name) => name.endsWith(".md") && !name.startsWith("_")).sort();
}

type Entry = { slug: string; data: Record<string, unknown> };

function published(dir: string): Entry[] {
  const files = listMarkdown(dir);
  const texts = readFiles(files.map((file) => `${dir}/${file}`));
  return files
    .map((file, index) => ({ slug: file.replace(/\.md$/, ""), data: matter(texts[index] ?? "").data as Record<string, unknown> }))
    .filter((entry) => !entry.data.draft);
}

// lib/content.ts is a large data module that imports server code, so it is parsed as text rather than imported:
// that also lets the same parser read a git ref. Each block runs from its export to the next export.
function contentBlock(source: string, name: string): string {
  const start = source.indexOf(`export const ${name}`);
  if (start < 0) throw new Error(`lib/content.ts has no export ${name}`);
  const end = source.indexOf("\nexport ", start + 1);
  return source.slice(start, end < 0 ? undefined : end);
}

function itemKeys(block: string, key: "id" | "slug"): string[] {
  // Catalogue items sit at six spaces of indent; nested objects inside an item are deeper, so they never match.
  return [...block.matchAll(new RegExp(`^ {6}${key}: "([^"]+)"`, "gm"))].map((match) => match[1] as string);
}

function stamp(value: unknown): number {
  const time = value instanceof Date ? value.getTime() : Date.parse(String(value ?? ""));
  return Number.isNaN(time) ? 0 : time;
}

// A deterministic sample of news stories: the 3 newest, the 2 longest titles, one with its own photo, one with no photo
// source at all, and the oldest. Ties break on slug so the sample is stable between runs.
function newsSample(stories: Entry[]): string[] {
  const byDate = [...stories].sort((a, b) => stamp(b.data.date) - stamp(a.data.date) || a.slug.localeCompare(b.slug));
  const byTitle = [...stories].sort((a, b) => String(b.data.title ?? "").length - String(a.data.title ?? "").length || a.slug.localeCompare(b.slug));
  const picked: string[] = [];
  const take = (entry: Entry | undefined) => {
    if (entry && !picked.includes(entry.slug)) picked.push(entry.slug);
  };
  byDate.slice(0, 3).forEach(take);
  byTitle.filter((entry) => !picked.includes(entry.slug)).slice(0, 2).forEach(take);
  take(byDate.find((entry) => entry.data.image && !picked.includes(entry.slug)));
  take(byDate.find((entry) => !entry.data.image && !entry.data.x && !picked.includes(entry.slug)));
  take(byDate.at(-1));
  return picked;
}

// Every static page, flagged core when every project covers it: one page of each template, so a reduced run still
// sees every layout.
const STATIC_PAGES: Record<string, boolean> = {
  "/": true,
  "/about": true,
  "/services": true,
  "/products": true,
  "/tools": true,
  "/blog": true,
  "/news": true,
  "/guides": true,
  "/case-studies": true,
  "/contact": true,
  "/book": true,
  "/newsletter": false,
  "/privacy": false,
  "/terms": false,
  "/docs": false,
  "/login": false,
  "/deck": false,
};

export function auditRoutes(): AuditRoute[] {
  const [source = ""] = readFiles(["lib/content.ts"]);
  const services = itemKeys(contentBlock(source, "services"), "id");
  const products = itemKeys(contentBlock(source, "products"), "slug");
  const tools = itemKeys(contentBlock(source, "tools"), "slug");
  // Case studies publish on an explicit `published: true` (lib/product-case-studies.ts), not on the absence of draft.
  const caseStudies = published("content/case-studies")
    .filter((entry) => entry.data.published === true)
    .map((entry) => entry.slug);
  const guides = published("content/guides").map((entry) => entry.slug);
  const blog = published("content/blog").map((entry) => entry.slug);
  const news = newsSample(published("content/news"));

  const routes: AuditRoute[] = Object.entries(STATIC_PAGES).map(([page, core]) => ({ path: page, core }));
  const add = (prefix: string, slugs: string[]) => slugs.forEach((slug, index) => routes.push({ path: `${prefix}/${slug}`, core: index === 0 }));
  add("/services", services);
  add("/products", products);
  add("/tools", tools);
  add("/case-studies", caseStudies);
  add("/guides", guides);
  add("/blog", blog);
  add("/news", news);
  routes.push({ path: "/news/page/2", core: false });
  return routes;
}
