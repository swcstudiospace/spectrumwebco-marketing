import { animate, createAnimatable, scrambleText, spring, utils, type AnimatableObject } from "animejs";
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  CircleGeometry,
  Color,
  DoubleSide,
  Mesh,
  MeshBasicMaterial,
  Plane,
  Points,
  PointsMaterial,
  Raycaster,
  RingGeometry,
  Vector2,
  Vector3,
  type Object3D,
} from "three";
import { ink } from "@/lib/engine/palette";
import type { Viewport } from "@/lib/engine/viewport";
import type { Rig, UnitOffset } from "@/lib/rigs/kit";
import type { Unit } from "@/lib/rigs/types";
import { qs } from "@/lib/motion/dom";

const BLOCK = "a, button, input, select, textarea, label, .chapter__inner, .site-header, .hud";
const REACH = 1.6;
const LOCK = 90;
const RINGS = 6;

export type Live = {
  offsets: UnitOffset[];
  frame: () => void;
  busy: () => boolean;
  dispose: () => void;
};

type Push = { x: number; y: number; z: number; s: number };

const fmt = (v: number) => `${v < 0 ? "−" : "+"}${Math.abs(v).toFixed(2)}`;

function glow(opacity = 0) {
  return new MeshBasicMaterial({ color: ink.neon, transparent: true, opacity, side: DoubleSide, depthWrite: false });
}

export function setupLive(
  stage: HTMLElement,
  vp: Viewport,
  rig: Rig,
  instances: Unit[],
  labels: HTMLElement[],
  anchors: (Object3D | null)[],
  telemetry: HTMLElement | null,
): Live {
  const hover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const swarm = rig.swarm;
  const floorRadius = (rig.shadow.geometry as CircleGeometry).parameters?.radius ?? 4;

  const push: Push[] = instances.map(() => ({ x: 0, y: 0, z: 0, s: 0 }));
  const wanted: Push[] = instances.map(() => ({ x: 0, y: 0, z: 0, s: 0 }));
  const hop = instances.map(() => ({ y: 0, r: 0 }));
  const offsets: UnitOffset[] = instances.map(() => ({ x: 0, y: 0, z: 0, s: 0, r: 0 }));
  const springs: AnimatableObject[] = push.map((p) =>
    createAnimatable(p, { x: 0, y: 0, z: 0, s: 0, ease: spring({ bounce: 0.5, duration: 620 }) }),
  );

  const aim = { rx: 0, ry: 0 };
  const sway = { ry: 0 };
  const aimer = createAnimatable(aim, { rx: 1600, ry: 1600, ease: "out(3)" });
  const swaying = animate(sway, { ry: [-5, 5], duration: 7000, ease: "inOut(2)", loop: true, alternate: true });

  const reticle = qs(stage, "[data-reticle]");
  const coords = qs(stage, "[data-reticle-coords]");
  const lockText = qs(stage, "[data-reticle-lock]");
  const mover = reticle ? createAnimatable(reticle, { x: 220, y: 220, ease: "out(4)" }) : null;
  if (reticle) utils.set(reticle, { x: vp.width() / 2, y: vp.height() / 2 });
  if (hover) stage.classList.add("is-live");

  const geometries: BufferGeometry[] = [];
  const materials: (MeshBasicMaterial | PointsMaterial)[] = [];
  const meshes: (Mesh | Points)[] = [];
  const make = (geometry: BufferGeometry, flat: boolean) => {
    const material = glow();
    const mesh = new Mesh(geometry, material);
    if (flat) mesh.rotation.x = -Math.PI / 2;
    mesh.visible = false;
    rig.root.add(mesh);
    materials.push(material);
    meshes.push(mesh);
    return { mesh, material };
  };
  const ringGeometry = new RingGeometry(0.965, 1, 112);
  const discGeometry = new CircleGeometry(1, 48);
  geometries.push(ringGeometry, discGeometry);
  const rings = Array.from({ length: RINGS }, () => make(ringGeometry, true));
  const discs = Array.from({ length: 2 }, () => make(discGeometry, true));
  let ringTurn = 0;
  let fxTurn = 0;

  // Pooled fireworks bursts: one THREE.Points per burst sharing a single
  // PointsMaterial program, preallocated buffers, integrated in frame() —
  // no timers, no new loops, zero per-frame allocation.
  // Sized at 8 so two full rapid pings (4 slots each: fountain + trail + 2
  // shells, each living BURST_LIFE 2.3s) overlap with zero steals; a third
  // ping inside the window falls back to round-robin steal-oldest.
  // The reduce path renders a single still frame and never calls setupLive
  // (see spine.ts), so gate the trigger: reduced motion degrades to rings/disc.
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const BURSTS = 8;
  const SPARKS = 240;
  const BURST_LIFE = 2.3;
  const BURST_DAMP = 1.2;
  const BURST_GRAVITY = 2.8;
  const SHELL_DELAY = 220;
  const SHELL_STAGGER = 130;
  const SHELL_LIFT = 0.8;
  const TRAIL_DELAY = 70;
  const SHELL_APEX = 7.5;
  let alive = true;
  const timers = new Set<number>();
  const sparkViolet = new Color(ink.violet);
  const sparkGlow = new Color(ink.glow);
  const sparkNeon = new Color(ink.neon);
  const sparkPaper = new Color(ink.paper);
  const sparkMix = new Color();
  type Burst = {
    points: Points;
    material: PointsMaterial;
    positions: Float32Array;
    velocities: Float32Array;
    colors: Float32Array;
    attr: BufferAttribute;
    colorAttr: BufferAttribute;
    age: number;
    active: boolean;
  };
  const bursts: Burst[] = Array.from({ length: BURSTS }, () => {
    const positions = new Float32Array(SPARKS * 3);
    const velocities = new Float32Array(SPARKS * 3);
    const colors = new Float32Array(SPARKS * 3);
    for (let i = 0; i < SPARKS; i++) {
      const t = Math.random();
      if (t < 0.3) sparkMix.copy(sparkViolet).lerp(sparkGlow, t / 0.3);
      else if (t < 0.7) sparkMix.copy(sparkGlow).lerp(sparkNeon, (t - 0.3) / 0.4);
      else sparkMix.copy(sparkNeon).lerp(sparkPaper, (t - 0.7) / 0.3);
      colors[i * 3] = sparkMix.r;
      colors[i * 3 + 1] = sparkMix.g;
      colors[i * 3 + 2] = sparkMix.b;
    }
    const geometry = new BufferGeometry();
    const attr = new BufferAttribute(positions, 3);
    const colorAttr = new BufferAttribute(colors, 3);
    geometry.setAttribute("position", attr);
    geometry.setAttribute("color", colorAttr);
    const material = new PointsMaterial({
      size: 0.095,
      vertexColors: true,
      transparent: true,
      opacity: 0,
      blending: AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true,
    });
    const points = new Points(geometry, material);
    points.visible = false;
    points.frustumCulled = false;
    rig.root.add(points);
    geometries.push(geometry);
    materials.push(material);
    meshes.push(points);
    return { points, material, positions, velocities, colors, attr, colorAttr, age: BURST_LIFE, active: false };
  });
  let burstTurn = 0;
  let lastFx = 0;

  const palette = [sparkViolet, sparkGlow, sparkNeon, sparkPaper];
  let tintTurn = 0;

  // Rewrite the burst's existing color buffer (no new buffers) so each
  // shell blooms in a different hue pair. Fountains/trails repaint the
  // base gradient so reused slots never show stale shell hues.
  const tintBurst = (b: Burst) => {
    const s0 = tintTurn++ % palette.length;
    const c = b.colors;
    for (let i = 0; i < SPARKS; i++) {
      const t = Math.random();
      if (t < 0.5) sparkMix.copy(palette[s0]).lerp(palette[(s0 + 1) % palette.length], t * 2);
      else sparkMix.copy(palette[(s0 + 2) % palette.length]).lerp(palette[(s0 + 3) % palette.length], (t - 0.5) * 2);
      c[i * 3] = sparkMix.r;
      c[i * 3 + 1] = sparkMix.g;
      c[i * 3 + 2] = sparkMix.b;
    }
    b.colorAttr.needsUpdate = true;
  };

  const paintBase = (b: Burst) => {
    const c = b.colors;
    for (let i = 0; i < SPARKS; i++) {
      const t = Math.random();
      if (t < 0.3) sparkMix.copy(sparkViolet).lerp(sparkGlow, t / 0.3);
      else if (t < 0.7) sparkMix.copy(sparkGlow).lerp(sparkNeon, (t - 0.3) / 0.4);
      else sparkMix.copy(sparkNeon).lerp(sparkPaper, (t - 0.7) / 0.3);
      c[i * 3] = sparkMix.r;
      c[i * 3 + 1] = sparkMix.g;
      c[i * 3 + 2] = sparkMix.b;
    }
    b.colorAttr.needsUpdate = true;
  };

  type BurstKind = "fountain" | "trail" | "shell";

  const fireBurst = (cx: number, cy: number, cz: number, kind: BurstKind) => {
    const b = bursts[burstTurn++ % BURSTS];
    const shell = kind === "shell";
    const trail = kind === "trail";
    const pos = b.positions;
    const vel = b.velocities;
    for (let i = 0; i < SPARKS; i++) {
      const j = i * 3;
      pos[j] = 0;
      pos[j + 1] = 0;
      pos[j + 2] = 0;
      let dx = Math.random() * 2 - 1;
      let dy = Math.random() * 2 - 1;
      let dz = Math.random() * 2 - 1;
      if (trail) {
        dx *= 0.12;
        dz *= 0.12;
        dy = Math.abs(dy) * 0.5 + 1;
      } else if (!shell) {
        dx *= 0.22;
        dz *= 0.22;
        dy = Math.abs(dy);
      }
      const len = Math.hypot(dx, dy, dz) || 1;
      dx /= len;
      dy /= len;
      dz /= len;
      let speed: number;
      if (shell) {
        const band = Math.random();
        speed = band < 0.55 ? floorRadius * (1.8 + Math.random() * 1.6) : floorRadius * (0.5 + Math.random() * 0.8);
      } else if (trail) {
        speed = floorRadius * (3.4 + Math.random() * 1.4);
      } else {
        speed = floorRadius * (3.0 + Math.random() * 1.8);
      }
      if (shell) dy += 0.15;
      else dy += trail ? 1.4 : 1.2;
      vel[j] = dx * speed;
      vel[j + 1] = dy * speed;
      vel[j + 2] = dz * speed;
    }
    if (shell) tintBurst(b);
    else paintBase(b);
    b.attr.needsUpdate = true;
    b.points.position.set(cx, cy, cz);
    b.age = 0;
    b.active = true;
    b.points.visible = true;
    animate(b.material, {
      opacity: [0.95, 0],
      duration: BURST_LIFE * 1000,
      ease: "out(2)",
      onComplete: () => {
        b.active = false;
        b.points.visible = false;
      },
    });
  };

  const stepBursts = () => {
    if (bursts.every((b) => !b.active)) {
      lastFx = 0;
      return;
    }
    const now = performance.now();
    const dt = lastFx ? Math.min(0.05, (now - lastFx) / 1000) : 0.016;
    lastFx = now;
    const damp = Math.exp(-BURST_DAMP * dt);
    const fall = BURST_GRAVITY * dt;
    for (const b of bursts) {
      if (!b.active) continue;
      b.age += dt;
      if (b.age >= BURST_LIFE) {
        b.active = false;
        b.points.visible = false;
        continue;
      }
      const p = b.positions;
      const v = b.velocities;
      for (let i = 0; i < SPARKS; i++) {
        const j = i * 3;
        const vx = v[j] * damp;
        let vy = v[j + 1] * damp - fall;
        const vz = v[j + 2] * damp;
        v[j] = vx;
        v[j + 1] = vy;
        v[j + 2] = vz;
        p[j] += vx * dt;
        let y = p[j + 1] + vy * dt;
        if (y < -0.08) {
          y = -0.08;
          vy = 0;
          v[j + 1] = 0;
        }
        p[j + 1] = y;
        p[j + 2] += vz * dt;
      }
      b.attr.needsUpdate = true;
    }
  };

  const raycaster = new Raycaster();
  const ndc = new Vector2();
  const floor = new Plane(new Vector3(0, 1, 0), 0);
  const hit = new Vector3();
  const point = new Vector3();
  const near = new Vector3();

  let px = 0;
  let py = 0;
  let inside = false;
  let dirty = false;
  let locked = -1;
  let tick = 0;
  let busyUntil = 0;
  let rx = 0;
  let ry = 0;
  let lastX = -1;
  let lastY = -1;

  const aimRay = (x: number, y: number) => {
    ndc.set((x / vp.width()) * 2 - 1, -(y / vp.height()) * 2 + 1);
    raycaster.setFromCamera(ndc, vp.camera);
    return raycaster.ray;
  };

  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const r = vp.canvas.getBoundingClientRect();
    px = e.clientX - r.left;
    py = e.clientY - r.top;
    const target = e.target instanceof Element ? e.target : null;
    inside = px >= 0 && py >= 0 && px <= r.width && py <= r.height && !target?.closest(BLOCK);
    dirty = true;
  };

  const onLeave = () => {
    inside = false;
    dirty = true;
  };

  const ping = (cx: number, cz: number) => {
    const now = performance.now();
    busyUntil = now + 1900;
    const reach = floorRadius * 1.25;

    for (let k = 0; k < 2; k++) {
      const { mesh, material } = rings[ringTurn++ % RINGS];
      mesh.visible = true;
      mesh.position.set(cx, 0.03 + k * 0.01, cz);
      animate(mesh.scale, { x: [0.15, reach], y: [0.15, reach], duration: 1300 + k * 300, delay: k * 170, ease: "out(3)" });
      animate(material, {
        opacity: [0.95, 0],
        duration: 1300 + k * 300,
        delay: k * 170,
        ease: "out(2)",
        onComplete: () => {
          mesh.visible = false;
        },
      });
    }

    const disc = discs[fxTurn++ % 2];
    disc.mesh.visible = true;
    disc.mesh.position.set(cx, 0.02, cz);
    animate(disc.mesh.scale, { x: [0.2, 1.1], y: [0.2, 1.1], duration: 700, ease: "out(3)" });
    animate(disc.material, { opacity: [0.5, 0], duration: 700, ease: "out(2)", onComplete: () => (disc.mesh.visible = false) });

    // Snappy launch: tight ground fountain now, a fast ascending trail
    // right behind it, then two staggered multi-hue shells overhead so
    // sparks arc down over the rig like real fireworks.
    if (!reduceMotion) {
      fireBurst(cx, 0.1, cz, "fountain");
      const later = (delay: number, fn: () => void) => {
        const id = window.setTimeout(() => {
          timers.delete(id);
          if (alive) fn();
        }, delay);
        timers.add(id);
      };
      later(TRAIL_DELAY, () => fireBurst(cx, 0.1, cz, "trail"));
      later(SHELL_DELAY, () => fireBurst(cx, SHELL_APEX, cz, "shell"));
      later(SHELL_DELAY + SHELL_STAGGER, () => fireBurst(cx + 0.6, SHELL_APEX + SHELL_LIFT, cz - 0.4, "shell"));
    }

    const dist = instances.map((u) => Math.hypot(u.x - cx, u.z - cz));
    animate(hop, {
      y: [
        { to: (_?: unknown, n = 0) => 0.4 + 0.55 * Math.max(0, 1 - dist[n] / reach), duration: 230, ease: "out(3)" },
        { to: 0, duration: 1000, ease: "outBounce" },
      ],
      r: { to: "+=180", duration: 1200, ease: "out(3)" },
      delay: (_?: unknown, n = 0) => dist[n] * 150,
    });

    const crystal = rig.materials.crystal;
    const glowBase = crystal.emissiveIntensity;
    animate(crystal, { emissiveIntensity: [glowBase + 2.6, glowBase], duration: 1600, ease: "out(3)" });
    if (rig.light) {
      const lightBase = rig.light.intensity;
      animate(rig.light, { intensity: [lightBase + 16, lightBase], duration: 1600, ease: "out(3)" });
    }

    if (telemetry) {
      animate(telemetry, {
        innerHTML: scrambleText({ text: `ping · x ${fmt(cx)} z ${fmt(cz)} · ${instances.length} units ok`, chars: "uppercase", cursor: true }),
        duration: 620,
      });
    }
  };

  const onClick = (e: MouseEvent) => {
    const target = e.target instanceof Element ? e.target : null;
    if (target?.closest(BLOCK)) return;
    const r = vp.canvas.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    let cx = 0;
    let cz = 0;
    if (x >= 0 && y >= 0 && x <= r.width && y <= r.height && aimRay(x, y).intersectPlane(floor, hit)) {
      const len = Math.hypot(hit.x, hit.z);
      const k = len > floorRadius ? floorRadius / len : 1;
      cx = hit.x * k;
      cz = hit.z * k;
    }
    ping(cx, cz);
  };

  const release = () => {
    for (let n = 0; n < push.length; n++) {
      const w = wanted[n];
      if (w.x || w.y || w.z || w.s) {
        springs[n].x(0).y(0).z(0).s(0);
        w.x = w.y = w.z = w.s = 0;
      }
    }
  };

  const sense = () => {
    const ray = aimRay(px, py);
    for (let n = 0; n < instances.length; n++) {
      const u = instances[n];
      point.set(u.x, u.y, u.z);
      if (swarm) point.applyMatrix4(swarm.matrixWorld);
      const d = ray.distanceToPoint(point);
      const w = wanted[n];
      let tx = 0;
      let ty = 0;
      let tz = 0;
      let ts = 0;
      if (d < REACH && (u.scale ?? 1) > 0.05) {
        ray.closestPointToPoint(point, near);
        point.sub(near);
        const len = point.length() || 1;
        const f = 1 - d / REACH;
        const k = (f * f * 1.25) / len;
        tx = point.x * k;
        ty = point.y * k * 0.6 + f * 0.55;
        tz = point.z * k;
        ts = f * 0.5;
      }
      if (Math.abs(tx - w.x) + Math.abs(ty - w.y) + Math.abs(tz - w.z) + Math.abs(ts - w.s) > 0.03) {
        springs[n].x(tx).y(ty).z(tz).s(ts);
        w.x = tx;
        w.y = ty;
        w.z = tz;
        w.s = ts;
      }
    }
    return ray;
  };

  const heights = new Map<number, number>();
  const heightOf = (n: number) => {
    let h = heights.get(n);
    if (h === undefined) {
      h = labels[n].offsetHeight;
      heights.set(n, h);
    }
    return h;
  };
  const forget = () => heights.clear();

  const track = () => {
    if (!reticle || !mover) return;
    reticle.classList.toggle("is-on", inside);
    if (!inside) {
      if (locked !== -1) {
        labels[locked].classList.remove("is-target");
        locked = -1;
        reticle.classList.remove("is-locked");
      }
      return;
    }
    let lock = -1;
    let best = LOCK * LOCK;
    let lx = px;
    let ly = py;
    for (let n = 0; n < anchors.length; n++) {
      const anchor = anchors[n];
      if (!anchor || Number(labels[n].style.opacity || 0) < 0.5) continue;
      const p = vp.project(anchor);
      if (!p.front) continue;
      const cy = p.y - 10 - heightOf(n) / 2;
      const d = Math.min((p.x - px) ** 2 + (p.y - py) ** 2, (p.x - px) ** 2 + (cy - py) ** 2);
      if (d < best) {
        best = d;
        lock = n;
        lx = p.x;
        ly = cy;
      }
    }
    if (Math.abs(lx - lastX) > 0.5 || Math.abs(ly - lastY) > 0.5) {
      mover.x(lx).y(ly);
      lastX = lx;
      lastY = ly;
    }
    if (lock !== locked) {
      if (locked >= 0) labels[locked].classList.remove("is-target");
      locked = lock;
      reticle.classList.toggle("is-locked", lock >= 0);
      if (lock >= 0) {
        const label = labels[lock];
        label.classList.add("is-target");
        reticle.style.setProperty("--fw", `${label.offsetWidth + 22}px`);
        reticle.style.setProperty("--fh", `${label.offsetHeight + 18}px`);
        if (lockText) {
          animate(lockText, {
            innerHTML: scrambleText({ text: `lock · ${label.dataset.text ?? label.textContent ?? ""}`, chars: "uppercase" }),
            duration: 420,
          });
        }
      }
    }
  };

  const frame = () => {
    tick++;
    stepBursts();
    if (hover && (inside || dirty)) {
      dirty = false;
      if (inside) {
        const ray = sense();
        track();
        if (coords && locked < 0 && tick % 4 === 0 && ray.intersectPlane(floor, hit)) {
          coords.textContent = `x ${fmt(hit.x)} · z ${fmt(hit.z)}`;
        }
      } else {
        release();
        track();
      }
      const nx = inside ? (px / vp.width()) * 2 - 1 : 0;
      const ny = inside ? (py / vp.height()) * 2 - 1 : 0;
      if (Math.abs(nx * 7 - ry) > 0.05 || Math.abs(ny * 3 - rx) > 0.05) {
        ry = nx * 7;
        rx = ny * 3;
        aimer.rx(rx).ry(ry);
      }
    }
    for (let n = 0; n < offsets.length; n++) {
      const o = offsets[n];
      o.x = push[n].x;
      o.y = push[n].y + hop[n].y;
      o.z = push[n].z;
      o.s = push[n].s;
      o.r = hop[n].r;
    }
    vp.drift.rotation.y = utils.degToRad(sway.ry + aim.ry);
    vp.drift.rotation.x = utils.degToRad(aim.rx);
  };

  // Touch devices never see the hover reticle hint, so announce the tap
  // interaction with one welcome burst once the engine is live.
  const welcome = !hover && !reduceMotion ? window.setTimeout(() => ping(0, 0), 1400) : 0;

  window.addEventListener("pointermove", onMove, { passive: true });
  window.addEventListener("resize", forget);
  document.documentElement.addEventListener("pointerleave", onLeave);
  stage.addEventListener("click", onClick);

  return {
    offsets,
    frame,
    busy: () => performance.now() < busyUntil,
    dispose: () => {
      alive = false;
      timers.forEach((id) => window.clearTimeout(id));
      timers.clear();
      if (welcome) window.clearTimeout(welcome);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("resize", forget);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      stage.removeEventListener("click", onClick);
      stage.classList.remove("is-live");
      reticle?.classList.remove("is-on", "is-locked");
      labels.forEach((l) => l.classList.remove("is-target"));
      swaying.pause();
      aimer.revert();
      mover?.revert();
      springs.forEach((s) => s.revert());
      meshes.forEach((m) => rig.root.remove(m));
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      vp.drift.rotation.set(0, 0, 0);
    },
  };
}
