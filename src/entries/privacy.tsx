import { createRoot } from "react-dom/client";
import { site } from "@/lib/content";
import { privacy } from "@/lib/legal";
import "@/app/content-card.css";

// Wave 3 static-entry parity shell for /privacy (Next stays canonical).
export function PrivacyShell() {
  return (
    <main>
      <h1>{privacy.title}</h1>
      <p><a href="/terms">Read the Terms of Service</a> · <a href="/contact">{site.cta.primary.label}</a></p>
    </main>
  );
}

const rootElement = document.getElementById("root");
if (rootElement) createRoot(rootElement).render(<PrivacyShell />);
