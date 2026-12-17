import type { Rig } from "@/lib/rigs/kit";
import type { RigName, RigVariant } from "@/lib/rigs/types";

// Per-rig dynamic imports: each page loads only its own rig builder instead
// of all of them. The bundler emits one chunk per rig plus the shared
// engine core; a failed load leaves the CSS stage in place (see setupSpine).
const loaders: Record<RigName, (variant?: RigVariant) => Promise<Rig>> = {
  engine: () => import("@/lib/rigs/engine").then((m) => m.buildEngineRig()),
  hub: () => import("@/lib/rigs/hub").then((m) => m.buildHubRig()),
  launch: () => import("@/lib/rigs/launch").then((m) => m.buildLaunchRig()),
  sorter: () => import("@/lib/rigs/sorter").then((m) => m.buildSorterRig()),
  mast: () => import("@/lib/rigs/mast").then((m) => m.buildMastRig()),
  carousel: () => import("@/lib/rigs/carousel").then((m) => m.buildCarouselRig()),
  kanban: () => import("@/lib/rigs/kanban").then((m) => m.buildKanbanRig()),
  reels: () => import("@/lib/rigs/reels").then((m) => m.buildReelsRig()),
  stadium: () => import("@/lib/rigs/stadium").then((m) => m.buildStadiumRig()),
  circuit: () => import("@/lib/rigs/circuit").then((m) => m.buildCircuitRig()),
  constellation: () => import("@/lib/rigs/constellation").then((m) => m.buildConstellationRig()),
  dish: () => import("@/lib/rigs/dish").then((m) => m.buildDishRig()),
  vault: () => import("@/lib/rigs/vault").then((m) => m.buildVaultRig()),
  library: () => import("@/lib/rigs/library").then((m) => m.buildLibraryRig()),
  book: () => import("@/lib/rigs/book").then((m) => m.buildBookRig()),
  scales: () => import("@/lib/rigs/scales").then((m) => m.buildScalesRig()),
  cipher: () => import("@/lib/rigs/cipher").then((m) => m.buildCipherRig()),
  lighthouse: () => import("@/lib/rigs/lighthouse").then((m) => m.buildLighthouseRig()),
  astrolabe: () => import("@/lib/rigs/astrolabe").then((m) => m.buildAstrolabeRig()),
  gate: () => import("@/lib/rigs/gate").then((m) => m.buildGateRig()),
  console: () => import("@/lib/rigs/console").then((m) => m.buildConsoleRig()),
  booth: () => import("@/lib/rigs/booth").then((m) => m.buildBoothRig()),
  press: () => import("@/lib/rigs/press").then((m) => m.buildPressRig()),
  tools: () => import("@/lib/rigs/tools").then((m) => m.buildToolsRig()),
  hive: () => import("@/lib/rigs/hive").then((m) => m.buildHiveRig()),
  reactor: () => import("@/lib/rigs/reactor").then((m) => m.buildReactorRig()),
  omega: () => import("@/lib/rigs/omega").then((m) => m.buildOmegaRig()),
  prism: () => import("@/lib/rigs/prism").then((m) => m.buildPrismRig()),
  realm: () => import("@/lib/rigs/realm").then((m) => m.buildRealmRig()),
  wire: () => import("@/lib/rigs/wire").then((m) => m.buildWireRig()),
  lens: () => import("@/lib/rigs/lens").then((m) => m.buildLensRig()),
  paper: () => import("@/lib/rigs/paper").then((m) => m.buildPaperRig()),
  grid: () => import("@/lib/rigs/grid").then((m) => m.buildGridRig()),
  catalogue: () => import("@/lib/rigs/catalogue").then((m) => m.buildCatalogueRig()),
  casestudy: (variant) => import("@/lib/rigs/casestudy").then((m) => m.buildCasestudyRig(variant)),
  toolkit: () => import("@/lib/rigs/toolkit").then((m) => m.buildToolkitRig()),
  actions: () => import("@/lib/rigs/actions").then((m) => m.buildActionsRig()),
  core: () => import("@/lib/rigs/core").then((m) => m.buildCoreRig()),
  katalyst: () => import("@/lib/rigs/katalyst").then((m) => m.buildKatalystRig()),
};

export function loadRig(name: RigName, variant?: RigVariant): Promise<Rig> {
  return (loaders[name] ?? loaders.engine)(variant);
}
