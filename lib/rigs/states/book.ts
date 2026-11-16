import { must } from "@/lib/must";
import { addBeatViews, nearerOnDesktop } from "@/lib/rigs/states/listing-windows";
import { st, type CamTuple, type StateTable } from "@/lib/rigs/states/util";
import type { PartPose } from "@/lib/rigs/types";

export const BOOK = {
  pages: 8,
  sections: 16,
  // The open book rides high on its column, so the lamp above it crowns the stage taller than the landing engine.
  y: 3.45,
  scale: 1.15,
  tilt: 24,
  pageY: 0.19,
  restY: (i: number) => BOOK.pageY + (BOOK.pages - 1 - i) * 0.004,
  turnedY: (i: number) => BOOK.pageY + i * 0.004 + 0.002,
};

function turned(count: number): Record<string, PartPose> {
  const parts: Record<string, PartPose> = {};
  for (let i = 0; i < BOOK.pages; i++) {
    parts[`page${i}`] = i < count ? { rotateZ: 179.4 - i * 0.35, y: BOOK.turnedY(i) } : { rotateZ: 0, y: BOOK.restY(i) };
  }
  return parts;
}

/**
 * Formations the cubes cycle through on the beats of a chapter, in two disjoint groups. Even chapters cycle the first
 * group and odd chapters the second, so whatever beat a chapter's last card lands on, the next chapter's first card
 * re-targets the cubes to a formation of the other group. The intro cycles the second group (chapter 0 opens the
 * first) and the intro and end bases use the fan, which neither group holds. Each group is ordered to keep neighbours
 * far apart (the stream off the pages, the cascade down the back, the halo over the lamp, the plinth; the helix round
 * the lamp post, the three orbits, the page of letters in front, the gears beside the column), and is four long, so
 * the wrap from the eighth view back to the first still changes formation.
 */
export const BOOK_BODIES = [
  ["book:rise", "book:cascade", "book:halo", "book:spill"],
  ["book:spiral", "book:tiers", "book:letters", "book:gears"],
] as const;

const bodyOf = (chapter: number) => must(BOOK_BODIES[chapter % BOOK_BODIES.length], "chapter body");

// Chapter cameras sweep round the engine and swing between a low look up the lamp and a high look down on the pages.
// Each look height centres the engine, lamp to plinth, in the canvas at that pitch.
const cams: CamTuple[] = [
  [34, -14, 23, 3.35],
  [-28, -24, 23, 3.3],
  [62, -6, 22.5, 3.35],
  [-56, -18, 23, 3.33],
  [14, -30, 23.5, 3.3],
  [-12, -2, 22.5, 3.45],
  [86, -20, 23.5, 3.35],
  [-80, -10, 22.5, 3.3],
];

const drive = { gearA: 180, gearB: -270 };

export const bookStates: StateTable = {
  hero: st("Reading", [24, -12, 24, 3.7], { formation: "book:orbit", parts: { ...turned(0), beam: { scale: 1 } }, labels: ["book"] }),
  intro: st("Opening", [-22, -20, 23, 3.33], { formation: "book:fan", parts: { ...turned(0), beam: { scale: 0.9 } }, spin: drive, glow: 1.4, light: 9 }),
  end: st("Finished", [28, -10, 23, 3.32], {
    dark: true,
    formation: "book:fan",
    parts: { ...turned(BOOK.pages), beam: { scale: 1.2 }, leaves: { rotateY: 200 } },
    spin: { gearA: 360, gearB: -540 },
    glow: 2.8,
    light: 16,
  }),
};

for (let k = 0; k < BOOK.sections; k++) {
  // Every fourth chapter is read by lamplight on a dark stage, with the beam and the rim glow turned up.
  const night = k % 4 === 3;
  const tone = k % 3;
  bookStates[`s${k}`] = st(`Chapter ${String(k + 1).padStart(2, "0")}`, must(cams[k % cams.length], "chapter camera"), {
    dark: night,
    formation: must(bodyOf(k)[Math.floor(k / 2) % 4], "chapter formation"),
    parts: { ...turned(Math.min(k + 1, BOOK.pages)), beam: { scale: night ? 1.18 : 0.88 + tone * 0.08 }, leaves: { rotateY: k * 52 } },
    spin: drive,
    glow: night ? 2.5 : 1.2 + tone * 0.35,
    light: night ? 14 : 8 + tone * 2,
    labels: [`sec-${k}`],
  });
}

nearerOnDesktop(bookStates, 0.96);
addBeatViews(bookStates, "intro", { body: bodyOf(1) });
addBeatViews(bookStates, "end", { body: bodyOf(0) });
for (let k = 0; k < BOOK.sections; k++) addBeatViews(bookStates, `s${k}`, { body: bodyOf(k) });
