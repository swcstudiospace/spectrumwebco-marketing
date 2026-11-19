import {
  AmbientLight,
  DirectionalLight,
  Group,
  HemisphereLight,
  NeutralToneMapping,
  Object3D,
  PerspectiveCamera,
  Scene,
  Vector3,
  WebGLRenderer,
} from "three";
import { ink } from "@/lib/engine/palette";

export type Viewport = {
  canvas: HTMLCanvasElement;
  renderer: WebGLRenderer;
  scene: Scene;
  camera: PerspectiveCamera;
  orbit: Group;
  drift: Group;
  pitch: Group;
  dolly: Group;
  width: () => number;
  height: () => number;
  visible: () => boolean;
  render: () => void;
  prepare: () => Promise<void>;
  project: (target: Object3D) => { x: number; y: number; front: boolean };
  dispose: () => void;
};

// Deliberately no adaptive resolution: owner requirement 2026-10-12 is that
// the stage stays crystal clear, so the renderer is pinned at the screen's
// full density (capped at 2x for WebGL fill cost) for the whole visit. The
// motion-playbook "adapt pixel ratio" rule is superseded for this site; do
// not reintroduce frame-time ratio scaling here.

export function createViewport(
  host: HTMLElement,
  options: { fov?: number; distance?: number; target?: number; onDensity?: () => void; onContextLost?: () => void; onContextRestored?: () => void } = {},
): Viewport | null {
  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  } catch {
    return null;
  }
  renderer.debug.checkShaderErrors = false;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = NeutralToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.setClearColor(0x000000, 0);
  const canvas = renderer.domElement;
  canvas.className = "engine-canvas";
  canvas.setAttribute("aria-hidden", "true");
  host.prepend(canvas);
  // A lost context (GPU reset, driver update, too many contexts) draws nothing until the browser restores it; the
  // default action would forbid the restore, so cancel it and let the owner switch to its CSS fallback meanwhile.
  const onLost = (e: Event) => {
    e.preventDefault();
    options.onContextLost?.();
  };
  const onRestored = () => options.onContextRestored?.();
  canvas.addEventListener("webglcontextlost", onLost);
  canvas.addEventListener("webglcontextrestored", onRestored);

  const scene = new Scene();
  const camera = new PerspectiveCamera(options.fov ?? 26, 1, 0.1, 200);
  const orbit = new Group();
  const drift = new Group();
  const pitch = new Group();
  const dolly = new Group();
  orbit.position.y = options.target ?? 2.2;
  camera.position.z = options.distance ?? 16;
  orbit.add(drift);
  drift.add(pitch);
  pitch.add(dolly);
  dolly.add(camera);
  scene.add(orbit);

  scene.add(new HemisphereLight("#ffffff", "#d8ccff", 1.7));
  scene.add(new AmbientLight("#ffffff", 0.25));
  const key = new DirectionalLight("#ffffff", 2.3);
  key.position.set(6, 10, 7);
  const rim = new DirectionalLight(ink.neon, 1.9);
  rim.position.set(-7, 4, -6);
  const fill = new DirectionalLight("#efe9ff", 0.6);
  fill.position.set(-4, 2, 8);
  scene.add(key, rim, fill);

  let w = 1;
  let h = 1;
  let inView = true;
  // A resize or density change while the stage is off-screen (or the tab
  // hidden) resizes and clears the canvas, but both render paths skip
  // drawing when not visible — so the still frame would stay missing on
  // return until the next resize. Flag it and flush once on re-entry.
  let pendingRedraw = false;
  const flushPending = () => {
    if (!pendingRedraw || !inView || document.hidden) return;
    pendingRedraw = false;
    renderer.render(scene, camera);
    options.onDensity?.();
  };
  const resize = () => {
    // Re-applied on every resize as the fallback for density changes
    // (browser zoom, screen moves) that never fire the resolution listener.
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    w = Math.max(1, host.clientWidth);
    h = Math.max(1, host.clientHeight);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    if (!inView || document.hidden) pendingRedraw = true;
  };
  resize();
  const observer = new ResizeObserver(resize);
  observer.observe(host);
  const seen: Pick<IntersectionObserver, "observe" | "disconnect"> =
    "IntersectionObserver" in window
      ? new IntersectionObserver((entries) => {
          inView = entries[entries.length - 1]?.isIntersecting ?? inView;
          flushPending();
        })
      : { observe: () => {}, disconnect: () => {} };
  seen.observe(host);
  document.addEventListener("visibilitychange", flushPending);
  // Follow density changes (other screen, browser zoom) without a reload:
  // the query matches the current density, so any change fires once, and
  // the handler re-arms a fresh query for the new density. The render keeps
  // the reduced-motion still frame at the new ratio even when the CSS size
  // did not change.
  let densityQuery: MediaQueryList | null = null;
  const onDensityChange = () => {
    resize(); // already re-applies setPixelRatio (pinned min(dpr, 2)); flags pendingRedraw while hidden
    if (inView && !document.hidden) {
      pendingRedraw = false;
      renderer.render(scene, camera);
      options.onDensity?.();
    }
    armDensityListener();
  };
  function armDensityListener() {
    if (typeof window.matchMedia !== "function") return;
    if (densityQuery) densityQuery.removeEventListener("change", onDensityChange);
    densityQuery = window.matchMedia(`(resolution: ${window.devicePixelRatio || 1}dppx)`);
    densityQuery.addEventListener("change", onDensityChange);
  }
  armDensityListener();

  const tmp = new Vector3();
  return {
    canvas,
    renderer,
    scene,
    camera,
    orbit,
    drift,
    pitch,
    dolly,
    width: () => w,
    height: () => h,
    visible: () => inView && !document.hidden,
    render: () => {
      if (!inView || document.hidden) return;
      pendingRedraw = false;
      renderer.render(scene, camera);
    },
    prepare: () =>
      renderer.compileAsync(scene, camera).then(() => {
        const culled: Object3D[] = [];
        scene.traverse((o) => {
          if (o.frustumCulled) {
            culled.push(o);
            o.frustumCulled = false;
          }
        });
        renderer.render(scene, camera);
        culled.forEach((o) => (o.frustumCulled = true));
      }),
    project: (target) => {
      target.getWorldPosition(tmp);
      tmp.project(camera);
      return { x: (tmp.x * 0.5 + 0.5) * w, y: (-tmp.y * 0.5 + 0.5) * h, front: tmp.z < 1 };
    },
    dispose: () => {
      // Removed first: forceContextLoss below fires webglcontextlost, which must not flip the stage to its fallback.
      canvas.removeEventListener("webglcontextlost", onLost);
      canvas.removeEventListener("webglcontextrestored", onRestored);
      if (densityQuery) densityQuery.removeEventListener("change", onDensityChange);
      document.removeEventListener("visibilitychange", flushPending);
      seen.disconnect();
      observer.disconnect();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
}
