// Phase 52 browser audit (contrast, 200% text, touch targets), kept in the repo by owner decision 52-3. Start a production
// server first, then:
//   npm run audit:mobile -- http://127.0.0.1:3120
// Writes audit-result.json in the working directory and prints a per-check summary.
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { createRequire } from "node:module";

// axe-core arrives through eslint-config-next -> eslint-plugin-jsx-a11y; resolve it through Node so a missing copy fails
// here with its name rather than as a missing script tag mid-run.
const AXE_PATH = createRequire(import.meta.url).resolve("axe-core/axe.min.js");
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
const ROUTES_TOUCH = [...ROUTES_NORMAL, "/blog/bots-vs-agents"]; // includes /news (.news-figure__caption a) and a prose-heavy article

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

// ---------- (a) reduced motion + 200% root font-size: text past the viewport edge or a clipping ancestor ----------
// Counted: text boxes past the viewport (horizontal), or past the padding box of the nearest clipping ancestor
// (overflow hidden/clip/auto/scroll on either axis). Exempt: visually-hidden (screen-reader-only) text, detected
// by geometry only; exempt elements are listed in srOnlyExempt, never in overflowing.
const measureOverflow = () => {
  const describeEl = (node) => {
    const cls = (typeof node.className === "string" ? node.className : "")
      .trim().split(/\s+/).filter(Boolean).slice(0, 3).map((c) => `.${c}`).join("");
    return `${node.tagName.toLowerCase()}${node.id ? `#${node.id}` : ""}${cls}`;
  };
  const EPS = 0.5;
  const vw = window.innerWidth;
  const clipping = new Set(["hidden", "clip", "auto", "scroll"]);
  const num = (v) => {
    const n = parseFloat(v);
    return Number.isFinite(n) ? n : null;
  };
  // clip-path inset() operand, resolved against the box dimension a percentage refers to.
  const insetPx = (token, ref) => (token.endsWith("%") ? (parseFloat(token) / 100) * ref : parseFloat(token));

  // Geometry that hides one element's own box from sighted users (the sr-only pattern). A box of 1px in either
  // dimension counts only when the element clips its own content; a real 1px-tall link with visible text does not.
  const hiddenGeometry = (cs, r) => {
    const clipsOwn = clipping.has(cs.overflowX) || clipping.has(cs.overflowY);
    if ((r.width <= 1 || r.height <= 1) && clipsOwn) return "box<=1px";
    if (cs.position === "absolute" || cs.position === "fixed") {
      const left = num(cs.left);
      const top = num(cs.top);
      if ((left !== null && left <= -1000) || (top !== null && top <= -1000)) return "offscreen";
      const clip = cs.clip.match(/^rect\((.*)\)$/);
      if (clip) {
        const [t, rt, b, l] = clip[1].split(/[\s,]+/).filter(Boolean).map((v) => parseFloat(v));
        if (rt - l <= 1 || b - t <= 1) return "clip-rect";
      }
    }
    const inset = cs.clipPath.match(/^inset\(([^)]*?)(?:\s+round\s[^)]*)?\)$/);
    if (inset) {
      const [t, rt = t, b = t, l = rt] = inset[1].trim().split(/\s+/);
      const remW = r.width - insetPx(l, r.width) - insetPx(rt, r.width);
      const remH = r.height - insetPx(t, r.height) - insetPx(b, r.height);
      if (remW <= 1 || remH <= 1) return "clip-path";
    }
    return null;
  };
  // An element is visually hidden only if its own box has sr-only geometry. Ancestors are not consulted, so a
  // zero-height wrapper does not exempt descendants that overflow the viewport.
  const hiddenReason = (el) => hiddenGeometry(getComputedStyle(el), el.getBoundingClientRect());

  const overflowing = [];
  const srOnlyExempt = [];
  for (const el of document.body.querySelectorAll("*")) {
    const hasOwnText = Array.from(el.childNodes).some(
      (n) => n.nodeType === Node.TEXT_NODE && n.textContent.trim().length > 0,
    );
    if (!hasOwnText) continue;
    const cs = getComputedStyle(el);
    if (cs.display === "none" || cs.visibility === "hidden") continue;
    const r = el.getBoundingClientRect();
    if (r.width === 0 && r.height === 0) continue;

    // Nearest ancestor whose overflow clips its content; overflow does not apply to inline boxes.
    let clipper = null;
    for (let p = el.parentElement; p; p = p.parentElement) {
      const pcs = getComputedStyle(p);
      if (pcs.display !== "inline" && (clipping.has(pcs.overflowX) || clipping.has(pcs.overflowY))) {
        clipper = p;
        break;
      }
    }
    const pastViewport = r.right > vw + EPS || r.left < -EPS;
    let pastClip = false;
    if (clipper) {
      const pr = clipper.getBoundingClientRect();
      const padLeft = pr.left + clipper.clientLeft;
      const padTop = pr.top + clipper.clientTop;
      pastClip =
        r.left < padLeft - EPS ||
        r.right > padLeft + clipper.clientWidth + EPS ||
        r.top < padTop - EPS ||
        r.bottom > padTop + clipper.clientHeight + EPS;
    }
    if (!pastViewport && !pastClip) continue;

    const base = {
      selector: describeEl(el),
      text: el.textContent.trim().replace(/\s+/g, " ").slice(0, 80),
      left: Math.round(r.left * 10) / 10,
      right: Math.round(r.right * 10) / 10,
      width: Math.round(r.width * 10) / 10,
    };
    // Off-canvas by design: the skip link (until keyboard focus) and the aria-hidden spam honeypot field. Both are reported as exempt, not hidden.
    const reason = el.closest(".skip-link")
      ? "skip link: off-canvas until keyboard focus"
      : el.closest(".field--trap")
        ? "honeypot field: off-screen, aria-hidden, tabIndex -1 by design"
        : hiddenReason(el);
    if (reason) {
      srOnlyExempt.push({ ...base, reason });
      continue;
    }
    overflowing.push({ ...base, clippedByAncestor: clipper !== null, pastViewport, pastClip });
  }
  return {
    viewportWidth: vw,
    documentScrollWidth: document.documentElement.scrollWidth,
    overflowing,
    srOnlyExempt,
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
        srOnlyExemptCount: 0,
        srOnlyExempt: [],
      };
      try {
        const resp = await gotoPage(page, entry.url);
        entry.httpStatus = resp ? resp.status() : null;
        await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
        await sleep(300);
        Object.assign(entry, await page.evaluate(measureOverflow));
        entry.clippedCount = entry.overflowing.filter((o) => o.pastClip).length;
        entry.overflowingCount = entry.overflowing.length;
        entry.srOnlyExemptCount = entry.srOnlyExempt.length;
      } catch (err) {
        report.errors.push({ check: "reducedMotion200Text", viewport: entry.viewport, route, error: errorText(err) });
      }
      report.reducedMotion200Text.push(entry);
      console.log(
        `[a] ${entry.viewport} ${route} (status ${entry.httpStatus}): ${entry.overflowingCount} text element(s) past viewport or clipping ancestor, ${entry.srOnlyExemptCount} sr-only exempt`,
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
  // Self-only sr-only test, mirroring measureOverflow's hiddenGeometry. page.evaluate needs a self-contained function.
  const srOnlyGeometry = (cs, r) => {
    const clipping = new Set(["hidden", "clip", "auto", "scroll"]);
    const num = (v) => {
      const n = parseFloat(v);
      return Number.isFinite(n) ? n : null;
    };
    const insetPx = (token, ref) => (token.endsWith("%") ? (parseFloat(token) / 100) * ref : parseFloat(token));
    if ((r.width <= 1 || r.height <= 1) && (clipping.has(cs.overflowX) || clipping.has(cs.overflowY))) return true;
    if (cs.position === "absolute" || cs.position === "fixed") {
      const left = num(cs.left);
      const top = num(cs.top);
      if ((left !== null && left <= -1000) || (top !== null && top <= -1000)) return true;
      const clip = cs.clip.match(/^rect\((.*)\)$/);
      if (clip) {
        const [t, rt, b, l] = clip[1].split(/[\s,]+/).filter(Boolean).map((v) => parseFloat(v));
        if (rt - l <= 1 || b - t <= 1) return true;
      }
    }
    const inset = cs.clipPath.match(/^inset\(([^)]*?)(?:\s+round\s[^)]*)?\)$/);
    if (inset) {
      const [t, rt = t, b = t, l = rt] = inset[1].trim().split(/\s+/);
      const remW = r.width - insetPx(l, r.width) - insetPx(rt, r.width);
      const remH = r.height - insetPx(t, r.height) - insetPx(b, r.height);
      if (remW <= 1 || remH <= 1) return true;
    }
    return false;
  };
  let checked = 0;
  let skippedVisuallyHidden = 0;
  const undersized = [];
  for (const el of document.querySelectorAll("a, button, input, select, textarea")) {
    const cs = getComputedStyle(el);
    if (cs.display === "none" || cs.visibility === "hidden" || Number(cs.opacity) === 0) continue;
    const r = el.getBoundingClientRect();
    if (r.width === 0 && r.height === 0) continue;
    if (r.right <= 0 || r.bottom <= 0 || r.left >= vw || r.top >= vh) continue; // outside initial viewport
    if (srOnlyGeometry(cs, r)) {
      skippedVisuallyHidden++; // sr-only clip elements: own box only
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
      srOnlyExempt: sum(report.reducedMotion200Text, (e) => e.srOnlyExemptCount),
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
