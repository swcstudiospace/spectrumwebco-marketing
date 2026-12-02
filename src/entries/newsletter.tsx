import { createRoot } from "react-dom/client";
import { site } from "@/lib/content";
import "@/app/content-card.css";

// Wave 3 static-entry parity shell for /newsletter (Next stays canonical).
// No form logic here; newsletterPage copy lives in the Next page.
export function NewsletterShell() {
  return (
    <main>
      <h1>Newsletter</h1>
      <p><a href="/contact">{site.cta.primary.label}</a></p>
    </main>
  );
}

const rootElement = document.getElementById("root");
if (rootElement) createRoot(rootElement).render(<NewsletterShell />);
