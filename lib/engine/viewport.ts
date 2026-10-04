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
  adapt: (frameMs: number) => void;
  project: (target: Object3D) => { x: number; y: number; front: boolean };
  dispose: () => void;
};

const STEP = 0.25;
const SLOW_MS = 22;
const FAST_MS = 12;
const DROP_COOLDOWN_MS = 900;
const RISE_COOLDOWN_MS = 4000;
const WARMUP_FRAMES = 12;
const SETTLE_FRAMES = 6;
const MAX_CHANGES = 8;

export function createViewport(host: HTMLElement, options: { fov?: number; distance?: number; target?: number } = {}): Viewport | null {
  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  } catch {
    return null;
  }
  renderer.debug.checkShaderErrors = false;
  const device = window.devicePixelRatio || 1;
  const maxRatio = Math.min(device, 2);
  const minRatio = Math.min(maxRatio, 1);
  let ratio = maxRatio;
  let average = 16;
  let changedAt = 0;
  let sampled = 0;
  let settle = WARMUP_FRAMES;
  let changes = 0;
  renderer.setPixelRatio(ratio);
  renderer.toneMapping = NeutralToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.setClearColor(0x000000, 0);
  const canvas = renderer.domElement;
  canvas.className = "engine-canvas";
  canvas.setAttribute("aria-hidden", "true");
  host.prepend(canvas);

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
  const resize = () => {
    w = Math.max(1, host.clientWidth);
    h = Math.max(1, host.clientHeight);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  resize();
  const observer = new ResizeObserver(resize);
  observer.observe(host);
  let inView = true;
  const seen: IntersectionObserver =
    "IntersectionObserver" in window
      ? new IntersectionObserver((entries) => {
          inView = entries[entries.length - 1]?.isIntersecting ?? inView;
        })
      : ({ observe: () => {}, disconnect: () => {} } as unknown as IntersectionObserver);
  seen.observe(host);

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
    adapt: (frameMs) => {
      if (!inView || document.hidden) return;
      if (frameMs <= 0 || frameMs > 250 || changes >= MAX_CHANGES) return;
      sampled += 1;
      if (sampled < settle) return;
      average += (frameMs - average) * 0.12;
      const slow = average > SLOW_MS;
      const now = performance.now();
      if (now - changedAt < (slow ? DROP_COOLDOWN_MS : RISE_COOLDOWN_MS)) return;
      const drop = STEP * (average > SLOW_MS * 2.2 ? 2 : 1);
      const next = slow ? Math.max(minRatio, ratio - drop) : average < FAST_MS ? Math.min(maxRatio, ratio + STEP) : ratio;
      if (next === ratio) return;
      ratio = next;
      changedAt = now;
      changes += 1;
      average = 16;
      sampled = 0;
      settle = SETTLE_FRAMES;
      renderer.setPixelRatio(ratio);
    },
    project: (target) => {
      target.getWorldPosition(tmp);
      tmp.project(camera);
      return { x: (tmp.x * 0.5 + 0.5) * w, y: (-tmp.y * 0.5 + 0.5) * h, front: tmp.z < 1 };
    },
    dispose: () => {
      seen.disconnect();
      observer.disconnect();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
}
