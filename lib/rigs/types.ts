export type RigName =
  | "engine"
  | "hub"
  | "launch"
  | "sorter"
  | "mast"
  | "carousel"
  | "kanban"
  | "reels"
  | "stadium"
  | "circuit"
  | "constellation"
  | "dish"
  | "vault"
  | "library"
  | "book"
  | "scales"
  | "cipher"
  | "lighthouse"
  | "astrolabe"
  | "gate"
  | "console"
  | "booth"
  | "press"
  | "tools"
  | "hive"
  | "reactor"
  | "omega"
  | "prism"
  | "realm"
  | "wire"
  | "lens"
  | "paper"
  | "grid"
  | "catalogue"
  | "casestudy"
  | "toolkit"
  | "actions"
  | "core"
  | "katalyst";

// `beats` is how many numbered beats the page renders before its fixed scenes; the fixed scenes take the turn the last of them leaves.
export type RigVariant = { readonly key: string; readonly accent: string; readonly motif: string; readonly labels: readonly string[]; readonly beats?: number };

export type Cam = { rot: number; pitch: number; dist: number; y: number };

// A rig's opt-in curved cube transit (lib/motion/spine.ts arcPoints): each cube lifts by about `lift` times its travel
// distance at mid-transit and bows sideways by up to `bow` times it, signed per cube. `rise` (0..1) holds the horizontal
// travel back at both ends, so a cube climbs out of its formation before it crosses and drops in after.
export type ArcTransit = { readonly lift: number; readonly bow: number; readonly rise: number };

export type PartPose = Partial<Record<"x" | "y" | "z" | "rotateX" | "rotateY" | "rotateZ" | "scale", number>>;

export type Unit = { x: number; y: number; z: number; rotateX: number; rotateY: number; rotateZ: number; scale?: number };

export type RigState = {
  name: string;
  cam: Cam;
  dark?: boolean;
  blueprint?: boolean;
  ghost?: boolean;
  lap?: boolean;
  glow?: number;
  light?: number;
  formation?: string;
  labels?: string[];
  parts?: Record<string, PartPose>;
  spin?: Record<string, number>;
  extra?: unknown;
  // Camera adjustments, applied only where the span zoom applies (a canvas narrower than 1.05). `narrowScale` multiplies
  // the camera distance there, so a narrow desktop keeps its size. `phoneScale` and `phoneLift` (a look-height shift in
  // world units) apply only on the phone layout (max-width 899px).
  narrowScale?: number;
  phoneScale?: number;
  phoneLift?: number;
};
