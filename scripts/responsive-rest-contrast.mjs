// Responsive at-rest contrast audit for card text (MOB-01 and MOB-04 evidence).
//
// Usage:
//   node scripts/responsive-rest-contrast.mjs <width> <height> <normal|reduce> <zoom 0|1> <outDir> <pages.json>
//   Base URL: env AUDIT_BASE (default http://127.0.0.1:3470). Serve the production build on loopback first.
//
// Scope: card text, as defined by CARD_SEL below plus any class containing "card" without "__".
// Pass criterion: 5th-percentile contrast of each text box against its rendered backdrop is at least 4.5 (body)
// or 3 (large text). The backdrop is sampled from a screenshot in which all text is made transparent, so
// WebGL and stage layers behind the text are included. The minimum is reported beside it but does not decide.
// Capture hygiene before measuring: text-decoration is hidden, background-clip:text paint is masked, infinite
// animations are paused, text is clipped to its overflow ancestors, and the body::after scanline (cyber.css) is
// composited onto the foreground on the rows it covers (every third row).
// Text pixels: undimmed text (effective opacity 1) is one capture: alpha*text + (1-alpha)*backdrop. Dimmed text is
// backdrop + alpha*(text - backdrop at full opacity). The second capture tags every dimmed card ancestor data-b1 and
// forces it to opacity 1 with one stylesheet rule, which beats the normal-priority inline writes anime.js keeps making.
// A position whose forced elements do not all compute to opacity 1 is counted (b1UnforcedPositions) and its dimmed
// candidates are flagged b1Suspect, so a force that did not apply shows up in the JSON rather than as a low ratio.
// Settle gate: a position is measured once its card state, stage and header tone included, holds still for 2 s
// (five polls 400 ms apart). anime.js drives the spine timeline and reveals from its own frame loop, which
// document.getAnimations() cannot see. anime's smoothed scroll sync also stops stepping when its scroll container
// sleeps (500 ms after the last scroll event, renewed only by frames that arrive within that window), so on a slow
// renderer a reveal can hold still part-way in. A held state is therefore re-checked after a synthetic scroll event,
// which re-arms that container: a state that then moves was not settled. Such positions are counted (rearmedSteps),
// listed (rearmedPositions) and measured only once the state holds with every poll re-armed.
// Screenshots retry on timeout. A position that still fails is recorded in positionErrors and the page goes on.
// Excluded and counted separately, never as contrast failures: visually hidden text, text under an opaque element,
// pixels under fixed or sticky chrome (header, HUD), and decorative pseudo-element copies of the element's own text.
// Masked chrome is sampled from its rendered mask, not excluded as a bounding rectangle.
// The scroll sweep covers the whole document, so every card text is measured at each resting position.

import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const REPO = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const require = createRequire(path.join(REPO, "package.json"));
const { chromium } = require("@playwright/test");

const BASE = (process.env.AUDIT_BASE || "http://127.0.0.1:3470").replace(/\/$/, "");
const [wArg, hArg, motionArg, zoomArg, outDir, pagesFile] = process.argv.slice(2);
// Argument validation and filesystem writes happen only when invoked as a CLI.
const W = Number(wArg), H = Number(hArg);
const REDUCED = motionArg === "reduce";
const ZOOM = zoomArg === "1";
// Positive control (opt-in): CSS injected after navigation, recorded in the output. A controlled run measures a known defect
// and must not be read as an audit of the site. Example: AUDIT_CONTROL_CSS='.news-figure__caption{color:#c4b5fd!important}'
const CONTROL_CSS = process.env.AUDIT_CONTROL_CSS || "";


const LAUNCH = { args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] };
// CSS transitions outrank !important, so a colour fading over 0.2 s (.text-link, .btn) would leave glyphs in the backdrop capture.
const HIDE = "*, *::before, *::after { color: transparent !important; -webkit-text-fill-color: transparent !important; text-shadow: none !important; caret-color: transparent !important; text-decoration: none !important; transition: none !important; }";
const slug = (p) => (p === "/" ? "home" : p.replace(/^\//, "").replace(/\//g, "_"));
const norm = (s) => s.replace(/\s+/g, " ").trim();

// Runs in the page. Lists visible text boxes with their scope, fill colour, opacity and occluders.
function collect() {
  const vw = window.innerWidth, vh = window.innerHeight;
  const CARD_SEL = ".card,.post-card,.news-card,.case-study-card,.product-card,.tool-card,.chapter__inner,.note,.live-link,.offer,.form--card,.steps-list li";
  const isCard = (e) => { if (e.matches(CARD_SEL)) return true; return String(e.className).split(/\s+/).some((c) => /card/.test(c) && !/__/.test(c)); };
  const inCard = (el) => { for (let e = el; e && e !== document.body; e = e.parentElement) if (isCard(e)) return true; return false; };
  const rgba = (s) => { const m = s && s.match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(/[\s,\/]+/).filter(Boolean).map(Number); return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1]; };
  const hiddenReason = (el) => {
    for (let e = el; e && e !== document.documentElement; e = e.parentElement) {
      const s = getComputedStyle(e);
      if (s.display === "none") return "display";
      if (s.visibility === "hidden" || s.visibility === "collapse") return "visibility";
      if (s.opacity === "0") return "opacity0";
      if (s.clipPath && s.clipPath !== "none" && /inset\(\s*(5\d|[6-9]\d|100)(\.\d+)?%/.test(s.clipPath)) return "clip-path";
      if (s.clip && s.clip !== "auto" && /rect\(\s*0(px)?\s*[ ,]/.test(s.clip)) return "clip";
      if (/(hidden|clip)/.test(s.overflow) || /(hidden|clip)/.test(s.overflowX)) { const r = e.getBoundingClientRect(); if (r.width <= 1.5 || r.height <= 1.5) return "collapsed-overflow"; }
    }
    return null;
  };
  const isChromeBox = (c) => { const bg = rgba(getComputedStyle(c).backgroundColor); return (bg && bg[3] >= 0.5) || c.tagName === "HEADER" || c.tagName === "NAV" || /hud|site-header/.test(String(c.className)); };
  document.querySelectorAll("[data-audit-mask]").forEach((e) => delete e.dataset.auditMask);
  let nextMaskId = 0;
  const chromeGeo = [...document.querySelectorAll("body *")].filter((e) => { const p = getComputedStyle(e).position; return (p === "fixed" || p === "sticky") && isChromeBox(e); }).map((e) => {
    const r = e.getBoundingClientRect(), s = getComputedStyle(e);
    const masked = s.maskImage !== "none";
    const maskId = masked ? String(nextMaskId++) : null;
    if (maskId !== null) e.dataset.auditMask = maskId;
    return { e, maskId, r: [r.left, r.top, r.right, r.bottom] };
  }).filter((c) => c.r[2] > c.r[0] && c.r[3] > c.r[1]);
  const probeOcclusion = (el, rr) => {
    let full = false; const chromeSet = new Set(); const cache = new Map();
    for (const q of rr) for (let y = q.y0 + 1; y < q.y1; y += 4) for (let x = q.x0 + 1; x < q.x1; x += 4) {
      const top = document.elementFromPoint(Math.min(vw - 1, x), Math.min(vh - 1, y));
      if (!top || el.contains(top) || top.contains(el)) continue;
      let v = cache.get(top);
      if (v === undefined) {
        let anc = null;
        for (let e = top; e && e !== document.body; e = e.parentElement) { const p = getComputedStyle(e).position; if (p === "fixed" || p === "sticky") { anc = e; break; } }
        const chromeHit = !!anc && (isChromeBox(anc) || isChromeBox(top));
        const topBg = rgba(getComputedStyle(top).backgroundColor);
        const opaqueHit = !chromeHit && parseFloat(getComputedStyle(top).opacity) >= 0.99 && !!topBg && topBg[3] >= 0.99;
        v = { anc: chromeHit ? anc : null, opaque: opaqueHit };
        cache.set(top, v);
      }
      if (v.opaque) full = true;
      if (v.anc) chromeSet.add(v.anc);
    }
    for (const c of chromeGeo) {
      if (el.contains(c.e) || c.e.contains(el)) continue;
      for (const q of rr) {
        const ix0 = Math.max(q.x0, c.r[0]), iy0 = Math.max(q.y0, c.r[1]), ix1 = Math.min(q.x1, c.r[2]), iy1 = Math.min(q.y1, c.r[3]);
        if (!(ix1 > ix0 && iy1 > iy0)) continue;
        // Chrome that ignores hit-testing (pointer-events: none) is tested for stacking by enabling hits briefly.
        const prev = c.e.style.pointerEvents;
        c.e.style.pointerEvents = "auto";
        const stack = document.elementsFromPoint((ix0 + ix1) / 2, (iy0 + iy1) / 2);
        c.e.style.pointerEvents = prev;
        const ci = stack.indexOf(c.e), ei = stack.findIndex((n) => el.contains(n));
        if (ci !== -1 && (ei === -1 || ci < ei)) chromeSet.add(c.e);
        break;
      }
    }
    return { full, chrome: [...chromeSet].map((e) => { const r = e.getBoundingClientRect(); return { rect: [Math.max(0, Math.floor(r.left)), Math.max(0, Math.floor(r.top)), Math.min(vw, Math.ceil(r.right)), Math.min(vh, Math.ceil(r.bottom))], maskId: e.dataset.auditMask ?? null }; }) };
  };
  const eff = (el) => { let v = 1; for (let e = el; e && e !== document.documentElement; e = e.parentElement) v *= parseFloat(getComputedStyle(e).opacity); return v; };
  const clamp = (q) => ({ x0: Math.max(0, Math.floor(q.left)), y0: Math.max(0, Math.floor(q.top)), x1: Math.min(vw, Math.ceil(q.right)), y1: Math.min(vh, Math.ceil(q.bottom)) });
  const scrollBoxes = (el) => { const out = []; for (let e = el.parentElement; e && e !== document.body && e !== document.documentElement; e = e.parentElement) { const s = getComputedStyle(e); if (s.overflowX !== "visible" || s.overflowY !== "visible") out.push(e.getBoundingClientRect()); } return out; };
  const clampTo = (q, boxes) => { const c = clamp(q); for (const b of boxes) { c.x0 = Math.max(c.x0, Math.floor(b.left)); c.y0 = Math.max(c.y0, Math.floor(b.top)); c.x1 = Math.min(c.x1, Math.ceil(b.right)); c.y1 = Math.min(c.y1, Math.ceil(b.bottom)); } return c; };
  const norm = (s) => s.replace(/\s+/g, " ").trim();
  const out = [];
  const seen = new Set();
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    if (!/\S/.test(n.nodeValue)) continue;
    const el = n.parentElement;
    if (!el || seen.has(el) || /^(SCRIPT|STYLE|NOSCRIPT|TEXTAREA|OPTION|TITLE|TEMPLATE)$/.test(el.tagName) || el.closest("svg")) continue;
    seen.add(el);
    const cs = getComputedStyle(el);
    const rg = document.createRange(); rg.selectNodeContents(el);
    const boxes = scrollBoxes(el);
    const rr = [...rg.getClientRects()].filter((q) => q.width > 0.5 && q.height > 0.5 && q.right > 0 && q.bottom > 0 && q.left < vw && q.top < vh).map((q) => clampTo(q, boxes)).filter((q) => q.x1 > q.x0 && q.y1 > q.y0);
    if (!rr.length) continue;
    const fg = rgba(cs.webkitTextFillColor || cs.color);
    if (!fg) continue;
    const fs = parseFloat(cs.fontSize), fw = parseInt(cs.fontWeight, 10) || 400;
    const occ = probeOcclusion(el, rr);
    const base = { tag: el.tagName, cls: String(el.className).slice(0, 60), card: inCard(el), hid: hiddenReason(el), occluded: occ.full, chrome: occ.chrome, large: fs >= 24 || (fs >= 18.66 && fw >= 700), fs, fw, eff: eff(el), docY: Math.round(rr[0].y0 + scrollY), docX: rr[0].x0, host: norm(el.textContent).slice(0, 80) };
    out.push({ ...base, text: norm(el.textContent).slice(0, 50), fillStr: cs.webkitTextFillColor || cs.color, fg, rects: rr, pseudo: null });
    for (const pe of ["::before", "::after"]) {
      const p = getComputedStyle(el, pe);
      const m = p.content && p.content.match(/^"(.*)"$/s);
      if (!m || !/[\p{L}\p{N}]/u.test(m[1])) continue;
      const pfg = rgba(p.webkitTextFillColor || p.color);
      if (!pfg) continue;
      const pfs = parseFloat(p.fontSize), pfw = parseInt(p.fontWeight, 10) || 400;
      out.push({ ...base, large: pfs >= 24 || (pfs >= 18.66 && pfw >= 700), fs: pfs, fw: pfw, text: norm(m[1]).slice(0, 50), fillStr: p.color, fg: pfg, rects: [clamp(el.getBoundingClientRect())].filter((q) => q.x1 > q.x0 && q.y1 > q.y0), pseudo: pe });
    }
  }
  const ov = getComputedStyle(document.body, "::after");
  const hit = ov.display !== "none" && /repeating-linear-gradient/.test(ov.backgroundImage) ? ov.backgroundImage.match(/rgba?\(([^)]+)\)/) : null;
  const p = hit ? hit[1].split(/[\s,\/]+/).filter(Boolean).map(Number) : null;
  const scan = p ? { r: p[0], g: p[1], b: p[2], a: p[3] } : null;
  for (const c of out) c.scan = scan;
  return out;
}

// Runs in the page. Tags each dimmed (0 < opacity < 1) ancestor of card text with data-b1 and forces it to opacity 1 through one
// stylesheet rule. Returns how many elements were tagged.
function forceGroupsOpaque() {
  const CARD_SEL = ".card,.post-card,.news-card,.case-study-card,.product-card,.tool-card,.chapter__inner,.note,.live-link,.offer,.form--card,.steps-list li";
  const isCard = (e) => { if (e.matches(CARD_SEL)) return true; return String(e.className).split(/\s+/).some((c) => /card/.test(c) && !/__/.test(c)); };
  const inCard = (el) => { for (let e = el; e && e !== document.body; e = e.parentElement) if (isCard(e)) return true; return false; };
  const dimmed = new Set();
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    if (!/\S/.test(n.nodeValue)) continue;
    const el = n.parentElement;
    if (!el || !inCard(el)) continue;
    for (let e = el; e && e !== document.documentElement; e = e.parentElement) {
      const op = parseFloat(getComputedStyle(e).opacity);
      if (op > 0 && op < 1) dimmed.add(e);
    }
  }
  for (const e of dimmed) e.setAttribute("data-b1", "");
  const s = document.createElement("style");
  s.id = "__b1";
  // ID-level specificity via :not(#__b1): class-level author !important rules cannot win. Id-level or inline !important can, and
  // then the position is flagged as b1-unforced rather than measured.
  s.textContent = "[data-b1]:not(#__b1){opacity:1 !important}";
  document.head.appendChild(s);
  return dimmed.size;
}

// Runs in the page. How many tagged elements still do not compute to opacity 1.
function unforcedCount() {
  return [...document.querySelectorAll("[data-b1]")].filter((e) => getComputedStyle(e).opacity !== "1").length;
}

// Runs in the page. Hides all text and masks background-clip:text paint for the backdrop capture. The masked property's
// previous value and priority are saved so restoreProbe can put back exactly that one property.
function hideAndMask(css) {
  const s = document.createElement("style"); s.id = "__probe_hide"; s.textContent = css; document.head.appendChild(s);
  window.__clipMasked = [];
  for (const el of document.querySelectorAll("body *")) {
    const cs = getComputedStyle(el);
    if (cs.backgroundClip === "text" || cs.webkitBackgroundClip === "text") {
      window.__clipMasked.push([el, el.style.getPropertyValue("background-image"), el.style.getPropertyPriority("background-image")]);
      el.style.setProperty("background-image", "none", "important");
    }
  }
}

// Runs in the page. Pauses the infinite animations for the captures and remembers them for restoreProbe.
function pauseInfinite() {
  window.__paused = document.getAnimations().filter((a) => a.playState === "running" && a.effect && a.effect.getComputedTiming().iterations === Infinity);
  window.__paused.forEach((a) => a.pause());
}

// Runs in the page. Undoes every change made for the captures.
function restoreProbe() {
  document.getElementById("__probe_hide")?.remove();
  document.getElementById("__b1")?.remove();
  document.querySelectorAll("[data-b1]").forEach((e) => e.removeAttribute("data-b1"));
  for (const [el, val, prio] of window.__clipMasked || []) { if (val) el.style.setProperty("background-image", val, prio); else el.style.removeProperty("background-image"); }
  window.__clipMasked = null;
  (window.__paused || []).forEach((a) => a.play()); window.__paused = null;
}

// Runs in the page. Two animation frames, so a style change has been painted before the next capture.
const rafTwice = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));

// Runs in the page. Decodes the two captures and measures each candidate against its backdrop.
async function measureInPage({ cands, b64, b64Full, masks = {} }) {
  const decode = async (s) => {
    const bin = atob(s);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const bmp = await createImageBitmap(new Blob([bytes], { type: "image/png" }));
    const cv = new OffscreenCanvas(bmp.width, bmp.height);
    const cx = cv.getContext("2d");
    cx.drawImage(bmp, 0, 0);
    return { px: cx.getImageData(0, 0, bmp.width, bmp.height).data, stride: bmp.width };
  };
  const { px, stride } = await decode(b64);
  const full = (await decode(b64Full)).px;
  const maskPixels = {};
  for (const [id, png] of Object.entries(masks)) maskPixels[id] = (await decode(png)).px;
  const lin = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
  const lum = (r, g, b) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
  const ratio = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
  const clamp255 = (v) => (v < 0 ? 0 : v > 255 ? 255 : v);
  return cands.map((c) => {
    if (c.occluded || c.hid || c.eff * c.fg[3] < 0.05 || !c.card) return null;
    const [fr, fgc, fbc, fa0] = c.fg;
    const dimmed = c.eff < 0.9999;
    const fa = fa0 * c.eff;
    const need = c.large ? 3 : 4.5;
    const inChrome = (x, y) => c.chrome.some(({ rect: [x0, y0, x1, y1], maskId }) => x >= x0 && x < x1 && y >= y0 && y < y1 && (maskId === null || maskPixels[maskId][(y * stride + x) * 4 + 3] >= 128));
    const vals = [];
    for (const q of c.rects) for (let y = q.y0; y < q.y1; y++) for (let x = q.x0; x < q.x1; x++) {
      if (inChrome(x, y)) continue;
      const k = (y * stride + x) * 4;
      const br = px[k], bgc = px[k + 1], bb = px[k + 2];
      // Scanline rows: the overlay is painted over the text, so the text colour mixes with it first.
      const sl = c.scan && y % 3 === 0 ? c.scan.a : 0;
      const tr = fr * (1 - sl) + (c.scan ? c.scan.r : 0) * sl, tg = fgc * (1 - sl) + (c.scan ? c.scan.g : 0) * sl, tb = fbc * (1 - sl) + (c.scan ? c.scan.b : 0) * sl;
      // Undimmed: one capture. Dimmed: text = backdrop + alpha * (text - backdrop at full opacity).
      const vr = dimmed ? clamp255(br + fa * (tr - full[k])) : fa0 * tr + (1 - fa0) * br;
      const vg = dimmed ? clamp255(bgc + fa * (tg - full[k + 1])) : fa0 * tg + (1 - fa0) * bgc;
      const vb = dimmed ? clamp255(bb + fa * (tb - full[k + 2])) : fa0 * tb + (1 - fa0) * bb;
      vals.push(ratio(lum(vr, vg, vb), lum(br, bgc, bb)));
    }
    if (!vals.length) return null;
    vals.sort((a, b) => a - b);
    return { min: vals[0], p05: vals[Math.floor(vals.length * 0.05)], need, n: vals.length, chromePartial: c.chrome.length > 0, dimmed };
  });
}

async function waitAnimations(page) {
  return page.waitForFunction(() => document.getAnimations().filter((a) => a.playState === "running" && a.effect?.getComputedTiming().iterations !== Infinity).length === 0, null, { timeout: 8000, polling: 100 }).then(() => true, () => false);
}

async function settle(page) {
  await page.evaluate(() => document.fonts && document.fonts.ready);
  await page.waitForFunction(() => document.documentElement.classList.contains("motion-ready") || !document.documentElement.classList.contains("motion"), null, { timeout: 8000 }).catch(() => {});
  // The context's halved CSS viewport and doubled device scale emulate 200% browser zoom,
  // including pixel-sized text and responsive breakpoints.
  await page.waitForTimeout(500);
  await page.evaluate(async () => {
    const step = Math.max(200, Math.round(window.innerHeight * 0.7));
    const max = () => document.scrollingElement.scrollHeight;
    for (let y = 0; y < max(); y += step) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 90)); }
    window.scrollTo(0, max()); await new Promise((r) => setTimeout(r, 300));
    window.scrollTo(0, 0); await new Promise((r) => setTimeout(r, 300));
  });
  await page.evaluate(() => document.fonts && document.fonts.ready);
  await waitAnimations(page);
}

// Runs in the page. Only what the measurement reads: stage and header tone, and each card text box's effective opacity,
// fill and rects. The header logo (an endless anime loop), the WebGL canvas and the stage's own descendants are left out.
function cardState() {
  const CARD_SEL = ".card,.post-card,.news-card,.case-study-card,.product-card,.tool-card,.chapter__inner,.note,.live-link,.offer,.form--card,.steps-list li";
  const isCard = (e) => { if (e.matches(CARD_SEL)) return true; return String(e.className).split(/\s+/).some((c) => /card/.test(c) && !/__/.test(c)); };
  const inCard = (el) => { for (let e = el; e && e !== document.body; e = e.parentElement) if (isCard(e)) return true; return false; };
  const eff = (el) => { let v = 1; for (let e = el; e && e !== document.documentElement; e = e.parentElement) v *= parseFloat(getComputedStyle(e).opacity); return v; };
  const stage = document.querySelector("[data-stage]");
  const header = document.querySelector("[data-header]");
  const rows = [];
  const seen = new Set();
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    if (!/\S/.test(n.nodeValue)) continue;
    const el = n.parentElement;
    if (!el || seen.has(el) || el.closest("svg, [data-stage], [data-logo-spin]") || !inCard(el)) continue;
    seen.add(el);
    const cs = getComputedStyle(el);
    const rg = document.createRange(); rg.selectNodeContents(el);
    rows.push([Math.round(eff(el) * 1e4) / 1e4, cs.webkitTextFillColor || cs.color, [...rg.getClientRects()].map((q) => [Math.round(q.left), Math.round(q.top), Math.round(q.width), Math.round(q.height)])]);
  }
  return { tone: stage ? getComputedStyle(stage).backgroundColor + "|" + getComputedStyle(stage).color : "", header: header ? header.hasAttribute("data-dark") : null, rows };
}

// Settled: the same card state, stage and header tone included, on five polls in a row, each taken after two rendered frames and
// 400 ms apart, so 2 s without change in which frames rendered. anime's scroll sync and CSS transitions advance only when a frame
// renders, so a frozen page must not pass, and slow frames lengthen the wait. No 1 px nudge is used: it restarts the convergence.
// A held state must also survive a re-armed poll: a synthetic scroll event (no scroll position change) wakes anime's scroll
// container, and a reveal still short of its scroll target then moves. If it moves, the position is reported as rearmed and
// every later poll is re-armed until five in a row agree. Returns { settled, rearmed }.
async function waitSettled(page) {
  const rearm = () => page.evaluate(() => window.dispatchEvent(new Event("scroll")));
  let rearmed = false;
  const state = async () => {
    if (rearmed) await rearm();
    await page.evaluate(rafTwice);
    return JSON.stringify(await page.evaluate(cardState));
  };
  let prev = null, same = 0;
  for (let i = 0; i < 60; i++) {
    const now = await state();
    same = now === prev ? same + 1 : 0;
    prev = now;
    if (same >= 5) {
      if (rearmed) return { settled: true, rearmed };
      await rearm();
      const checked = await state();
      if (checked === prev) return { settled: true, rearmed };
      rearmed = true;
      prev = checked;
      same = 0;
    }
    await page.waitForTimeout(400);
  }
  return { settled: false, rearmed };
}

// Render masked chrome in isolation; browser painting resolves the actual CSS mask geometry.
async function captureChromeMasks(page, cands) {
  const ids = [...new Set(cands.flatMap((c) => c.chrome.map((entry) => entry.maskId).filter((id) => id !== null)))];
  const masks = {};
  for (const id of ids) {
    await page.evaluate((maskId) => {
      const source = document.querySelector(`[data-audit-mask="${maskId}"]`);
      if (!source) throw new Error(`Missing chrome mask ${maskId}`);
      const rect = source.getBoundingClientRect(), style = getComputedStyle(source);
      const sheet = document.createElement("style");
      sheet.id = "audit-mask-sheet";
      sheet.textContent = "html, body { background: transparent !important; } body *, html::before, html::after, body::before, body::after { visibility: hidden !important; } #audit-mask-probe { visibility: visible !important; }";
      document.head.appendChild(sheet);
      const probe = document.createElement("div");
      probe.id = "audit-mask-probe";
      Object.assign(probe.style, {
        position: "fixed", left: `${rect.left}px`, top: `${rect.top}px`,
        width: `${rect.width}px`, height: `${rect.height}px`, margin: "0", padding: "0",
        border: "0", background: "white", zIndex: "2147483647", pointerEvents: "none",
        maskImage: style.maskImage, maskPosition: style.maskPosition, maskSize: style.maskSize,
        maskRepeat: style.maskRepeat, maskOrigin: style.maskOrigin, maskClip: style.maskClip,
        maskComposite: style.maskComposite, maskMode: style.maskMode,
      });
      document.body.appendChild(probe);
    }, id);
    try {
      masks[id] = (await shot(page, { omitBackground: true })).toString("base64");
    } finally {
      await page.evaluate(() => {
        document.getElementById("audit-mask-probe")?.remove();
        document.getElementById("audit-mask-sheet")?.remove();
      });
    }
  }
  return masks;
}

function contextOptions(width, height, reduced, zoom) {
  const scale = zoom ? 2 : 1;
  return { viewport: { width: Math.round(width / scale), height: Math.round(height / scale) }, isMobile: width <= 768, hasTouch: width <= 768, deviceScaleFactor: (width <= 768 ? 2 : 1) * scale, reducedMotion: reduced ? "reduce" : "no-preference" };
}

// A capture that times out is retried; the third failure is thrown to the position handler.
async function shot(page, options = {}) {
  for (let attempt = 1; ; attempt++) {
    try { return await page.screenshot({ scale: "css", type: "png", timeout: 120000, ...options }); }
    catch (e) { if (attempt >= 3) throw e; await page.waitForTimeout(1000); }
  }
}

// Polls until every forced element computes to opacity 1, for up to 2 s. Returns how many still do not.
async function settleForced(page) {
  let left = await page.evaluate(unforcedCount);
  for (let i = 0; i < 20 && left > 0; i++) {
    await page.waitForTimeout(100);
    left = await page.evaluate(unforcedCount);
  }
  return left;
}

async function runPage(browser, pagePath) {
  const ctx = await browser.newContext(contextOptions(W, H, REDUCED, ZOOM));
  const page = await ctx.newPage();
  const res = { page: pagePath, vp: `${W}x${H}`, reduced: REDUCED, zoom: ZOOM, control: CONTROL_CSS || null, states: 0, positionErrors: [], rearmedPositions: [], totals: { cardTested: 0, nonCardSkipped: 0, hiddenExcluded: 0, occludedExcluded: 0, chromePartial: 0, invisibleExcluded: 0, decorativeExcluded: 0, cardFailP05: 0, cardFailMin: 0, unsettledSteps: 0, rearmedSteps: 0, b1UnforcedPositions: 0, b1SuspectCandidates: 0 }, failing: [] };
  const seenFail = new Map();
  try {
    const resp = await page.goto(BASE + pagePath, { waitUntil: "networkidle", timeout: 90000 });
    if (!resp || resp.status() !== 200) throw new Error(`status ${resp ? resp.status() : "none"} for ${pagePath}`);
    if (CONTROL_CSS) await page.addStyleTag({ content: CONTROL_CSS });
    await settle(page);
    const docH = await page.evaluate(() => document.scrollingElement.scrollHeight);
    const viewportH = await page.evaluate(() => window.innerHeight);
    const step = Math.max(1, Math.round(viewportH * 0.9));
    const ys = []; for (let y = 0; y < docH; y += step) ys.push(y);
    if (!ys.length || ys[ys.length - 1] < docH - viewportH) ys.push(Math.max(0, docH - viewportH));
    for (const y of ys) {
      try {
        await page.evaluate((yy) => window.scrollTo(0, yy), y);
        await page.waitForTimeout(700);
        await waitAnimations(page);
        await page.evaluate(pauseInfinite);
        const gate = await waitSettled(page);
        if (!gate.settled) res.totals.unsettledSteps++;
        if (gate.rearmed) {
          res.totals.rearmedSteps++;
          res.rearmedPositions.push({ targetY: y, settled: gate.settled });
        }
        const cands = await page.evaluate(collect);
        const masks = await captureChromeMasks(page, cands);
        const scrollY = await page.evaluate(() => Math.round(scrollY));
        await page.evaluate(hideAndMask, HIDE);
        await page.evaluate(rafTwice);
        const png = await shot(page);
        const tagged = await page.evaluate(forceGroupsOpaque);
        const unforced = tagged > 0 ? await settleForced(page) : 0;
        if (unforced > 0) res.totals.b1UnforcedPositions++;
        await page.evaluate(rafTwice);
        const pngFull = await shot(page);
        await page.evaluate(restoreProbe);
        const measured = await page.evaluate(measureInPage, { cands, b64: png.toString("base64"), b64Full: pngFull.toString("base64"), masks });
        res.states++;
        cands.forEach((c, i) => {
          if (!c.card) { res.totals.nonCardSkipped++; return; }
          if (c.hid) { res.totals.hiddenExcluded++; return; }
          if (c.occluded) { res.totals.occludedExcluded++; return; }
          if (c.eff * c.fg[3] < 0.05) { res.totals.invisibleExcluded++; return; }
          if (c.pseudo && norm(c.text) && norm(c.text) === norm(c.host)) { res.totals.decorativeExcluded++; return; }
          const s = measured[i];
          if (!s) { res.totals.occludedExcluded++; return; }
          const suspect = unforced > 0 && c.eff < 0.9999;
          if (suspect) res.totals.b1SuspectCandidates++;
          if (s.chromePartial) res.totals.chromePartial++;
          res.totals.cardTested++;
          const failP05 = s.p05 < s.need - 0.005, failMin = s.min < s.need - 0.005;
          if (failP05) res.totals.cardFailP05++;
          if (failMin) res.totals.cardFailMin++;
          if (failP05 || failMin) {
            const key = c.text + "|" + c.docY + "|" + c.docX + "|" + (c.pseudo || "");
            if (!seenFail.has(key)) seenFail.set(key, { text: c.text, tag: c.tag, cls: c.cls, pseudo: c.pseudo, fg: c.fillStr, eff: +c.eff.toFixed(4), dimmed: s.dimmed, b1Suspect: suspect, fs: +c.fs.toFixed(1), fw: c.fw, large: c.large, p05: +s.p05.toFixed(2), min: +s.min.toFixed(2), need: s.need, failP05, failMin, chromePartial: s.chromePartial, docY: c.docY, docX: c.docX, scrollY });
          }
        });
      } catch (e) {
        // A position whose captures fail is recorded and skipped; the page goes on. Probe changes are undone first.
        await page.evaluate(restoreProbe).catch(() => {});
        res.positionErrors.push({ targetY: y, error: String(e).slice(0, 200) });
      }
    }
    res.failing = [...seenFail.values()];
  } catch (e) { res.error = String(e).slice(0, 300); }
  await ctx.close();
  return res;
}

if (process.argv[1] && path.resolve(process.argv[1]) === new URL(import.meta.url).pathname) {
  if (!pagesFile) {
    console.error("usage: node scripts/responsive-rest-contrast.mjs <width> <height> <normal|reduce> <zoom 0|1> <outDir> <pages.json>");
    process.exit(2);
  }
  const pages = JSON.parse(fs.readFileSync(pagesFile, "utf8"));
  fs.mkdirSync(outDir, { recursive: true });
  const browser = await chromium.launch(LAUNCH);
  for (const pagePath of pages) {
    const t0 = Date.now();
    const r = await runPage(browser, pagePath);
    fs.writeFileSync(path.join(outDir, slug(pagePath) + ".json"), JSON.stringify(r));
    const t = r.totals;
    const p05 = r.failing.filter((f) => f.failP05).length;
    console.log(`${pagePath} ${W}x${H} ${REDUCED ? "reduce" : "normal"}${ZOOM ? " z200" : ""} states ${r.states}: card tested ${t.cardTested}, unique fail p05 ${p05} | excluded hidden ${t.hiddenExcluded}, occluded ${t.occludedExcluded}, decorative ${t.decorativeExcluded}, invisible ${t.invisibleExcluded}, non-card ${t.nonCardSkipped}, chrome-partial ${t.chromePartial} | unsettled ${t.unsettledSteps}, rearmed ${t.rearmedSteps}${t.rearmedSteps ? " at y " + r.rearmedPositions.map((p) => p.targetY).join(",") : ""}, b1-unforced positions ${t.b1UnforcedPositions}, position errors ${r.positionErrors.length} | ${((Date.now() - t0) / 1000).toFixed(0)}s${r.error ? " ERROR " + r.error : ""}`);
    // A contrast failure or an incomplete measurement must fail the run; the JSON reports are written either way.
    if (r.error || r.positionErrors.length || r.totals.cardFailP05 > 0) process.exitCode = 1;
  }
  await browser.close();
}

export { collect, measureInPage, captureChromeMasks, contextOptions };
