import { createRoot } from "react-dom/client";
import { site } from "@/lib/content";
import { terms } from "@/lib/legal";
import "@/app/content-card.css";

// Wave 3 static-entry parity shell for /terms (Next stays canonical).
export function TermsShell() {
  return (
    <main>
      <h1>{terms.title}</h1>
      <p><a href="/privacy">Read the Privacy Policy</a> · <a href="/contact">{site.cta.primary.label}</a></p>
    </main>
  );
}

const rootElement = document.getElementById("root");
if (rootElement) createRoot(rootElement).render(<TermsShell />);
