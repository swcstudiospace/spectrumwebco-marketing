// Sweep runner: serves the harness bundle, crawls 10 states over the base
// viewports (plus live-only short and wide viewports) in headless Chrome
// via the existing global puppeteer-core install, captures a screenshot per
// cell plus a JSON results file. Zero runner errors expected.
//
// Viewports: 390x844 (mobile emulation, touch, deviceScaleFactor 3),
// 360x740 (narrow floor), 768x1024, 1440x900; live states only: 640x360,
// 568x320 and 844x390 (short landscape), 1024x768, 1280x800, 1280x720,
// 1920x1080.
import { createRequire } from "node:module";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const PC = process.env.PUPPETEER_CORE_DIR ?? "/root/.local/share/reflex/bun/install/global/node_modules/puppeteer-core";
const requirePc = createRequire(join(PC, "package.json"));
const puppeteer = requirePc("puppeteer-core");
const { collectChecks } = await import("./checks.mjs");

const here = dirname(fileURLToPath(import.meta.url));
const repo = process.env.REPO_ROOT ?? resolve(here, "../../../..");
const dist = join(here, "dist");
const resultsDir = join(here, "results");
mkdirSync(resultsDir, { recursive: true });

const SHELL = await readFile(join(here, "shell.html"), "utf8").catch(() => null);
// A missing shell serves a 500 page that times out every wait: fail fast
// with the fix instead of burning the whole run.
if (!SHELL) throw new Error("qa-harness shell.html missing: run `node shell.mjs` first (needs the .next prerender output)");

const server = createServer(async (req, res) => {
  try {
    if (req.url === "/bundle.js" || req.url?.startsWith("/bundle.js?")) {
      const js = await readFile(join(dist, "bundle.js"));
      res.writeHead(200, { "content-type": "text/javascript" });
      res.end(js);
      return;
    }
    // Chapter iframe: serve the real chapter PDFs from docs/ming/presentations
    // so the chapter frame in MingRoom renders the actual deck, not a placeholder.
    const pdf = req.url?.match(/^\/ming\/presentations\/([a-z0-9-]+)\.pdf/);
    if (pdf) {
      const file = join(repo, "docs/ming/presentations", `${pdf[1]}.pdf`);
      const bytes = await readFile(file);
      res.writeHead(200, { "content-type": "application/pdf" });
      res.end(bytes);
      return;
    }
    if (req.url?.startsWith("/_next/static/")) {
      const rel = req.url.slice("/_next/static/".length).split("?")[0];
      if (rel.includes("..")) { res.writeHead(403); res.end(); return; }
      const bytes = await readFile(join(repo, ".next/static", rel));
      const type = rel.endsWith(".css") ? "text/css" : rel.endsWith(".woff2") ? "font/woff2" : "application/octet-stream";
      res.writeHead(200, { "content-type": type });
      res.end(bytes);
      return;
    }
    if (!SHELL) { res.writeHead(500); res.end("run shell.mjs first"); return; }
    res.writeHead(200, { "content-type": "text/html" });
    res.end(SHELL);
  } catch (err) {
    res.writeHead(500);
    res.end(String(err));
  }
});
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const port = server.address().port;
const base = `http://127.0.0.1:${port}`;

const onlyState = process.env.QA_STATE || "";
const onlyViewport = process.env.QA_VIEWPORT || "";

const STATES = ["early", "open", "joining", "live-empty", "live-plan", "chapter", "sharing", "over", "unsupported", "join-failed"];
const LIVE_ONLY = new Set(["live-empty", "live-plan", "chapter", "sharing"]);
const VIEWPORTS = [
  { name: "390x844", width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 3 },
  { name: "360x740", width: 360, height: 740, isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
  { name: "640x360", width: 640, height: 360, isMobile: true, hasTouch: true, deviceScaleFactor: 2, liveOnly: true },
  { name: "568x320", width: 568, height: 320, isMobile: true, hasTouch: true, deviceScaleFactor: 2, liveOnly: true },
  { name: "844x390", width: 844, height: 390, isMobile: false, hasTouch: false, deviceScaleFactor: 1, liveOnly: true },
  { name: "768x1024", width: 768, height: 1024, isMobile: false, hasTouch: false, deviceScaleFactor: 2 },
  { name: "1440x900", width: 1440, height: 900, isMobile: false, hasTouch: false, deviceScaleFactor: 1 },
  { name: "1024x768", width: 1024, height: 768, isMobile: false, hasTouch: false, deviceScaleFactor: 1, liveOnly: true },
  { name: "1280x800", width: 1280, height: 800, isMobile: false, hasTouch: false, deviceScaleFactor: 1, liveOnly: true },
  { name: "1280x720", width: 1280, height: 720, isMobile: false, hasTouch: false, deviceScaleFactor: 1, liveOnly: true },
  { name: "1920x1080", width: 1920, height: 1080, isMobile: false, hasTouch: false, deviceScaleFactor: 1, liveOnly: true },
];
// Phase-31 finding follow-ups: live-plan cells carry ?transcript=1 so the
// caption plate and the transcript log render through the stub's app-message
// path; alert cells add &alert=1 so the microphone toggle fails and the
// alert plate renders. Filtered runs (QA_STATE/QA_VIEWPORT) stay
// single-cell: the alert and control-probe captures below only run on the
// unfiltered sweep.
function urlFor(state, extra = "") {
  const transcript = state === "live-plan" ? "&transcript=1" : "";
  return `${base}/?state=${state}${transcript}${extra}`;
}
// Cell-failing geometry: sheet toggles and hidden focusables must both be
// empty; anything recorded fails the cell.
function cellFails(checks) {
  const fails = [];
  if (checks && checks.sheetToggles && checks.sheetToggles.length > 0) fails.push("sheetToggles");
  if (checks && checks.hiddenFocusables && checks.hiddenFocusables.length > 0) fails.push("hiddenFocusables");
  return fails;
}

async function text(page, selector, timeout = 15000) {
  await page.waitForFunction(
    (sel) => document.querySelector(sel) != null && document.querySelector(sel).innerText.length > 0,
    { timeout },
    selector,
  );
}

async function clickButton(page, pattern, timeout = 15000) {
  await page.waitForFunction(
    (pat) => [...document.querySelectorAll("button")].some((b) => new RegExp(pat, "i").test(b.textContent || "") && !b.disabled),
    { timeout },
    pattern,
  );
  await page.evaluate((pat) => {
    const btn = [...document.querySelectorAll("button")].find((b) => new RegExp(pat, "i").test(b.textContent || "") && !b.disabled);
    if (btn) btn.click();
  }, pattern);
}

async function driveState(page, state) {
  // Every state starts from the notes heading, then follows the real UI path.
  await text(page, "h1");
  if (state === "joining") {
    await clickButton(page, "join in your browser|rejoin");
    await page.waitForFunction(
      () => [...document.querySelectorAll("button")].some((b) => /cancel joining/i.test(b.textContent || "")),
      { timeout: 15000 },
    );
    await new Promise((r) => setTimeout(r, 800));
  } else if (state === "join-failed") {
    await clickButton(page, "join in your browser|rejoin");
    await page.waitForFunction(() => /try joining again/i.test(document.body.innerText), { timeout: 15000 });
    await new Promise((r) => setTimeout(r, 500));
  } else if (["live-empty", "live-plan", "chapter", "sharing"].includes(state)) {
    await clickButton(page, "join in your browser|rejoin");
    await page.waitForFunction(() => /connected to the browser call|waiting for ming/i.test(document.body.innerText), { timeout: 20000 });
    await new Promise((r) => setTimeout(r, 1500));
    if (state === "live-plan") {
      await page.waitForFunction(() => window.__GENUI_USED__ === true, { timeout: 15000 }).catch(() => {});
      await new Promise((r) => setTimeout(r, 800));
    }
    if (state === "chapter") {
      await clickButton(page, "^how we build$");
      await page.waitForFunction(() => document.querySelector('iframe[title^="Chapter deck:"]') != null, { timeout: 15000 });
      await new Promise((r) => setTimeout(r, 800));
    }
    if (state === "sharing") {
      await page.waitForFunction(() => document.querySelectorAll("video").length >= 2, { timeout: 15000 }).catch(() => {});
      await new Promise((r) => setTimeout(r, 800));
    }
  } else {
    await new Promise((r) => setTimeout(r, 800));
  }
}

const browser = await puppeteer.launch({
  executablePath: "/usr/bin/google-chrome",
  headless: "new",
  args: ["--no-sandbox", "--autoplay-policy=no-user-gesture-required"],
});

const results = {};
let errors = 0;
async function emulate(page, vp) {
  await page.emulate({
    viewport: { width: vp.width, height: vp.height, isMobile: vp.isMobile, hasTouch: vp.hasTouch, deviceScaleFactor: vp.deviceScaleFactor },
    userAgent: vp.isMobile
      ? "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1"
      : undefined,
  });
}

function vpFor(width, height) {
  const narrow = width < 640;
  return { width, height, isMobile: narrow, hasTouch: narrow, deviceScaleFactor: narrow ? 2 : 1 };
}

async function mediaState(page) {
  return page.evaluate(() => {
    const videos = [...document.querySelectorAll("video")].map((v) => {
      const tracks = v.srcObject ? v.srcObject.getTracks().map((t) => ({ kind: t.kind, live: t.readyState === "live" })) : null;
      return { label: v.getAttribute("aria-label"), stream: v.srcObject != null, tracks, ready: v.readyState, paused: v.paused };
    });
    const audio = document.querySelector("audio");
    const atracks = audio && audio.srcObject ? audio.srcObject.getTracks().map((t) => ({ kind: t.kind, live: t.readyState === "live" })) : null;
    return {
      videos,
      audio: audio ? { stream: audio.srcObject != null, tracks: atracks } : null,
      joinCount: window.__JOIN_COUNT__ ?? 0,
      destroyCount: window.__DESTROY_COUNT__ ?? 0,
    };
  });
}

function mediaPass(m) {
  const videosOk = m.videos.length > 0 && m.videos.every((v) => v.stream && (v.tracks || []).some((t) => t.kind === "video" && t.live) && v.ready >= 2 && !v.paused);
  const audioOk = m.audio !== null && m.audio.stream && (m.audio.tracks || []).some((t) => t.kind === "audio" && t.live);
  return videosOk && audioOk && m.joinCount === 1 && m.destroyCount === 0;
}

// P1 resize proof: join wide, cross the 640 breakpoint both ways and the
// 1100 breakout threshold, open and close a chapter, then cross 640 and
// 1100 again — asserting the Daily session never restarts, live tracks
// survive every resize, and the PiP carries Ming's camera track while
// presenting.
async function resizeFlow() {
  const steps = [];
  const page = await browser.newPage();
  try {
    await emulate(page, vpFor(1440, 900));
    const pageErrors = [];
    page.on("pageerror", (err) => pageErrors.push(`pageerror: ${String(err).slice(0, 200)}`));
    await page.goto(urlFor("live-plan"), { waitUntil: "networkidle0", timeout: 30000 });
    await text(page, "h1");
    await clickButton(page, "join in your browser|rejoin");
    await page.waitForFunction(() => /connected to the browser call|waiting for ming/i.test(document.body.innerText), { timeout: 20000 });
    await new Promise((r) => setTimeout(r, 2500));
    // Plain setViewport: flipping isMobile reloads the page, which would
    // end the call under test. Width changes alone still drive matchMedia,
    // ResizeObserver and the layout switches.
    for (const [w, h] of [[1440, 900], [390, 844], [1440, 900], [1000, 700], [1440, 900]]) {
      await page.setViewport({ width: w, height: h, deviceScaleFactor: 1 });
      await new Promise((r) => setTimeout(r, 1200));
      const m = await mediaState(page);
      const pass = mediaPass(m);
      steps.push({ width: w, height: h, pass, media: m, errors: [...pageErrors] });
      await page.screenshot({ path: join(resultsDir, `resize-${w}x${h}.png`) });
      console.log(`${pass ? "ok" : "FAIL"} resize ${w}x${h} videos=${m.videos.length} join=${m.joinCount} destroy=${m.destroyCount}`);
      if (!pass) errors++;
    }
    // Chapter open/close survival: the same Daily session and live tracks
    // must survive presenting switches (chapter frame with Ming in the PiP
    // and back), with no session restart. While the chapter holds the
    // stage the main video carries no track by design, so the open step
    // selects the PiP explicitly (video[data-zone="pip"] — the aria-label
    // prefix alone matches the empty main video first) and asserts its live
    // camera track, that no other visible video carries Ming's label, and
    // session identity instead of the full media pass.
    await page.evaluate(() => {
      const btn = [...document.querySelectorAll("button")].find((b) => /^how we build$/i.test((b.textContent || "").trim()) && !b.disabled);
      if (btn) btn.click();
    });
    await page.waitForFunction(() => document.querySelector('iframe[title^="Chapter deck:"]') != null, { timeout: 15000 });
    await new Promise((r) => setTimeout(r, 1200));
    {
      const m = await mediaState(page);
      const st = await page.evaluate(() => ({
        presenting: document.querySelector("[data-room-stage]")?.getAttribute("data-presenting") === "true",
        pipLive: (() => {
          const v = document.querySelector('video[data-zone="pip"]');
          const tracks = v && v.srcObject ? v.srcObject.getTracks() : [];
          return tracks.some((t) => t.kind === "video" && t.readyState === "live");
        })(),
        // While a chapter holds the stage, the only visible, non-aria-hidden
        // video labelled "Video of ..." must be the PiP: the empty main
        // video must not carry Ming's label.
        mainLabelOk: (() => {
          const pip = document.querySelector('video[data-zone="pip"]');
          return [...document.querySelectorAll('video[aria-label^="Video of"]')].every((v) => {
            if (v === pip) return true;
            if (v.getAttribute("aria-hidden") === "true") return true;
            const r = v.getBoundingClientRect();
            return r.width === 0 || r.height === 0;
          });
        })(),
      }));
      const pass = st.presenting && st.pipLive && st.mainLabelOk && m.joinCount === 1 && m.destroyCount === 0;
      steps.push({ width: 1440, height: 900, chapter: "open", pass, media: m, presenting: st.presenting, pipLive: st.pipLive, mainLabelOk: st.mainLabelOk, errors: [...pageErrors] });
      await page.screenshot({ path: join(resultsDir, "resize-chapter-open.png") });
      console.log(`${pass ? "ok" : "FAIL"} resize chapter-open presenting=${st.presenting} pipLive=${st.pipLive} mainLabelOk=${st.mainLabelOk} join=${m.joinCount} destroy=${m.destroyCount}`);
      if (!pass) errors++;
    }
    await clickButton(page, "^hide chapter$");
    await page.waitForFunction(() => document.querySelector('iframe[title^="Chapter deck:"]') == null, { timeout: 15000 });
    await new Promise((r) => setTimeout(r, 1200));
    {
      const m = await mediaState(page);
      const presenting = await page.evaluate(() => document.querySelector("[data-room-stage]")?.getAttribute("data-presenting") === "true");
      const pass = mediaPass(m) && !presenting;
      steps.push({ width: 1440, height: 900, chapter: "closed", pass, media: m, presenting, errors: [...pageErrors] });
      await page.screenshot({ path: join(resultsDir, "resize-chapter-closed.png") });
      console.log(`${pass ? "ok" : "FAIL"} resize chapter-closed presenting=${presenting} videos=${m.videos.length}`);
      if (!pass) errors++;
    }
    // Breakpoint crossings with no session restart: the 640 narrow line
    // (700 -> 600) and the 1100 breakout line (1200 -> 1000).
    for (const [w, h] of [[700, 700], [600, 700], [1200, 800], [1000, 800]]) {
      await page.setViewport({ width: w, height: h, deviceScaleFactor: 1 });
      await new Promise((r) => setTimeout(r, 1200));
      const m = await mediaState(page);
      const pass = mediaPass(m);
      steps.push({ width: w, height: h, pass, media: m, errors: [...pageErrors] });
      await page.screenshot({ path: join(resultsDir, `resize-${w}x${h}.png`) });
      console.log(`${pass ? "ok" : "FAIL"} resize ${w}x${h} videos=${m.videos.length} join=${m.joinCount} destroy=${m.destroyCount}`);
      if (!pass) errors++;
    }
  } finally {
    await page.close().catch(() => {});
  }
  writeFileSync(process.env.QA_OUT || join(resultsDir, "resize.json"), JSON.stringify({ errors, steps }, null, 2));
}

// P2 keyboard proof: document.activeElement after join, Leave, cancel and
// join failure must land on the replacement control, never body. Escape
// from an open sheet must close it and return focus to its tab, with the
// tab row preceding the sheet in DOM.
async function keyboardFlow() {
  const scenarios = [];
  // A crash must never hide the other results: every scenario records
  // { pass: false, error } with a page-state dump and the flow continues
  // to keyboard.json.
  async function pageDebug(page) {
    return page.evaluate(() => {
      const stage = document.querySelector("[data-room-stage]");
      const nav = performance.getEntriesByType("navigation")[0];
      return {
        url: location.href,
        navType: nav ? nav.type : null,
        hasStage: !!stage,
        mode: stage ? stage.getAttribute("data-mode") : null,
        presenting: stage ? stage.getAttribute("data-presenting") : null,
        tabs: [...document.querySelectorAll('[data-zone="tabs"] button')].map((b) => (b.textContent || "").trim().slice(0, 20)),
        videos: document.querySelectorAll("video").length,
        status: (document.body.innerText.match(/connected to the browser call|waiting for ming|join in your browser/i) || [""])[0].slice(0, 60),
      };
    }).catch((err) => ({ debugError: String(err).slice(0, 120) }));
  }
  async function recordScenarioError(name, shot, page, err) {
    const message = String((err && err.message) || err).slice(0, 200);
    const debug = await pageDebug(page);
    scenarios.push({ name, pass: false, error: message, debug });
    console.log(`FAIL keyboard ${name}: ${message}`);
    errors++;
    await page.screenshot({ path: join(resultsDir, shot) }).catch(() => {});
  }
  async function scenario(name, state, drive, expectPat) {
    const page = await browser.newPage();
    try {
      await emulate(page, vpFor(390, 844));
      await page.goto(urlFor(state), { waitUntil: "networkidle0", timeout: 30000 });
      await text(page, "h1");
      await drive(page);
      const active = await page.evaluate(() => {
        const a = document.activeElement;
        return a ? `${a.tagName}:${(a.textContent || "").trim().slice(0, 40)}` : "none";
      });
      const pass = new RegExp(expectPat, "i").test(active);
      scenarios.push({ name, expect: expectPat, active, pass });
      console.log(`${pass ? "ok" : "FAIL"} keyboard ${name}: ${active}`);
      if (!pass) errors++;
      await page.screenshot({ path: join(resultsDir, `keyboard-${name}.png`) });
    } catch (err) {
      await recordScenarioError(name, `keyboard-${name}.png`, page, err);
    } finally {
      await page.close().catch(() => {});
    }
  }
  const clickPat = (page, pat) => page.evaluate((p) => {
    const btn = [...document.querySelectorAll("button")].find((b) => new RegExp(p, "i").test(b.textContent || "") && !b.disabled);
    if (!btn) throw new Error(`QA clickPat: no enabled button matches ${p}`);
    btn.click();
  }, pat);
  await scenario("joined", "live-plan", async (page) => {
    await clickPat(page, "join in your browser|rejoin");
    await page.waitForFunction(() => /connected to the browser call/i.test(document.body.innerText), { timeout: 20000 });
    await new Promise((r) => setTimeout(r, 1200));
  }, "button:leave");
  await scenario("after-leave", "live-plan", async (page) => {
    await clickPat(page, "join in your browser|rejoin");
    await page.waitForFunction(() => /connected to the browser call/i.test(document.body.innerText), { timeout: 20000 });
    await new Promise((r) => setTimeout(r, 1200));
    await clickPat(page, "^leave$");
    await page.waitForFunction(() => /browser room closed/i.test(document.body.innerText), { timeout: 20000 });
    await new Promise((r) => setTimeout(r, 800));
  }, "button:.*join");
  await scenario("cancel-joining", "joining", async (page) => {
    await clickPat(page, "join in your browser|rejoin");
    await page.waitForFunction(() => [...document.querySelectorAll("button")].some((b) => /cancel joining/i.test(b.textContent || "")), { timeout: 15000 });
    await new Promise((r) => setTimeout(r, 800));
  }, "button:cancel joining");
  await scenario("after-cancel", "joining", async (page) => {
    await clickPat(page, "join in your browser|rejoin");
    await page.waitForFunction(() => [...document.querySelectorAll("button")].some((b) => /cancel joining/i.test(b.textContent || "")), { timeout: 15000 });
    await clickPat(page, "cancel joining");
    await page.waitForFunction(() => /browser room closed/i.test(document.body.innerText), { timeout: 20000 });
    await new Promise((r) => setTimeout(r, 800));
  }, "button:.*join");
  await scenario("join-failed", "join-failed", async (page) => {
    await clickPat(page, "join in your browser|rejoin");
    await page.waitForFunction(() => /try joining again/i.test(document.body.innerText), { timeout: 15000 });
    await new Promise((r) => setTimeout(r, 800));
  }, "button:try joining again");
  // Escape closes the open sheet and returns focus to its tab; the tab row
  // precedes the sheet in DOM so Tab moves straight into the opened panel.
  {
    const page = await browser.newPage();
    try {
      await emulate(page, vpFor(390, 844));
      await page.goto(urlFor("live-plan"), { waitUntil: "networkidle0", timeout: 30000 });
      await text(page, "h1");
      await clickPat(page, "join in your browser|rejoin");
      await page.waitForFunction(() => /connected to the browser call/i.test(document.body.innerText), { timeout: 20000 });
      await new Promise((r) => setTimeout(r, 1200));
      await clickPat(page, "^agenda$");
      await page.waitForFunction(
        () => { const s = document.querySelector('[data-zone="sheet"]'); return s != null && s.getBoundingClientRect().height > 0; },
        { timeout: 15000 },
      );
      const orderOk = await page.evaluate(() => {
        const tabs = document.querySelector('[data-zone="tabs"]');
        const sheet = document.querySelector('[data-zone="sheet"]');
        return !!tabs && !!sheet && (tabs.compareDocumentPosition(sheet) & 4) !== 0;
      });
      await page.keyboard.press("Escape");
      await new Promise((r) => setTimeout(r, 600));
      const active = await page.evaluate(() => {
        const a = document.activeElement;
        return a ? `${a.tagName}:${(a.textContent || "").trim().slice(0, 40)}` : "none";
      });
      const sheetClosed = await page.evaluate(() => document.querySelector('[data-zone="sheet"]') == null);
      const pass = /button:agenda/i.test(active) && sheetClosed && orderOk;
      scenarios.push({ name: "escape-sheet", expect: "button:agenda+closed+order", active, pass, sheetClosed, orderOk });
      console.log(`${pass ? "ok" : "FAIL"} keyboard escape-sheet: ${active} closed=${sheetClosed} order=${orderOk}`);
      if (!pass) errors++;
      await page.screenshot({ path: join(resultsDir, "keyboard-escape-sheet.png") });
    } catch (err) {
      await recordScenarioError("escape-sheet", "keyboard-escape-sheet.png", page, err);
    } finally {
      await page.close().catch(() => {});
    }
  }
  // Chapter picks keep keyboard focus while Ming shares a slide: the
  // Chapters sheet stays open with focus on the picked chip (plus the
  // sharing note), and when the share ends the sheet closes like a
  // non-sharing pick, the chapter frame shows, and focus moves to its
  // Hide chapter button. Picking the open chapter again from the reopened
  // sheet then closes the sheet and returns focus to Hide chapter.
  {
    const page = await browser.newPage();
    try {
      await emulate(page, vpFor(390, 844));
      await page.goto(urlFor("sharing"), { waitUntil: "networkidle0", timeout: 30000 });
      await text(page, "h1");
      await clickPat(page, "join in your browser|rejoin");
      await page.waitForFunction(() => /connected to the browser call/i.test(document.body.innerText), { timeout: 20000 });
      await new Promise((r) => setTimeout(r, 1200));
      await page.evaluate(() => {
        const tab = [...document.querySelectorAll("button")].find((b) => /^chapters$/i.test((b.textContent || "").trim()) && !b.disabled);
        if (tab) tab.focus();
      });
      await page.keyboard.press("Enter");
      await page.waitForFunction(() => document.querySelector('[data-zone="sheet"]') != null, { timeout: 15000 });
      const chipText = await page.evaluate(() => {
        const chip = [...document.querySelectorAll("#room-panel-chapters button")].find((b) => b.getAttribute("aria-pressed") !== null && !b.disabled);
        if (chip) chip.focus();
        return chip ? (chip.textContent || "").trim().slice(0, 40) : null;
      });
      await page.keyboard.press("Enter");
      await new Promise((r) => setTimeout(r, 800));
      const sharing = await page.evaluate((expected) => {
        const panel = document.querySelector("#room-panel-chapters");
        const a = document.activeElement;
        const noteVisible = [...document.querySelectorAll("#room-panel-chapters p")].some(
          (p) => /sharing a slide/i.test(p.textContent || "") && p.getBoundingClientRect().height > 0,
        );
        return {
          panelOpen: !!panel && !panel.hidden && panel.getBoundingClientRect().height > 0,
          active: a ? `${a.tagName}:${(a.textContent || "").trim().slice(0, 40)}` : "none",
          onChip: !!expected && a?.tagName === "BUTTON" && (a.textContent || "").trim().slice(0, 40) === expected,
          noteVisible,
        };
      }, chipText);
      // End the share through the stub hook; the room re-reads tracks on
      // its own participant-updated / track-stopped listeners.
      await page.evaluate(() => window.__qaStopSharing?.());
      await page.waitForFunction(
        () => {
          const hide = [...document.querySelectorAll("button")].find((b) => /^hide chapter$/i.test((b.textContent || "").trim()));
          return hide != null && document.activeElement === hide;
        },
        { timeout: 15000 },
      );
      const active = await page.evaluate(() => {
        const a = document.activeElement;
        return a ? `${a.tagName}:${(a.textContent || "").trim().slice(0, 40)}` : "none";
      });
      // End state matches a pick made without sharing: the sheet closes
      // and the chapter frame is visible.
      const sheetClosedAfter = await page.evaluate(() => {
        const panel = document.querySelector("#room-panel-chapters");
        const hidden = !panel || panel.hidden || panel.getBoundingClientRect().height === 0;
        const frame = document.querySelector('iframe[title^="Chapter deck:"]');
        return hidden && frame != null && frame.getBoundingClientRect().height > 0;
      });
      // Redundant pick: with the chapter open and Ming not sharing, reopen
      // the Chapters sheet from the keyboard, focus the shown chapter's chip
      // and activate it again; the sheet closes and focus moves to the
      // frame's Hide chapter button.
      await page.evaluate(() => {
        const tab = [...document.querySelectorAll("button")].find((b) => /^chapters$/i.test((b.textContent || "").trim()) && !b.disabled);
        if (tab) tab.focus();
      });
      await page.keyboard.press("Enter");
      await page.waitForFunction(() => document.querySelector('[data-zone="sheet"]') != null, { timeout: 15000 });
      await page.evaluate(() => {
        const chip = [...document.querySelectorAll("#room-panel-chapters button")].find((b) => b.getAttribute("aria-pressed") === "true" && !b.disabled);
        if (chip) chip.focus();
      });
      await page.keyboard.press("Enter");
      await page.waitForFunction(
        () => {
          const hide = [...document.querySelectorAll("button")].find((b) => /^hide chapter$/i.test((b.textContent || "").trim()));
          return hide != null && document.activeElement === hide && document.querySelector('[data-zone="sheet"]') == null;
        },
        { timeout: 15000 },
      );
      const repick = await page.evaluate(() => {
        const a = document.activeElement;
        return {
          active: a ? `${a.tagName}:${(a.textContent || "").trim().slice(0, 40)}` : "none",
          sheetClosed: document.querySelector('[data-zone="sheet"]') == null,
          onHide: !!a && a.tagName === "BUTTON" && /^hide chapter$/i.test((a.textContent || "").trim()),
        };
      });
      const pass = sharing.panelOpen && sharing.onChip && sharing.noteVisible && /^button:hide chapter$/i.test(active) && sheetClosedAfter && repick.sheetClosed && repick.onHide;
      scenarios.push({ name: "chapter-while-sharing", expect: "chip-stays-then-hide-chapter-then-repick-hide-chapter", ...sharing, active, pass, sheetClosedAfter, repick });
      console.log(`${pass ? "ok" : "FAIL"} keyboard chapter-while-sharing: ${active} onChip=${sharing.onChip} note=${sharing.noteVisible} sheetClosed=${sheetClosedAfter} repick=${repick.active} repickClosed=${repick.sheetClosed}`);
      if (!pass) errors++;
      await page.screenshot({ path: join(resultsDir, "keyboard-chapter-while-sharing.png") });
    } catch (err) {
      await recordScenarioError("chapter-while-sharing", "keyboard-chapter-while-sharing.png", page, err);
    } finally {
      await page.close().catch(() => {});
    }
  }
  // Focus survives the columns-to-tabs switch: with focus on the deck Next
  // button, narrowing to tabs opens the Deck tab before paint, so the
  // focused control stays rendered and focused.
  {
    const page = await browser.newPage();
    try {
      await emulate(page, vpFor(1440, 900));
      await page.goto(urlFor("live-plan"), { waitUntil: "networkidle0", timeout: 30000 });
      await text(page, "h1");
      await clickPat(page, "join in your browser|rejoin");
      await page.waitForFunction(() => /connected to the browser call/i.test(document.body.innerText), { timeout: 20000 });
      await new Promise((r) => setTimeout(r, 1200));
      const nextText = await page.evaluate(() => {
        const btn = [...document.querySelectorAll("#room-panel-deck button")].find((b) => /^next$/i.test((b.textContent || "").trim()) && !b.disabled);
        if (btn) btn.focus();
        return btn ? (btn.textContent || "").trim().slice(0, 40) : null;
      });
      // Same mechanism as the resize flow: a plain setViewport width change
      // only, no emulation flip, so the call survives the switch.
      await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 1 });
      await new Promise((r) => setTimeout(r, 1200));
      const switched = await page.evaluate((expected) => {
        const a = document.activeElement;
        let walker = a;
        let hiddenAncestor = false;
        while (walker && walker !== document.body) {
          if (walker.hidden) hiddenAncestor = true;
          walker = walker.parentElement;
        }
        const deckTab = [...document.querySelectorAll("button")].find((b) => /^deck$/i.test((b.textContent || "").trim()));
        return {
          active: a ? `${a.tagName}:${(a.textContent || "").trim().slice(0, 40)}` : "none",
          stillButton: !!expected && a?.tagName === "BUTTON" && (a.textContent || "").trim().slice(0, 40) === expected,
          hasRect: !!a && a.getClientRects().length > 0,
          hiddenAncestor,
          deckExpanded: deckTab ? deckTab.getAttribute("aria-expanded") === "true" : null,
        };
      }, nextText);
      const pass = switched.stillButton && switched.hasRect && !switched.hiddenAncestor && switched.deckExpanded === true;
      scenarios.push({ name: "focus-survives-switch", expect: "deck-tab-opens-focus-kept", active: switched.active, pass, ...switched });
      console.log(`${pass ? "ok" : "FAIL"} keyboard focus-survives-switch: ${switched.active} rect=${switched.hasRect} hidden=${switched.hiddenAncestor} deck=${switched.deckExpanded}`);
      if (!pass) errors++;
      await page.screenshot({ path: join(resultsDir, "keyboard-focus-survives-switch.png") });
    } catch (err) {
      await recordScenarioError("focus-survives-switch", "keyboard-focus-survives-switch.png", page, err);
    } finally {
      await page.close().catch(() => {});
    }
  }
  // Panel toggles lose keyboard focus: with focus on the Deck panel's Hide
  // toggle, narrowing to tabs (where sheets are bare) moves focus to the
  // Deck tab and opens its sheet.
  {
    const page = await browser.newPage();
    try {
      await emulate(page, vpFor(1440, 900));
      await page.goto(urlFor("live-plan"), { waitUntil: "networkidle0", timeout: 30000 });
      await text(page, "h1");
      await clickPat(page, "join in your browser|rejoin");
      await page.waitForFunction(() => /connected to the browser call/i.test(document.body.innerText), { timeout: 20000 });
      await new Promise((r) => setTimeout(r, 1200));
      const toggleFocused = await page.evaluate(() => {
        const btn = [...document.querySelectorAll("#room-panel-deck button[aria-controls]")].find((b) => /^hide$/i.test((b.textContent || "").trim()) && !b.disabled);
        if (btn) btn.focus();
        const a = document.activeElement;
        return !!btn && a === btn;
      });
      // Same mechanism as the resize flow: a plain setViewport width change
      // only, no emulation flip, so the call survives the switch.
      await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 1 });
      await new Promise((r) => setTimeout(r, 1200));
      const switched = await page.evaluate(() => {
        const a = document.activeElement;
        const deckTab = [...document.querySelectorAll('[data-zone="tabs"] button')].find((b) => /^deck$/i.test((b.textContent || "").trim()));
        const deckPanel = document.querySelector("#room-panel-deck");
        const sheet = document.querySelector('[data-zone="sheet"]');
        return {
          active: a ? `${a.tagName}:${(a.textContent || "").trim().slice(0, 40)}` : "none",
          onDeckTab: !!deckTab && a === deckTab,
          deckExpanded: deckTab ? deckTab.getAttribute("aria-expanded") === "true" : null,
          deckShown: !!deckPanel && !deckPanel.hidden && deckPanel.getBoundingClientRect().height > 0,
          sheetPresent: !!sheet && sheet.getBoundingClientRect().height > 0,
        };
      });
      const pass = toggleFocused && switched.onDeckTab && switched.deckExpanded === true && switched.deckShown && switched.sheetPresent;
      scenarios.push({ name: "toggle-focus-survives-switch", expect: "deck-tab-takes-focus-sheet-opens", active: switched.active, pass, toggleFocused, ...switched });
      console.log(`${pass ? "ok" : "FAIL"} keyboard toggle-focus-survives-switch: ${switched.active} toggle=${toggleFocused} expanded=${switched.deckExpanded} deck=${switched.deckShown} sheet=${switched.sheetPresent}`);
      if (!pass) errors++;
      await page.screenshot({ path: join(resultsDir, "keyboard-toggle-focus-survives-switch.png") });
    } catch (err) {
      await recordScenarioError("toggle-focus-survives-switch", "keyboard-toggle-focus-survives-switch.png", page, err);
    } finally {
      await page.close().catch(() => {});
    }
  }
  // Old panels must not steal focus: after focusing a panel toggle and then
  // clicking plain page text, a columns-to-tabs switch opens no sheet and
  // moves no focus.
  {
    const page = await browser.newPage();
    try {
      await emulate(page, vpFor(1440, 900));
      await page.goto(urlFor("live-plan"), { waitUntil: "networkidle0", timeout: 30000 });
      await text(page, "h1");
      await clickPat(page, "join in your browser|rejoin");
      await page.waitForFunction(() => /connected to the browser call/i.test(document.body.innerText), { timeout: 20000 });
      await new Promise((r) => setTimeout(r, 1200));
      const toggleFocused = await page.evaluate(() => {
        const btn = [...document.querySelectorAll("#room-panel-deck button[aria-controls]")].find((b) => /^hide$/i.test((b.textContent || "").trim()) && !b.disabled);
        if (btn) btn.focus();
        return !!btn && document.activeElement === btn;
      });
      // A real click on plain non-focusable page text outside the stage.
      const clickedBody = await (async () => {
        const h1 = await page.$("h1");
        if (!h1) return false;
        const box = await h1.boundingBox();
        if (!box) return false;
        await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
        await new Promise((r) => setTimeout(r, 300));
        return await page.evaluate(() => document.activeElement === document.body);
      })();
      // Same mechanism as the resize flow: a plain setViewport width change
      // only, no emulation flip, so the call survives the switch.
      await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 1 });
      await new Promise((r) => setTimeout(r, 1200));
      const switched = await page.evaluate(() => {
        const tabs = [...document.querySelectorAll('[data-zone="tabs"] button')];
        return {
          active: document.activeElement ? `${document.activeElement.tagName}:${(document.activeElement.textContent || "").trim().slice(0, 40)}` : "none",
          bodyStill: document.activeElement === document.body,
          noSheet: document.querySelector('[data-zone="sheet"]') == null,
          noneExpanded: tabs.length > 0 && tabs.every((b) => b.getAttribute("aria-expanded") !== "true"),
        };
      });
      const pass = toggleFocused && clickedBody && switched.bodyStill && switched.noSheet && switched.noneExpanded;
      scenarios.push({ name: "toggle-focus-no-steal", expect: "no-sheet-no-focus-move", active: switched.active, pass, toggleFocused, clickedBody, ...switched });
      console.log(`${pass ? "ok" : "FAIL"} keyboard toggle-focus-no-steal: ${switched.active} toggle=${toggleFocused} clicked=${clickedBody} body=${switched.bodyStill} sheet=${!switched.noSheet} expanded=${!switched.noneExpanded}`);
      if (!pass) errors++;
      await page.screenshot({ path: join(resultsDir, "keyboard-toggle-focus-no-steal.png") });
    } catch (err) {
      await recordScenarioError("toggle-focus-no-steal", "keyboard-toggle-focus-no-steal.png", page, err);
    } finally {
      await page.close().catch(() => {});
    }
  }
  // Transcript follow: the note sits first in the scroll area; new speech
  // shows at least a label row plus one text line (bottom edge inside
  // scroller, sheet and viewport) while at the bottom with the sheet never
  // scrolling; the area stays put when scrolled up and resumes at bottom.
  {
    const page = await browser.newPage();
    try {
      await emulate(page, vpFor(390, 844));
      await page.goto(urlFor("live-plan"), { waitUntil: "networkidle0", timeout: 30000 });
      await text(page, "h1");
      await clickPat(page, "join in your browser|rejoin");
      await page.waitForFunction(() => /connected to the browser call/i.test(document.body.innerText), { timeout: 20000 });
      await new Promise((r) => setTimeout(r, 1200));
      await clickPat(page, "^transcript$");
      await page.waitForFunction(() => document.querySelector('[data-zone="sheet"]') != null, { timeout: 15000 });
      await new Promise((r) => setTimeout(r, 500));
      // Opening shows the newest line: with the fixture's existing lines,
      // an overflowing scroller already shows 36px of the newest line.
      async function readTranscript() {
        return page.evaluate(() => {
          const scroller = document.querySelector("#room-panel-transcript [data-transcript-scroll]");
          const log = document.querySelector('#room-panel-transcript [role="log"]');
          const sheet = document.querySelector('[data-zone="sheet"]');
          if (!scroller || !log || !sheet) return null;
          const last = log.lastElementChild;
          const scrollerRect = scroller.getBoundingClientRect();
          const sheetRect = sheet.getBoundingClientRect();
          const lastRect = last ? last.getBoundingClientRect() : null;
          const newestVisiblePx = lastRect
            ? Math.min(lastRect.bottom, scrollerRect.bottom, sheetRect.bottom, window.innerHeight)
              - Math.max(lastRect.top, scrollerRect.top, sheetRect.top, 0)
            : null;
          const note = [...document.querySelectorAll("#room-panel-transcript p")].find((p) => /appears only in your browser/i.test(p.textContent || ""));
          const noteRect = note ? note.getBoundingClientRect() : null;
          return {
            overflows: scroller.scrollHeight > scroller.clientHeight + 1,
            pinned: scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight < 4,
            scrollTop: scroller.scrollTop,
            newestVisiblePx,
            newestBottomOk: lastRect
              ? lastRect.bottom <= scrollerRect.bottom + 1
                && lastRect.bottom <= sheetRect.bottom + 1
                && lastRect.bottom <= window.innerHeight + 1
                && lastRect.top < lastRect.bottom
              : null,
            sheetFits: sheet.scrollHeight <= sheet.clientHeight + 1,
            noteScrollerPx: noteRect ? Math.min(noteRect.bottom, scrollerRect.bottom) - Math.max(noteRect.top, scrollerRect.top) : null,
            noteSheetPx: noteRect ? Math.min(noteRect.bottom, sheetRect.bottom) - Math.max(noteRect.top, sheetRect.top) : null,
            lastText: last ? (last.textContent || "").trim().slice(0, 60) : null,
          };
        });
      }
      const opened = await readTranscript();
      const opensAtNewest = !!opened && (!opened.overflows || (opened.newestVisiblePx ?? 0) >= 36);
      for (let n = 1; n <= 12; n++) {
        await page.evaluate(
          (i) => window.__qaSpeak?.(`Follow-up note ${i}: the draft keeps the first release narrow and Ove confirms it in writing.`, i % 2 ? "pal" : "visitor"),
          n,
        );
        await new Promise((r) => setTimeout(r, 150));
      }
      await page.waitForFunction(
        () => {
          const log = document.querySelector('#room-panel-transcript [role="log"]');
          return log != null && /Follow-up note 12/.test(log.textContent || "");
        },
        { timeout: 15000 },
      );
      const follow = await readTranscript();
      await page.screenshot({ path: join(resultsDir, "keyboard-transcript-follows.png") });
      // Scrolled-up half: park the scroll area at the top, let the scroll
      // event land, append one more line; the area must stay put with the
      // newest line showing zero visible pixels.
      await page.evaluate(() => {
        const scroller = document.querySelector("#room-panel-transcript [data-transcript-scroll]");
        if (scroller) scroller.scrollTop = 0;
      });
      await new Promise((r) => setTimeout(r, 300));
      await page.evaluate(() => window.__qaSpeak?.("Scrolled-up note: this line must not pull the log down.", "pal"));
      await page.waitForFunction(
        () => {
          const log = document.querySelector('#room-panel-transcript [role="log"]');
          return log != null && /Scrolled-up note/.test(log.textContent || "");
        },
        { timeout: 15000 },
      );
      const staysRead = await readTranscript();
      const stays = !!staysRead && staysRead.scrollTop < 4 && (staysRead.newestVisiblePx ?? 1) <= 0;
      // The note survives at the head of the scroll area: scrolled to the
      // top, 40px of it show in both the scroller and the sheet.
      const noteReachable = !!staysRead && (staysRead.noteScrollerPx ?? 0) >= 40 && (staysRead.noteSheetPx ?? 0) >= 40;
      // Back at the bottom: following resumes on the next line.
      await page.evaluate(() => {
        const scroller = document.querySelector("#room-panel-transcript [data-transcript-scroll]");
        if (scroller) scroller.scrollTop = scroller.scrollHeight;
      });
      await new Promise((r) => setTimeout(r, 300));
      await page.evaluate(() => window.__qaSpeak?.("Back-at-bottom note: the log follows again.", "visitor"));
      await page.waitForFunction(
        () => {
          const log = document.querySelector('#room-panel-transcript [role="log"]');
          return log != null && /Back-at-bottom note/.test(log.textContent || "");
        },
        { timeout: 15000 },
      );
      await new Promise((r) => setTimeout(r, 300));
      const resumed = await readTranscript();
      const resumes = !!resumed && resumed.pinned && (resumed.newestVisiblePx ?? 0) >= 36 && resumed.newestBottomOk === true;
      const newestOk = !!follow && (follow.newestVisiblePx ?? 0) >= 36 && follow.newestBottomOk === true;
      const pass = !!follow && follow.overflows && follow.pinned && newestOk && follow.sheetFits && opensAtNewest && noteReachable && stays && resumes;
      scenarios.push({ name: "transcript-follows", expect: "bounded-log-follows-speech", active: follow?.lastText ?? "no-log", pass, ...follow, opened, opensAtNewest, noteReachable, staysRead, stays, resumed, resumes });
      console.log(`${pass ? "ok" : "FAIL"} keyboard transcript-follows: pinned=${follow?.pinned} overflow=${follow?.overflows} newestPx=${follow?.newestVisiblePx} sheetFits=${follow?.sheetFits} opensNewest=${opensAtNewest} note=${noteReachable} stays=${stays} resumes=${resumes}`);
      if (!pass) errors++;
    } catch (err) {
      await recordScenarioError("transcript-follows", "keyboard-transcript-follows.png", page, err);
    } finally {
      await page.close().catch(() => {});
    }
  }
  // Transcript position survives layout switches: following at 390x844 is
  // still pinned in the 1440x900 column scroller with the newest bottom in
  // view and the caption showing it, and a scrolled-up anchor line comes
  // back at the same offset when returning to the sheet.
  {
    const page = await browser.newPage();
    try {
      await emulate(page, vpFor(390, 844));
      await page.goto(urlFor("live-plan"), { waitUntil: "networkidle0", timeout: 30000 });
      await text(page, "h1");
      await clickPat(page, "join in your browser|rejoin");
      await page.waitForFunction(() => /connected to the browser call/i.test(document.body.innerText), { timeout: 20000 });
      await new Promise((r) => setTimeout(r, 1200));
      await clickPat(page, "^transcript$");
      await page.waitForFunction(() => document.querySelector('[data-zone="sheet"]') != null, { timeout: 15000 });
      await new Promise((r) => setTimeout(r, 500));
      for (let n = 1; n <= 8; n++) {
        await page.evaluate(
          (i) => window.__qaSpeak?.(`Survive note ${i}: the draft keeps the first release narrow and Ove confirms it in writing.`, i % 2 ? "pal" : "visitor"),
          n,
        );
        await new Promise((r) => setTimeout(r, 150));
      }
      await page.waitForFunction(
        () => {
          const log = document.querySelector('#room-panel-transcript [role="log"]');
          return log != null && /Survive note 8/.test(log.textContent || "");
        },
        { timeout: 15000 },
      );
      await new Promise((r) => setTimeout(r, 500));
      // Widen like the resize flow: plain setViewport, no emulation flip.
      // The mobile flags must ride along: puppeteer defaults omitted
      // isMobile/hasTouch to false, and Chrome reloads the page when the
      // mobile flag flips, which would end the call under test.
      await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
      await new Promise((r) => setTimeout(r, 1200));
      // Following in columns means pinned within the transcript's own
      // scroller: the left column belongs to the visitor (auto-scrolling it
      // on speech would yank agenda and chapters away), and the caption
      // plate always shows the newest speech in columns mode.
      const wide = await page.evaluate(() => {
        const scroller = document.querySelector("#room-panel-transcript [data-transcript-scroll]");
        const log = document.querySelector('#room-panel-transcript [role="log"]');
        const caption = document.querySelector('[data-zone="caption"]');
        if (!scroller || !log) return null;
        const last = log.lastElementChild;
        const scrollerRect = scroller.getBoundingClientRect();
        const lastRect = last ? last.getBoundingClientRect() : null;
        const lastText = last ? (last.textContent || "").trim() : "";
        const tail = lastText.slice(-40);
        const captionText = caption ? (caption.textContent || "") : "";
        return {
          pinned: scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight < 4,
          newestBottomOk: lastRect
            ? lastRect.bottom <= scrollerRect.bottom + 1 && lastRect.bottom >= scrollerRect.top - 1 && lastRect.top < lastRect.bottom
            : null,
          captionShowsNewest: caption != null && tail.length > 0 && captionText.includes(tail),
          lastText: lastText.slice(0, 60),
        };
      });
      const wideOk = !!wide && wide.pinned && wide.newestBottomOk === true && wide.captionShowsNewest === true;
      // Scroll the transcript scroller (the element the room tracks) to an
      // early line, then record the first line whose top sits inside the
      // scroller with its offset: a scrolled-past line could never satisfy
      // the topInside assertion even under a perfect restore.
      await page.evaluate(() => {
        const scroller = document.querySelector("#room-panel-transcript [data-transcript-scroll]");
        const lines = scroller ? [...scroller.querySelectorAll("[data-line-id]")] : [];
        if (scroller && lines.length > 3 && lines[2]) {
          scroller.scrollTop += lines[2].getBoundingClientRect().top - scroller.getBoundingClientRect().top - 40;
        }
      });
      await new Promise((r) => setTimeout(r, 300));
      const anchor = await page.evaluate(() => {
        const scroller = document.querySelector("#room-panel-transcript [data-transcript-scroll]");
        if (!scroller) return null;
        const top = scroller.getBoundingClientRect().top;
        const bottom = scroller.getBoundingClientRect().bottom;
        // First line whose top sits inside the scroller: a partially
        // scrolled-past line (top above the scroller) could never satisfy
        // the topInside half of the assertion even under a perfect restore.
        const lineNodes = [...scroller.querySelectorAll("[data-line-id]")].filter((n) => n instanceof HTMLElement);
        let first = null;
        for (const node of lineNodes) {
          const rect = node.getBoundingClientRect();
          if (rect.top >= top - 1 && rect.top <= bottom + 1 && rect.bottom > top + 1) {
            first = { id: node.dataset.lineId ?? "", offset: rect.top - top };
            break;
          }
        }
        return {
          ...first,
          count: lineNodes.length,
          scrollTop: scroller.scrollTop,
          scrollHeight: scroller.scrollHeight,
          clientHeight: scroller.clientHeight,
          head: lineNodes.slice(0, 4).map((n) => ({ id: n.dataset.lineId ?? "", top: Math.round(n.getBoundingClientRect().top - top) })),
        };
      });
      // Narrow back and reopen the sheet: the same line leads at its offset.
      // Same flags as the widen call above — no emulation flip, no reload.
      await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
      await new Promise((r) => setTimeout(r, 1200));
      // openTab survives the round trip, so the sheet may already be open:
      // clicking the open tab would toggle it closed.
      const sheetOpen = await page.evaluate(() => document.querySelector('[data-zone="sheet"]') != null);
      if (!sheetOpen) await clickPat(page, "^transcript$");
      await page.waitForFunction(() => document.querySelector('[data-zone="sheet"]') != null, { timeout: 15000 });
      await new Promise((r) => setTimeout(r, 800));
      const back = await page.evaluate((saved) => {
        const scroller = document.querySelector("#room-panel-transcript [data-transcript-scroll]");
        if (!scroller || !saved) return null;
        const top = scroller.getBoundingClientRect().top;
        const bottom = scroller.getBoundingClientRect().bottom;
        // Same first-line definition as the anchor: top inside the scroller.
        for (const node of scroller.querySelectorAll("[data-line-id]")) {
          if (!(node instanceof HTMLElement)) continue;
          const rect = node.getBoundingClientRect();
          if (rect.top >= top - 1 && rect.top <= bottom + 1 && rect.bottom > top + 1) {
            return {
              id: node.dataset.lineId ?? "",
              offset: rect.top - top,
              topInside: true,
            };
          }
        }
        return { id: null, offset: null, topInside: false };
      }, anchor);
      const backOk = !!anchor && !!back && back.id === anchor.id
        && back.offset != null && Math.abs(back.offset - anchor.offset) <= 24 && back.topInside === true;
      const pass = wideOk && backOk;
      scenarios.push({ name: "transcript-survives-switch", expect: "follow-kept-anchor-restored", active: back?.id ?? wide?.lastText ?? "none", pass, wide, anchor, back, backOk });
      console.log(`${pass ? "ok" : "FAIL"} keyboard transcript-survives-switch: pinned=${wide?.pinned} bottom=${wide?.newestBottomOk} caption=${wide?.captionShowsNewest} anchor=${anchor?.id}@${anchor && Math.round(anchor.offset)} back=${back?.id}@${back && back.offset != null ? Math.round(back.offset) : null}`);
      if (!pass) errors++;
      await page.screenshot({ path: join(resultsDir, "keyboard-transcript-survives-switch.png") });
    } catch (err) {
      await recordScenarioError("transcript-survives-switch", "keyboard-transcript-survives-switch.png", page, err);
    } finally {
      await page.close().catch(() => {});
    }
  }
  writeFileSync(process.env.QA_OUT || join(resultsDir, "keyboard.json"), JSON.stringify({ errors, scenarios }, null, 2));
}

// In-room alert cell: join live-plan with &alert=1, then fail both device
// toggles so the production paths set audio.error and video.error. Two
// errors wrap to the 96px cap on the narrow cells, proving the plate
// scrolls instead of escaping its slot.
// Captured at desktop, mobile portrait and short landscape.
async function alertCells() {
  for (const vpName of ["1440x900", "390x844", "568x320"]) {
    const vp = VIEWPORTS.find((v) => v.name === vpName);
    const key = `alert @ ${vp.name}`;
    const page = await browser.newPage();
    try {
      await emulate(page, vp);
      const pageErrors = [];
      page.on("pageerror", (err) => pageErrors.push(`pageerror: ${String(err).slice(0, 200)}`));
      await page.setRequestInterception(true);
      page.on("request", async (req) => {
        if (req.url() === "https://www.spectrumweb.co/email/logo.png") {
          const buf = await readFile(join(repo, "public/email/logo.png"));
          await req.respond({ status: 200, contentType: "image/png", body: buf });
        } else {
          await req.continue();
        }
      });
      await page.goto(urlFor("live-plan", "&alert=1"), { waitUntil: "networkidle0", timeout: 30000 });
      await driveState(page, "live-plan");
      await clickButton(page, "^mute$");
      await clickButton(page, "^camera off$");
      await page.waitForFunction(() => document.querySelector('[data-zone="alert"]') != null, { timeout: 15000 });
      await new Promise((r) => setTimeout(r, 700));
      await page.evaluate(() => window.scrollTo(0, 0));
      await new Promise((r) => setTimeout(r, 300));
      await page.screenshot({ path: join(resultsDir, `alert-${vp.name}.png`), fullPage: true });
      const checks = await page.evaluate(collectChecks);
      results[key] = { state: "alert", viewport: vp.name, pageErrors, checks };
      console.log(`ok ${key} errors=${pageErrors.length}`);
    } catch (err) {
      errors++;
      results[key] = { state: "alert", viewport: vp.name, fatal: String(err).slice(0, 300) };
      console.log(`FAIL ${key}: ${String(err).slice(0, 200)}`);
    } finally {
      await page.close().catch(() => {});
    }
  }
}

// Cue, share and Daily-error proof: drive the production screenVideo track
// (window.__qaStartSharing / window.__qaStopSharing), the
// conversation.tool_call cue path (window.__qaCue) and the camera-error path
// (window.__qaDailyError) through the stub hooks, asserting the shared-slide
// frame, the mapped and clamped chapter frames, the share-clearing cue, the
// legacy-name no-ops and the alert plate. share-frame-stop continues the
// 1440x900 share-frame-open page, before any chip click; every other cell
// starts on a fresh page. A crash records { pass: false, error } and the
// proof continues to cue.json.
async function cueCells() {
  const scenarios = [];
  async function recordScenarioError(name, shot, page, err) {
    const message = String((err && err.message) || err).slice(0, 200);
    scenarios.push({ name, pass: false, error: message });
    console.log(`FAIL cues ${name}: ${message}`);
    errors++;
    await page.screenshot({ path: join(resultsDir, shot) }).catch(() => {});
  }
  // share-frame-open at both viewports: the screenVideo track puts the
  // shared slide in the frame zone with Ming live in the PiP and the stage
  // presenting, with no chapter iframe and the bare slide label. The
  // 1440x900 page stays open for the stop cell below.
  let openPage = null;
  for (const vpName of ["1440x900", "390x844"]) {
    const vp = VIEWPORTS.find((v) => v.name === vpName);
    const name = `share-frame-open @ ${vp.name}`;
    const page = await browser.newPage();
    try {
      await emulate(page, vp);
      const pageErrors = [];
      page.on("pageerror", (err) => pageErrors.push(`pageerror: ${String(err).slice(0, 200)}`));
      await page.goto(urlFor("live-plan"), { waitUntil: "networkidle0", timeout: 30000 });
      await driveState(page, "live-plan");
      await page.evaluate(() => window.__qaStartSharing?.());
      await page.waitForFunction(() => document.querySelector('video[data-zone="frame"]') != null, { timeout: 15000 });
      await new Promise((r) => setTimeout(r, 1200));
      const st = await page.evaluate(() => {
        const slide = document.querySelector('video[data-zone="frame"]');
        const pip = document.querySelector('video[data-zone="pip"]');
        const tracks = pip && pip.srcObject ? pip.srcObject.getTracks() : [];
        return {
          frameCount: document.querySelectorAll('[data-zone="frame"]').length,
          chapterIframe: document.querySelector('iframe[title^="Chapter deck:"]') != null,
          label: slide ? slide.getAttribute("aria-label") : null,
          pipLive: tracks.some((t) => t.kind === "video" && t.readyState === "live"),
          presenting: document.querySelector("[data-room-stage]")?.getAttribute("data-presenting") === "true",
        };
      });
      const pass = st.frameCount === 1 && !st.chapterIframe && st.label === "The slide Ming is sharing" && st.pipLive && st.presenting && pageErrors.length === 0;
      scenarios.push({ name, expect: "one-frame-no-iframe-bare-label-pip-live-presenting", pass, pageErrors: [...pageErrors], ...st });
      console.log(`${pass ? "ok" : "FAIL"} cues ${name} frames=${st.frameCount} iframe=${st.chapterIframe} label=${st.label} pipLive=${st.pipLive} presenting=${st.presenting}`);
      if (!pass) errors++;
      await page.screenshot({ path: join(resultsDir, `share-frame-open-${vp.name}.png`) });
      if (vpName === "1440x900") openPage = page;
      else await page.close().catch(() => {});
    } catch (err) {
      if (vpName === "1440x900") openPage = null;
      await recordScenarioError(name, `share-frame-open-${vp.name}.png`, page, err);
      await page.close().catch(() => {});
    }
  }
  // share-frame-stop continues the 1440x900 open page: the track stop
  // clears the frame zone and the PiP, Ming is back on the main video,
  // with no session restart.
  if (openPage) {
    const name = "share-frame-stop @ 1440x900";
    // Own listener: the open cell's listener is still attached to this
    // page, and its record was frozen above, so stop errors are booked
    // here and never to share-frame-open.
    const stopPageErrors = [];
    openPage.on("pageerror", (err) => stopPageErrors.push(`pageerror: ${String(err).slice(0, 200)}`));
    try {
      await openPage.evaluate(() => window.__qaStopSharing?.());
      await openPage.waitForFunction(() => document.querySelector('[data-zone="frame"]') == null, { timeout: 15000 });
      await new Promise((r) => setTimeout(r, 1200));
      const m = await mediaState(openPage);
      const presenting = await openPage.evaluate(() => document.querySelector("[data-room-stage]")?.getAttribute("data-presenting") === "true");
      const frameGone = await openPage.evaluate(() => document.querySelector('[data-zone="frame"]') == null && document.querySelector('[data-zone="pip"]') == null);
      const pass = mediaPass(m) && !presenting && frameGone && stopPageErrors.length === 0;
      scenarios.push({ name, expect: "frame-pip-gone-main-live", pass, pageErrors: stopPageErrors, presenting, frameGone, media: m });
      console.log(`${pass ? "ok" : "FAIL"} cues ${name} presenting=${presenting} frameGone=${frameGone} videos=${m.videos.length}`);
      if (!pass) errors++;
      await openPage.screenshot({ path: join(resultsDir, "share-frame-stop-1440x900.png") });
    } catch (err) {
      await recordScenarioError(name, "share-frame-stop-1440x900.png", openPage, err);
    } finally {
      await openPage.close().catch(() => {});
    }
  }
  // cue-page-clamp: a document_id cue with a page past the deck's last page
  // never names a page the 1-page deck lacks: the plain chapter title with
  // the page-1 fragment. It also carries the emailed-key proof: loading with
  // ?lateprovider=1 and a #k= fragment, the late provider swap remounts the
  // room, and the join must still carry the emailed key with the fragment
  // cleared and no page errors.
  {
    const vp = VIEWPORTS.find((v) => v.name === "1440x900");
    const name = "cue-page-clamp @ 1440x900";
    const emailKey = "0123456789abcdef0123456789abcdef";
    const page = await browser.newPage();
    try {
      await emulate(page, vp);
      const pageErrors = [];
      page.on("pageerror", (err) => pageErrors.push(`pageerror: ${String(err).slice(0, 200)}`));
      await page.goto(urlFor("live-plan", `&lateprovider=1#k=${emailKey}`), { waitUntil: "networkidle0", timeout: 30000 });
      await driveState(page, "live-plan");
      await page.evaluate(() => window.__qaCue?.("present_document", { document_id: "qa-doc-video-intake", page: 7 }));
      // The cue is held until the screen track starts: no chapter frame and no
      // shared slide yet. The share start is what shows the clamped chapter.
      const queued = await page.evaluate(() => ({
        frame: document.querySelector('[data-zone="frame"]') != null,
        iframe: document.querySelector('iframe[title^="Chapter deck:"]') != null,
        presenting: document.querySelector("[data-room-stage]")?.getAttribute("data-presenting") === "true",
      }));
      const queuedHeld = !queued.frame && !queued.iframe && !queued.presenting;
      await page.evaluate(() => window.__qaStartSharing?.());
      await page.waitForFunction(() => document.querySelector('video[data-zone="frame"]') != null, { timeout: 15000 });
      await new Promise((r) => setTimeout(r, 1200));
      const st = await page.evaluate(() => ({
        label: (() => { const v = document.querySelector('video[data-zone="frame"]'); return v ? v.getAttribute("aria-label") : null; })(),
      }));
      const key = await page.evaluate((expected) => {
        const args = window.__JOIN_ARGS__ ?? {};
        return {
          emailKey: args.emailKey ?? null,
          hash: window.location.hash,
          keyOk: args.emailKey === expected && window.location.hash === "",
        };
      }, emailKey);
      const pass = st.label === "The slide Ming is sharing: Video intake" && queuedHeld && key.keyOk && pageErrors.length === 0;
      scenarios.push({ name, expect: "plain-title-page-1-email-key-survives-remount", pass, pageErrors, queued, queuedHeld, ...st, ...key });
      console.log(`${pass ? "ok" : "FAIL"} cues ${name} label=${st.label} held=${queuedHeld} emailKey=${key.emailKey} hash=${key.hash === "" ? "empty" : key.hash}`);
      if (!pass) errors++;
    } catch (err) {
      await recordScenarioError(name, "cue-page-clamp-1440x900.png", page, err);
    } finally {
      await page.close().catch(() => {});
    }
  }
  // cue-doc-open: a document_id cue is held until sharing starts, then the
  // shared slide carries the mapped chapter without moving focus or expanding any tab.
  {
    const vp = VIEWPORTS.find((v) => v.name === "1440x900");
    const name = "cue-doc-open @ 1440x900";
    const page = await browser.newPage();
    try {
      await emulate(page, vp);
      const pageErrors = [];
      page.on("pageerror", (err) => pageErrors.push(`pageerror: ${String(err).slice(0, 200)}`));
      await page.goto(urlFor("live-plan"), { waitUntil: "networkidle0", timeout: 30000 });
      await driveState(page, "live-plan");
      const before = await page.evaluate(() => ({
        active: (() => { const a = document.activeElement; return a ? `${a.tagName}:${(a.textContent || "").trim().slice(0, 40)}` : "none"; })(),
        mode: document.querySelector('[data-zone="tabs"]') != null ? "tabs" : "columns",
        expanded: [...document.querySelectorAll("[data-glass-tab]")].map((b) => b.getAttribute("aria-expanded")),
      }));
      await page.evaluate(() => window.__qaCue?.("present_document", { document_id: "qa-doc-member-dashboard" }));
      // The cue is held until the screen track starts: no chapter frame and no
      // shared slide yet. The share start is what opens the mapped chapter.
      const queued = await page.evaluate(() => ({
        frame: document.querySelector('[data-zone="frame"]') != null,
        iframe: document.querySelector('iframe[title^="Chapter deck:"]') != null,
        presenting: document.querySelector("[data-room-stage]")?.getAttribute("data-presenting") === "true",
      }));
      const queuedHeld = !queued.frame && !queued.iframe && !queued.presenting;
      await page.evaluate(() => window.__qaStartSharing?.());
      await page.waitForFunction(() => document.querySelector('video[data-zone="frame"]') != null, { timeout: 15000 });
      await new Promise((r) => setTimeout(r, 1200));
      const st = await page.evaluate(() => ({
        label: (() => { const v = document.querySelector('video[data-zone="frame"]'); return v ? v.getAttribute("aria-label") : null; })(),
        active: (() => { const a = document.activeElement; return a ? `${a.tagName}:${(a.textContent || "").trim().slice(0, 40)}` : "none"; })(),
        mode: document.querySelector('[data-zone="tabs"]') != null ? "tabs" : "columns",
        expanded: [...document.querySelectorAll("[data-glass-tab]")].map((b) => b.getAttribute("aria-expanded")),
      }));
      // Opening the deck switches columns to tabs with every tab collapsed;
      // the cue itself must expand no tab, change no pre-existing tab state
      // and move no focus.
      const tabsQuiet = st.expanded.every((v) => v === "false")
        && before.expanded.every((v, i) => st.expanded[i] === v);
      const pass = st.label === "The slide Ming is sharing: Member dashboard" && queuedHeld && st.active === before.active && tabsQuiet && pageErrors.length === 0;
      scenarios.push({ name, expect: "member-dashboard-page-1-focus-kept-no-tab-expanded", pass, pageErrors, before, queued, ...st });
      console.log(`${pass ? "ok" : "FAIL"} cues ${name} label=${st.label} held=${queuedHeld} active=${st.active} kept=${st.active === before.active} mode=${before.mode}->${st.mode} tabs=${JSON.stringify(st.expanded)}`);
      if (!pass) errors++;
      await page.screenshot({ path: join(resultsDir, "cue-doc-open-1440x900.png") });
    } catch (err) {
      await recordScenarioError(name, "cue-doc-open-1440x900.png", page, err);
    } finally {
      await page.close().catch(() => {});
    }
  }
  // cue-unmapped: an unknown document_id with nothing open falls through to
  // the live-plan card's video-intake chapter.
  {
    const vp = VIEWPORTS.find((v) => v.name === "1440x900");
    const name = "cue-unmapped @ 1440x900";
    const page = await browser.newPage();
    try {
      await emulate(page, vp);
      const pageErrors = [];
      page.on("pageerror", (err) => pageErrors.push(`pageerror: ${String(err).slice(0, 200)}`));
      await page.goto(urlFor("live-plan"), { waitUntil: "networkidle0", timeout: 30000 });
      await driveState(page, "live-plan");
      await page.evaluate(() => window.__qaCue?.("present_document", { document_id: "qa-doc-no-such-chapter" }));
      // The cue is held until the screen track starts: nothing shows before the share.
      const queued = await page.evaluate(() => ({
        frame: document.querySelector('[data-zone="frame"]') != null,
        iframe: document.querySelector('iframe[title^="Chapter deck:"]') != null,
        presenting: document.querySelector("[data-room-stage]")?.getAttribute("data-presenting") === "true",
      }));
      const queuedHeld = !queued.frame && !queued.iframe && !queued.presenting;
      await page.evaluate(() => window.__qaStartSharing?.());
      await page.waitForFunction(() => document.querySelector('video[data-zone="frame"]') != null, { timeout: 15000 });
      await new Promise((r) => setTimeout(r, 1200));
      const st = await page.evaluate(() => ({
        label: (() => { const v = document.querySelector('video[data-zone="frame"]'); return v ? v.getAttribute("aria-label") : null; })(),
      }));
      // An unmapped cue shares the slide without a chapter title.
      const pass = st.label === "The slide Ming is sharing" && queuedHeld && pageErrors.length === 0;
      scenarios.push({ name, expect: "fallback-video-intake-page-1", pass, pageErrors, queued, queuedHeld, ...st });
      console.log(`${pass ? "ok" : "FAIL"} cues ${name} label=${st.label} held=${queuedHeld}`);
      if (!pass) errors++;
      await page.screenshot({ path: join(resultsDir, "cue-unmapped-1440x900.png") });
    } catch (err) {
      await recordScenarioError(name, "cue-unmapped-1440x900.png", page, err);
    } finally {
      await page.close().catch(() => {});
    }
  }
  // cue-share-stop: a visitor picks How we build, then a mapped cue is held
  // behind it. The share start shows the mapped label and presses the cue
  // chip, with Hide-chapter focus rescued to the Chapters tab on share start.
  // The share stop drops the cue and the picked chapter returns; hiding it
  // leaves no iframe, the stage is not presenting and Ming's camera is back
  // on the main video.
  {
    const vp = VIEWPORTS.find((v) => v.name === "1440x900");
    const name = "cue-share-stop @ 1440x900";
    const page = await browser.newPage();
    try {
      await emulate(page, vp);
      const pageErrors = [];
      page.on("pageerror", (err) => pageErrors.push(`pageerror: ${String(err).slice(0, 200)}`));
      await page.goto(urlFor("live-plan"), { waitUntil: "networkidle0", timeout: 30000 });
      await driveState(page, "live-plan");
      // A visitor pick opens the frame that owns the Hide-chapter focus, since
      // a held cue alone shows no frame. Wait for the pick's iframe, not a cue.
      await page.evaluate(() => {
        const btn = [...document.querySelectorAll("button")].find((b) => /^how we build$/i.test((b.textContent || "").trim()) && !b.disabled);
        if (btn) btn.click();
      });
      await page.waitForFunction(() => document.querySelector('iframe[title^="Chapter deck:"]') != null, { timeout: 15000 });
      await new Promise((r) => setTimeout(r, 1200));
      // Focus the frame's Hide chapter so the share start must rescue it to
      // the Chapters tab when the frame unmounts.
      await page.evaluate(() => {
        const hide = [...document.querySelectorAll('[data-zone="frame"] button')].find((b) => /^hide chapter$/i.test((b.textContent || "").trim()));
        if (hide) hide.focus();
      });
      await page.evaluate(() => window.__qaCue?.("present_document", { document_id: "qa-doc-member-dashboard" }));
      // The cue is held until the screen track starts: the picked chapter
      // still holds the frame and no shared slide has opened yet.
      const queued = await page.evaluate(() => ({
        pickSrc: (() => { const f = document.querySelector('iframe[title^="Chapter deck:"]'); return f ? f.getAttribute("src") : null; })(),
        shared: document.querySelector('video[data-zone="frame"]') != null,
      }));
      const queuedHeld = queued.pickSrc === "/ming/presentations/how-we-build.pdf#page=1" && !queued.shared;
      await page.evaluate(() => window.__qaStartSharing?.());
      await page.waitForFunction(() => document.querySelector('video[data-zone="frame"]') != null, { timeout: 15000 });
      await new Promise((r) => setTimeout(r, 1200));
      const during = await page.evaluate(() => ({
        label: (() => { const v = document.querySelector('video[data-zone="frame"]'); return v ? v.getAttribute("aria-label") : null; })(),
        chipPressed: (() => {
          const chip = [...document.querySelectorAll("#room-panel-chapters button")].find((b) => (b.textContent || "").trim() === "Member dashboard");
          return chip ? chip.getAttribute("aria-pressed") === "true" : null;
        })(),
        rescued: (() => {
          const a = document.activeElement;
          return !!a && a.tagName === "BUTTON" && a.hasAttribute("data-glass-tab") && /^chapters$/i.test((a.textContent || "").trim());
        })(),
      }));
      await page.evaluate(() => window.__qaStopSharing?.());
      await page.waitForFunction(() => document.querySelector('video[data-zone="frame"]') == null, { timeout: 15000 });
      await new Promise((r) => setTimeout(r, 1200));
      // Stopping drops the cue: the picked chapter returns, not the mapped one.
      const restored = await page.evaluate(() => {
        const f = document.querySelector('iframe[title^="Chapter deck:"]');
        return f ? f.getAttribute("src") : null;
      });
      await clickButton(page, "^hide chapter$");
      await page.waitForFunction(() => document.querySelector('iframe[title^="Chapter deck:"]') == null, { timeout: 15000 });
      await new Promise((r) => setTimeout(r, 1200));
      const m = await mediaState(page);
      const after = await page.evaluate(() => ({
        presenting: document.querySelector("[data-room-stage]")?.getAttribute("data-presenting") === "true",
        frameGone: document.querySelector('[data-zone="frame"]') == null && document.querySelector('[data-zone="pip"]') == null,
        active: (() => { const a = document.activeElement; return a ? `${a.tagName}:${(a.textContent || "").trim().slice(0, 40)}` : "none"; })(),
        activeControls: (() => { const a = document.activeElement; return a != null && a.tagName === "BUTTON" ? a.getAttribute("aria-controls") : null; })(),
        focusTarget: (() => {
          const a = document.activeElement;
          if (!a || a.tagName !== "BUTTON") return false;
          const toggle = document.querySelector("#room-panel-chapters button");
          const onToggle = a === toggle && a.getAttribute("aria-controls") === "room-panel-chapters-body";
          const onRestoredChip = /how we build/i.test(a.textContent || "");
          return onToggle || onRestoredChip;
        })(),
      }));
      const pass = during.label === "The slide Ming is sharing: Member dashboard" && during.chipPressed === true && during.rescued === true
        && queuedHeld && restored === "/ming/presentations/how-we-build.pdf#page=1"
        && mediaPass(m) && !after.presenting && after.frameGone && after.focusTarget === true && pageErrors.length === 0;
      scenarios.push({ name, expect: "mapped-label-pressed-chip-rescued-then-face-live-chapters-toggle", pass, pageErrors: [...pageErrors], queued, queuedHeld, restored, during, media: m, ...after });
      console.log(`${pass ? "ok" : "FAIL"} cues ${name} label=${during.label} chip=${during.chipPressed} rescued=${during.rescued} held=${queuedHeld} restored=${restored} presenting=${after.presenting} frameGone=${after.frameGone} active=${after.active} controls=${after.activeControls}`);
      if (!pass) errors++;
      await page.screenshot({ path: join(resultsDir, "cue-share-stop-1440x900.png") });
    } catch (err) {
      await recordScenarioError(name, "cue-share-stop-1440x900.png", page, err);
    } finally {
      await page.close().catch(() => {});
    }
  }
  // cue-legacy-ignored: the retired canvas names open and close nothing: a
  // canvas_show_page with slug arguments opens no frame, and with a chapter
  // open a canvas_stop keeps it.
  {
    const vp = VIEWPORTS.find((v) => v.name === "1440x900");
    const name = "cue-legacy-ignored @ 1440x900";
    const page = await browser.newPage();
    try {
      await emulate(page, vp);
      const pageErrors = [];
      page.on("pageerror", (err) => pageErrors.push(`pageerror: ${String(err).slice(0, 200)}`));
      await page.goto(urlFor("live-plan"), { waitUntil: "networkidle0", timeout: 30000 });
      await driveState(page, "live-plan");
      await page.evaluate(() => window.__qaCue?.("canvas_show_page", { slug: "video-intake" }));
      await new Promise((r) => setTimeout(r, 1500));
      const noneOpened = await page.evaluate(() => document.querySelector('iframe[title^="Chapter deck:"]') == null && document.querySelector('[data-zone="frame"]') == null);
      await clickButton(page, "^how we build$");
      await page.waitForFunction(() => document.querySelector('iframe[title^="Chapter deck:"]') != null, { timeout: 15000 });
      await new Promise((r) => setTimeout(r, 800));
      await page.evaluate(() => window.__qaCue?.("canvas_stop"));
      await new Promise((r) => setTimeout(r, 1200));
      const kept = await page.evaluate(() => document.querySelector('iframe[title^="Chapter deck:"]') != null);
      const pass = noneOpened && kept && pageErrors.length === 0;
      scenarios.push({ name, expect: "legacy-opens-nothing-keeps-chapter", pass, pageErrors, noneOpened, kept });
      console.log(`${pass ? "ok" : "FAIL"} cues ${name} noneOpened=${noneOpened} kept=${kept}`);
      if (!pass) errors++;
      await page.screenshot({ path: join(resultsDir, "cue-legacy-ignored-1440x900.png") });
    } catch (err) {
      await recordScenarioError(name, "cue-legacy-ignored-1440x900.png", page, err);
    } finally {
      await page.close().catch(() => {});
    }
  }
  // camera-error-alert: the Daily camera failure renders the alert plate
  // inside its slot through the production camera-error path.
  {
    const vp = VIEWPORTS.find((v) => v.name === "1440x900");
    const name = "camera-error-alert @ 1440x900";
    const page = await browser.newPage();
    try {
      await emulate(page, vp);
      const pageErrors = [];
      page.on("pageerror", (err) => pageErrors.push(`pageerror: ${String(err).slice(0, 200)}`));
      await page.goto(urlFor("live-plan"), { waitUntil: "networkidle0", timeout: 30000 });
      await driveState(page, "live-plan");
      await page.evaluate(() => window.__qaDailyError?.("camera-error"));
      await page.waitForFunction(() => document.querySelector('[data-zone="alert"]') != null, { timeout: 15000 });
      await new Promise((r) => setTimeout(r, 700));
      await page.evaluate(() => window.scrollTo(0, 0));
      await new Promise((r) => setTimeout(r, 300));
      await page.screenshot({ path: join(resultsDir, "cue-camera-error-1440x900.png"), fullPage: true });
      const checks = await page.evaluate(collectChecks);
      const fit = checks.alertFit;
      const pass = fit != null && fit.present === true && fit.withinStage !== false
        && fit.noHOverflow === true && fit.heightOk === true && fit.inSlot === true
        && pageErrors.length === 0;
      scenarios.push({ name, expect: "alert-plate-fits-slot-clean", pass, pageErrors, alertFit: checks.alertFit });
      console.log(`${pass ? "ok" : "FAIL"} cues ${name} inSlot=${fit && fit.inSlot} heightOk=${fit && fit.heightOk} errors=${pageErrors.length}`);
      if (!pass) errors++;
    } catch (err) {
      await recordScenarioError(name, "cue-camera-error-1440x900.png", page, err);
    } finally {
      await page.close().catch(() => {});
    }
  }
  writeFileSync(process.env.QA_OUT || join(resultsDir, "cue.json"), JSON.stringify({ errors, scenarios }, null, 2));
}

// Speech-guard proof: speak a partly held pal line, a fully held pal line
// and a verbatim visitor line through the stub hook (window.__qaSpeak),
// asserting the caption plate and the Live transcript log never show the
// held words while the placeholder, the clean sentence and the visitor line
// do. The caption zone is read before any sheet opens and before the visitor
// speaks; the log is read through textContent even while its container is
// visually hidden. A crash records { pass: false, error } and the proof
// continues to speech.json.
async function speechCells() {
  const scenarios = [];
  async function recordScenarioError(name, shot, page, err) {
    const message = String((err && err.message) || err).slice(0, 200);
    scenarios.push({ name, pass: false, error: message });
    console.log(`FAIL speech ${name}: ${message}`);
    errors++;
    await page.screenshot({ path: join(resultsDir, shot) }).catch(() => {});
  }
  for (const vpName of ["1440x900", "390x844"]) {
    const vp = VIEWPORTS.find((v) => v.name === vpName);
    const page = await browser.newPage();
    try {
      await emulate(page, vp);
      const pageErrors = [];
      page.on("pageerror", (err) => pageErrors.push(`pageerror: ${String(err).slice(0, 200)}`));
      await page.goto(urlFor("live-plan"), { waitUntil: "networkidle0", timeout: 30000 });
      await driveState(page, "live-plan");
      const readCaption = () => page.evaluate(() => {
        const zone = document.querySelector('[data-zone="caption"]');
        if (!zone) return null;
        return {
          text: zone.textContent || "",
          labelMing: [...zone.querySelectorAll("span")].some((s) => (s.textContent || "") === "Ming"),
          heldExact: [...zone.querySelectorAll("em")].some((e) => (e.textContent || "") === "(Ove confirms that in writing.)"),
          emCount: zone.querySelectorAll("em").length,
        };
      });
      const readLog = () => page.evaluate(() => {
        const log = document.querySelector('#room-panel-transcript [role="log"]');
        if (!log) return null;
        const rows = [...log.querySelectorAll("[data-line-id]")];
        const last = rows.length > 0 ? rows[rows.length - 1] : null;
        const cell = last ? last.lastElementChild : null;
        return {
          text: log.textContent || "",
          lastLabel: last ? (last.querySelector("strong")?.textContent ?? null) : null,
          lastText: cell ? (cell.textContent || "") : null,
        };
      });
      // Partly held pal line: the banned sentence holds, the clean one shows.
      await page.evaluate(() => window.__qaSpeak?.("The first slice takes about two weeks. Then we look at the first slice together.", "pal"));
      await page.waitForFunction(() => {
        const log = document.querySelector('#room-panel-transcript [role="log"]');
        return log != null && /Ove confirms that in writing/.test(log.textContent || "");
      }, { timeout: 15000 });
      await new Promise((r) => setTimeout(r, 600));
      const cap1 = await readCaption();
      const log1 = await readLog();
      // Fully held pal line: the row keeps its Ming label with exactly the
      // placeholder text in the caption and in the last log row.
      await page.evaluate(() => window.__qaSpeak?.("That would cost around $40k.", "pal"));
      await page.waitForFunction(() => {
        const log = document.querySelector('#room-panel-transcript [role="log"]');
        const rows = log ? [...log.querySelectorAll("[data-line-id]")] : [];
        const last = rows.length > 0 ? rows[rows.length - 1] : null;
        return last != null && (last.lastElementChild?.textContent || "") === "(Ove confirms that in writing.)";
      }, { timeout: 15000 });
      await new Promise((r) => setTimeout(r, 600));
      const cap2 = await readCaption();
      const log2 = await readLog();
      // Screenshot while the caption still shows the placeholder. On the
      // narrow viewport also open the Transcript sheet for the held row.
      await page.screenshot({ path: join(resultsDir, `speech-held-${vp.name}.png`) });
      if (vpName === "390x844") {
        await clickButton(page, "^transcript$");
        await page.waitForFunction(() => document.querySelector('[data-zone="sheet"]') != null, { timeout: 15000 });
        await new Promise((r) => setTimeout(r, 700));
        await page.screenshot({ path: join(resultsDir, "speech-held-sheet-390x844.png") });
        // Close the sheet again: while it is open the caption zone is not
        // rendered, so the blocked and visitor caption reads need it gone.
        await clickButton(page, "^transcript$");
        await page.waitForFunction(() => document.querySelector('[data-zone="sheet"]') == null, { timeout: 15000 });
        await new Promise((r) => setTimeout(r, 500));
      }
      // SAY.blocked as Ming: the held sentence defers to Ove in the kept
      // neighbour, so the placeholder drops and only that sentence shows,
      // with no placeholder and none of the held words.
      await page.waitForFunction(() => document.querySelector('[data-zone="caption"]') != null, { timeout: 15000 });
      await page.evaluate(() => window.__qaSpeak?.("I can't put a price or a date on the card. Ove confirms that in writing.", "pal"));
      await page.waitForFunction(() => {
        const log = document.querySelector('#room-panel-transcript [role="log"]');
        const rows = log ? [...log.querySelectorAll("[data-line-id]")] : [];
        const last = rows.length > 0 ? rows[rows.length - 1] : null;
        return last != null && (last.lastElementChild?.textContent || "") === "Ove confirms that in writing.";
      }, { timeout: 15000 });
      await new Promise((r) => setTimeout(r, 600));
      const capB = await readCaption();
      const logB = await readLog();
      // Visitor line: verbatim in both surfaces.
      await page.evaluate(() => window.__qaSpeak?.("Our budget is about $50k.", "visitor"));
      await page.waitForFunction(() => {
        const log = document.querySelector('#room-panel-transcript [role="log"]');
        return log != null && /Our budget is about \$50k\./.test(log.textContent || "");
      }, { timeout: 15000 });
      await new Promise((r) => setTimeout(r, 600));
      const cap3 = await readCaption();
      const log3 = await readLog();
      const capBlockedOk = capB != null && capB.text.includes("Ove confirms that in writing.")
        && !capB.text.includes("(Ove confirms") && capB.emCount === 0 && !/price/i.test(capB.text);
      const capPass = cap1 != null && !/two weeks/.test(cap1.text)
        && cap1.text.includes("(Ove confirms that in writing.)") && cap1.text.includes("Then we look at the first slice together.")
        && cap2 != null && cap2.labelMing && cap2.heldExact && cap2.emCount === 1
        && capBlockedOk
        && cap3 != null && cap3.text.includes("Our budget is about $50k.") && pageErrors.length === 0;
      scenarios.push({ name: `speech-caption @ ${vp.name}`, expect: "held-hidden-placeholder-clean-blocked-dropped-visitor-verbatim", pass: capPass, pageErrors: [...pageErrors], first: cap1, held: cap2, blocked: capB, visitor: cap3 });
      console.log(`${capPass ? "ok" : "FAIL"} speech speech-caption @ ${vp.name} clean=${cap1 && cap1.text.includes("Then we look at the first slice together.")} held=${cap2 && cap2.heldExact && cap2.emCount === 1} blocked=${capBlockedOk} visitor=${cap3 && cap3.text.includes("Our budget is about $50k.")}`);
      if (!capPass) errors++;
      const logBlockedOk = logB != null && logB.lastLabel === "Ming" && logB.lastText === "Ove confirms that in writing."
        && !logB.lastText.includes("(") && !/price/i.test(logB.lastText);
      const logPass = log1 != null && !/two weeks/.test(log1.text)
        && log1.text.includes("(Ove confirms that in writing.)") && log1.text.includes("Then we look at the first slice together.")
        && log2 != null && log2.lastLabel === "Ming" && log2.lastText === "(Ove confirms that in writing.)"
        && logBlockedOk
        && log3 != null && log3.text.includes("Our budget is about $50k.") && pageErrors.length === 0;
      scenarios.push({ name: `speech-log @ ${vp.name}`, expect: "held-hidden-placeholder-clean-blocked-dropped-visitor-verbatim", pass: logPass, pageErrors: [...pageErrors], first: log1, held: log2, blocked: logB, visitor: log3 });
      console.log(`${logPass ? "ok" : "FAIL"} speech speech-log @ ${vp.name} clean=${log1 && log1.text.includes("Then we look at the first slice together.")} held=${log2 && log2.lastText === "(Ove confirms that in writing.)"} blocked=${logBlockedOk} visitor=${log3 && log3.text.includes("Our budget is about $50k.")}`);
      if (!logPass) errors++;
      await page.screenshot({ path: join(resultsDir, `speech-${vp.name}.png`) });
    } catch (err) {
      await recordScenarioError(`speech @ ${vp.name}`, `speech-${vp.name}.png`, page, err);
    } finally {
      await page.close().catch(() => {});
    }
  }
  writeFileSync(process.env.QA_OUT || join(resultsDir, "speech.json"), JSON.stringify({ errors, scenarios }, null, 2));
}

// Control-state probe at 1440x900: hover a selected chapter chip and an open
// tab (the selected look must survive hover), press-and-hold a call-bar
// control, and keyboard-focus a call-bar button and a tab-row button,
// recording computed background/outline plus screenshot crops proving the
// full focus ring paints inside its row.
async function controlProbe() {
  const vp = VIEWPORTS.find((v) => v.name === "1440x900");
  const key = "control-probe @ 1440x900";
  const page = await browser.newPage();
  try {
    await emulate(page, vp);
    const pageErrors = [];
    page.on("pageerror", (err) => pageErrors.push(`pageerror: ${String(err).slice(0, 200)}`));
    await page.goto(urlFor("live-plan"), { waitUntil: "networkidle0", timeout: 30000 });
    await driveState(page, "live-plan");
    // At 1440x900 the room starts in columns mode, so there is no Chapters
    // tab yet: pick the chapter chip in the left column first and wait for
    // the iframe (presenting switches to the tab row), then open the
    // Chapters tab and hover the selected chip inside the sheet.
    await clickButton(page, "^how we build$");
    await page.waitForFunction(() => document.querySelector('iframe[title^="Chapter deck:"]') != null, { timeout: 15000 });
    await clickButton(page, "^chapters$");
    await page.waitForFunction(() => document.querySelector('[data-zone="sheet"]') != null, { timeout: 15000 });
    await new Promise((r) => setTimeout(r, 800));

    async function hoverByText(selector, pattern) {
      const handles = await page.$$(selector);
      for (const h of handles) {
        const t = await h.evaluate((el) => el.textContent || "");
        if (new RegExp(pattern, "i").test(t)) {
          await h.hover();
          await new Promise((r) => setTimeout(r, 350));
          const style = await h.evaluate((el) => {
            const cs = getComputedStyle(el);
            return {
              text: (el.textContent || "").trim().slice(0, 40),
              pressed: el.getAttribute("aria-pressed"),
              expanded: el.getAttribute("aria-expanded"),
              background: cs.backgroundColor,
              backgroundImage: cs.backgroundImage,
              outlineStyle: cs.outlineStyle,
            };
          });
          return { handle: h, style };
        }
      }
      return { handle: null, style: null };
    }
    // Pressed and hover states are gradient layers over the same tint, so
    // backgroundColor alone cannot tell them apart: compare color|image
    // signatures everywhere below.
    const signatureOf = (style) => (style ? `${style.background}|${style.backgroundImage}` : null);
    const chipSigBefore = await page.evaluate(() => {
      const el = [...document.querySelectorAll('button[aria-pressed="true"]')].find((b) => /^how we build$/i.test(b.textContent || ""));
      if (!el) return null;
      const cs = getComputedStyle(el);
      return `${cs.backgroundColor}|${cs.backgroundImage}`;
    });
    // GLASS_ACCENT #7137ea: the selected fill every selected control shares.
    const ACCENT_RGB = "rgb(113, 55, 234)";
    const chip = await hoverByText('button[aria-pressed="true"]', "^how we build$");
    const chipOk = !!chip.style && chip.style.pressed === "true" && signatureOf(chip.style) === chipSigBefore;
    if (chip.handle) await chip.handle.screenshot({ path: join(resultsDir, "control-probe-chip-hover.png") });
    const tabBefore = await page.evaluate(() => {
      const el = [...document.querySelectorAll('[data-zone="tabs"] button')].find((b) => /^chapters$/i.test((b.textContent || "").trim()));
      if (!el) return null;
      const cs = getComputedStyle(el);
      return { signature: `${cs.backgroundColor}|${cs.backgroundImage}`, color: cs.backgroundColor };
    });
    const tab = await hoverByText('[data-zone="tabs"] button', "^chapters$");
    const tabOk = !!tab.style
      && tab.style.expanded === "true"
      && signatureOf(tab.style) === (tabBefore ? tabBefore.signature : null)
      && tabBefore !== null && tabBefore.signature === chipSigBefore
      && tabBefore.color === ACCENT_RGB;
    if (tab.handle) await tab.handle.screenshot({ path: join(resultsDir, "control-probe-tab-hover.png") });

    // Press-and-hold Mute: release off-element so the toggle never fires.
    // The pressed signature must differ from rest while aria-pressed is
    // unchanged (both are gradient layers over the same tint colour).
    const mute = await hoverByText('[data-zone="callbar"] button', "^mute$");
    let pressed = null;
    let pressedOk = false;
    if (mute.handle) {
      const rest = await mute.handle.evaluate((el) => {
        const cs = getComputedStyle(el);
        return { signature: `${cs.backgroundColor}|${cs.backgroundImage}`, pressed: el.getAttribute("aria-pressed") };
      });
      await page.mouse.down();
      await new Promise((r) => setTimeout(r, 350));
      pressed = await mute.handle.evaluate((el) => {
        const cs = getComputedStyle(el);
        return { text: (el.textContent || "").trim().slice(0, 40), background: cs.backgroundColor, backgroundImage: cs.backgroundImage, pressed: el.getAttribute("aria-pressed"), active: el.matches(":active") };
      });
      const pressedSig = pressed ? `${pressed.background}|${pressed.backgroundImage}` : null;
      pressedOk = !!pressed && pressedSig !== rest.signature && pressed.pressed === rest.pressed;
      pressed.restSignature = rest.signature;
      pressed.signature = pressedSig;
      await mute.handle.screenshot({ path: join(resultsDir, "control-probe-pressed.png") });
      const box = await mute.handle.boundingBox();
      if (box) await page.mouse.move(box.x + box.width + 120, box.y);
      await page.mouse.up();
    }

    // Keyboard-equivalent focus on a call-bar button and a tab-row button,
    // with padded crops proving the full ring paints inside its row.
    async function focusCrop(zone, shot) {
      await page.evaluate((z) => {
        const btn = [...document.querySelectorAll(`${z} button`)].find((b) => !b.disabled);
        if (btn) btn.focus({ focusVisible: true, preventScroll: true });
      }, zone);
      const info = await page.evaluate((z) => {
        const el = document.activeElement;
        const cs = el ? getComputedStyle(el) : null;
        const r = el ? el.getBoundingClientRect() : null;
        const row = document.querySelector(z)?.getBoundingClientRect() ?? null;
        const w = cs ? parseFloat(cs.outlineWidth) || 0 : 0;
        return {
          text: el ? (el.textContent || "").trim().slice(0, 40) : null,
          background: cs ? cs.backgroundColor : null,
          outlineStyle: cs ? cs.outlineStyle : null,
          outlineWidth: cs ? cs.outlineWidth : null,
          outlineColor: cs ? cs.outlineColor : null,
          boxShadow: cs ? (cs.boxShadow === "none" ? "none" : "present") : null,
          ringInsideRow: r && row ? r.y - w >= row.y - 1 && r.y + r.height + w <= row.y + row.height + 1 : null,
          clip: r ? { x: Math.max(0, r.x - 16), y: Math.max(0, r.y - 16), width: r.width + 32, height: r.height + 32 } : null,
        };
      }, zone);
      if (info.clip && info.clip.width > 0 && info.clip.height > 0) {
        await page.screenshot({ path: join(resultsDir, shot), clip: info.clip });
      }
      return info;
    }
    const callFocus = await focusCrop('[data-zone="callbar"]', "control-probe-focus-callbar.png");
    const tabFocus = await focusCrop('[data-zone="tabs"]', "control-probe-focus-tabs.png");
    const ringOk = (info) => {
      if (!info || !info.text) return false;
      const visible = (info.outlineStyle !== "none" && parseFloat(info.outlineWidth) > 0) || info.boxShadow === "present";
      return visible && info.ringInsideRow !== false;
    };
    const pass = chipOk && tabOk && pressedOk && ringOk(callFocus) && ringOk(tabFocus);
    results[key] = {
      state: "control-probe",
      viewport: vp.name,
      pageErrors,
      pass,
      chip: { before: chipSigBefore, ...chip.style },
      tab: { before: tabBefore, accent: ACCENT_RGB, ...tab.style },
      pressed,
      pressedOk,
      callFocus,
      tabFocus,
    };
    console.log(`${pass ? "ok" : "FAIL"} ${key} tab=${tabOk} pressed=${pressedOk}`);
    if (!pass) errors++;
  } catch (err) {
    errors++;
    results[key] = { state: "control-probe", viewport: vp.name, fatal: String(err).slice(0, 300) };
    console.log(`FAIL ${key}: ${String(err).slice(0, 200)}`);
  } finally {
    await page.close().catch(() => {});
  }
}

// Exercise the real room with an offline, controllable genui boundary.
async function boardEndedFlow() {
  const pages = [];
  const unexpected = [];
  const logo = await readFile(join(repo, "public/email/logo.png"));
  async function pageFor(state) {
    const page = await browser.newPage();
    pages.push(page);
    await page.setRequestInterception(true);
    page.on("request", (request) => {
      if (request.url() === "https://www.spectrumweb.co/email/logo.png" && request.method() === "GET" && request.resourceType() === "image") {
        void request.respond({ status: 200, contentType: "image/png", body: logo });
      } else if (request.url().startsWith(`${base}/`)) {
        void request.continue();
      } else {
        unexpected.push(request.url());
        void request.abort();
      }
    });
    page.on("pageerror", (error) => unexpected.push(`page error: ${error.message}`));
    await emulate(page, vpFor(1440, 900));
    await page.goto(`${base}/?state=${state}&board-ended=1`, { waitUntil: "networkidle0" });
    await text(page, "h1");
    return page;
  }
  async function joinRoom(page) {
    await clickButton(page, "join in your browser|rejoin");
    await page.waitForFunction(() => /connected to the browser call/i.test(document.body.innerText));
  }
  async function openBoard(page) {
    if (await page.$("[data-build-plan-board] [data-board-block]")) return;
    await clickButton(page, "^plan$|show build plan");
    await page.waitForSelector("[data-build-plan-board] [data-board-block]");
  }
  async function close(page) {
    await clickButton(page, "close room|leave");
    await page.waitForFunction(() => /browser room closed/i.test(document.body.textContent || ""));
    await page.waitForSelector('section[aria-label="Frozen build plan"]');
    await page.waitForFunction(() => window.__DESTROY_COUNT__ > 0);
  }
  try {
    const cancelled = await pageFor("joining");
    if (await cancelled.$('section[aria-label="Frozen build plan"]')) throw new Error("board appeared before joining");
    await clickButton(cancelled, "join in your browser|rejoin");
    await clickButton(cancelled, "cancel joining");
    await cancelled.waitForFunction(() => ![...document.querySelectorAll("button")].some((button) => /cancel joining/i.test(button.textContent || "")));
    await cancelled.waitForFunction(() => /browser room closed/i.test(document.body.textContent || ""));
    if (await cancelled.$('section[aria-label="Frozen build plan"]')) throw new Error("cancelled join exposed an ended board");

    const page = await pageFor("live-plan");
    if (await page.$('section[aria-label="Frozen build plan"]')) throw new Error("board appeared before joining");
    await joinRoom(page);
    await page.waitForFunction(() => window.__QA_BOARD__.requests > 0);
    await openBoard(page);
    await page.waitForSelector("[data-board-block]");
    await page.waitForFunction(() => {
      const id = window.__QA_BOARD__.history[0]?.scene.focus?.nodes?.[0];
      return [...document.querySelectorAll("[data-board-block]")].some((row) => row.getAttribute("data-board-block") === id && row.textContent.includes("Now"));
    });
    await page.evaluate(() => {
      const block = document.querySelector("[data-board-block]");
      block.querySelector('[data-board-control="pin"]').click();
    });
    await page.waitForFunction(() => document.querySelector('[data-board-control="pin"][aria-pressed="true"]'));
    await page.evaluate(() => {
      const block = [...document.querySelectorAll("[data-board-block]")].find((el) => !el.querySelector('[data-board-control="pin"][aria-pressed="true"]'));
      block.querySelector('button[aria-label^="Dismiss "]').click();
      window.__QA_BOARD__.hold = true;
      window.__qaSpeak("A later visitor observation", "visitor");
    });
    await page.waitForFunction(() => window.__QA_BOARD__.held.length > 0);
    await page.evaluate(() => window.__qaSpeak("Another later observation", "visitor"));
    await page.waitForFunction(() => window.__QA_BOARD__.held.length > 1);
    const before = await page.evaluate(() => [...document.querySelectorAll("[data-build-plan-board] [data-board-block]")].map((el) => el.querySelector("p")?.textContent));
    await close(page);
    const frozen = await page.evaluate(() => {
      const board = document.querySelector('section[aria-label="Frozen build plan"]');
      return { blocks: [...board.querySelectorAll("[data-board-block]")].map((el) => el.querySelector("p")?.textContent), text: board.textContent };
    });
    if (JSON.stringify(before) !== JSON.stringify(frozen.blocks) || !frozen.text.includes("Plan frozen.") || !frozen.text.includes("Pinned") || !frozen.text.includes("Dismissed:")) throw new Error("ended board did not retain the displayed projection and choices");
    const requests = await page.evaluate(() => window.__QA_BOARD__.requests);
    await page.evaluate(() => {
      window.__QA_BOARD__.setCard({ ...window.__QA__.card, goal: "Changed after close", planId: "rag-assistant" });
      window.__QA_BOARD__.resolve();
      window.__qaSpeak("late event", "visitor");
    });
    await new Promise((resolve) => setTimeout(resolve, 1300));
    const after = await page.evaluate(() => ({ text: document.querySelector('section[aria-label="Frozen build plan"]').textContent, requests: window.__QA_BOARD__.requests }));
    if (after.text !== frozen.text || after.requests !== requests) throw new Error("ended board or request count changed after close");
    await joinRoom(page);
    if (await page.$('section[aria-label="Frozen build plan"]')) throw new Error("fresh session exposed the previous snapshot");
    await openBoard(page);
    await page.evaluate(() => window.__QA_BOARD__.resolve());
    await new Promise((resolve) => setTimeout(resolve, 100));
    const fresh = await page.evaluate(() => ({ text: [...document.querySelectorAll("[data-build-plan-board]")].map((el) => el.textContent).join(" "), pins: document.querySelectorAll('[data-board-control="pin"][aria-pressed="true"]').length }));
    if (fresh.text.includes("Restore ") || fresh.pins) throw new Error("fresh session inherited prior board state");

    const fallback = await pageFor("live-plan");
    await fallback.evaluate(() => { window.__QA_BOARD__.hold = true; });
    await joinRoom(fallback);
    await openBoard(fallback);
    await fallback.waitForFunction(() => window.__QA_BOARD__.held.length > 0);
    const catalogue = await fallback.evaluate(() => [...document.querySelectorAll("[data-build-plan-board] [data-board-block]")].map((el) => el.querySelector("p")?.textContent));
    await close(fallback);
    const endedCatalogue = await fallback.evaluate(() => [...document.querySelectorAll('section[aria-label="Frozen build plan"] [data-board-block]')].map((el) => el.querySelector("p")?.textContent));
    if (JSON.stringify(catalogue) !== JSON.stringify(endedCatalogue)) throw new Error("catalogue fallback was not retained");
    for (const tested of pages) {
      const blocked = await tested.evaluate(() => window.__QA_BOARD__.blocked);
      if (blocked.length) throw new Error(`unexpected fetch: ${blocked.join(", ")}`);
    }
    if (unexpected.length) throw new Error(`unexpected network or browser errors: ${unexpected.join(", ")}`);
    results["board-ended"] = { pass: true };
  } catch (error) {
    errors += 1;
    results["board-ended"] = { pass: false, error: String(error), unexpected };
  } finally {
    await Promise.all(pages.map((page) => page.close()));
  }
}

// Focused room probes use the same intercepted genui boundary as the
// lifecycle proof. No provider traffic is permitted.
async function boardSafetyFlow(layoutOnly) {
  const logo = await readFile(join(repo, "public/email/logo.png"));
  const unexpected = [];
  const pages = [];
  let currentScenario = "setup";
  try {
    for (const dimensions of layoutOnly ? [[1440, 900], [390, 844]] : [[1440, 900]]) {
      const page = await browser.newPage();
      pages.push(page);
      await page.setRequestInterception(true);
      page.on("request", (request) => {
        if (request.url() === "https://www.spectrumweb.co/email/logo.png" && request.resourceType() === "image") {
          void request.respond({ status: 200, contentType: "image/png", body: logo });
        } else if (request.url().startsWith(`${base}/`)) void request.continue();
        // Chromium's built-in PDF viewer loads its own extension and
        // chrome://resources assets for the locally served chapter PDF.
        // These browser-internal schemes are not provider network requests.
        else if (request.url().startsWith("chrome-extension://mhjfbmdgcfjbbpaeojofohoefgiehjai/") || request.url().startsWith("chrome://resources/")) void request.continue();
        else { unexpected.push(request.url()); void request.abort(); }
      });
      page.on("pageerror", (error) => unexpected.push(error.message));
      await emulate(page, vpFor(...dimensions));
      if (layoutOnly) await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
      await page.goto(`${base}/?state=live-plan&board-ended=1`, { waitUntil: "networkidle0" });
      await clickButton(page, "join in your browser|rejoin");
      await page.waitForFunction(() => /connected to the browser call/i.test(document.body.innerText));
      await page.waitForFunction(() => window.__QA_BOARD__.history.length > 0);
      if (layoutOnly) await page.evaluate(() => window.__qaSpeak("A caption for the layout check", "visitor"));
      if (layoutOnly) {
        async function openFloatingBoard() {
          for (let attempt = 0; attempt < 2; attempt++) {
            if (await page.$("[data-build-plan-board]")) return;
            const label = await page.evaluate(() => document.querySelector("[data-build-plan-show]")?.getAttribute("aria-label") ?? null);
            if (!label) throw new Error("floating board has neither an open body nor its show control");
            await page.evaluate(() => document.querySelector("[data-build-plan-show]").click());
            await page.waitForFunction((previous) => document.querySelector("[data-build-plan-board]") || (document.querySelector("[data-build-plan-show]") && document.querySelector("[data-build-plan-show]").getAttribute("aria-label") !== previous), {}, label);
          }
          await page.waitForSelector("[data-build-plan-board]");
        }
        for (const mode of ["initial", "share", "missing", "chapter"]) {
          currentScenario = `${mode} ${dimensions.join("x")}`;
          if (mode === "share") await page.evaluate(() => window.__qaStartSharing());
          if (mode === "missing") await page.evaluate(() => { window.__qaStopSharing(); window.__qaSetMingPresent(false); });
          if (mode === "chapter") await page.evaluate(() => { window.__qaSetMingPresent(true); window.__qaCue("present_document", { document_id: "qa-doc-member-dashboard" }); });
          const expected = mode === "share" || mode === "chapter" ? "docked while something else" : mode === "missing" ? "stage-docked" : dimensions[0] < 640 ? "stage is narrow" : null;
          if (expected) await page.waitForFunction((text) => [...document.querySelectorAll("[data-build-plan-show], [data-build-plan-board]")].some((el) => (el.getAttribute("aria-label") || el.textContent || "").toLowerCase().includes(text)), {}, expected);
          await page.waitForFunction(() => document.querySelector("[data-build-plan-show], [data-build-plan-board]"));
          await openFloatingBoard();
          await page.waitForSelector("[data-build-plan-board]");
          const geometry = await page.evaluate(() => {
            const boardElement = document.querySelector("[data-build-plan-board]");
            const rawBoard = boardElement.getBoundingClientRect();
            const board = { left: rawBoard.left, top: rawBoard.top, right: rawBoard.right, bottom: rawBoard.bottom };
            const clips = [];
            for (let parent = boardElement.parentElement; parent; parent = parent.parentElement) {
              const style = getComputedStyle(parent);
              const rect = parent.getBoundingClientRect();
              const clipX = /^(auto|scroll|hidden|clip)$/.test(style.overflowX);
              const clipY = /^(auto|scroll|hidden|clip)$/.test(style.overflowY);
              if (clipX) { board.left = Math.max(board.left, rect.left); board.right = Math.min(board.right, rect.right); }
              if (clipY) { board.top = Math.max(board.top, rect.top); board.bottom = Math.min(board.bottom, rect.bottom); }
              if (clipX || clipY) clips.push({ zone: parent.getAttribute("data-zone"), overflowX: style.overflowX, overflowY: style.overflowY, left: rect.left, top: rect.top, right: rect.right, bottom: rect.bottom });
            }
            const overlaps = (a, b) => a.left < a.right && a.top < a.bottom && a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
            const controls = [...document.querySelectorAll('[data-zone="callbar"], [data-zone="caption"]')].filter((el) => el.getBoundingClientRect().width > 0);
            const callButtons = [...document.querySelectorAll('[data-zone="callbar"] button')].filter((button) => {
              const rect = button.getBoundingClientRect();
              return rect.width > 0 && rect.height > 0 && rect.left >= 0 && rect.right <= innerWidth && rect.top >= 0 && rect.bottom <= innerHeight;
            });
            const blockedButtons = callButtons.filter((button) => {
              const rect = button.getBoundingClientRect();
              const hit = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
              return hit !== button && !button.contains(hit);
            }).map((button) => button.getAttribute("aria-label") || button.textContent.trim());
            const stage = document.querySelector("[data-room-stage]");
            const bounds = stage.getBoundingClientRect();
            const faceBand = { left: bounds.left + bounds.width * 0.3, right: bounds.left + bounds.width * 0.7, top: bounds.top, bottom: bounds.top + bounds.height * 0.78 };
            // Columns alone do not imply a face: missing-Ming fallback can
            // dock centrally while the room has no Ming video element.
            const faceVideoPresent = !!stage.querySelector('video[aria-label^="Video of "]');
            const faceOverlap = faceVideoPresent && stage.dataset.mode === "columns" && stage.dataset.presenting !== "true" && overlaps(board, faceBand);
            return {
              overflow: document.documentElement.scrollWidth > innerWidth,
              overlaps: controls.filter((el) => overlaps(board, el.getBoundingClientRect())).map((el) => el.getAttribute("data-zone")),
              callHit: callButtons.length > 0 && blockedButtons.length === 0,
              blockedButtons,
              rawBoard: { left: rawBoard.left, top: rawBoard.top, right: rawBoard.right, bottom: rawBoard.bottom },
              visibleBoard: board,
              clips,
              faceVideoPresent,
              faceOverlap,
              transition: getComputedStyle(document.querySelector("[data-build-plan-board]")).transitionDuration,
            };
          });
          if (geometry.overflow || geometry.overlaps.length || !geometry.callHit || geometry.faceOverlap || (mode === "missing" && geometry.faceVideoPresent) || (mode === "initial" && !geometry.faceVideoPresent) || geometry.visibleBoard.right <= geometry.visibleBoard.left || geometry.visibleBoard.bottom <= geometry.visibleBoard.top || geometry.transition.split(",").some((v) => parseFloat(v) > 0)) throw new Error(`${mode} ${dimensions.join("x")}: ${JSON.stringify(geometry)}`);
          await page.screenshot({ path: join(resultsDir, `board-layout-${mode}-${dimensions.join("x")}.png`) });
          results[`layout-${mode}-${dimensions.join("x")}`] = { pass: true, geometry };
          await page.evaluate(() => [...document.querySelectorAll("[data-build-plan-board] button")].find((button) => button.textContent.trim() === "Hide build plan").focus());
          await page.keyboard.press("Enter");
          await page.waitForFunction(() => document.activeElement?.hasAttribute("data-build-plan-show"));
          const callFocus = await page.evaluate(() => {
            const control = document.querySelector('[data-zone="callbar"] button[aria-label*="microphone"]');
            control?.focus();
            return document.activeElement === control;
          });
          if (!callFocus) throw new Error(`${mode}: call control cannot receive keyboard focus`);
          const muteBefore = await page.evaluate(() => document.activeElement.getAttribute("aria-pressed"));
          await page.keyboard.press("Enter");
          await page.waitForFunction((before) => document.querySelector('[data-zone="callbar"] button[aria-label*="microphone"]')?.getAttribute("aria-pressed") !== before, {}, muteBefore);
          await page.keyboard.press("Enter");
          await page.waitForFunction((before) => document.querySelector('[data-zone="callbar"] button[aria-label*="microphone"]')?.getAttribute("aria-pressed") === before, {}, muteBefore);
          if (dimensions[0] < 640) {
            if (mode === "initial" || mode === "missing") {
              await page.waitForFunction((missing) => {
                const caption = document.querySelector('[data-zone="caption"]');
                return caption && (caption.textContent || "").includes(missing ? "Waiting for" : "A caption for the layout check");
              }, {}, mode === "missing");
            } else {
              const caption = await page.$('[data-zone="caption"]');
              if (caption) {
                const text = await caption.evaluate((element) => element.textContent || "");
                if (!text.includes("A caption for the layout check")) throw new Error(`${mode}: visible caption lost its transcript`);
              } else {
                // The existing compact/regular presenting solver may omit
                // the caption to preserve the frame and PiP. The transcript
                // must still be available through the room's real tab.
                const presenting = await page.evaluate(() => document.querySelector("[data-room-stage]")?.getAttribute("data-presenting"));
                if (presenting !== "true") throw new Error(`${mode}: caption absent outside presenting`);
                await clickButton(page, "^transcript$");
                await page.waitForFunction(() => document.querySelector('#room-panel-transcript [role="log"]')?.textContent?.includes("A caption for the layout check"));
                await clickButton(page, "^transcript$");
                await page.waitForFunction(() => ![...document.querySelectorAll('[data-zone="tabs"] button')].some((button) => /^transcript$/i.test(button.textContent?.trim() || "") && button.getAttribute("aria-expanded") === "true"));
              }
            }
          }
          const show = await page.$("[data-build-plan-show]");
          const showRect = await show.boundingBox();
          if (!showRect) throw new Error(`${mode}: board reopen control is not visible`);
          const hiddenLabel = await show.evaluate((button) => button.getAttribute("aria-label"));
          await page.mouse.click(showRect.x + showRect.width / 2, showRect.y + showRect.height / 2);
          await page.waitForFunction((previous) => document.querySelector("[data-build-plan-board]") || (document.querySelector("[data-build-plan-show]") && document.querySelector("[data-build-plan-show]").getAttribute("aria-label") !== previous), {}, hiddenLabel);
          await openFloatingBoard();
        }
      } else {
        if (!await page.$("[data-build-plan-board]")) await clickButton(page, "^plan$|show build plan");
        await page.waitForSelector("[data-board-block]");
        await page.waitForFunction(() => [...document.querySelectorAll("[data-build-plan-board] button")].some((button) => button.textContent.trim() === "Right" && button.getAttribute("aria-pressed") === "true"));
        const callBefore = await page.evaluate(() => ({
          mode: document.querySelector("[data-room-stage]").getAttribute("data-mode"),
          presenting: document.querySelector("[data-room-stage]").getAttribute("data-presenting"),
          controls: [...document.querySelectorAll('[data-zone="callbar"] button')].map((button) => [button.textContent.trim(), button.getAttribute("aria-pressed"), button.disabled]),
        }));
        await clickButton(page, "^hide build plan$");
        await page.waitForFunction(() => document.activeElement?.hasAttribute("data-build-plan-show"));
        await clickButton(page, "show build plan");
        await page.waitForSelector("[data-board-block]");
        const callAfter = await page.evaluate(() => ({
          mode: document.querySelector("[data-room-stage]").getAttribute("data-mode"),
          presenting: document.querySelector("[data-room-stage]").getAttribute("data-presenting"),
          controls: [...document.querySelectorAll('[data-zone="callbar"] button')].map((button) => [button.textContent.trim(), button.getAttribute("aria-pressed"), button.disabled]),
        }));
        if (JSON.stringify(callBefore) !== JSON.stringify(callAfter)) throw new Error("board hide/reopen changed call controls or layout");
        await clickButton(page, "^left$");
        await page.waitForFunction(() => [...document.querySelectorAll("[data-build-plan-board] button")].some((button) => button.textContent.trim() === "Left" && button.getAttribute("aria-pressed") === "true"));
        await page.evaluate(() => [...document.querySelectorAll("[data-build-plan-board] button")].find((button) => button.textContent.trim() === "Both").focus());
        await page.keyboard.press("Enter");
        await page.waitForFunction(() => document.querySelector('[aria-label="Build plan structure"]') && document.querySelector('[aria-label="Build plan live"]'));
        await clickButton(page, "^right$");
        await page.waitForFunction(() => {
          const id = window.__QA_BOARD__.history[0]?.scene.focus?.nodes?.[0];
          return [...document.querySelectorAll("[data-board-block]")].some((row) => row.getAttribute("data-board-block") === id && row.textContent.includes("Now"));
        });
        const baseline = await page.evaluate(() => {
          const focusId = window.__QA_BOARD__.history[0].scene.focus.nodes[0];
          const rows = [...document.querySelectorAll("[data-board-block]")].filter((row) => row.getAttribute("data-board-block") !== "change:notice");
          const focused = rows.find((row) => row.getAttribute("data-board-block") === focusId);
          const dismissed = rows.find((row) => row !== focused && row.getAttribute("data-board-block") !== window.__QA_BOARD__.history[0].scene.sceneModel.nodes.at(-1).id);
          if (!focused || !dismissed) throw new Error("need distinct persistent rows to pin and dismiss");
          const snapshot = {
            focusId,
            focusText: focused.querySelector("p").textContent,
            dismissedText: dismissed.querySelector("p").textContent,
            visible: Object.fromEntries(rows.map((row) => [row.getAttribute("data-board-block"), row.querySelector("p").textContent])),
          };
          focused.querySelector('[data-board-control="pin"]').click();
          dismissed.querySelector('button[aria-label^="Dismiss "]').click();
          window.__QA_BOARD__.hold = true;
          return snapshot;
        });
        await page.waitForFunction((expected) => [...document.querySelectorAll("[data-board-block]")].some((row) => row.getAttribute("data-board-block") === expected.focusId && row.querySelector('[data-board-control="pin"][aria-pressed="true"]')) && [...document.querySelectorAll('button[aria-label^="Restore "]')].some((button) => button.getAttribute("aria-label") === `Restore ${expected.dismissedText}`), {}, baseline);
        await page.evaluate(() => window.__qaSpeak("A new final observation", "visitor"));
        await page.waitForFunction(() => window.__QA_BOARD__.held.length > 0);
        const bad = ["failure", "cross-plan", "banned", "unknown", "fabricated"];
        for (let i = 0; i < bad.length; i++) {
          if (i) {
            await page.evaluate((n) => window.__qaSpeak(`Another final observation ${n}`, "visitor"), i);
            await page.waitForFunction((n) => window.__QA_BOARD__.held.length > n, {}, i);
          }
          await page.waitForFunction(() => [...document.querySelectorAll('[role="status"]')].some((el) => el.textContent.includes("Updating")));
          await page.evaluate((kind, index) => {
            const control = window.__QA_BOARD__;
            const scene = structuredClone(control.history.at(-1).scene);
            if (kind === "cross-plan") scene.planId = "rag-assistant";
            if (kind === "banned") scene.sceneModel.nodes[0].label = "$5000";
            if (kind === "unknown") scene.focus.nodes = ["not-a-node"];
            if (kind === "fabricated") scene.sceneModel.nodes[0].label = "Invented board text";
            control.resolveNext(index, kind === "failure" ? { status: 500 } : { scene });
          }, bad[i], i);
          await page.waitForFunction(() => document.body.innerText.includes("Showing the last plan."));
          const retained = await page.evaluate((expected) => {
            const rows = [...document.querySelectorAll("[data-board-block]")];
            const focused = rows.find((row) => row.getAttribute("data-board-block") === expected.focusId);
            return {
              focus: !!focused && focused.querySelector("p")?.textContent === expected.focusText && focused.textContent.includes("Now"),
              pinned: !!focused?.querySelector('[data-board-control="pin"][aria-pressed="true"]'),
              restore: [...document.querySelectorAll('button[aria-label^="Restore "]')].some((button) => button.getAttribute("aria-label") === `Restore ${expected.dismissedText}`),
              changedText: rows.some((row) => {
                const id = row.getAttribute("data-board-block");
                return id in expected.visible && row.querySelector("p")?.textContent !== expected.visible[id];
              }),
              unsafe: document.body.innerText.includes("Invented board text") || document.body.innerText.includes("$5000"),
            };
          }, baseline);
          // Dismissal or a transient change notice can promote an existing
          // grouped row into the eight-row projection. Compare content for
          // previously visible ids, rather than treating that promotion as
          // evidence that the accepted scene was replaced.
          if (!retained.focus || !retained.pinned || !retained.restore || retained.changedText || retained.unsafe) throw new Error(`${bad[i]} replaced scene or edits: ${JSON.stringify(retained)}`);
        }
        await page.evaluate(() => window.__qaSpeak("Valid focus update", "visitor"));
        await page.waitForFunction((n) => window.__QA_BOARD__.held.length > n, {}, bad.length);
        await page.evaluate((index) => {
          const control = window.__QA_BOARD__;
          const scene = structuredClone(control.history.at(-1).scene);
          scene.focus = { nodes: [scene.sceneModel.nodes.at(-1).id] };
          control.resolveNext(index, { scene });
        }, bad.length);
        await page.waitForFunction(() => !document.body.innerText.includes("Showing the last plan.") && !document.body.innerText.includes("Updating"));
        await page.waitForFunction(() => {
          const id = window.__QA_BOARD__.history.at(-1).scene.sceneModel.nodes.at(-1).id;
          return [...document.querySelectorAll("[data-board-block]")].some((row) => row.getAttribute("data-board-block") === id && row.textContent.includes("Now"));
        });
        await page.evaluate(() => window.__qaSpeak("First pending request", "visitor"));
        await page.waitForFunction((n) => window.__QA_BOARD__.held.length > n, {}, bad.length + 1);
        await page.evaluate(() => window.__qaSpeak("Superseding request", "visitor"));
        await page.waitForFunction((n) => window.__QA_BOARD__.held.length > n, {}, bad.length + 2);
        const aborted = await page.evaluate(() => window.__QA_BOARD__.history.at(-2).aborted);
        if (!aborted) throw new Error("superseded request was not aborted");
        await page.evaluate((n) => {
          const control = window.__QA_BOARD__;
          control.resolveNext(n + 1);
          const stale = structuredClone(control.history.at(-2).scene);
          stale.sceneModel.nodes[0].label = "Stale fabricated content";
          control.resolveNext(n, { scene: stale });
        }, bad.length + 1);
        await page.waitForFunction(() => !document.body.innerText.includes("Updating"));
        if (await page.evaluate(() => document.body.innerText.includes("Stale fabricated content"))) throw new Error("stale reply rendered");
        await page.evaluate(() => document.querySelector('button[aria-label^="Restore "]').click());
        await page.waitForFunction(() => !document.querySelector('button[aria-label^="Restore "]'));
        results.interactions = { pass: true, rejected: bad };
      }
      if ((await page.evaluate(() => window.__QA_BOARD__.blocked)).length) throw new Error("unexpected fetch");
    }
    if (!layoutOnly) {
      const page = await browser.newPage();
      pages.push(page);
      await page.setRequestInterception(true);
      page.on("request", (request) => {
        if (request.url() === "https://www.spectrumweb.co/email/logo.png" && request.resourceType() === "image") void request.respond({ status: 200, contentType: "image/png", body: logo });
        else if (request.url().startsWith(`${base}/`)) void request.continue();
        else { unexpected.push(request.url()); void request.abort(); }
      });
      page.on("pageerror", (error) => unexpected.push(error.message));
      await page.evaluateOnNewDocument(() => {
        const nativeSet = window.setTimeout.bind(window);
        const nativeClear = window.clearTimeout.bind(window);
        let now = 0;
        let next = -1;
        const timers = new Map();
        window.__qaClock = {
          scheduled: 0,
          advance(ms) {
            now += ms;
            for (const [id, timer] of timers) {
              if (timer.at <= now) { timers.delete(id); timer.callback(); }
            }
          },
        };
        window.setTimeout = (callback, delay, ...args) => {
          if (delay !== 900 || typeof callback !== "function") return nativeSet(callback, delay, ...args);
          const id = next--;
          timers.set(id, { at: now + delay, callback: () => callback(...args) });
          window.__qaClock.scheduled += 1;
          return id;
        };
        window.clearTimeout = (id) => {
          if (id < 0) timers.delete(id);
          else nativeClear(id);
        };
      });
      await emulate(page, vpFor(1440, 900));
      await page.goto(`${base}/?state=live-plan&board-ended=1`, { waitUntil: "networkidle0" });
      await clickButton(page, "join in your browser|rejoin");
      await page.waitForFunction(() => /connected to the browser call/i.test(document.body.innerText) && window.__qaClock.scheduled > 0);
      await page.evaluate(() => { window.__QA_BOARD__.hold = true; window.__qaSpeak("A final line", "visitor"); });
      await page.waitForFunction(() => window.__qaClock.scheduled >= 2);
      const scheduled = await page.evaluate(() => window.__qaClock.scheduled);
      await page.evaluate(() => window.__qaPartial("Unfinished private fragment"));
      await page.waitForFunction((previous) => window.__qaClock.scheduled > previous, {}, scheduled);
      await page.evaluate(() => window.__qaClock.advance(899));
      if (await page.evaluate(() => window.__QA_BOARD__.requests) !== 0) throw new Error("request fired before 900 ms");
      await page.evaluate(() => window.__qaClock.advance(1));
      await page.waitForFunction(() => window.__QA_BOARD__.requests === 1);
      const payload = await page.evaluate(() => window.__QA_BOARD__.history[0].body);
      if (!payload.lines.some((line) => line.text === "A final line") || payload.lines.some((line) => line.text.includes("Unfinished private fragment"))) throw new Error("genui request did not contain final lines only");
      const before = await page.evaluate(() => window.__qaClock.scheduled);
      await page.evaluate(() => window.__qaSpeak("New final line", "visitor"));
      await page.waitForFunction((previous) => window.__qaClock.scheduled > previous, {}, before);
      if (!await page.evaluate(() => window.__QA_BOARD__.history[0].aborted)) throw new Error("new transcript did not abort request");
      await page.evaluate(() => window.__qaClock.advance(900));
      await page.waitForFunction(() => window.__QA_BOARD__.requests === 2);
      await clickButton(page, "close room|leave");
      await page.waitForFunction(() => window.__QA_BOARD__.history[1].aborted);
      await page.evaluate(() => window.__qaClock.advance(1800));
      if (await page.evaluate(() => window.__QA_BOARD__.requests) !== 2) throw new Error("request fired after leaving");
      results["controlled-debounce"] = { pass: true, boundaryMs: 900, finalOnly: true, supersededAborted: true, leaveAborted: true };
    }
    if (unexpected.length) throw new Error(`unexpected network or browser errors: ${unexpected.join(", ")}`);
  } catch (error) {
    errors += 1;
    results.failure = { pass: false, scenario: currentScenario, error: String(error), unexpected };
  } finally {
    await Promise.all(pages.map((page) => page.close()));
  }
}

if (process.env.QA_BOARD_INTERACTIONS || process.env.QA_BOARD_LAYOUT) {
  const layout = Boolean(process.env.QA_BOARD_LAYOUT);
  await boardSafetyFlow(layout);
  writeFileSync(process.env.QA_OUT || join(resultsDir, layout ? "board-layout.json" : "board-interactions.json"), JSON.stringify({ errors, results }, null, 2));
  await browser.close();
  server.close();
  process.exit(errors === 0 ? 0 : 1);
}

if (process.env.QA_BOARD_ENDED) {
  await boardEndedFlow();
  writeFileSync(process.env.QA_OUT || join(resultsDir, "board-ended.json"), JSON.stringify({ errors, results }, null, 2));
  await browser.close();
  server.close();
  process.exit(errors === 0 ? 0 : 1);
}

if (process.env.QA_RESIZE) {
  await resizeFlow();
  await browser.close();
  server.close();
  process.exit(errors === 0 ? 0 : 1);
}
if (process.env.QA_KEYBOARD) {
  await keyboardFlow();
  await browser.close();
  server.close();
  process.exit(errors === 0 ? 0 : 1);
}
// Single-capture re-checks without a full sweep: QA_ALERT runs only the
// three alert cells, QA_PROBE only the desktop control-state probe, QA_CUES
// only the cue, share and Daily-error cells, QA_SPEECH only the speech-guard
// cells. Each writes its own results file like the resize/keyboard proofs do.
if (process.env.QA_ALERT) {
  await alertCells();
  writeFileSync(process.env.QA_OUT || join(resultsDir, "alert.json"), JSON.stringify({ errors, results }, null, 2));
  await browser.close();
  server.close();
  process.exit(errors === 0 ? 0 : 1);
}
if (process.env.QA_CUES) {
  await cueCells();
  await browser.close();
  server.close();
  process.exit(errors === 0 ? 0 : 1);
}
if (process.env.QA_SPEECH) {
  await speechCells();
  await browser.close();
  server.close();
  process.exit(errors === 0 ? 0 : 1);
}
if (process.env.QA_PROBE) {
  await controlProbe();
  writeFileSync(process.env.QA_OUT || join(resultsDir, "probe.json"), JSON.stringify({ errors, results }, null, 2));
  await browser.close();
  server.close();
  process.exit(errors === 0 ? 0 : 1);
}
try {
  for (const state of STATES) {
    if (onlyState && state !== onlyState) continue;
    for (const vp of VIEWPORTS) {
      if (onlyViewport && vp.name !== onlyViewport) continue;
      if (vp.liveOnly && !LIVE_ONLY.has(state)) continue;
      const key = `${state} @ ${vp.name}`;
      const page = await browser.newPage();
      try {
        await page.emulate({
          viewport: { width: vp.width, height: vp.height, isMobile: vp.isMobile, hasTouch: vp.hasTouch, deviceScaleFactor: vp.deviceScaleFactor },
          userAgent: vp.isMobile
            ? "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1"
            : undefined,
        });
        const pageErrors = [];
        page.on("pageerror", (err) => pageErrors.push(`pageerror: ${String(err).slice(0, 200)}`));
        // BrandFrame points at the production logo URL; serve the identical
        // local file so screenshots show the real mark, not a broken image.
        await page.setRequestInterception(true);
        page.on("request", async (req) => {
          if (req.url() === "https://www.spectrumweb.co/email/logo.png") {
            const buf = await readFile(join(repo, "public/email/logo.png"));
            await req.respond({ status: 200, contentType: "image/png", body: buf });
          } else {
            await req.continue();
          }
        });
        await page.goto(urlFor(state), { waitUntil: "networkidle0", timeout: 30000 });
        await driveState(page, state);
        const scrollAtCapture = await page.evaluate(() => window.scrollY);
        // Full-page capture stitches viewport tiles: reset to top first so a
        // fixed element (e.g. the off-screen skip link) cannot ghost across tiles.
        await page.evaluate(() => window.scrollTo(0, 0));
        await new Promise((r) => setTimeout(r, 300));
        const shot = join(resultsDir, `${state}-${vp.name}.png`);
        await page.screenshot({ path: shot, fullPage: true });
        const checks = await page.evaluate(collectChecks);
        // Tab-sheet drive (narrow tabs mode): open the Agenda sheet, record
        // its in-video geometry, then close it before the scrolled captures.
        let sheet = null;
        if (state === "live-plan" && (vp.name === "390x844" || vp.name === "360x740")) {
          await page.evaluate(() => {
            const btn = [...document.querySelectorAll("button")].find((b) => /^agenda$/i.test((b.textContent || "").trim()) && !b.disabled);
            if (btn) btn.click();
          });
          await page
            .waitForFunction(
              () => { const s = document.querySelector('[data-zone="sheet"]'); return s != null && s.getBoundingClientRect().height > 0; },
              { timeout: 15000 },
            )
            .catch(() => {});
          await new Promise((r) => setTimeout(r, 700));
          await page.screenshot({ path: join(resultsDir, `${state}-${vp.name}-sheet.png`) });
          sheet = await page.evaluate(collectChecks);
          await page.evaluate(() => {
            const btn = [...document.querySelectorAll("button")].find((b) => /^agenda$/i.test((b.textContent || "").trim()) && !b.disabled);
            if (btn) btn.click();
          });
          await new Promise((r) => setTimeout(r, 500));
        }
        // Pinned-stage proof (narrow joined states): scroll to 600 and
        // 1200px; checks.pin records the root top, header height, root
        // height and wrapper bottom so the sweep asserts the pin rule
        // (root top equals header height while the notes still extend,
        // else root bottom equals wrapper bottom on release).
        const scrolled = {};
        if (["live-empty", "live-plan", "chapter", "sharing"].includes(state) && ["390x844", "360x740", "640x360", "568x320"].includes(vp.name)) {
          for (const y of [600, 1200]) {
            await page.evaluate((to) => window.scrollTo(0, to), y);
            await new Promise((r) => setTimeout(r, 700));
            await page.screenshot({ path: join(resultsDir, `${state}-${vp.name}-s${y}.png`) });
            scrolled[y] = await page.evaluate(collectChecks);
          }
          await page.evaluate(() => window.scrollTo(0, 0));
        }
        // prefers-reduced-motion path: re-emulate once per state on desktop.
        let motion = null;
        if (vp.name === "1440x900") {
          await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
          await page.reload({ waitUntil: "networkidle0", timeout: 30000 });
          await driveState(page, state).catch(() => {});
          motion = await page.evaluate(() => {
            let animated = 0;
            const samples = [];
            for (const el of document.querySelectorAll("*")) {
              const cs = getComputedStyle(el);
              if ((cs.animationDuration !== "0s" && cs.animationName !== "none") || (cs.transitionDuration !== "0s" && cs.transitionDuration !== "")) {
                animated++;
                if (samples.length < 10) samples.push(`${el.tagName.toLowerCase()}.${(el.className || "").toString().slice(0, 30)}`);
              }
            }
            return { animated, samples };
          });
        }
        results[key] = { state, viewport: vp.name, pageErrors, checks, sheet, scrolled, scrollAtCapture, motion, checkFails: [...new Set([...cellFails(checks), ...(sheet ? cellFails(sheet) : [])])] };
        if (results[key].checkFails.length > 0) {
          errors++;
          console.log(`FAIL ${key}: ${results[key].checkFails.join(",")}`);
        } else {
          console.log(`ok ${key} errors=${pageErrors.length}`);
        }
      } catch (err) {
        errors++;
        results[key] = { state, viewport: vp.name, fatal: String(err).slice(0, 300) };
        console.log(`FAIL ${key}: ${String(err).slice(0, 200)}`);
      } finally {
        await page.close().catch(() => {});
      }
    }
  }
  // Phase-31 follow-up captures run only on the unfiltered sweep so
  // QA_STATE/QA_VIEWPORT single-cell runs stay single-cell.
  if (!onlyState && !onlyViewport) {
    await alertCells();
    await controlProbe();
  }
} finally {
  await browser.close();
  server.close();
}

const outFile = process.env.QA_OUT || join(resultsDir, "results.json");
if (!outFile.startsWith(resolve(resultsDir)) && !outFile.startsWith("/tmp/")) {
  throw new Error(`refusing to write results outside results dir: ${outFile}`);
}
mkdirSync(dirname(outFile), { recursive: true });
writeFileSync(outFile, JSON.stringify({ errors, results }, null, 2));
console.log(`wrote ${outFile} fatalErrors=${errors}`);
if (!existsSync(join(dist, "bundle.js"))) console.log("missing bundle");
process.exit(errors === 0 ? 0 : 1);
