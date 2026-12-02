import { createRoot } from "react-dom/client";
import { contact, site } from "@/lib/content";
import "@/app/content-card.css";

// Wave 3 static-entry parity shell for /contact (Next stays canonical).
export function ContactShell() {
  return (
    <main>
      <h1>{contact.title}</h1>
      <p>{contact.sub}</p>
      <p><a href="/book">{site.cta.primary.label}</a></p>
    </main>
  );
}

const rootElement = document.getElementById("root");
if (rootElement) createRoot(rootElement).render(<ContactShell />);
