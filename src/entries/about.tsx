import { createRoot } from "react-dom/client";
import { about, site } from "@/lib/content";
import "@/app/content-card.css";

// Wave 3 static-entry parity shell for /about (Next page stays canonical).
// Pure lib/content data + CSS; no Spine/rig/3D, no Next runtime. Full parity later.
export function AboutShell() {
  return (
    <main>
      <h1>{about.title}</h1>
      <p>{about.intro}</p>
      <p><a href="/contact">{site.cta.primary.label}</a></p>
    </main>
  );
}

const rootElement = document.getElementById("root");
if (rootElement) createRoot(rootElement).render(<AboutShell />);
