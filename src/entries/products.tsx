import { createRoot } from "react-dom/client";
import { products, site } from "@/lib/content";
import "@/app/content-card.css";

// Wave 3 static-entry parity shell for /products (Next stays canonical).
export function ProductsShell() {
  return (
    <main>
      <h1>{products.headline}</h1>
      <p>{products.intro}</p>
      <p><a href="/contact">{site.cta.primary.label}</a></p>
    </main>
  );
}

const rootElement = document.getElementById("root");
if (rootElement) createRoot(rootElement).render(<ProductsShell />);
