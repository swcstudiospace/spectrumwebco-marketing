import { KB_HEADERS, listDocuments } from "@/lib/ming-kb";
import { origin } from "@/lib/http";

export async function GET(request: Request) {
  const base = origin(request);
  const documents = (await listDocuments()).map(({ slug, title }) => ({
    slug,
    title,
    url: new URL(`/ming/kb/${slug}.md`, base).toString(),
  }));
  return Response.json({ documents }, { headers: KB_HEADERS });
}
