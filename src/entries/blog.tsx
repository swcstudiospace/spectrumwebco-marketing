import { createRoot } from "react-dom/client";
import { blog, site } from "@/lib/content";
import "@/app/content-card.css";

// Wave 3 static-entry parity shell for /blog (Next page stays canonical).
// Pure lib/content data + CSS; listing windows/Spine/3D not included yet.
export function BlogShell() {
  return (
    <main>
      <h1>{blog.title}</h1>
      <p><a href="/contact">{site.cta.primary.label}</a></p>
    </main>
  );
}

const rootElement = document.getElementById("root");
if (rootElement) createRoot(rootElement).render(<BlogShell />);
