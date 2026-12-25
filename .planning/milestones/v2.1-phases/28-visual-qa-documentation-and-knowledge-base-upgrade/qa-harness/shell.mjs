// Builds shell.html from a real prerendered page (.next/server/app/about.html)
// so the harness runs inside production chrome and CSS: same <html> classes,
// same inlined CSS (globals + cyber + members), same SiteHeader / SiteFooter /
// Hud markup. The page's <main> is replaced with the exact meetings-page
// wrapper containing the harness root div, with the page’s 76px top margin, data-meeting-page marker and Hud-off rule. All Next runtime <script> tags are
// dropped: the harness bundle owns the page. Requires `npm run build` first.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const repo = process.env.REPO_ROOT ?? resolve(here, "../../../..");
const src = join(repo, ".next/server/app/about.html");

const html = readFileSync(src, "utf8");
const stripScripts = (s) => s.replace(/<script[\s\S]*?<\/script>/g, "");

const htmlTag = html.match(/<html[^>]*>/)?.[0] ?? '<html lang="en-AU">';
const head = html.slice(html.indexOf("<head>") + 6, html.indexOf("</head>"));
const fontPreload = [...head.matchAll(/<link rel="preload"[^>]*font[^>]*>/g)].map((m) => m[0]).join("\n");
const inlinedCss = [...head.matchAll(/<style data-precedence="next"[^>]*>([\s\S]*?)<\/style>/g)]
  .map((m) => `<style>${m[1]}</style>`)
  .join("\n");

const bodyStart = html.indexOf("<body>");
const mainStart = html.indexOf("<main");
const mainEnd = html.indexOf("</main>") + "</main>".length;
const bodyEnd = html.indexOf("</body>");
if (bodyStart < 0 || mainStart < 0 || mainEnd <= mainStart || bodyEnd < 0) {
  throw new Error("about.html chrome not recognised; rebuild or update shell.mjs");
}
const preMain = stripScripts(html.slice(bodyStart + "<body>".length, mainStart));
const postMain = stripScripts(html.slice(mainEnd, bodyEnd));

const shell = `<!doctype html>
${htmlTag}
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
${fontPreload}
${inlinedCss}
<style>.veil{display:none}</style>
</head>
<body>
${preMain}
<main id="main" data-meeting-page="" style="max-width:1040px;margin:76px auto;padding:0 24px 64px;color:#1a0f33"><style>main[data-meeting-page] ~ .hud{display:none}</style><div id="root"></div></main>
${postMain}
<script src="/bundle.js"></script>
</body>
</html>
`;

writeFileSync(join(here, "shell.html"), shell);
console.log("shell ok:", shell.length, "bytes");
