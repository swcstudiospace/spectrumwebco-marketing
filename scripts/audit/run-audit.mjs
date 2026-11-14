// Phase 52 browser audit (contrast, 200% text, touch targets). Start a production server first, then:
//   node scripts/audit/run-audit.mjs http://127.0.0.1:3120
// Writes audit-result.json in the working directory and prints a per-check summary.
import { chromium } from "playwright";
import { writeFileSync } from "node:fs";

const REPO = process.cwd();
const AXE_PATH = `${REPO}/node_modules/axe-core/axe.min.js`;
const OUT_PATH = "audit-result.json";
const BASE = (process.argv[2] || "http://127.0.0.1:3120").replace(/\/+$/, "");
const TOUCH_MIN_PX = 44;
const CONTRAST_OPTIONS = { runOnly: { type: "rule", values: ["color-contrast"] } };

const VIEWPORTS_REDUCED = [
  { width: 320, height: 700 },
  { width: 390, height: 844 },
];
const ROUTES_REDUCED = ["/tools", "/news", "/blog"];

const VIEWPORTS_NORMAL = [
  { width: 1536, height: 864 },
  { width: 1920, height: 1080 },
];
const ROUTES_NORMAL = ["/", "/tools", "/services", "/products", "/blog", "/news", "/guides", "/case-studies"];

const VIEWPORTS_DESKTOP = [
  { width: 900, height: 800 },
  { width: 1440, height: 900 },
];
const ROUTES_DESKTOP = ["/blog", "/news", "/case-studies"];

const VIEWPORTS_TOUCH = [
  { width: 768, height: 1024 },
  { width: 390, height: 844 },
];
const ROUTES_TOUCH = ROUTES_NORMAL; // includes /news (.news-figure__caption a)

const vpName = (v) => `${v.width}x${v.height}`;
const pageUrl = (route) => `${BASE}${route}`;
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const errorText = (err) => String((err && err.message) || err);

const report = {
  meta: { base: BASE, startedAt: new Date().toISOString(), finishedAt: null, axeVersion: null, touchMinPx: TOUCH_MIN_PX },
  reducedMotion200Text: [],
  contrastNormalMotion: [],
  contrastDesktop: [],
  touchTargets: [],
  summary: {},
  errors: [],
};

async function gotoPage(page, url) {
  const resp = await page.goto(url, { waitUntil: "load", timeout: 30000 });
  await page.waitForLoadState("networkidle", { timeout: 10000 }).catch(() => {});
  await sleep(800); // let entrance animations settle before measuring
  return resp;
}

// ---------- (a) reduced motion + 200% root font-size: elements past the viewport edge ----------
const measureOverflow = () => {
  const describeEl = (node) => {
    const cls = (typeof node.className === "string" ? node.className : "")
      .trim().split(/\s+/).filter(Boolean).slice(0, 3).map((c) => `.${c}`).join("");
    return `${node.tagName.toLowerCase()}${node.id ? `#${node.id}` : ""}${cls}`;
  };
  const vw = window.innerWidth;
  const clipping = new Set(["hidden", "clip", "auto", "scroll"]);
  const overflowing = [];
  for (const el of document.body.querySelectorAll("*")) {
    const hasOwnText = Array.from(el.childNodes).some(
      (n) => n.nodeType === Node.TEXT_NODE && n.textContent.trim().length > 0,
    );
    if (!hasOwnText) continue;
    const cs = getComputedStyle(el);
    if (cs.display === "none" || cs.visibility === "hidden") continue;
    const r = el.getBoundingClientRect();
    if (r.width === 0 && r.height === 0) continue;
    if (r.right <= vw + 0.5 && r.left >= -0.5) continue;
    let clippedByAncestor = false;
    for (let p = el.parentElement; p; p = p.parentElement) {
      if (clipping.has(getComputedStyle(p).overflowX)) {
        clippedByAncestor = true;
        break;
      }
    }
    overflowing.push({
      selector: describeEl(el),
      text: el.textContent.trim().replace(/\s+/g, " ").slice(0, 80),
      left: Math.round(r.left * 10) / 10,
      right: Math.round(r.right * 10) / 10,
      width: Math.round(r.width * 10) / 10,
      clippedByAncestor,
    });
  }
  return {
    viewportWidth: vw,
    documentScrollWidth: document.documentElement.scrollWidth,
    overflowing,
  };
};

async function checkReducedMotion200Text(browser) {
  for (const viewport of VIEWPORTS_REDUCED) {
    const context = await browser.newContext({ viewport, reducedMotion: "reduce" });
    const page = await context.newPage();
    for (const route of ROUTES_REDUCED) {
      const entry = {
        viewport: vpName(viewport),
        route,
        url: pageUrl(route),
        httpStatus: null,
        viewportWidth: null,
        documentScrollWidth: null,
        overflowingCount: 0,
        overflowing: [],
      };
      try {
        const resp = await gotoPage(page, entry.url);
        entry.httpStatus = resp ? resp.status() : null;
        await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
        await sleep(300);
        Object.assign(entry, await page.evaluate(measureOverflow));
        entry.clippedCount = entry.overflowing.filter((o) => o.clippedByAncestor).length;
        entry.overflowingCount = entry.overflowing.length - entry.clippedCount;
      } catch (err) {
        report.errors.push({ check: "reducedMotion200Text", viewport: entry.viewport, route, error: errorText(err) });
      }
      report.reducedMotion200Text.push(entry);
      console.log(
        `[a] ${entry.viewport} ${route} (status ${entry.httpStatus}): ${entry.overflowingCount} text element(s) past viewport edge`,
      );
    }
    await context.close();
  }
}

// ---------- (b)/(c) axe color-contrast only ----------
async function checkContrast(browser, tag, viewports, routes, bucket) {
  for (const viewport of viewports) {
    const context = await browser.newContext({ viewport, reducedMotion: "no-preference" });
    const page = await context.newPage();
    for (const route of routes) {
      const entry = {
        viewport: vpName(viewport),
        route,
        url: pageUrl(route),
        httpStatus: null,
        violationCount: 0,
        nodeCount: 0,
        violations: [],
        incompleteCount: 0,
        incomplete: [],
      };
      try {
        const resp = await gotoPage(page, entry.url);
        entry.httpStatus = resp ? resp.status() : null;
        await page.addScriptTag({ path: AXE_PATH });
        const res = await page.evaluate(async (opts) => {
          const run = await window.axe.run(document, opts);
          const shape = (list) =>
            list.map((v) => ({
              id: v.id,
              impact: v.impact,
              help: v.help,
              helpUrl: v.helpUrl,
              nodes: v.nodes.map((n) => ({
                target: n.target,
                html: String(n.html).slice(0, 300),
                failureSummary: n.failureSummary,
              })),
            }));
          return { axeVersion: window.axe.version, violations: shape(run.violations), incomplete: shape(run.incomplete) };
        }, CONTRAST_OPTIONS);
        if (!report.meta.axeVersion) report.meta.axeVersion = res.axeVersion;
        entry.violations = res.violations;
        entry.violationCount = res.violations.length;
        entry.nodeCount = res.violations.reduce((sum, v) => sum + v.nodes.length, 0);
        entry.incomplete = res.incomplete;
        entry.incompleteCount = res.incomplete.reduce((sum, v) => sum + v.nodes.length, 0);
      } catch (err) {
        report.errors.push({ check: `contrast-${tag}`, viewport: entry.viewport, route, error: errorText(err) });
      }
      bucket.push(entry);
      console.log(
        `[${tag}] ${entry.viewport} ${route} (status ${entry.httpStatus}): ${entry.violationCount} color-contrast rule(s), ${entry.nodeCount} node(s); ${entry.incompleteCount} incomplete node(s)`,
      );
      for (const v of entry.violations) {
        for (const n of v.nodes) console.log(`      ${JSON.stringify(n.target)} ${n.failureSummary.split("\n")[0]}`);
      }
    }
    await context.close();
  }
}

// ---------- (d) touch targets below 44px among in-viewport a/button/input/select/textarea ----------
const touchProbe = (min) => {
  const describeEl = (node) => {
    const cls = (typeof node.className === "string" ? node.className : "")
      .trim().split(/\s+/).filter(Boolean).slice(0, 3).map((c) => `.${c}`).join("");
    const tag = `${node.tagName.toLowerCase()}${node.id ? `#${node.id}` : ""}`;
    const parent = node.parentElement;
    const parentCls = parent && typeof parent.className === "string"
      ? parent.className.trim().split(/\s+/).filter(Boolean).slice(0, 2).map((c) => `.${c}`).join("")
      : "";
    return {
      selector: `${tag}${cls}`,
      parent: parent ? `${parent.tagName.toLowerCase()}${parent.id ? `#${parent.id}` : ""}${parentCls}` : null,
    };
  };
  const round = (n) => Math.round(n * 10) / 10;
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  let checked = 0;
  let skippedVisuallyHidden = 0;
  const undersized = [];
  for (const el of document.querySelectorAll("a, button, input, select, textarea")) {
    const cs = getComputedStyle(el);
    if (cs.display === "none" || cs.visibility === "hidden" || Number(cs.opacity) === 0) continue;
    const r = el.getBoundingClientRect();
    if (r.width === 0 && r.height === 0) continue;
    if (r.right <= 0 || r.bottom <= 0 || r.left >= vw || r.top >= vh) continue; // outside initial viewport
    if (r.width <= 1 || r.height <= 1) {
      skippedVisuallyHidden++; // sr-only style clip elements
      continue;
    }
    checked++;
    if (r.width < min || r.height < min) {
      const text = (el.innerText || el.value || el.getAttribute("aria-label") || el.getAttribute("title") || "")
        .trim()
        .replace(/\s+/g, " ")
        .slice(0, 80);
      undersized.push({
        tag: el.tagName.toLowerCase(),
        ...describeEl(el),
        text,
        width: round(r.width),
        height: round(r.height),
        top: round(r.top),
        left: round(r.left),
      });
    }
  }
  return { viewportWidth: vw, viewportHeight: vh, checked, skippedVisuallyHidden, undersizedCount: undersized.length, undersized };
};

async function checkTouchTargets(browser) {
  for (const viewport of VIEWPORTS_TOUCH) {
    const context = await browser.newContext({ viewport, reducedMotion: "no-preference" });
    const page = await context.newPage();
    for (const route of ROUTES_TOUCH) {
      const entry = {
        viewport: vpName(viewport),
        route,
        url: pageUrl(route),
        httpStatus: null,
        checked: 0,
        skippedVisuallyHidden: 0,
        undersizedCount: 0,
        undersized: [],
      };
      try {
        const resp = await gotoPage(page, entry.url);
        entry.httpStatus = resp ? resp.status() : null;
        Object.assign(entry, await page.evaluate(touchProbe, TOUCH_MIN_PX));
      } catch (err) {
        report.errors.push({ check: "touchTargets", viewport: entry.viewport, route, error: errorText(err) });
      }
      report.touchTargets.push(entry);
      console.log(
        `[d] ${entry.viewport} ${route} (status ${entry.httpStatus}): ${entry.undersizedCount} of ${entry.checked} in-viewport target(s) < ${TOUCH_MIN_PX}px`,
      );
    }
    await context.close();
  }
}

function buildSummary() {
  const sum = (arr, fn) => arr.reduce((s, x) => s + fn(x), 0);
  return {
    reducedMotion200Text: {
      pages: report.reducedMotion200Text.length,
      overflowingElements: sum(report.reducedMotion200Text, (e) => e.overflowingCount),
    },
    contrastNormalMotion: {
      pages: report.contrastNormalMotion.length,
      violationRules: sum(report.contrastNormalMotion, (e) => e.violationCount),
      violatingNodes: sum(report.contrastNormalMotion, (e) => e.nodeCount),
      incompleteNodes: sum(report.contrastNormalMotion, (e) => e.incompleteCount),
    },
    contrastDesktop: {
      pages: report.contrastDesktop.length,
      violationRules: sum(report.contrastDesktop, (e) => e.violationCount),
      violatingNodes: sum(report.contrastDesktop, (e) => e.nodeCount),
      incompleteNodes: sum(report.contrastDesktop, (e) => e.incompleteCount),
    },
    touchTargets: {
      pages: report.touchTargets.length,
      targetsChecked: sum(report.touchTargets, (e) => e.checked),
      undersized: sum(report.touchTargets, (e) => e.undersizedCount),
    },
    errors: report.errors.length,
  };
}

let browser;
try {
  browser = await chromium.launch({ headless: true });
  await checkReducedMotion200Text(browser);
  await checkContrast(browser, "b", VIEWPORTS_NORMAL, ROUTES_NORMAL, report.contrastNormalMotion);
  await checkContrast(browser, "c", VIEWPORTS_DESKTOP, ROUTES_DESKTOP, report.contrastDesktop);
  await checkTouchTargets(browser);
} catch (err) {
  report.errors.push({ check: "fatal", error: errorText(err) });
  console.error("fatal:", errorText(err));
} finally {
  if (browser) await browser.close().catch(() => {});
  report.meta.finishedAt = new Date().toISOString();
  report.summary = buildSummary();
  writeFileSync(OUT_PATH, JSON.stringify(report, null, 2));
  console.log("summary:", JSON.stringify(report.summary));
  console.log(`wrote ${OUT_PATH}`);
}
