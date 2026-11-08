import { test, expect, type Page } from "@playwright/test";
import { Group, PerspectiveCamera, Vector3 } from "three";
import { UNIT_COUNT } from "@/lib/engine/parts";
import { must } from "@/lib/must";
import type { Rig } from "@/lib/rigs/kit";
import { buildPaperRig } from "@/lib/rigs/paper";
import { stateFor } from "@/lib/rigs/states";
import type { Cam, RigState, Unit } from "@/lib/rigs/types";
import { buildWireRig } from "@/lib/rigs/wire";

type Box = { x: number; y: number; w: number; h: number; t: string };
type Shot = { canvas: Box | null; scene: string | null; lines: Box[] };

const VIEWPORTS: ReadonlyArray<readonly [number, number]> = [
  [1920, 1080],
  [1440, 900],
  [1366, 768],
  [1280, 800],
  [1024, 768],
];
const DRIFTS = [0, 4, 8, 12];
const BOBS = [-0.1, 0, 0.1];
const MARGIN = 6;
const WORST_TITLE = "Interoperability frameworks standardise cross-chain messaging protocol";
const rad = (d: number): number => (d * Math.PI) / 180;

// The kit's shadow texture draws to a canvas during build; Node has no document.
function withDocumentStub<T>(build: () => T): T {
  const g = globalThis as { document?: unknown };
  const had = "document" in g;
  const prev = g.document;
  const canvasStub = {
    width: 0,
    height: 0,
    getContext: () => ({ createRadialGradient: () => ({ addColorStop() {} }), fillRect() {} }),
  };
  g.document = { createElement: () => canvasStub };
  try {
    return build();
  } finally {
    if (had) g.document = prev;
    else delete g.document;
  }
}

let wire: Rig;
let paper: Rig;

test.beforeAll(() => {
  wire = withDocumentStub(buildWireRig);
  paper = withDocumentStub(buildPaperRig);
  wire.root.updateMatrixWorld(true);
  paper.root.updateMatrixWorld(true);
});

test.afterAll(() => {
  wire?.dispose();
  paper?.dispose();
});

function camera(cam: Cam, cw: number, ch: number, drift: number): PerspectiveCamera {
  const orbit = new Group();
  const pitch = new Group();
  const c = new PerspectiveCamera(24, cw / ch, 0.1, 200);
  orbit.position.y = cam.y;
  orbit.rotation.y = rad(cam.rot + drift);
  pitch.rotation.x = rad(cam.pitch);
  c.position.z = cam.dist;
  orbit.add(pitch);
  pitch.add(c);
  orbit.updateMatrixWorld(true);
  return c;
}

function violationsFor(label: string, width: number, rig: Rig, s: RigState, shot: Shot): string[] {
  const out: string[] = [];
  const canvas = shot.canvas;
  if (!canvas) return [`${label}@${width}: no .stage canvas`];
  const unitsPart = rig.swarm?.parent;
  if (!unitsPart) return [`${label}@${width}: rig has no swarm`];
  const key = s.formation ?? "";
  const f = rig.formations[key];
  if (!f) return [`${label}@${width}: no formation "${key}"`];
  const move = rig.moving[key] ?? { frames: 8, reach: 1 };
  const steps = [0, ...Array.from({ length: move.frames }, (_, i) => ((i + 1) / move.frames) * move.reach)];
  const worst = new Map<string, number>();
  for (const drift of DRIFTS) {
    const c = camera(s.cam, canvas.w, canvas.h, drift);
    const ppu = (c.projectionMatrix.elements[0] * canvas.w) / 2;
    for (const step of steps) {
      for (let n = 0; n < UNIT_COUNT; n++) {
        const u: Unit = { scale: 1, ...f(n, step, s) };
        const scale = u.scale ?? 1;
        if (scale < 0.05) continue;
        for (const bob of BOBS) {
          const p = new Vector3(u.x, u.y + bob, u.z).applyMatrix4(unitsPart.matrixWorld);
          const depth = -p.clone().applyMatrix4(c.matrixWorldInverse).z;
          if (depth <= 0.1) continue;
          const ndc = p.clone().project(c);
          const X = canvas.x + (ndc.x * 0.5 + 0.5) * canvas.w;
          const Y = canvas.y + (-ndc.y * 0.5 + 0.5) * canvas.h;
          const half = (0.12 * Math.sqrt(3) * scale * ppu) / depth;
          for (const l of shot.lines) {
            const vy = Math.min(Y + half, l.y + l.h + MARGIN) - Math.max(Y - half, l.y - MARGIN);
            const vx = Math.min(X + half, l.x + l.w + MARGIN) - Math.max(X - half, l.x - MARGIN);
            if (vy <= 0 || vx <= 0) continue;
            const id = `${n}|${l.t}`;
            worst.set(id, Math.max(worst.get(id) ?? 0, Math.min(vx, vy)));
          }
        }
      }
    }
  }
  for (const [id, px] of worst) {
    const [unit, text] = id.split("|");
    out.push(`${label}@${width}: unit ${unit} crosses "${text}" by ${px.toFixed(1)}px`);
  }
  return out;
}

async function measure(page: Page, path: string, width: number, height: number, title?: string): Promise<Shot> {
  await page.setViewportSize({ width, height });
  await page.goto(path, { waitUntil: "load" });
  await page.waitForSelector(".stage.is-engine", { timeout: 20_000 });
  const first = await settle(page, `${path}@${width}`);
  if (!title) return first;
  await page.evaluate((t) => {
    const h = document.querySelector("[data-chapter] h1");
    if (h) h.textContent = t;
  }, title);
  return settle(page, `${path}@${width} (title swap)`);
}

function sameBox(a: Box, b: Box): boolean {
  return a.t === b.t && Math.abs(a.x - b.x) <= 0.5 && Math.abs(a.y - b.y) <= 0.5 && Math.abs(a.w - b.w) <= 0.5 && Math.abs(a.h - b.h) <= 0.5;
}

function sameShot(a: Shot, b: Shot): boolean {
  if (a.scene !== b.scene || a.lines.length !== b.lines.length) return false;
  if (a.canvas === null || b.canvas === null) return a.canvas === b.canvas;
  return sameBox(a.canvas, b.canvas) && a.lines.every((l, i) => sameBox(l, must(b.lines[i], "line box")));
}

// Fonts and the h1 split reveal move line boxes after load; measure only once two samples agree.
async function settle(page: Page, label: string): Promise<Shot> {
  await page.evaluate(async () => {
    await document.fonts.ready;
  });
  const start = Date.now();
  let prev: Shot | null = null;
  for (;;) {
    const shot = await snapshot(page);
    const elapsed = Date.now() - start;
    if (prev && elapsed >= 1200 && sameShot(prev, shot)) return shot;
    if (elapsed > 12_000) throw new Error(`${label}: hero layout did not settle within 12s`);
    prev = shot;
    await page.waitForTimeout(300);
  }
}

function snapshot(page: Page): Promise<Shot> {
  return page.evaluate(() => {
    const r = (b: DOMRect, t = "") => ({ x: b.x, y: b.y, w: b.width, h: b.height, t });
    const canvas = document.querySelector(".stage canvas");
    const hero = document.querySelector("[data-chapter]");
    const lines: { x: number; y: number; w: number; h: number; t: string }[] = [];
    if (hero) {
      const walker = document.createTreeWalker(hero, NodeFilter.SHOW_TEXT);
      for (let n = walker.nextNode(); n; n = walker.nextNode()) {
        const text = (n.textContent ?? "").trim();
        if (!text) continue;
        const el = n.parentElement;
        if (el && getComputedStyle(el).visibility === "hidden") continue;
        const range = document.createRange();
        range.selectNodeContents(n);
        for (const b of range.getClientRects()) if (b.width > 1 && b.height > 1) lines.push(r(b, text.slice(0, 24)));
      }
      for (const el of hero.querySelectorAll("a, button")) {
        const b = el.getBoundingClientRect();
        if (b.width > 1 && b.height > 1) lines.push(r(b, `[${el.tagName.toLowerCase()}] ${(el.textContent ?? "").trim()}`.slice(0, 24)));
      }
    }
    return {
      canvas: canvas ? r(canvas.getBoundingClientRect()) : null,
      scene: hero?.getAttribute("data-scene") ?? null,
      lines,
    };
  });
}

function guard(page: Page): string[] {
  const errors: string[] = [];
  page.on("pageerror", (err) => errors.push(err.message));
  return errors;
}

test.describe("hero copy clearance", () => {
  test.describe.configure({ timeout: 150_000 });

  test("wire hero units never cross /news copy", async ({ page }) => {
    const errors = guard(page);
    const violations: string[] = [];
    for (const [w, h] of VIEWPORTS) {
      const shot = await measure(page, "/news", w, h);
      violations.push(...violationsFor("news", w, wire, stateFor("wire", "hero"), shot));
    }
    expect(errors, "page errors").toEqual([]);
    expect(violations).toEqual([]);
  });

  test("paper hero units never cross article copy", async ({ page }) => {
    const errors = guard(page);
    const violations: string[] = [];
    for (const [w, h] of VIEWPORTS) {
      const shot = await measure(page, "/news/e2e-lead-story", w, h);
      expect(shot.scene, "hero data-scene").toBeTruthy();
      violations.push(...violationsFor("article", w, paper, stateFor("paper", shot.scene ?? ""), shot));
    }
    expect(errors, "page errors").toEqual([]);
    expect(violations).toEqual([]);
  });

  test("paper hero units never cross a worst-wrap article title", async ({ page }) => {
    const errors = guard(page);
    const violations: string[] = [];
    for (const [w, h] of VIEWPORTS) {
      const shot = await measure(page, "/news/e2e-lead-story", w, h, WORST_TITLE);
      expect(shot.scene, "hero data-scene").toBeTruthy();
      violations.push(...violationsFor("article-worst-title", w, paper, stateFor("paper", shot.scene ?? ""), shot));
    }
    expect(errors, "page errors").toEqual([]);
    expect(violations).toEqual([]);
  });
});
