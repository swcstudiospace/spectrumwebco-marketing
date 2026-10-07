import { animate, createAnimatable, scrambleText, spring, utils, type AnimatableObject } from "animejs";
import {
  BufferGeometry,
  CircleGeometry,
  Color,
  CanvasTexture,
  DoubleSide,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  Object3D,
  Plane,
  Raycaster,
  RingGeometry,
  Sprite,
  SpriteMaterial,
  Vector2,
  Vector3,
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

  // Click feedback is cube-local: the units near the click light up (see
  // the crystal/unit/light flash in ping()), vibrate on x/z and spin a
  // quarter turn. No particle systems — one code path, identical on every
  // page. The reduce path renders a single still frame and never calls
  // setupLive (see spine.ts).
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

  // Crystals (the beacon and gems on every rig) glow on click without
  // changing size: the crystal material's emissive surges and a soft
  // halo sprite blooms around each crystal and fades back.
  const haloTexture = (() => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 128;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
      g.addColorStop(0, "rgba(255,255,255,1)");
      g.addColorStop(0.25, "rgba(255,255,255,0.7)");
      g.addColorStop(0.6, "rgba(255,255,255,0.22)");
      g.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 128, 128);
    }
    return new CanvasTexture(canvas);
  })();
  const haloMaterial = new SpriteMaterial({ map: haloTexture, color: ink.glow, transparent: true, opacity: 0, depthTest: false, depthWrite: false });
  const halos: Sprite[] = [];
  rig.root.traverse((o) => {
    const mesh = o as Mesh;
    if (mesh.isMesh && mesh.material === rig.materials.crystal && mesh.geometry.type === "OctahedronGeometry" && mesh.parent) {
      const radius = (mesh.geometry as { parameters?: { radius?: number } }).parameters?.radius ?? 0.3;
      const halo = new Sprite(haloMaterial);
      halo.position.copy(mesh.position);
      halo.scale.setScalar(radius * Math.max(mesh.scale.x, mesh.scale.y, mesh.scale.z) * 2.7);
      halo.renderOrder = 10;
      mesh.parent.add(halo);
      halos.push(halo);
    }
  });

  const raycaster = new Raycaster();
  const ndc = new Vector2();
  const floor = new Plane(new Vector3(0, 1, 0), 0);
  const hit = new Vector3();
  const point = new Vector3();
  const pickMatrix = new Matrix4();
  const pickProbe = new Object3D();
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

  const FLASH_RISE = 170;
  const FLASH_FALL = 900;
  const smooth = (x: number) => x * x * (3 - 2 * x);
  const flashAt = (n: number, now: number) => {
    const t = now - flashStart[n];
    if (t < 0) return flashFrom[n];
    if (t < FLASH_RISE) return flashFrom[n] + (flashAmp[n] - flashFrom[n]) * smooth(t / FLASH_RISE);
    const f = 1 - (t - FLASH_RISE) / FLASH_FALL;
    return f <= 0 ? 0 : flashAmp[n] * smooth(f);
  };

  const ping = (cx: number, cz: number) => {
    const now = performance.now();
    busyUntil = now + 1300;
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

    // Cubes near the click wobble on x/z with a decaying shake at 1.5x
    // amplitude, then settle, while every unit spins one quarter turn.
    // Shake strength falls off with distance and the reaction wave
    // travels outward from the click point at ~0.85x speed, so the click
    // feels local.
    const dist = instances.map((u) => Math.hypot(u.x - cx, u.z - cz));
    const prox = dist.map((d) => Math.max(0, 1 - d / reach));
    const shake = prox.map((p) => 0.3 + 0.7 * p);
    animate(kick, {
      x: [
        { to: (_?: unknown, n = 0) => 0.18 * shake[n], duration: 55 },
        { to: (_?: unknown, n = 0) => -0.135 * shake[n], duration: 55 },
        { to: (_?: unknown, n = 0) => 0.09 * shake[n], duration: 55 },
        { to: (_?: unknown, n = 0) => -0.045 * shake[n], duration: 55 },
        { to: 0, duration: 90, ease: "out(2)" },
      ],
      z: [
        { to: (_?: unknown, n = 0) => -0.15 * shake[n], duration: 55 },
        { to: (_?: unknown, n = 0) => 0.12 * shake[n], duration: 55 },
        { to: (_?: unknown, n = 0) => -0.075 * shake[n], duration: 55 },
        { to: (_?: unknown, n = 0) => 0.0375 * shake[n], duration: 55 },
        { to: 0, duration: 90, ease: "out(2)" },
      ],
      s: [
        { to: (_?: unknown, n = 0) => 0.62 * shake[n], duration: FLASH_RISE, ease: "outBack(2.2)" },
        { to: 0, duration: FLASH_FALL, ease: "outElastic(1, 0.7)" },
      ],
      r: { to: "+=90", duration: 650, ease: "out(3)" },
      delay: (_?: unknown, n = 0) => dist[n] * 70,
    });
    for (let n = 0; n < instances.length; n++) {
      if ((instances[n].scale ?? 1) <= 0.05) continue;
      flashFrom[n] = flashAt(n, now);
      flashAmp[n] = Math.max(flashFrom[n], 0.85 + 0.15 * prox[n]);
      flashStart[n] = now + dist[n] * 60;
    }
    flashUntil = now + FLASH_RISE + FLASH_FALL + reach * 60 + 60;

    const crystal = rig.materials.crystal;
    const glowBase = crystal.emissiveIntensity;
    animate(crystal, {
      emissiveIntensity: [
        { to: glowBase + 6, duration: FLASH_RISE, ease: "out(2)" },
        { to: glowBase, duration: FLASH_FALL, ease: "inOut(2)" },
      ],
    });
    if (halos.length) {
      animate(haloMaterial, {
        opacity: [
          { to: 0.8, duration: FLASH_RISE, ease: "out(2)" },
          { to: 0, duration: FLASH_FALL + 300, ease: "inOut(2)" },
        ],
      });
    }
    if (rig.light) {
      const lightBase = rig.light.intensity;
      animate(rig.light, {
        intensity: [
          { to: lightBase + 18, duration: FLASH_RISE, ease: "out(2)" },
          { to: lightBase, duration: FLASH_FALL, ease: "inOut(2)" },
        ],
      });
    }

    if (telemetry) {
      animate(telemetry, {
        innerHTML: scrambleText({ text: `ping · x ${fmt(cx)} z ${fmt(cz)} · ${instances.length} units ok`, chars: "uppercase", cursor: true }),
        duration: 620,
      });
    }
  };

  const onClick = (e: MouseEvent) => {
    // A real tap makes the welcome hint pointless — and must win over
    // it, so a cube tapped before the timeout keeps its glow.
    if (welcome) window.clearTimeout(welcome);
    const target = e.target instanceof Element ? e.target : null;
    if (target?.closest(BLOCK)) return;
    const r = vp.canvas.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    let cx = 0;
    let cz = 0;
    let pick = -1;
    if (x >= 0 && y >= 0 && x <= r.width && y <= r.height) {
      const ray = aimRay(x, y);
      if (swarm) {
        const hits = raycaster.intersectObject(swarm, false);
        if (hits.length > 0) pick = hits[0].instanceId ?? -1;
      }
      if (ray.intersectPlane(floor, hit)) {
        const len = Math.hypot(hit.x, hit.z);
        const k = len > floorRadius ? floorRadius / len : 1;
        cx = hit.x * k;
        cz = hit.z * k;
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
        for (let n = 0; n < instances.length; n++) {
          if ((instances[n].scale ?? 1) <= 0.05) continue;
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
    if (pick >= 0 && pick < instances.length) {
      // Center the wobble wave on the picked cube itself, not on the
      // floor point behind it, so glow and wobble stay together.
      cx = instances[pick].x;
      cz = instances[pick].z;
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
        aimer.rx(rx).ry(ry);
      }
    }
    for (let n = 0; n < offsets.length; n++) {
      const o = offsets[n];
      o.x = push[n].x + kick[n].x;
      o.y = push[n].y;
      o.z = push[n].z + kick[n].z;
      o.s = push[n].s + kick[n].s;
      o.r = kick[n].r;
    }
    const flashing = performance.now() < flashUntil;
    if ((flashing || flashLive) && swarm && swarm.instanceColor) {
      const now = performance.now();
      let changed = false;
      for (let n = 0; n < shown.length; n++) {
        const level = flashAt(n, now);
        if (Math.abs(level - shown[n]) > 0.002 || (level === 0 && shown[n] !== 0)) {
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
  // interaction with one welcome ping once the engine is live. It picks
  // no cube — the first real tap should select, not deselect.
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
      haloTexture.dispose();
      haloMaterial.dispose();
      halos.forEach((h) => h.parent?.remove(h));
      vp.drift.rotation.set(0, 0, 0);
    },
  };
}
