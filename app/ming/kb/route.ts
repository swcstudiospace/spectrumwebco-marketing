import { KB_HEADERS, listDocuments } from "@/lib/ming-kb";
import { canonicalOrigin } from "@/lib/http";

export async function GET() {
  const base = canonicalOrigin();
  const documents = (await listDocuments()).map(({ slug, title }) => ({
    slug,
    title,
    url: new URL(`/ming/kb/${slug}.md`, base).toString(),
  }));
  return Response.json({ documents }, { headers: KB_HEADERS });
}
