import { createRoot } from "react-dom/client";
import { ToolSlugShell } from "./tools-slug";

const rootElement = document.getElementById("root");
if (rootElement) createRoot(rootElement).render(<ToolSlugShell slug="ultrathink" />);
