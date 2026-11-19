import { animate, createAnimatable, scrambleText, spring, utils, type AnimatableObject } from "animejs";
import {
  BufferGeometry,
  CircleGeometry,
  Color,
  DoubleSide,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  Object3D,
  Plane,
  Raycaster,
  RingGeometry,
  Vector2,
  Vector3,
} from "three";
import { ink } from "@/lib/engine/palette";
import { must } from "@/lib/must";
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
  labelCenters: { x: number; y: number }[],
  telemetry: HTMLElement | null,
): Live {
  const hover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const swarm = rig.swarm;
  const floorRadius = (rig.shadow.geometry as CircleGeometry).parameters?.radius ?? 4;

  const push: Push[] = instances.map(() => ({ x: 0, y: 0, z: 0, s: 0 }));
  const wanted: Push[] = instances.map(() => ({ x: 0, y: 0, z: 0, s: 0 }));
  const kick = instances.map(() => ({ x: 0, z: 0, r: 0, s: 0 }));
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
  const materials: MeshBasicMaterial[] = [];
  const meshes: Mesh[] = [];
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

  // Click feedback is cube-local: the units near the click glow, swell and
  // settle (see ping()), vibrate on x/z and spin a quarter turn. Crystals
  // and the rest of the rig are left alone. The reduce path renders a
  // single still frame and never calls setupLive (see spine.ts).
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Click glow is a quick genie-style pulse, not a lasting selection: the
  // units flash lighter purple through per-instance colors on the shared
  // unit material (white is neutral, so untouched cubes render exactly as
  // before), then fall back to normal.
  const unitGlowColor = new Color(ink.crystal);
  const unitClearColor = new Color(0xffffff);
  const glowTmp = new Color();
  const flashFrom = new Float32Array(instances.length);
  const flashAmp = new Float32Array(instances.length);
  const flashStart = new Float64Array(instances.length).fill(-1e9);
  const shown = new Float32Array(instances.length);
  let flashUntil = 0;
  let flashLive = false;
  if (swarm) {
    for (let n = 0; n < instances.length; n++) swarm.setColorAt(n, unitClearColor);
    if (swarm.instanceColor) swarm.instanceColor.needsUpdate = true;
    // Instance colors only tint the diffuse surface, which reads as a
    // darkening — not a glow, especially in dark scenes. Lift the flash
    // with real emissive instead: white adds nothing, anything else adds
    // lighter-purple emissive.
    rig.materials.unit.onBeforeCompile = (shader) => {
      shader.uniforms.uSelectGlow = { value: new Color(ink.crystal) };
      shader.fragmentShader = `uniform vec3 uSelectGlow;\n${shader.fragmentShader.replace(
        "#include <emissivemap_fragment>",
        `#include <emissivemap_fragment>
#ifdef USE_INSTANCING_COLOR
  totalEmissiveRadiance += uSelectGlow * ((1.0 - dot(vColor, vec3(0.3333))) * 6.0);
#endif`,
      )}`;
    };
    rig.materials.unit.needsUpdate = true;
  }

  const raycaster = new Raycaster();
  const ndc = new Vector2();
  const floor = new Plane(new Vector3(0, 1, 0), -rig.surface);
  const hit = new Vector3();
  const point = new Vector3();
  const pickMatrix = new Matrix4();
  const pickProbe = new Object3D();
  const near = new Vector3();
  const rootPoint = new Vector3();
  const swarmPoint = new Vector3();
  const centre = new Vector3();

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

  const FLASH_RISE = 170;
  const FLASH_FALL = 900;
  const WAVE_MS = 65;
  const SWELL = 0.5;
  const smooth = (x: number) => x * x * (3 - 2 * x);
  const flashAt = (n: number, now: number) => {
    const from = must(flashFrom[n], "flash from");
    const amp = must(flashAmp[n], "flash amp");
    const t = now - must(flashStart[n], "flash start");
    if (t < 0) return from;
    if (t < FLASH_RISE) return from + (amp - from) * smooth(t / FLASH_RISE);
    const f = 1 - (t - FLASH_RISE) / FLASH_FALL;
    return f <= 0 ? 0 : amp * smooth(f);
  };

  const ping = (cx: number, cz: number) => {
    const now = performance.now();
    busyUntil = now + 1300;
    const reach = floorRadius * 1.25;
    // The centre is world space. Rings sit under rig.root; unit distances use the swarm's local frame.
    const rootAt = rig.root.worldToLocal(rootPoint.set(cx, 0, cz));
    const local = swarmPoint.set(cx, 0, cz);
    if (swarm) swarm.worldToLocal(local);

    for (let k = 0; k < 2; k++) {
      const { mesh, material } = must(rings[ringTurn++ % RINGS], "ring");
      mesh.visible = true;
      mesh.position.set(rootAt.x, rig.surface + 0.03 + k * 0.01, rootAt.z);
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

    const disc = must(discs[fxTurn++ % 2], "disc");
    disc.mesh.visible = true;
    disc.mesh.position.set(rootAt.x, rig.surface + 0.02, rootAt.z);
    animate(disc.mesh.scale, { x: [0.2, 1.1], y: [0.2, 1.1], duration: 700, ease: "out(3)" });
    animate(disc.material, { opacity: [0.5, 0], duration: 700, ease: "out(2)", onComplete: () => (disc.mesh.visible = false) });

    // Genie pulse: cubes near the click glow and swell fast, then shrink
    // back with a soft elastic settle, while every unit wobbles on x/z and
    // spins a quarter turn. Strength falls off with distance and glow and
    // swell share one outward wave, so the click feels local.
    const dist = instances.map((u) => Math.hypot(u.x - local.x, u.z - local.z));
    const prox = dist.map((d) => Math.max(0, 1 - d / reach));
    const shake = prox.map((p) => 0.3 + 0.7 * p);
    animate(kick, {
      x: [
        { to: (_?: unknown, n = 0) => 0.18 * must(shake[n], "shake"), duration: 55 },
        { to: (_?: unknown, n = 0) => -0.135 * must(shake[n], "shake"), duration: 55 },
        { to: (_?: unknown, n = 0) => 0.09 * must(shake[n], "shake"), duration: 55 },
        { to: (_?: unknown, n = 0) => -0.045 * must(shake[n], "shake"), duration: 55 },
        { to: 0, duration: 90, ease: "out(2)" },
      ],
      z: [
        { to: (_?: unknown, n = 0) => -0.15 * must(shake[n], "shake"), duration: 55 },
        { to: (_?: unknown, n = 0) => 0.12 * must(shake[n], "shake"), duration: 55 },
        { to: (_?: unknown, n = 0) => -0.075 * must(shake[n], "shake"), duration: 55 },
        { to: (_?: unknown, n = 0) => 0.0375 * must(shake[n], "shake"), duration: 55 },
        { to: 0, duration: 90, ease: "out(2)" },
      ],
      s: [
        { to: (_?: unknown, n = 0) => SWELL * must(shake[n], "shake"), duration: FLASH_RISE, ease: "outBack(2.2)" },
        { to: 0, duration: FLASH_FALL, ease: "outElastic(1, 0.7)" },
      ],
      r: { to: "+=90", duration: 650, ease: "out(3)" },
      delay: (_?: unknown, n = 0) => must(dist[n], "distance") * WAVE_MS,
    });
    for (const [n, unit] of instances.entries()) {
      if ((unit.scale ?? 1) <= 0.05) continue;
      const d = must(dist[n], "distance");
      flashFrom[n] = flashAt(n, now);
      flashAmp[n] = Math.max(must(flashFrom[n], "flash from"), 0.85 + 0.15 * must(prox[n], "proximity"));
      flashStart[n] = now + d * WAVE_MS;
    }
    flashUntil = now + FLASH_RISE + FLASH_FALL + reach * WAVE_MS + 60;

    if (telemetry) {
      animate(telemetry, {
        textContent: scrambleText({ text: `ping · x ${fmt(cx)} z ${fmt(cz)} · ${instances.length} units ok`, chars: "uppercase", cursor: true }),
        duration: 620,
      });
    }
  };

  const onClick = (e: MouseEvent) => {
    // A real tap makes the welcome hint pointless.
    if (welcome) window.clearTimeout(welcome);
    const target = e.target instanceof Element ? e.target : null;
    if (target?.closest(BLOCK)) return;
    const r = vp.canvas.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    const floorAt = rig.shadow.getWorldPosition(centre);
    let cx = floorAt.x;
    let cz = floorAt.z;
    let pick = -1;
    if (x >= 0 && y >= 0 && x <= r.width && y <= r.height) {
      const ray = aimRay(x, y);
      if (swarm) {
        const hits = raycaster.intersectObject(swarm, false);
        if (hits.length > 0) pick = must(hits[0], "pick hit").instanceId ?? -1;
      }
      if (ray.intersectPlane(floor, hit)) {
        // Clamp around the floor's world centre, which moves with the machine.
        const dx = hit.x - floorAt.x;
        const dz = hit.z - floorAt.z;
        const len = Math.hypot(dx, dz);
        const k = len > floorRadius ? floorRadius / len : 1;
        cx = floorAt.x + dx * k;
        cz = floorAt.z + dz * k;
      }
      if (pick < 0 && swarm) {
        // Comfortable touch slop, camera-distance independent.
        const TAP_SLOP_PX = 56;
        let best = -1;
        let bestD = Infinity;
        // project() needs an Object3D: reuse one probe parented to the
        // scene (identity transform) so its world position is exactly the
        // cube world position derived from the swarm matrices below.
        vp.scene.add(pickProbe);
        for (const [n, unit] of instances.entries()) {
          if ((unit.scale ?? 1) <= 0.05) continue;
          swarm.getMatrixAt(n, pickMatrix);
          pickProbe.position.setFromMatrixPosition(pickMatrix).applyMatrix4(swarm.matrixWorld);
          const p = vp.project(pickProbe);
          if (!p.front) continue;
          const d = Math.hypot(p.x - x, p.y - y);
          if (d < bestD) {
            bestD = d;
            best = n;
          }
        }
        vp.scene.remove(pickProbe);
        if (best >= 0 && bestD <= TAP_SLOP_PX) pick = best;
      }
    }
    if (swarm && pick >= 0 && pick < instances.length) {
      // Centre the wave on the picked cube's drawn world position, not on the floor point behind it, so the
      // tapped cube reacts first.
      swarm.getMatrixAt(pick, pickMatrix);
      pickProbe.position.setFromMatrixPosition(pickMatrix).applyMatrix4(swarm.matrixWorld);
      cx = pickProbe.position.x;
      cz = pickProbe.position.z;
    }
    ping(cx, cz);
  };

  const release = () => {
    for (let n = 0; n < push.length; n++) {
      const w = must(wanted[n], "wanted");
      if (w.x || w.y || w.z || w.s) {
        const spring = must(springs[n], "spring");
        must(spring.x, "spring x")(0);
        must(spring.y, "spring y")(0);
        must(spring.z, "spring z")(0);
        must(spring.s, "spring s")(0);
        w.x = w.y = w.z = w.s = 0;
      }
    }
  };

  const sense = () => {
    const ray = aimRay(px, py);
    for (let n = 0; n < instances.length; n++) {
      const u = must(instances[n], "unit");
      point.set(u.x, u.y, u.z);
      if (swarm) point.applyMatrix4(swarm.matrixWorld);
      const d = ray.distanceToPoint(point);
      const w = must(wanted[n], "wanted");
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
        const spring = must(springs[n], "spring");
        must(spring.x, "spring x")(tx);
        must(spring.y, "spring y")(ty);
        must(spring.z, "spring z")(tz);
        must(spring.s, "spring s")(ts);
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
      h = must(labels[n], "label").offsetHeight;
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
        must(labels[locked], "locked label").classList.remove("is-target");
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
      if (!anchor || Number(must(labels[n], "label").style.opacity || 0) < 0.5) continue;
      const p = vp.project(anchor);
      if (!p.front) continue;
      const center = labelCenters[n];
      const cx = Number.isFinite(center?.x) ? center.x : p.x;
      const cy = Number.isFinite(center?.y) ? center.y : p.y - 10 - heightOf(n) / 2;
      const d = Math.min((p.x - px) ** 2 + (p.y - py) ** 2, (cx - px) ** 2 + (cy - py) ** 2);
      if (d < best) {
        best = d;
        lock = n;
        lx = cx;
        ly = cy;
      }
    }
    if (Math.abs(lx - lastX) > 0.5 || Math.abs(ly - lastY) > 0.5) {
      must(mover.x, "mover x")(lx);
      must(mover.y, "mover y")(ly);
      lastX = lx;
      lastY = ly;
    }
    if (lock !== locked) {
      if (locked >= 0) must(labels[locked], "locked label").classList.remove("is-target");
      locked = lock;
      reticle.classList.toggle("is-locked", lock >= 0);
      if (lock >= 0) {
        const label = must(labels[lock], "label");
        label.classList.add("is-target");
        reticle.style.setProperty("--fw", `${label.offsetWidth + 22}px`);
        reticle.style.setProperty("--fh", `${label.offsetHeight + 18}px`);
        if (lockText) {
          animate(lockText, {
            textContent: scrambleText({ text: `lock · ${label.dataset.text ?? label.textContent ?? ""}`, chars: "uppercase" }),
            duration: 420,
          });
        }
      }
    }
  };

  let disposed = false;
  const frame = () => {
    if (disposed) return;
    tick++;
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
        must(aimer.rx, "aimer rx")(rx);
        must(aimer.ry, "aimer ry")(ry);
      }
    }
    for (let n = 0; n < offsets.length; n++) {
      const o = must(offsets[n], "offset");
      const p = must(push[n], "push");
      const k = must(kick[n], "kick");
      o.x = p.x + k.x;
      o.y = p.y;
      o.z = p.z + k.z;
      o.s = p.s + k.s;
      o.r = k.r;
    }
    const flashing = performance.now() < flashUntil;
    if ((flashing || flashLive) && swarm && swarm.instanceColor) {
      const now = performance.now();
      let changed = false;
      for (let n = 0; n < shown.length; n++) {
        const level = flashAt(n, now);
        const prev = must(shown[n], "shown level");
        if (Math.abs(level - prev) > 0.002 || (level === 0 && prev !== 0)) {
          shown[n] = level;
          swarm.setColorAt(n, glowTmp.copy(unitClearColor).lerp(unitGlowColor, Math.min(1, level)));
          changed = true;
        }
      }
      if (changed) swarm.instanceColor.needsUpdate = true;
      flashLive = flashing;
    }
    vp.drift.rotation.y = utils.degToRad(sway.ry + aim.ry);
    vp.drift.rotation.x = utils.degToRad(aim.rx);
  };

  // Touch devices never see the hover reticle hint, so announce the tap
  // interaction with one welcome ping once the engine is live.
  const welcome = !hover && !reduceMotion
    ? window.setTimeout(() => {
        const at = rig.shadow.getWorldPosition(centre);
        ping(at.x, at.z);
      }, 1400)
    : 0;

  window.addEventListener("pointermove", onMove, { passive: true });
  window.addEventListener("resize", forget);
  document.documentElement.addEventListener("pointerleave", onLeave);
  stage.addEventListener("click", onClick);

  return {
    offsets,
    frame,
    busy: () => performance.now() < busyUntil,
    dispose: () => {
      disposed = true;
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
