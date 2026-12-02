import { createRoot } from "react-dom/client";
import { site } from "@/lib/content";
import "@/app/content-card.css";

// Wave 3 build-time SSG — shared shell for every [slug] collection (Next stays canonical).
// Each generated thin entry imports this shell with ONLY its own baked
// title/description props (JSON.stringify-safe). One shell for blog, guides,
// case-studies, news: any shell fix (title/meta) lands once.
export function ContentSlugShell({ title, description }: { title: string; description: string }) {
  return (
    <main>
      <h1>{title}</h1>
      <p>{description}</p>
      <p><a href="/contact">{site.cta.primary.label}</a></p>
    </main>
  );
}

export function mountContentShell(title: string, description: string) {
  const el = document.getElementById("root");
  if (el) createRoot(el).render(<ContentSlugShell title={title} description={description} />);
}
