import { buildBookRig } from "@/lib/rigs/book";
import { buildCarouselRig } from "@/lib/rigs/carousel";
import { buildCircuitRig } from "@/lib/rigs/circuit";
import { buildConstellationRig } from "@/lib/rigs/constellation";
import { buildDishRig } from "@/lib/rigs/dish";
import { buildEngineRig } from "@/lib/rigs/engine";
import { buildHubRig } from "@/lib/rigs/hub";
import { buildKanbanRig } from "@/lib/rigs/kanban";
import type { Rig } from "@/lib/rigs/kit";
import { buildLaunchRig } from "@/lib/rigs/launch";
import { buildLibraryRig } from "@/lib/rigs/library";
import { buildMastRig } from "@/lib/rigs/mast";
import { buildReelsRig } from "@/lib/rigs/reels";
import { buildSorterRig } from "@/lib/rigs/sorter";
import { buildStadiumRig } from "@/lib/rigs/stadium";
import type { RigName } from "@/lib/rigs/types";
import { buildScalesRig } from "@/lib/rigs/scales";
import { buildCipherRig } from "@/lib/rigs/cipher";
import { buildLighthouseRig } from "@/lib/rigs/lighthouse";
import { buildAstrolabeRig } from "@/lib/rigs/astrolabe";
import { buildGateRig } from "@/lib/rigs/gate";
import { buildConsoleRig } from "@/lib/rigs/console";
import { buildBoothRig } from "@/lib/rigs/booth";
import { buildPressRig } from "@/lib/rigs/press";
import { buildVaultRig } from "@/lib/rigs/vault";

const builders: Record<RigName, () => Rig> = {
  engine: buildEngineRig,
  hub: buildHubRig,
  launch: buildLaunchRig,
  sorter: buildSorterRig,
  mast: buildMastRig,
  carousel: buildCarouselRig,
  kanban: buildKanbanRig,
  reels: buildReelsRig,
  stadium: buildStadiumRig,
  circuit: buildCircuitRig,
  constellation: buildConstellationRig,
  dish: buildDishRig,
  vault: buildVaultRig,
  library: buildLibraryRig,
  book: buildBookRig,
  scales: buildScalesRig,
  cipher: buildCipherRig,
  lighthouse: buildLighthouseRig,
  astrolabe: buildAstrolabeRig,
  gate: buildGateRig,
  console: buildConsoleRig,
  booth: buildBoothRig,
  press: buildPressRig,
};

export function buildRig(name: RigName): Rig {
  return (builders[name] ?? buildEngineRig)();
}
