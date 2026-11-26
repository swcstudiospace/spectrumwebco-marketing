// Full-site visual audit (see scripts/visual-audit/README.md). It audits a deployed site, never a local server:
// AUDIT_BASE_URL is required, and nothing here starts a web server.
import { defineConfig, type PlaywrightTestProject } from "@playwright/test";
import path from "node:path";

type Engine = "chromium" | "webkit";
type Viewport = { engine: Engine; width: number; height: number; dpr: number; touch: boolean };

export type AuditProjectMeta = {
  role: "init" | "audit" | "report";
  /** "all" audits every route; "core" only the routes marked core in routes.ts. */
  routeSet: "all" | "core";
  touch: boolean;
};

const BASE_URL = process.env.AUDIT_BASE_URL?.replace(/\/$/, "");
if (!BASE_URL) throw new Error("Set AUDIT_BASE_URL to the deployment to audit, for example https://www.spectrumweb.co");
const RUN = process.env.AUDIT_RUN?.trim() || "local";
const OUT = path.join("/tmp/visual-audit", RUN);

// Phones and tablets are touch devices, so they also get the tap-target check.
const VIEWPORTS: Viewport[] = [
  { engine: "chromium", width: 320, height: 568, dpr: 3, touch: true },
  { engine: "chromium", width: 375, height: 812, dpr: 3, touch: true },
  { engine: "chromium", width: 390, height: 844, dpr: 3, touch: true },
  { engine: "chromium", width: 414, height: 896, dpr: 3, touch: true },
  { engine: "chromium", width: 844, height: 390, dpr: 3, touch: true },
  { engine: "chromium", width: 768, height: 1024, dpr: 2, touch: true },
  { engine: "chromium", width: 1024, height: 768, dpr: 2, touch: true },
  { engine: "chromium", width: 1280, height: 800, dpr: 1, touch: false },
  { engine: "chromium", width: 1366, height: 768, dpr: 1, touch: false },
  { engine: "chromium", width: 1440, height: 900, dpr: 1, touch: false },
  { engine: "chromium", width: 1440, height: 900, dpr: 2, touch: false },
  { engine: "chromium", width: 1920, height: 1080, dpr: 1, touch: false },
  { engine: "chromium", width: 2560, height: 1440, dpr: 1, touch: false },
  { engine: "webkit", width: 390, height: 844, dpr: 3, touch: true },
  { engine: "webkit", width: 768, height: 1024, dpr: 2, touch: true },
  { engine: "webkit", width: 1440, height: 900, dpr: 1, touch: false },
  { engine: "webkit", width: 1920, height: 1080, dpr: 1, touch: false },
];

const projectName = (v: Viewport) => `${v.engine}-${v.width}x${v.height}@${v.dpr}x`;

// AUDIT_MATRIX=tiered (the default) runs every route on these projects and the core routes on the rest, which keeps a
// full run near an hour on one machine; AUDIT_MATRIX=full runs every route everywhere.
const PRIMARY = new Set(["chromium-390x844@3x", "chromium-1280x800@1x", "chromium-1440x900@1x", "chromium-1920x1080@1x", "webkit-390x844@3x", "webkit-768x1024@2x", "webkit-1440x900@1x", "webkit-1920x1080@1x"]);
const FULL = process.env.AUDIT_MATRIX === "full";
// AUDIT_PROJECTS narrows the run to a comma list of project names, for a quick pass.
const ONLY = process.env.AUDIT_PROJECTS?.split(",").map((name) => name.trim()).filter(Boolean) ?? [];
const unknown = ONLY.filter((name) => !VIEWPORTS.some((v) => projectName(v) === name));
if (unknown.length) throw new Error(`Unknown AUDIT_PROJECTS: ${unknown.join(", ")}. Known: ${VIEWPORTS.map(projectName).join(", ")}`);

// SwiftShader gives headless Chromium a software WebGL context, so the three.js stage boots instead of the CSS fallback.
const CHROMIUM_ARGS = ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"];

const auditProjects: PlaywrightTestProject[] = VIEWPORTS.filter((v) => !ONLY.length || ONLY.includes(projectName(v))).map((v) => {
  const metadata: AuditProjectMeta = { role: "audit", routeSet: FULL || PRIMARY.has(projectName(v)) ? "all" : "core", touch: v.touch };
  return {
    name: projectName(v),
    dependencies: ["init"],
    metadata,
    use: {
      browserName: v.engine,
      viewport: { width: v.width, height: v.height },
      deviceScaleFactor: v.dpr,
      // Firefox is the only engine without isMobile; both engines used here support it.
      isMobile: v.touch && v.width < 1024,
      hasTouch: v.touch,
      launchOptions: v.engine === "chromium" ? { args: CHROMIUM_ARGS } : {},
    },
  };
});

const initMeta: AuditProjectMeta = { role: "init", routeSet: "all", touch: false };
const reportMeta: AuditProjectMeta = { role: "report", routeSet: "all", touch: false };

export default defineConfig({
  testDir: "scripts/visual-audit",
  testMatch: "audit.spec.ts",
  fullyParallel: true,
  workers: Number(process.env.AUDIT_WORKERS ?? 4),
  retries: 0,
  // A long page at a small viewport takes well over a hundred scroll steps, and on a busy machine software WebGL makes
  // each screenshot take seconds.
  timeout: 25 * 60_000,
  reporter: [["list"], ["json", { outputFile: path.join(OUT, "playwright-report.json") }]],
  outputDir: path.join(OUT, "playwright-output"),
  use: { baseURL: BASE_URL, ignoreHTTPSErrors: false, trace: "off", screenshot: "off", video: "off" },
  projects: [
    // init clears the run directory; report runs as its teardown, after every audit project, and merges the findings.
    { name: "init", metadata: initMeta, teardown: "report" },
    { name: "report", metadata: reportMeta },
    ...auditProjects,
  ],
});
