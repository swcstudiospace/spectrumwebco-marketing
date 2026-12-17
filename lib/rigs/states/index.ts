import { must } from "@/lib/must";
import { bookStates } from "@/lib/rigs/states/book";
import { carouselStates } from "@/lib/rigs/states/carousel";
import { casestudyStates } from "@/lib/rigs/states/casestudy";
import { catalogueStates } from "@/lib/rigs/states/catalogue";
import { circuitStates } from "@/lib/rigs/states/circuit";
import { constellationStates } from "@/lib/rigs/states/constellation";
import { dishStates } from "@/lib/rigs/states/dish";
import { engineState } from "@/lib/rigs/states/engine";
import { hubStates } from "@/lib/rigs/states/hub";
import { kanbanStates } from "@/lib/rigs/states/kanban";
import { launchStates } from "@/lib/rigs/states/launch";
import { libraryStates } from "@/lib/rigs/states/library";
import { mastStates } from "@/lib/rigs/states/mast";
import { reelsStates } from "@/lib/rigs/states/reels";
import { sorterStates } from "@/lib/rigs/states/sorter";
import { stadiumStates } from "@/lib/rigs/states/stadium";
import { scalesStates } from "@/lib/rigs/states/scales";
import { cipherStates } from "@/lib/rigs/states/cipher";
import { lighthouseStates } from "@/lib/rigs/states/lighthouse";
import { astrolabeStates } from "@/lib/rigs/states/astrolabe";
import { gateStates } from "@/lib/rigs/states/gate";
import { consoleStates } from "@/lib/rigs/states/console";
import { boothStates } from "@/lib/rigs/states/booth";
import { toolsStates } from "@/lib/rigs/states/tools";
import { hiveStates } from "@/lib/rigs/states/hive";
import { reactorStates } from "@/lib/rigs/states/reactor";
import { omegaStates } from "@/lib/rigs/states/omega";
import { prismStates } from "@/lib/rigs/states/prism";
import { realmStates } from "@/lib/rigs/states/realm";
import { pressStates } from "@/lib/rigs/states/press";
import { wireStates } from "@/lib/rigs/states/wire";
import { lensStates } from "@/lib/rigs/states/lens";
import { paperStates } from "@/lib/rigs/states/paper";
import { gridStates } from "@/lib/rigs/states/grid";
import type { StateTable } from "@/lib/rigs/states/util";
import { vaultStates } from "@/lib/rigs/states/vault";
import { toolkitStates } from "@/lib/rigs/states/toolkit";
import { actionsStates } from "@/lib/rigs/states/actions";
import { coreStates } from "@/lib/rigs/states/core";
import { katalystStates } from "@/lib/rigs/states/katalyst";
import type { RigName, RigState } from "@/lib/rigs/types";

const tables: Record<Exclude<RigName, "engine">, StateTable> = {
  hub: hubStates,
  launch: launchStates,
  sorter: sorterStates,
  mast: mastStates,
  carousel: carouselStates,
  kanban: kanbanStates,
  reels: reelsStates,
  stadium: stadiumStates,
  circuit: circuitStates,
  constellation: constellationStates,
  dish: dishStates,
  vault: vaultStates,
  library: libraryStates,
  book: bookStates,
  scales: scalesStates,
  cipher: cipherStates,
  lighthouse: lighthouseStates,
  astrolabe: astrolabeStates,
  gate: gateStates,
  console: consoleStates,
  booth: boothStates,
  press: pressStates,
  tools: toolsStates,
  hive: hiveStates,
  reactor: reactorStates,
  omega: omegaStates,
  prism: prismStates,
  realm: realmStates,
  wire: wireStates,
  lens: lensStates,
  paper: paperStates,
  grid: gridStates,
  catalogue: catalogueStates,
  casestudy: casestudyStates,
  toolkit: toolkitStates,
  actions: actionsStates,
  core: coreStates,
  katalyst: katalystStates,
};

export function stateFor(rig: RigName, key: string): RigState {
  if (rig === "engine") return engineState(key);
  const table = tables[rig] ?? tables.hub;
  return table[key] ?? must(table.hero, "hero state");
}

export function isDark(rig: RigName, key: string) {
  return Boolean(stateFor(rig, key).dark);
}
