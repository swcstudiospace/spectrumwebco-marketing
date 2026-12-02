import { createRoot } from "react-dom/client";
import { guidesCopy, site } from "@/lib/content";
import "@/app/content-card.css";

// Wave 3 static-entry parity shell for /guides (Next stays canonical).
export function GuidesShell() {
  return (
    <main>
      <h1>{guidesCopy.title}</h1>
      <p><a href="/contact">{site.cta.primary.label}</a></p>
    </main>
  );
}

const rootElement = document.getElementById("root");
if (rootElement) createRoot(rootElement).render(<GuidesShell />);
