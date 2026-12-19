// Visual audit of a deployed site: each route is scrolled top to bottom at each project's viewport, automated layout
// checks run at every scroll step, and viewport screenshots are kept for review. Findings go to
// /tmp/visual-audit/<AUDIT_RUN>/; the report project merges them into defects.json. Usage: README.md beside this file.
import { test, type Page } from "@playwright/test";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import type { AuditProjectMeta } from "../../playwright.audit.config";
import { auditRoutes } from "./routes";

// RUN names a directory that the prepare step deletes recursively, so it must be one plain path segment.
const RUN = process.env.AUDIT_RUN?.trim() || "local";
if (!/^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/.test(RUN)) {
  throw new Error(
    `AUDIT_RUN must be 1-64 characters of letters, digits, '.', '_' or '-', starting with a letter or digit; got ${JSON.stringify(RUN)}`,
  );
}
const OUT = path.join("/tmp/visual-audit", RUN);
const FRAGMENTS = path.join(OUT, "fragments");
const SHOTS = path.join(OUT, "screenshots");
const RESUME = process.env.AUDIT_RESUME === "1";

const STEP_FRACTION = 0.8;
const STEP_PAUSE_MS = 250;
const CONFIRM_PAUSE_MS = 600;
// Returning to the top replays the hero reveal; on a loaded machine it needs well over a second to finish.
const SHOT_SETTLE_MS = 1_500;
const STAGE_WAIT_MS = 8_000;
const MAX_STEPS = 160;
const MAX_EVIDENCE_SHOTS = 4;
const MAX_APPENDED_WINDOWS = 2;
// Our retired product names: the capitalised names and the old slugs. Lower-case "agent swarm" in prose is a generic
// term, and Moonshot's own "Agent Swarm" (Kimi) is another company's product, so neither is a leftover.
const LEFTOVER = /Agent[ _]?(?:Substrate|Swarm)|agent[-_](?:substrate|swarm)/g;
const THIRD_PARTY = /\b(?:Kimi|Moonshot)\b/;

type Severity = "high" | "medium" | "low";
type Rect = { x: number; y: number; w: number; h: number };
type Finding = { check: string; key: string; element: string; detail: string; rects: Rect[] };
type Defect = {
  id: string;
  run: string;
  route: string;
  viewport: string;
  check: string;
  element: string;
  detail: string;
  severity: Severity;
  screenshot: string;
};
type Fragment = {
  route: string;
  viewport: string;
  status: number | null;
  stage: string;
  steps: number;
  scrollHeight: number;
  appendedWindows: number;
  durationMs: number;
  /** Wall time of load, sweep, screenshots and page-level checks, to see where a slow page spends it. */
  phasesMs: Record<string, number>;
  screenshots: string[];
  defects: Defect[];
  links: string[];
};

const SEVERITY: Record<string, Severity> = {
  "http-status": "high",
  "page-load": "high",
  "horizontal-overflow": "high",
  "text-overlap": "high",
  "interactive-under-header": "high",
  "anchor-under-header": "high",
  "console-error": "high",
  "page-error": "high",
  "failed-request": "high",
  "broken-link": "high",
  "text-clipped": "medium",
  "tap-target": "medium",
  "text-under-header": "high",
  "text-squeezed": "high",
  "leftover-name": "medium",
  "stage-label-over-text": "medium",
  "third-party-request": "low",
  "hud-over-text": "low",
};

const slugOf = (route: string) => (route === "/" ? "home" : route.slice(1).replace(/\//g, "_"));
const defectId = (...parts: string[]) => `${RUN}-${createHash("sha1").update(parts.join("\u0000")).digest("hex").slice(0, 10)}`;

// Runs in the page. Self-contained: Playwright serialises it, so it may not reach anything outside its own body.
// Returns layout findings for the current scroll position.
function inspectViewport(opts: { touch: boolean; firstStep: boolean }): { check: string; key: string; element: string; detail: string; rects: { x: number; y: number; w: number; h: number }[] }[] {
  type R = { x: number; y: number; w: number; h: number };
  const findings: { check: string; key: string; element: string; detail: string; rects: R[] }[] = [];
  const vw = document.documentElement.clientWidth;
  const vh = window.innerHeight;
  const styles = new Map<Element, CSSStyleDeclaration>();
  const css = (el: Element) => {
    let style = styles.get(el);
    if (!style) {
      style = getComputedStyle(el);
      styles.set(el, style);
    }
    return style;
  };
  const toR = (r: DOMRect | R): R => ("w" in r ? r : { x: r.left, y: r.top, w: r.width, h: r.height });
  const intersect = (a: R, b: R): R | null => {
    const x = Math.max(a.x, b.x);
    const y = Math.max(a.y, b.y);
    const w = Math.min(a.x + a.w, b.x + b.w) - x;
    const h = Math.min(a.y + a.h, b.y + b.h) - y;
    return w > 0 && h > 0 ? { x, y, w, h } : null;
  };
  // Stable classes only: state classes (is-*, has-*) change while scrolling and would split one defect into several.
  const selector = (el: Element) => {
    const parts: string[] = [];
    let node: Element | null = el;
    for (let depth = 0; node && depth < 4; depth++) {
      let part = node.tagName.toLowerCase();
      if (node.id) {
        parts.unshift(`${part}#${node.id}`);
        break;
      }
      const classes = [...node.classList].filter((c) => !/^(is|has)-/.test(c)).slice(0, 2);
      if (classes.length) part += `.${classes.join(".")}`;
      parts.unshift(part);
      node = node.parentElement;
    }
    return parts.join(" > ");
  };
  const excerpt = (el: Element) => (el.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 48);
  const describe = (el: Element) => {
    const text = excerpt(el);
    return text ? `${selector(el)} "${text}"` : selector(el);
  };
  const opacity = (el: Element) => {
    let value = 1;
    for (let node: Element | null = el; node; node = node.parentElement) value *= Number(css(node).opacity);
    return value;
  };
  // The viewport and every overflow-clipping ancestor (the element itself included) cut what is visible.
  type Clip = { el: Element; box: R; x: boolean; y: boolean; scroller: boolean };
  const clipChain = (el: Element) => {
    const chain: Clip[] = [];
    for (let node: Element | null = el; node && node !== document.documentElement; node = node.parentElement) {
      const style = css(node);
      const x = style.overflowX !== "visible";
      const y = style.overflowY !== "visible";
      if (!x && !y) continue;
      const box = node.getBoundingClientRect();
      const inner = { x: box.left + node.clientLeft, y: box.top + node.clientTop, w: node.clientWidth, h: node.clientHeight };
      const scroller = ["auto", "scroll"].includes(style.overflowX) || ["auto", "scroll"].includes(style.overflowY);
      chain.push({ el: node, box: inner, x, y, scroller });
    }
    return chain;
  };
  const clipRect = (rect: R, chain: Clip[]): R | null => {
    let out: R | null = intersect(rect, { x: 0, y: 0, w: vw, h: vh });
    for (const clip of chain) {
      if (!out) return null;
      const box = { x: clip.x ? clip.box.x : -1e6, y: clip.y ? clip.box.y : -1e6, w: clip.x ? clip.box.w : 2e6, h: clip.y ? clip.box.h : 2e6 };
      out = intersect(out, box);
    }
    return out;
  };
  const header = document.querySelector("[data-header]");
  const headerRect = header ? toR(header.getBoundingClientRect()) : null;
  const add = (check: string, key: string, element: string, detail: string, rects: R[]) => findings.push({ check, key, element, detail, rects });

  // Hit testing must see every layer, including pointer-events:none stage labels and decorative overlays. The override
  // restyles the whole document, so it is applied only when a step first needs a hit test.
  // Held in an object: TypeScript would narrow a plain `let` to null at the finally block, unaware of the closure.
  const hitOverride: { style: HTMLStyleElement | null } = { style: null };
  const hitStack = (x: number, y: number) => {
    if (!hitOverride.style) {
      hitOverride.style = document.createElement("style");
      hitOverride.style.textContent = "*{pointer-events:auto!important}";
      document.head.append(hitOverride.style);
    }
    return document.elementsFromPoint(x, y);
  };
  try {
    // Horizontal overflow, with the outermost elements that stick out past the viewport and are not clipped.
    if (document.documentElement.scrollWidth > document.documentElement.clientWidth + 1) {
      const culprits: string[] = [];
      for (const el of document.body.querySelectorAll("*")) {
        const r = el.getBoundingClientRect();
        if (r.width === 0 || (r.right <= vw + 1 && r.left >= -1)) continue;
        const parent = el.parentElement;
        const pr = parent?.getBoundingClientRect();
        if (pr && (pr.right > vw + 1 || pr.left < -1)) continue;
        if (clipChain(parent ?? el).some((c) => c.x && c.el !== el)) continue;
        culprits.push(`${selector(el)} (${Math.round(r.left)}..${Math.round(r.right)})`);
        if (culprits.length >= 3) break;
      }
      add(
        "horizontal-overflow",
        `overflow:${culprits[0] ?? "unknown"}`,
        culprits[0] ?? "document",
        `scrollWidth ${document.documentElement.scrollWidth} > clientWidth ${document.documentElement.clientWidth}; sticking out: ${culprits.join(", ") || "none found"}`,
        [],
      );
    }

    // Visible text: each element that owns a non-blank text node, with the line boxes of that direct text.
    type TextBox = { el: Element; lines: R[]; inStage: boolean; inHeader: boolean; inFixed: boolean };
    const texts: TextBox[] = [];
    const owners = new Map<Element, Text[]>();
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode: (node) => (node.nodeValue && node.nodeValue.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT),
    });
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const owner = node.parentElement;
      if (!owner || owner.closest("script,style,noscript,template,svg,[data-audit-overlay]")) continue;
      const list = owners.get(owner) ?? [];
      list.push(node as Text);
      owners.set(owner, list);
    }
    const range = document.createRange();
    for (const [el, nodes] of owners) {
      const box = el.getBoundingClientRect();
      if (box.bottom < 0 || box.top > vh || box.right < 0 || box.left > vw) continue;
      if (css(el).visibility === "hidden" || opacity(el) < 0.15) continue;
      const chain = clipChain(el);
      const lines: R[] = [];
      for (const node of nodes) {
        range.selectNodeContents(node);
        for (const raw of range.getClientRects()) {
          if (raw.width < 2 || raw.height < 2) continue;
          const line = toR(raw);
          const visible = clipRect(line, chain);
          if (!visible || visible.w < 2 || visible.h < 2) continue;
          lines.push(visible);
          // Text cut by its own box or an ancestor: a scroller is meant to clip, and so is an ellipsis or line clamp.
          // Clip boxes outside the nearest scroller never count: a table cell scrolled out of its region is clipped
          // by that region first, and only reads as cut by <body> because its line box runs past the page edge.
          const scrollerAt = chain.findIndex((clip) => clip.scroller);
          const cut = (scrollerAt < 0 ? chain : chain.slice(0, scrollerAt)).find((clip) => {
            const s = css(clip.el);
            if (s.textOverflow === "ellipsis" || (s.webkitLineClamp && s.webkitLineClamp !== "none")) return false;
            // A line box is taller than its glyphs, so a per-word reveal mask may trim its leading without cutting ink.
            const slackY = Math.max(3, line.h * 0.15);
            const overX = clip.x && (line.x < clip.box.x - 2 || line.x + line.w > clip.box.x + clip.box.w + 2);
            const overY = clip.y && (line.y < clip.box.y - slackY || line.y + line.h > clip.box.y + clip.box.h + slackY);
            return overX || overY;
          });
          // Scroll-linked reveals are still running on copy entering at the bottom edge or leaving at the top, so only
          // copy in the reading band of the viewport counts as cut.
          const centre = line.y + line.h / 2;
          // A reveal word still translating inside its mask is an animation in progress, not a layout cut: under
          // load the scroll-synced rise can outlast the recheck. Only text at rest (no transform between it and the
          // clip box) counts.
          let moving = false;
          for (let n: Element | null = el; n && n !== cut?.el; n = n.parentElement) {
            const t = css(n).transform;
            if (t && t !== "none" && t !== "matrix(1, 0, 0, 1, 0, 0)") moving = true;
          }
          if (cut && !moving && cut.box.w > 4 && cut.box.h > 4 && centre > vh * 0.15 && centre < vh * 0.75) {
            // Report the text block, not each per-word span, so one cut heading is one finding.
            const block = el.closest("h1,h2,h3,h4,h5,h6,p,li,dd,figcaption,blockquote,button,label") ?? el;
            add("text-clipped", `clip:${describe(block)}`, describe(block), `text line ${Math.round(line.w)}x${Math.round(line.h)} cut by ${cut.el === el ? "its own box" : selector(cut.el)} (${Math.round(cut.box.w)}x${Math.round(cut.box.h)})`, [visible]);
          }
        }
      }
      if (!lines.length) continue;
      // A column squeezed to a word or a letter wide: four or more lines in a containing block narrower than three em.
      // The block is measured rather than the line boxes, so short runs between links (the ", " in a source list, or
      // lines scrolled out of view) never read as a squeezed column.
      const em = parseFloat(css(el).fontSize) || 16;
      let block: Element = el;
      while (block.parentElement && ["inline", "contents"].includes(css(block).display)) block = block.parentElement;
      // Content-box width: a padded badge is wider than the room its text actually gets.
      const bs = css(block);
      const blockWidth = block.getBoundingClientRect().width - [bs.paddingLeft, bs.paddingRight, bs.borderLeftWidth, bs.borderRightWidth].reduce((sum, v) => sum + (parseFloat(v) || 0), 0);
      if (lines.length >= 4 && css(el).writingMode.startsWith("horizontal") && blockWidth < em * 3) {
        add("text-squeezed", `squeeze:${describe(el)}`, describe(el), `${lines.length} lines in a ${Math.round(blockWidth)}px wide ${selector(block)} (font ${Math.round(em)}px)`, lines.slice(0, 1));
      }
      let inFixed = false;
      for (let node: Element | null = el; node && !inFixed; node = node.parentElement) inFixed = css(node).position === "fixed";
      texts.push({ el, lines, inStage: !!el.closest(".stage"), inHeader: !!header && header.contains(el), inFixed });
    }

    // An element painted over another at a point: everything above it in the hit stack that has an opaque fill.
    const opaque = (el: Element) => {
      if (["IMG", "VIDEO", "CANVAS", "IFRAME"].includes(el.tagName)) return true;
      const bg = css(el).backgroundColor.match(/[\d.]+/g)?.map(Number) ?? [];
      return bg.length >= 3 && (bg.length < 4 || (bg[3] ?? 0) >= 0.85) && opacity(el) >= 0.85;
    };
    // A translucent card or a frosted (backdrop-filter) panel is enough to keep a label behind it from reading through.
    const veiled = (el: Element) => {
      const bg = css(el).backgroundColor.match(/[\d.]+/g)?.map(Number) ?? [];
      return opaque(el) || css(el).backdropFilter !== "none" || (bg.length >= 4 && (bg[3] ?? 0) >= 0.5);
    };
    // Index of the element (or its descendant) in the hit stack at the point, and whether an opaque layer that is not its
    // ancestor sits above it there.
    const layer = (stack: Element[], el: Element) => {
      const index = stack.findIndex((hit) => hit === el || el.contains(hit));
      if (index < 0) return { index, covered: true };
      const covered = stack.slice(0, index).some((hit) => !hit.contains(el) && !el.contains(hit) && opaque(hit));
      return { index, covered };
    };

    const labels = [...document.querySelectorAll(".stage-label")].filter((label) => {
      const r = label.getBoundingClientRect();
      return r.width > 0 && css(label).display !== "none" && css(label).visibility !== "hidden" && opacity(label) >= 0.15;
    });
    const isLabelText = (el: Element) => labels.some((label) => label.contains(el));

    // Copy under the fixed header at page load: the hero starts too high for this viewport.
    if (opts.firstStep && headerRect) {
      const headerBottom = headerRect.y + headerRect.h;
      for (const t of texts) {
        if (t.inHeader || t.inFixed || t.inStage || isLabelText(t.el)) continue;
        const under = t.lines.find((line) => line.y < headerBottom - 1 && line.y + line.h > headerRect.y);
        if (under) add("text-under-header", `under:${describe(t.el)}`, describe(t.el), `line top ${Math.round(under.y)}px is above the header bottom ${Math.round(headerBottom)}px at page load`, [under]);
      }
    }

    // Text over text: line boxes of two unrelated text owners crossing by more than 4px each way, both painted there.
    const flow = texts.filter((t) => !t.inHeader && !isLabelText(t.el));
    for (let i = 0; i < flow.length; i++) {
      const a = flow[i];
      if (!a) continue;
      for (let j = i + 1; j < flow.length; j++) {
        const b = flow[j];
        if (!b || a.el.contains(b.el) || b.el.contains(a.el)) continue;
        let hit: R | null = null;
        for (const la of a.lines) {
          for (const lb of b.lines) {
            const x = intersect(la, lb);
            if (x && x.w > 4 && x.h > 4) hit = x;
          }
        }
        if (!hit) continue;
        const cx = hit.x + hit.w / 2;
        const cy = hit.y + hit.h / 2;
        if (headerRect && cy < headerRect.y + headerRect.h) continue;
        const stack = hitStack(cx, cy);
        const la = layer(stack, a.el);
        const lb = layer(stack, b.el);
        if (la.covered || lb.covered) continue;
        const [first, second] = [describe(a.el), describe(b.el)].sort();
        // Page copy passing under a fixed HUD is expected while scrolling; it is kept, but as a low cosmetic finding.
        const hud = a.inFixed !== b.inFixed;
        // A HUD readout changes every frame, so its finding is keyed on the two selectors alone.
        const key = hud ? `hud:${[selector(a.el), selector(b.el)].sort().join("|")}` : `overlap:${first}|${second}`;
        add(hud ? "hud-over-text" : "text-overlap", key, `${first} ⟂ ${second}`, `text boxes cross by ${Math.round(hit.w)}x${Math.round(hit.h)}px`, [hit]);
      }
    }

    // Stage labels over chapter copy. The label has an opaque pill, so a label drawn above text hides it; a label
    // drawn behind text with nothing opaque between them shows through it.
    for (const label of labels) {
      const lr = toR(label.getBoundingClientRect());
      for (const t of texts) {
        if (t.inStage || t.inHeader || t.inFixed) continue;
        const hit = t.lines.map((line) => intersect(line, lr)).find((x) => x && x.w > 4 && x.h > 4);
        if (!hit) continue;
        const stack = hitStack(hit.x + hit.w / 2, hit.y + hit.h / 2);
        const labelIndex = stack.findIndex((h) => h === label || label.contains(h));
        const textLayer = layer(stack, t.el);
        if (labelIndex < 0 || textLayer.index < 0) continue;
        let detail: string;
        if (labelIndex < textLayer.index) detail = "label drawn above the text and hides it";
        // Everything between them counts, the text's own card included: its fill paints over a label behind it.
        else if (!textLayer.covered && !stack.slice(textLayer.index + 1, labelIndex).some((h) => h !== t.el && veiled(h))) detail = "label shows through the text";
        else continue;
        const text = (label.getAttribute("data-text") ?? label.textContent ?? "").trim();
        add("stage-label-over-text", `label:${text}|${describe(t.el)}`, `.stage-label "${text}" over ${describe(t.el)}`, detail, [hit]);
      }
    }

    // Interactive elements: hidden under the fixed header at the top of the page, and small touch targets.
    const interactive = [...document.querySelectorAll("a[href],button,input:not([type=hidden]),select,textarea,summary,[role=button]")];
    for (const control of interactive) {
      // A control wrapped in a <label> is clicked through the whole label, so the label is the target to measure.
      const el = control.tagName === "INPUT" || control.tagName === "SELECT" || control.tagName === "TEXTAREA" ? (control.closest("label") ?? control) : control;
      if (header?.contains(el)) continue;
      const box = el.getBoundingClientRect();
      if (box.width === 0 || box.height === 0 || box.bottom <= 0 || box.top >= vh || box.right <= 0 || box.left >= vw) continue;
      const style = css(el);
      if (style.visibility === "hidden" || opacity(el) < 0.15) continue;
      const visible = clipRect(toR(box), clipChain(el.parentElement ?? el));
      if (!visible) continue;
      if (opts.firstStep && headerRect && visible.y < headerRect.y + headerRect.h - 1 && headerRect.h > 0) {
        add("interactive-under-header", `header:${describe(el)}`, describe(el), `top ${Math.round(visible.y)}px is under the header (bottom ${Math.round(headerRect.y + headerRect.h)}px) at page load`, [visible]);
      }
      // Compare the rounded CSS size the finding reports: a 44px min-height can lay out at 43.99px on a 3x screen.
      if (!opts.touch || (Math.round(box.width) >= 44 && Math.round(box.height) >= 44)) continue;
      // Inline links inside running text are exempt: WCAG 2.5.8 excepts targets in a sentence.
      if (el.tagName === "A" && style.display === "inline") {
        const block = el.parentElement?.closest("p,li,dd,td,blockquote,figcaption,label");
        if (block && (block.textContent ?? "").trim().length > (el.textContent ?? "").trim().length + 10) continue;
      }
      add("tap-target", `tap:${describe(el)}`, describe(el), `${Math.round(box.width)}x${Math.round(box.height)}px, under 44x44`, [toR(box)]);
    }
  } finally {
    hitOverride.style?.remove();
  }
  return findings;
}

async function scrollTo(page: Page, y: number) {
  await page.evaluate((top) => window.scrollTo({ top, left: 0, behavior: "instant" }), y);
}

// CSS-pixel captures: a 3x capture of a software-rendered WebGL page takes twice as long and reads no better. A capture
// waits for a rendered frame, which on a loaded machine can take tens of seconds, so it is retried once.
async function shoot(page: Page, file: string) {
  // A page rerun on resume must not keep the previous attempt's capture.
  fs.rmSync(file, { force: true });
  for (let attempt = 0; attempt < 2 && !fs.existsSync(file); attempt++) {
    await page.screenshot({ path: file, scale: "css", timeout: 90_000 }).catch(() => undefined);
  }
  return fs.existsSync(file);
}

async function screenshotWithBoxes(page: Page, file: string, rects: Rect[]) {
  await page.evaluate((boxes) => {
    for (const r of boxes) {
      const box = document.createElement("div");
      box.setAttribute("data-audit-overlay", "");
      box.style.cssText = `position:fixed;left:${r.x - 2}px;top:${r.y - 2}px;width:${r.w + 4}px;height:${r.h + 4}px;outline:2px solid #ff00d4;background:rgb(255 0 212/.12);z-index:2147483647;pointer-events:none`;
      document.body.append(box);
    }
  }, rects);
  await shoot(page, file);
  await page.evaluate(() => document.querySelectorAll("[data-audit-overlay]").forEach((el) => el.remove()));
}

test.describe.configure({ mode: "parallel" });

test("prepare run directory", async ({}, info) => {
  const meta = info.project.metadata as AuditProjectMeta;
  test.skip(meta.role !== "init");
  // AUDIT_RESUME keeps an interrupted run's results; the page tests then skip what already finished.
  if (!RESUME) {
    fs.rmSync(FRAGMENTS, { recursive: true, force: true });
    fs.rmSync(SHOTS, { recursive: true, force: true });
  }
  fs.mkdirSync(FRAGMENTS, { recursive: true });
  fs.mkdirSync(SHOTS, { recursive: true });
});

for (const route of auditRoutes()) {
  test(route.path, async ({ page, baseURL }, info) => {
    const meta = info.project.metadata as AuditProjectMeta;
    test.skip(meta.role !== "audit" || (meta.routeSet === "core" && !route.core));
    const started = Date.now();
    const phasesMs: Record<string, number> = {};
    let lapStart = started;
    const lap = (phase: string) => {
      phasesMs[phase] = Date.now() - lapStart;
      lapStart = Date.now();
    };
    const viewport = info.project.name;
    const origin = new URL(baseURL ?? "").origin;
    const shotDir = path.join(SHOTS, viewport);
    fs.mkdirSync(shotDir, { recursive: true });
    const slug = slugOf(route.path);
    const fragmentFile = path.join(FRAGMENTS, `${viewport}__${slug}.json`);
    if (RESUME && fs.existsSync(fragmentFile)) {
      const done = JSON.parse(fs.readFileSync(fragmentFile, "utf8")) as Fragment;
      test.skip(done.screenshots.length === 4 && !done.defects.some((d) => d.check === "page-load"), "finished in an earlier attempt of this run");
    }
    const defects = new Map<string, Defect>();
    const screenshots: string[] = [];
    let evidenceShots = 0;

    const record = (check: string, key: string, element: string, detail: string, screenshot = "") => {
      const id = defectId(route.path, viewport, check, key);
      if (defects.has(id)) return false;
      defects.set(id, { id, run: RUN, route: route.path, viewport, check, element, detail, severity: SEVERITY[check] ?? "low", screenshot });
      return true;
    };

    page.on("console", (message) => {
      if (message.type() !== "error") return;
      const text = message.text();
      const source = message.location().url;
      // Resource failures are reported from the network events below, which know the status and origin.
      if (/^Failed to load resource/.test(text)) return;
      record("console-error", `console:${text.slice(0, 160)}`, source || "console", text.slice(0, 400));
    });
    page.on("pageerror", (error) => record("page-error", `pageerror:${error.message.slice(0, 160)}`, "window", `${error.name}: ${error.message}`.slice(0, 400)));
    page.on("response", (response) => {
      const status = response.status();
      if (status < 400) return;
      const url = response.url();
      const sameOrigin = new URL(url).origin === origin;
      record(sameOrigin ? "failed-request" : "third-party-request", `response:${url}`, url, `HTTP ${status} ${response.request().resourceType()}`);
    });
    page.on("requestfailed", (request) => {
      const url = request.url();
      const failure = request.failure()?.errorText ?? "failed";
      // A request the page itself cancels (navigation, aborted fetch, media range) is not a defect.
      if (/ERR_ABORTED|cancelled|NS_BINDING_ABORTED/i.test(failure)) return;
      const sameOrigin = new URL(url).origin === origin;
      record(sameOrigin ? "failed-request" : "third-party-request", `requestfailed:${url}`, url, `${request.resourceType()} ${failure}`);
    });

    let status: number | null = null;
    let stage = "none";
    let steps = 0;
    let scrollHeight = 0;
    let appendedWindows = 0;
    try {
      const response = await page.goto(route.path, { waitUntil: "domcontentloaded", timeout: 90_000 });
      status = response?.status() ?? null;
      if (status !== null && status >= 400) record("http-status", `status:${status}`, route.path, `HTTP ${status}`);
      await page.evaluate(() => document.fonts.ready.then(() => undefined));
      stage = await page
        .waitForFunction(() => {
          const el = document.querySelector(".stage");
          if (!el) return "none";
          if (el.classList.contains("is-engine")) return "engine";
          return el.classList.contains("is-fallback") ? "fallback" : false;
        }, undefined, { timeout: STAGE_WAIT_MS })
        .then((handle) => handle.jsonValue() as Promise<string>)
        .catch(() => "pending");

      lap("load");
      const vh = page.viewportSize()?.height ?? 800;
      const stride = Math.round(vh * STEP_FRACTION);
      let frozenMax: number | null = null;
      let inspectMs = 0;
      for (let y = 0; steps < MAX_STEPS; steps++) {
        await scrollTo(page, y);
        await page.waitForTimeout(STEP_PAUSE_MS);
        const opts = { touch: meta.touch, firstStep: steps === 0 };
        const inspect = async () => {
          const begun = Date.now();
          const found = await page.evaluate(inspectViewport, opts);
          inspectMs += Date.now() - begun;
          return found;
        };
        const isFresh = (f: Finding) => !defects.has(defectId(route.path, viewport, f.check, f.key));
        let fresh = (await inspect()).filter(isFresh);
        if (fresh.length) {
          // Keep only what survives a second look, so a reveal or tween caught mid-flight is not reported.
          await page.waitForTimeout(CONFIRM_PAUSE_MS);
          const again = new Set((await inspect()).map((f) => `${f.check}\u0000${f.key}`));
          fresh = fresh.filter((f) => again.has(`${f.check}\u0000${f.key}`));
        }
        if (fresh.length) {
          let shot = "";
          if (evidenceShots < MAX_EVIDENCE_SHOTS) {
            evidenceShots++;
            shot = path.join(shotDir, `${slug}__step-${String(steps).padStart(3, "0")}.png`);
            await screenshotWithBoxes(page, shot, fresh.flatMap((f) => f.rects));
          }
          for (const f of fresh) record(f.check, f.key, f.element, `${f.detail} (scrollY ${y})`, shot);
        }

        const state = await page.evaluate(() => ({
          max: document.documentElement.scrollHeight - window.innerHeight,
          // Each appended window is one listing section holding cards that ListingGrid fetched while scrolling.
          appended: new Set([...document.querySelectorAll("li[data-listing-appended]")].map((li) => li.closest("section"))).size,
        }));
        appendedWindows = state.appended;
        // An infinite listing never ends; after two appended windows the bottom is fixed where it then was.
        if (frozenMax === null && appendedWindows >= MAX_APPENDED_WINDOWS) frozenMax = state.max;
        const max = frozenMax ?? state.max;
        if (y >= max) break;
        y = Math.min(y + stride, max);
      }

      lap("sweep");
      phasesMs.inspect = inspectMs;
      scrollHeight = await page.evaluate(() => document.documentElement.scrollHeight);
      const max = Math.max(0, frozenMax ?? scrollHeight - vh);
      for (let k = 0; k < 4; k++) {
        await scrollTo(page, Math.round((max * k) / 3));
        await page.waitForTimeout(SHOT_SETTLE_MS);
        const file = path.join(shotDir, `${slug}__pos-${k}.png`);
        if (await shoot(page, file)) screenshots.push(file);
      }
      lap("screenshots");

      // Same-page anchors must land below the fixed header (scroll-padding-top on html).
      const anchors = await page.evaluate(() => {
        const header = document.querySelector("[data-header]");
        const results: { hash: string; top: number; headerBottom: number }[] = [];
        const seen = new Set<string>();
        for (const link of document.querySelectorAll<HTMLAnchorElement>("a[href^='#']")) {
          const hash = decodeURIComponent(link.getAttribute("href")?.slice(1) ?? "");
          if (!hash || seen.has(hash) || seen.size >= 8) continue;
          seen.add(hash);
          const target = document.getElementById(hash);
          if (!target) continue;
          target.scrollIntoView({ block: "start", behavior: "instant" });
          // A target at the very top of the document (a skip link to <main>) cannot scroll any lower; its own
          // padding clears the header.
          if (window.scrollY === 0) continue;
          const top = target.getBoundingClientRect().top;
          const headerBottom = header ? header.getBoundingClientRect().bottom : 0;
          results.push({ hash, top, headerBottom });
        }
        return results;
      });
      for (const a of anchors) {
        if (a.top < a.headerBottom - 2) record("anchor-under-header", `anchor:${a.hash}`, `#${a.hash}`, `target top ${Math.round(a.top)}px is under the header bottom ${Math.round(a.headerBottom)}px`);
      }

      // Leftover product names anywhere a reader or a crawler sees them.
      const surfaces = await page.evaluate(() => ({
        title: document.title,
        meta: [...document.querySelectorAll("meta[content]")].map((m) => `${m.getAttribute("name") ?? m.getAttribute("property") ?? "meta"}=${m.getAttribute("content")}`),
        jsonld: [...document.querySelectorAll("script[type='application/ld+json']")].map((s) => s.textContent ?? ""),
        text: document.body.innerText,
        hrefs: [...document.querySelectorAll("a[href]")].map((a) => a.getAttribute("href") ?? ""),
        alts: [...document.querySelectorAll("img[alt]")].map((img) => img.getAttribute("alt") ?? ""),
      }));
      // One finding per surface, counting every occurrence and quoting the first few in context.
      const scan = (where: string, values: string[]) => {
        const contexts = values.flatMap((value) =>
          [...value.matchAll(LEFTOVER)]
            .filter((match) => !THIRD_PARTY.test(value.slice(Math.max(0, (match.index ?? 0) - 80), match.index ?? 0)))
            .map((match) => {
              const at = match.index ?? 0;
              return value.slice(Math.max(0, at - 30), at + match[0].length + 30).replace(/\s+/g, " ").trim();
            }),
        );
        if (!contexts.length) return;
        const quoted = contexts.slice(0, 3).map((c) => `"${c}"`).join("; ");
        record("leftover-name", `name:${where}`, `${where}: "${contexts[0]}"`, `${contexts.length} occurrence(s) in ${where}: ${quoted}`, screenshots[0] ?? "");
      };
      scan("title", [surfaces.title]);
      scan("meta", surfaces.meta);
      scan("json-ld", surfaces.jsonld);
      scan("text", [surfaces.text]);
      scan("href", surfaces.hrefs);
      scan("img alt", surfaces.alts);

      const links = await page.evaluate((own) => {
        const out = new Set<string>();
        for (const a of document.querySelectorAll<HTMLAnchorElement>("a[href]")) {
          const url = new URL(a.href, location.href);
          // /auth/start/* begins a sign-in flow: a bare request is refused by design and must not count as broken.
          if (url.origin !== own || !/^https?:$/.test(url.protocol) || url.pathname.startsWith("/auth/start/")) continue;
          url.hash = "";
          out.add(url.href);
        }
        return [...out];
      }, origin);
      lap("pageChecks");
      write({ links });
    } catch (error) {
      record("page-load", "page-load", route.path, error instanceof Error ? error.message.split("\n")[0] ?? "error" : String(error));
      write({ links: [] });
    }

    function write(extra: { links: string[] }) {
      const fallbackShot = screenshots[0] ?? "";
      const fragment: Fragment = {
        route: route.path,
        viewport,
        status,
        stage,
        steps,
        scrollHeight,
        appendedWindows,
        durationMs: Date.now() - started,
        phasesMs,
        screenshots,
        defects: [...defects.values()].map((d) => ({ ...d, screenshot: d.screenshot || fallbackShot })),
        links: extra.links,
      };
      fs.mkdirSync(FRAGMENTS, { recursive: true });
      fs.writeFileSync(fragmentFile, JSON.stringify(fragment, null, 2));
    }
  });
}

test("merge report", async ({ request }, info) => {
  const meta = info.project.metadata as AuditProjectMeta;
  test.skip(meta.role !== "report");
  test.setTimeout(20 * 60_000);
  const fragments: Fragment[] = fs.existsSync(FRAGMENTS)
    ? fs.readdirSync(FRAGMENTS).filter((f) => f.endsWith(".json")).map((f) => JSON.parse(fs.readFileSync(path.join(FRAGMENTS, f), "utf8")) as Fragment)
    : [];
  const defects = fragments.flatMap((f) => f.defects);

  // Each unique internal URL is requested once per run, however many pages and viewports link to it.
  const sources = new Map<string, Set<string>>();
  for (const f of fragments) {
    for (const link of f.links) {
      const set = sources.get(link) ?? new Set<string>();
      set.add(f.route);
      sources.set(link, set);
    }
  }
  const queue = [...sources.keys()].sort();
  const checkLink = async (url: string) => {
    const status = await (async () => {
      try {
        const head = (await request.head(url, { maxRedirects: 5, timeout: 30_000 })).status();
        if (head === 405 || head >= 400) return (await request.get(url, { maxRedirects: 5, timeout: 30_000 })).status();
        return head;
      } catch {
        return 0;
      }
    })();
    if (status > 0 && status < 400) return;
    const from = [...(sources.get(url) ?? [])].sort();
    defects.push({
      id: defectId("link", url),
      run: RUN,
      route: from[0] ?? "",
      viewport: "all",
      check: "broken-link",
      element: url,
      detail: `${status ? `HTTP ${status}` : "request failed"}; linked from ${from.length} page(s): ${from.slice(0, 5).join(", ")}`,
      severity: "high",
      screenshot: "",
    });
  };
  await Promise.all(
    Array.from({ length: 6 }, async () => {
      for (let url = queue.shift(); url; url = queue.shift()) await checkLink(url);
    }),
  );

  const order: Record<Severity, number> = { high: 0, medium: 1, low: 2 };
  defects.sort((a, b) => order[a.severity] - order[b.severity] || a.check.localeCompare(b.check) || a.route.localeCompare(b.route) || a.viewport.localeCompare(b.viewport));
  fs.writeFileSync(path.join(OUT, "defects.json"), JSON.stringify(defects, null, 2));
  const pages = fragments
    .map(({ route, viewport, status, stage, steps, scrollHeight, appendedWindows, durationMs, phasesMs, screenshots }) => ({ route, viewport, status, stage, steps, scrollHeight, appendedWindows, durationMs, phasesMs, screenshots }))
    .sort((a, b) => a.route.localeCompare(b.route) || a.viewport.localeCompare(b.viewport));
  fs.writeFileSync(
    path.join(OUT, "summary.json"),
    JSON.stringify({ run: RUN, baseURL: info.project.use.baseURL, pages: pages.length, linksChecked: sources.size, defects: defects.length, pagesDetail: pages }, null, 2),
  );
});
