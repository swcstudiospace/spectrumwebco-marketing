import { absUrl } from "@/lib/feed";
import { markdownTwin, TWIN_COLLECTIONS, twinSlugs, type TwinCollection } from "@/lib/markdown-twin";

export const dynamic = "force-static";
export const dynamicParams = false;

// Served publicly as /<collection>/<slug>.md through the rewrite in next.config.ts; a route.ts cannot share a
// segment with the page.tsx that owns /<collection>/<slug>.
export function generateStaticParams() {
  return TWIN_COLLECTIONS.flatMap((collection) => twinSlugs(collection).map((slug) => ({ collection, slug })));
}

const isCollection = (value: string): value is TwinCollection => (TWIN_COLLECTIONS as readonly string[]).includes(value);

// The twin is fetchable by every crawler but marked noindex and canonicalised to the HTML page, so it answers questions
// without competing with the page in search results. robots.txt does not block it: a blocked URL could never show the noindex.
// Only GET is exported (Next derives HEAD from it and OPTIONS with an Allow header). dynamicParams = false means Next answers
// unknown pages itself, so reaching the throw below is a generateStaticParams/loader mismatch that must fail the prerender
// rather than cache a 404.
export async function GET(_request: Request, { params }: RouteContext<"/md/[collection]/[slug]">) {
  const { collection, slug } = await params;
  const body = isCollection(collection) ? markdownTwin(collection, slug) : null;
  if (body === null) throw new Error(`No markdown twin for ${collection}/${slug}`);
  return new Response(body, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "X-Robots-Tag": "noindex, follow",
      Link: `<${absUrl(`/${collection}/${slug}`)}>; rel="canonical"`,
    },
  });
}
