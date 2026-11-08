import { readFile } from "node:fs/promises";
import path from "node:path";
import { KB_HEADERS } from "@/lib/ming-kb";
import { BUILD_PLANS } from "@/lib/ming-plans";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const DIR = path.join(process.cwd(), "docs", "ming", "presentations");

function notFound() {
  return new Response("Not found", { status: 404, headers: { "Content-Type": "text/plain; charset=utf-8", ...KB_HEADERS } });
}

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug: raw } = await params;
  if (raw.includes("..") || raw.includes("/") || raw.includes("\\")) return notFound();
  const slug = raw.replace(/\.pdf$/, "");
  const presentations: Record<string, true> = { "how-we-build": true };
  for (const id of Object.keys(BUILD_PLANS)) presentations[id] = true;
  if (!presentations[slug]) return notFound();
  const file = path.resolve(DIR, `${slug}.pdf`);
  if (path.dirname(file) !== path.resolve(DIR)) return notFound();
  try {
    const bytes = await readFile(file);
    return new Response(bytes, { headers: { "Content-Type": "application/pdf", ...KB_HEADERS } });
  } catch (error) {
    // An allow-listed slug with no file is a 404. Any other read failure is a server fault: logged, never cached.
    const code = error instanceof Error && "code" in error ? String(error.code) : "unknown";
    if (code === "ENOENT") return notFound();
    console.error("ming presentation read failed", { hop: "presentation-read", reason: code });
    return new Response("Presentation unavailable", {
      status: 500,
      headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
    });
  }
}
