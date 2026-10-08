import { readFile } from "node:fs/promises";
import path from "node:path";
import { KB_HEADERS } from "@/lib/aimee-kb";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const DIR = path.join(process.cwd(), "docs", "aimee", "presentations");

function notFound() {
  return new Response("Not found", { status: 404, headers: { "Content-Type": "text/plain; charset=utf-8" } });
}

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug: raw } = await params;
  if (raw.includes("..") || raw.includes("/") || raw.includes("\\")) return notFound();
  const slug = raw.replace(/\.pdf$/, "");
  const presentations: Record<string, true> = {
    "how-we-build": true,
    "video-intake": true,
    "convex-and-supabase": true,
    "rag-assistant": true,
    "consented-voice": true,
  };
  if (!presentations[slug]) return notFound();
  const file = path.resolve(DIR, `${slug}.pdf`);
  if (path.dirname(file) !== path.resolve(DIR)) return notFound();
  try {
    const bytes = await readFile(file);
    return new Response(bytes, { headers: { "Content-Type": "application/pdf", ...KB_HEADERS } });
  } catch {
    return notFound();
  }
}
