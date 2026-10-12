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

const server = createServer(async (req, res) => {
  try {
    if (req.url === "/bundle.js" || req.url?.startsWith("/bundle.js?")) {
      const js = await readFile(join(dist, "bundle.js"));
      res.writeHead(200, { "content-type": "text/javascript" });
      res.end(js);
      return;
    }
    // Chapter iframe: serve the real chapter PDFs from docs/ming/presentations
    // so ChapterStage renders the actual deck, not a placeholder.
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
    await page.goto(`${base}/?state=live-plan`, { waitUntil: "networkidle0", timeout: 30000 });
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
  async function scenario(name, state, drive, expectPat) {
    const page = await browser.newPage();
    try {
      await emulate(page, vpFor(390, 844));
      await page.goto(`${base}/?state=${state}`, { waitUntil: "networkidle0", timeout: 30000 });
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
    } finally {
      await page.close().catch(() => {});
    }
  }
  const clickPat = (page, pat) => page.evaluate((p) => {
    [...document.querySelectorAll("button")].find((b) => new RegExp(p, "i").test(b.textContent || "") && !b.disabled).click();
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
      await page.goto(`${base}/?state=live-plan`, { waitUntil: "networkidle0", timeout: 30000 });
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
    } finally {
      await page.close().catch(() => {});
    }
  }
  writeFileSync(process.env.QA_OUT || join(resultsDir, "keyboard.json"), JSON.stringify({ errors, scenarios }, null, 2));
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
        await page.goto(`${base}/?state=${state}`, { waitUntil: "networkidle0", timeout: 30000 });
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
        results[key] = { state, viewport: vp.name, pageErrors, checks, sheet, scrolled, scrollAtCapture, motion };
        console.log(`ok ${key} errors=${pageErrors.length}`);
      } catch (err) {
        errors++;
        results[key] = { state, viewport: vp.name, fatal: String(err).slice(0, 300) };
        console.log(`FAIL ${key}: ${String(err).slice(0, 200)}`);
      } finally {
        await page.close().catch(() => {});
      }
    }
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
