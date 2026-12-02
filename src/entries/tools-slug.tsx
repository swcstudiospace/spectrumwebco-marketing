import { site, tools } from "@/lib/content";
import "@/app/content-card.css";

// Wave 3 build-time SSG — shared tools/[slug] shell (Next stays canonical).
// Resolves slug at build time from lib/content (same source as generateStaticParams).
export function ToolSlugShell({ slug }: { slug: string }) {
  const tool = tools.items.find((t) => t.slug === slug);
  if (!tool) return <main><h1>Tool</h1></main>;
  return (
    <main>
      <h1>{tool.name}</h1>
      <p>{tool.blurb}</p>
      <p><a href="/contact">{site.cta.primary.label}</a></p>
    </main>
  );
}
