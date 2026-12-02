import { createRoot } from "react-dom/client";
import { services, site } from "@/lib/content";
import "@/app/content-card.css";

// Wave 3 static-entry parity shell for /services (Next stays canonical).
export function ServicesShell() {
  return (
    <main>
      <h1>{services.headline}</h1>
      <p>{services.intro}</p>
      <p><a href="/contact">{site.cta.primary.label}</a></p>
    </main>
  );
}

const rootElement = document.getElementById("root");
if (rootElement) createRoot(rootElement).render(<ServicesShell />);
