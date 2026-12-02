import { createRoot } from "react-dom/client";
import { site } from "@/lib/content";
import "@/app/content-card.css";

// Wave 3 static-entry parity shell for /docs (Next stays canonical).
// Index shell only; repository knowledge lists live in the Next page.
export function DocsShell() {
  return (
    <main>
      <h1>Documentation</h1>
      <p><a href="/contact">{site.cta.primary.label}</a></p>
    </main>
  );
}

const rootElement = document.getElementById("root");
if (rootElement) createRoot(rootElement).render(<DocsShell />);
