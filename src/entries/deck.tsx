import { createRoot } from "react-dom/client";
import { site } from "@/lib/content";
import { deck } from "@/lib/deck";
import "@/app/content-card.css";

// Wave 3 static-entry parity shell for /deck (Next stays canonical; noindex).
export function DeckShell() {
  return (
    <main>
      <h1>Deck</h1>
      <p>{deck.intro}</p>
      <p><a href="/contact">{site.cta.primary.label}</a></p>
    </main>
  );
}

const rootElement = document.getElementById("root");
if (rootElement) createRoot(rootElement).render(<DeckShell />);
