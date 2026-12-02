import { createRoot } from "react-dom/client";
import { caseStudiesCopy, site } from "@/lib/content";
import "@/app/content-card.css";

// Wave 3 static-entry parity shell for /case-studies (Next stays canonical).
export function CaseStudiesShell() {
  return (
    <main>
      <h1>{caseStudiesCopy.title}</h1>
      <p>{caseStudiesCopy.intro}</p>
      <p><a href="/contact">{site.cta.primary.label}</a></p>
    </main>
  );
}

const rootElement = document.getElementById("root");
if (rootElement) createRoot(rootElement).render(<CaseStudiesShell />);
