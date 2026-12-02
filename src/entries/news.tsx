import { createRoot } from "react-dom/client";
import { news, site } from "@/lib/content";
import "@/app/content-card.css";

// Wave 3 static-entry parity shell for /news (Next page stays canonical).
// Pure lib/content data + CSS; NewsFeed (Pacer-wired) not included yet.
export function NewsShell() {
  return (
    <main>
      <h1>{news.title}</h1>
      <p><a href="/contact">{site.cta.primary.label}</a></p>
    </main>
  );
}

const rootElement = document.getElementById("root");
if (rootElement) createRoot(rootElement).render(<NewsShell />);
