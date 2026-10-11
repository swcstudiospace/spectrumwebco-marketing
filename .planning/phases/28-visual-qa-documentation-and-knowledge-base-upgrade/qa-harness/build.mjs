// Harness bundling: esbuild bundles the REAL components with aliases for
// convex/react, @daily-co/daily-js, next/link, next/navigation and the
// ConvexProvider ready path. `@` aliases to the repository root.
//
// define entries for process.env.NEXT_PUBLIC_CONVEX_URL (empty string) and
// process.env.NEXT_PUBLIC_SITE_URL (https://www.spectrumweb.co): without them
// the browser bundle throws `process is not defined` at module scope
// (lib/content.ts, lib/convex/region.ts, components/ConvexProvider.tsx).
import { build } from "esbuild";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
// Repository root: four levels above qa-harness
// (qa-harness -> phase dir -> phases -> .planning -> repo).
// Override with REPO_ROOT when running from a copy elsewhere.
const repo = process.env.REPO_ROOT ?? resolve(here, "../../../..");

await build({
  entryPoints: [resolve(here, "entry.tsx")],
  bundle: true,
  platform: "browser",
  format: "iife",
  outfile: resolve(here, "dist/bundle.js"),
  loader: { ".ts": "tsx", ".tsx": "tsx" },
  jsx: "automatic",
  alias: {
    "convex/react": resolve(here, "stubs/convex-react.ts"),
    "@daily-co/daily-js": resolve(here, "stubs/daily-js.ts"),
    "next/link": resolve(here, "stubs/next-link.tsx"),
    "next/navigation": resolve(here, "stubs/next-navigation.ts"),
    "@/components/ConvexProvider": resolve(here, "stubs/convex-provider.tsx"),
    "@": repo,
  },
  define: {
    "process.env.NEXT_PUBLIC_CONVEX_URL": '""',
    "process.env.NEXT_PUBLIC_SITE_URL": '"https://www.spectrumweb.co"',
  },
  logLevel: "info",
});

console.log("bundle ok");
