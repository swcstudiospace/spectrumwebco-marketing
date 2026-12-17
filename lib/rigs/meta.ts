import { AGENT } from "@/convex/lib/site";
import { CASESTUDY_BAYS, CASESTUDY_MODULES } from "@/lib/case-study-stage";
import { products, tools } from "@/lib/content";
import { UNIT_COUNT } from "@/lib/engine/parts";
import { CATALOGUE_MODULES } from "@/lib/rigs/catalogue";
import { ARC } from "@/lib/motion/arc";
import type { ArcTransit, RigName } from "@/lib/rigs/types";
import { isPublicRepo, repoById, repoCount, repos } from "@/lib/repos";

// `span` sets the camera zoom on every canvas narrower than 1.05; `phoneSpan` replaces it on the phone layout only.
// News and case-study rigs take the landing engine's phone span (1), so their objects render Landing-sized on a phone.
// Blog rigs (library, book) have no span: they match the landing engine's size on every viewport (owner decision).
// `arcTransit` opts a content-stage rig into curved cube transits over its machine and a hero hold that plays (see
// lib/motion/arc.ts arcPoints, lib/motion/spine.ts heroSway); every other rig keeps straight transits and a resting hero.
export const rigMeta: Record<RigName, { title: string; spec: string[]; span?: number; phoneSpan?: number; arcTransit?: ArcTransit }> = {
  engine: { title: "SWC Engine", spec: [`${UNIT_COUNT} units`, "3 service rotors", `${products.items.length} product bays`, "1 collective"] },
  toolkit: { title: "Toolkit Engine", spec: ["1 core", "6 satellites", "phase loop", `${UNIT_COUNT} units`] },
  actions: { title: "Merge Gate", spec: ["1 merge gate", "3 reviewers", "detection as code", "auto-merge at 5/5"], span: 1.1 },
  core: { title: "Core Engine", spec: ["1 dispatch hub", "6 workbook spokes", "5-phase loop", "verdict-gated"], span: 1 },
  katalyst: { title: "Katalyst Engine", spec: ["1 reactor", "2 pool rings", `${UNIT_COUNT} units`, "emerald core"], span: 1.35 },
  hub: { title: "Service Hub", spec: ["1 mast", "3 service nacelles", "2 live · 1 planned", `${UNIT_COUNT} units`], span: 1.1 },
  launch: { title: "Launch Complex", spec: ["1 pad", "3 stages", "4 satellites", "monthly cadence"] },
  sorter: { title: "Talent Sorter", spec: ["1 hopper", "1 scanner", "5 shortlisted", "1 seat filled"], span: 1.7 },
  mast: { title: "Broadcast Mast", spec: ["4 formats", "2 proof feeds", "planned", `${UNIT_COUNT} stories`] },
  carousel: { title: "Product Turret", spec: [`${products.items.length} products`, "1 spindle", "live", "built in-house"], span: 1.2 },
  kanban: { title: "Delivery Board", spec: ["3 lanes", "1 merge gate", `${repoCount(repoById("swarm"), "agents")} agents`, "1 substrate"], span: 1.9 },
  reels: { title: "Clip Machine", spec: ["2 reels", "1 cutter", "4 networks", "1 vault"], span: 1.9 },
  stadium: { title: "Lane Stadium", spec: ["12 lanes", "1 #1 seat", "+$5 raises", "verified links"], span: 1.35 },
  circuit: { title: "BI Circuit", spec: [`${UNIT_COUNT} cars`, "P1–P10", "Solana fuel", "race weekends"], span: 1.7 },
  constellation: { title: "Sydney Node", spec: ["Sydney HQ", "national reach", "Web3 + SI", `${products.items.length} products`], span: 1.35 },
  dish: { title: "Signal Dish", spec: ["1 dish", "1 inbox", "human reply", "@spectrumwebco"] },
  vault: { title: "Ledger Vault", spec: ["1 door", "6 plates", "plain terms", "on file"] },
  library: { title: "Typewriter Engine", spec: ["4 key banks", "9 type bars", "2 ribbon spools", "SI updates"], arcTransit: ARC },
  book: { title: "Pop-up Book", spec: ["8 turning leaves", "6 pop-ups", "1 ribbon bookmark", "markdown in"], arcTransit: ARC },
  scales: { title: "Treaty Scales", spec: ["2 pans", "1 beam", "fair terms", "NSW law"], span: 1.1 },
  cipher: { title: "Cipher Lock", spec: ["4 rings", "1 key", "Sydney region", "no ad cookies"] },
  lighthouse: { title: "Guide Lighthouse", spec: ["1 lamp", "2 beams", "members only", "markdown in"] },
  astrolabe: { title: "Guide Astrolabe", spec: ["3 gimbals", "1 needle", "step by step", "locked"] },
  gate: { title: "Access Gate", spec: ["5 keys", "1 gate", "Google · X", "wallet"], span: 1.1 },
  console: { title: "Member Console", spec: ["1 deck", "3 screens", "private repos", "guides"] },
  booth: { title: "Holo Booth", spec: [AGENT, "video room", "30 min", "Sydney time"], span: 1.15 },
  // agents.json describes A01 as scheduling "the other 29 agents", so specialists are the registry total less the orchestrator.
  hive: { title: "Swarm Hive", spec: ["1 orchestrator", `${repoCount(repoById("swarm"), "agents") - 1} specialists`, "fail-closed gates", "human escalation"], span: 1.2 },
  reactor: { title: "Substrate Reactor", spec: ["5 shared layers", "private repository", "1 ledger ring", "MCP + ACP"], span: 1.1 },
  omega: { title: "Omega Prime", spec: ["1 seat", "behaviour ports", "Prime off", "skills · tools · prompts"], span: 1.2 },
  prism: { title: "Planning Prism", spec: ["1 prompt in", "XML spec", "graph of thought", "parallel waves"], span: 1.3 },
  realm: { title: "Realm Sandbox", spec: ["1 enclosure", `${repoCount(repoById("realm"), "tools")} tools`, "fail-closed mode", "Linux"], span: 1.15 },
  tools: { title: "Toolbench", spec: [`${tools.items.length} tools`, "1 beacon", `${repos.filter(isPublicRepo).length} public repos`, "agent-ready"], span: 1.7 },
  wire: { title: "Newswire Ground Station", spec: ["3 tracking dishes", "SI · Tech · Web3", "1 uplink", "posted to X"], span: 1.15, phoneSpan: 1, arcTransit: ARC },
  lens: { title: "Photo Desk", spec: ["1 press lens", "6 iris blades", "3 prints drying", "photos from X"], span: 1.2, phoneSpan: 1 },
  paper: { title: "Rotary Press", spec: ["3 roller pairs", "8 folded editions", "3 desk tabs", "1 masthead"], span: 1.2, phoneSpan: 1, arcTransit: ARC },
  grid: { title: "Sandbox Grid", spec: ["1 control tower", "6 sandbox bays", `${products.items.length} product lanes`, "sub-90ms spawn"], span: 1.15 },
  press: { title: "Dispatch Press", spec: ["2 rollers", "1 press", "double opt-in", "monthly"], span: 1.4 },
  catalogue: { title: "Archive Jukebox", spec: [`${UNIT_COUNT} units`, "1 picker arm", `${CATALOGUE_MODULES} studies`, "one module per study"], arcTransit: ARC },
  casestudy: {
    title: "Assembly Gantry",
    spec: [`${UNIT_COUNT} units`, "bridge crane + hoist", `${CASESTUDY_MODULES}-block build`, `${CASESTUDY_BAYS} label posts`],
    span: 0.2,
    phoneSpan: 1,
    arcTransit: ARC,
  },
};

// The camera span for a rig: its phoneSpan on the phone layout where it sets one, else its span, else 1.
export function phoneSpanOf(rigName: RigName, phoneLayout: boolean): number {
  const meta = rigMeta[rigName];
  return (phoneLayout ? meta?.phoneSpan : undefined) ?? meta?.span ?? 1;
}
