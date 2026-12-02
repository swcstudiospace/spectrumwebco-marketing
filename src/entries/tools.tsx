import { createRoot } from "react-dom/client";
import { site, tools } from "@/lib/content";
import "@/app/content-card.css";

// Wave 3 static-entry parity shell for /tools (Next page stays canonical).
// Pure lib/content data + CSS; no Spine/chapter rig yet.
export function ToolsShell() {
  return (
    <main>
      <h1>{tools.headline}</h1>
      <p>{tools.intro}</p>
      <p><a href="/contact">{site.cta.primary.label}</a></p>
    </main>
  );
}

const rootElement = document.getElementById("root");
if (rootElement) createRoot(rootElement).render(<ToolsShell />);
