import { KB_HEADERS, readDocument } from "@/lib/aimee-kb";

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const markdown = await readDocument(slug.replace(/\.md$/, ""));
  if (markdown === null) {
    return new Response("Not found", { status: 404, headers: { "Content-Type": "text/plain; charset=utf-8", ...KB_HEADERS } });
  }
  return new Response(markdown, { headers: { "Content-Type": "text/markdown; charset=utf-8", ...KB_HEADERS } });
}
