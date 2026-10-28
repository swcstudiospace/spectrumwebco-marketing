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
  | "casestudy";

export type RigVariant = { readonly key: string; readonly accent: string; readonly motif: string; readonly labels: readonly string[] };

export type Cam = { rot: number; pitch: number; dist: number; y: number };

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
};
