import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { eases } from "animejs";
import { UNIT_COUNT } from "@/lib/engine/parts";
import { holdPoints, unitTracks, type BeatTiming, type Segment } from "@/lib/motion/spine";
import type { Rig } from "@/lib/rigs/kit";
import { rigMeta } from "@/lib/rigs/meta";
import { loadRig } from "@/lib/rigs/registry";
import { stateFor } from "@/lib/rigs/states/index";
import type { RigName, RigState, Unit } from "@/lib/rigs/types";

// The kit's shadow texture draws on a canvas; a 2D stub is enough to build rigs.
vi.stubGlobal("document", {
  createElement: () => ({ width: 0, height: 0, getContext: () => ({ createRadialGradient: () => ({ addColorStop() {} }), fillRect() {} }) }),
});

const ARC_RIGS: RigName[] = ["library", "wire", "catalogue", "book", "paper", "casestudy"];
const PAGES: { rig: RigName; scenes: string[] }[] = [
  {
    rig: "engine",
    scenes: ["home-core", "home-about", "home-offers", "home-build", "home-blueprint", "home-cadence", "home-ship", "home-who", "home-shelf", "home-faq-0", "home-outro"],
  },
  { rig: "tools", scenes: ["hero", "agents", "stack", "sandbox", "desk", "plan", "outro"] },
  { rig: "paper", scenes: ["hero", "photo", "story", "s0", "s1", "post", "sources", "faq", "end"] },
];

// The spine's beat timing for chapters `height` px tall in a 900px viewport (startEngine build).
function timingFor(count: number, height: number, vh = 900): BeatTiming[] {
  const offsets = Array.from({ length: count }, (_, c) => c * height);
  const total = count * height - vh;
  const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));
  return offsets.map((o, c) => {
    const start = clamp(o - vh * 0.95, 0, total - 2);
    const end = clamp(o - vh * 0.2, start + 1, total);
    const nextStart = c + 1 < count ? clamp(offsets[c + 1] - vh * 0.95, end + 1, total) : total;
    return { start, span: end - start, end, hold: nextStart - end };
  });
}

// The straight-line tracks spine.ts built before arc transits, kept verbatim as the reference.
function straightTracks(rig: Rig, states: RigState[], timing: BeatTiming[], from: Unit[]): Segment[][] {
  const easeUnits = eases.inOut(3);
  const linear = (t: number) => t;
  const tracks: Segment[][] = from.map(() => []);
  const cursor = from.map((u) => ({ ...u }));
  const unitsOf = (s: RigState) => {
    const f = s.formation ? rig.formations[s.formation] : undefined;
    return f ? Array.from({ length: UNIT_COUNT }, (_, n): Unit => ({ scale: 1, ...f(n, 0, s) })) : null;
  };
  for (let c = 1; c < states.length; c++) {
    const next = states[c];
    const { start, span, end, hold } = timing[c];
    const target = unitsOf(next);
    if (target) {
      from.forEach((_, n) => {
        const t0 = start + span * 0.38 * (((n * 7) % UNIT_COUNT) / (UNIT_COUNT - 1));
        const to = { ...cursor[n], ...target[n] };
        tracks[n].push({ t0, t1: t0 + span * 0.62, points: [cursor[n], to], ease: easeUnits });
        cursor[n] = to;
      });
    }
    if (hold > 40) {
      const held = holdPoints(rig, next, cursor);
      if (held) {
        from.forEach((_, n) => {
          tracks[n].push({ t0: end, t1: end + hold, points: held[n], ease: linear });
          cursor[n] = held[n][held[n].length - 1];
        });
      }
    }
  }
  return tracks;
}

// Segments compare by timing, points and the ease's values (the ease functions are separate instances).
const plain = (tracks: Segment[][]) => tracks.map((track) => track.map(({ t0, t1, points, ease }) => ({ t0, t1, points, ease: [0.1, 0.35, 0.6, 0.9].map(ease) })));

const rigs = new Map<RigName, Rig>();

// Building three rigs (paper simulates its transits at load) can run past the default hook budget on a busy host.
beforeAll(async () => {
  for (const { rig } of PAGES) rigs.set(rig, await loadRig(rig));
}, 120_000);

afterAll(() => {
  for (const rig of rigs.values()) rig.dispose();
  vi.unstubAllGlobals();
});

function tracksOf(name: RigName, scenes: string[]) {
  const rig = rigs.get(name) as Rig;
  const states = scenes.map((k) => stateFor(name, k));
  const timing = timingFor(states.length, 1125);
  const formation = rig.formations[states[0].formation as string];
  const from = Array.from({ length: UNIT_COUNT }, (_, n): Unit => ({ scale: 1, ...formation(n, 0, states[0]) }));
  return { rig, states, timing, from, arc: rigMeta[name].arcTransit };
}

describe("spine cube tracks", () => {
  it("opts exactly the six content-stage rigs into arc transits", () => {
    const opted = (Object.keys(rigMeta) as RigName[]).filter((name) => rigMeta[name].arcTransit);
    expect(opted.sort()).toEqual([...ARC_RIGS].sort());
  });

  it.each(["engine", "tools"] as const)("keeps the %s rig's straight tracks exactly as before", (name) => {
    const page = PAGES.find((p) => p.rig === name);
    const { rig, states, timing, from, arc } = tracksOf(name, page?.scenes ?? []);
    expect(arc).toBeUndefined();
    const tracks = unitTracks(rig, states, timing, from, arc);
    expect(tracks.flat().length).toBeGreaterThan(0);
    expect(plain(tracks)).toEqual(plain(straightTracks(rig, states, timing, from)));
  });

  it("curves an arc rig's transits and keeps their stagger, ends and holds", () => {
    const page = PAGES.find((p) => p.rig === "paper");
    const { rig, states, timing, from, arc } = tracksOf("paper", page?.scenes ?? []);
    expect(arc).toBeDefined();
    const curved = unitTracks(rig, states, timing, from, arc);
    const straight = straightTracks(rig, states, timing, from);
    curved.forEach((track, n) => {
      expect(track.map(({ t0, t1 }) => [t0, t1])).toEqual(straight[n].map(({ t0, t1 }) => [t0, t1]));
      track.forEach((seg, i) => {
        const ref = straight[n][i];
        expect(seg.points[0]).toEqual(ref.points[0]);
        expect(seg.points[seg.points.length - 1]).toMatchObject(ref.points[ref.points.length - 1]);
        if (ref.points.length === 2 && ref.points[0].x !== ref.points[1].x) expect(seg.points.length).toBeGreaterThan(2);
      });
    });
  });
});
