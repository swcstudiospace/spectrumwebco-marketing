import { createRoot } from "react-dom/client";

// Wave 3 parity probe — minimal static shell, no data-fetch on purpose.
// Full marketing parity (routes, CSS tokens, SEO) follows in the same wave.
export function Probe() {
  return <main><h1>Spectrum Web Co — Rsbuild parity probe</h1></main>;
}

const rootElement = document.getElementById("root");
if (rootElement) {
  createRoot(rootElement).render(<Probe />);
}
