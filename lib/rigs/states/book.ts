import { must } from "@/lib/must";
import { addBeatViews, fitOnDesktop, nearerOnDesktop } from "@/lib/rigs/states/listing-windows";
import { st, type CamTuple, type StateTable } from "@/lib/rigs/states/util";
import type { PartPose } from "@/lib/rigs/types";

export const BOOK = {
  pages: 8,
  sections: 16,
  // Top of the reading stand's deck, where the open book's back covers rest.
  stand: 0.42,
  // Leaf heights in the book's frame, just over the page blocks: unturned leaves stack on the right with leaf 0 on top,
  // turned leaves stack on the left with the last one turned on top.
  pageY: 0.426,
  restY: (i: number) => BOOK.pageY + (BOOK.pages - 1 - i) * 0.004,
  turnedY: (i: number) => BOOK.pageY + i * 0.004 + 0.002,
};

/** The pop-ups glued into the spread. One stands up per chapter while the rest lie folded flat. */
export const POPUPS = ["popTower", "popArch", "popSkyline", "popBridge", "popWheel", "popStage"] as const;
export type Popup = (typeof POPUPS)[number];

/** A pop-up folded down onto the right page and shrunk into the paper. */
export const FOLDED: PartPose = { rotateZ: -86, scale: 0 };
const RAISED: PartPose = { rotateZ: 0, scale: 1 };

// The ribbon swings from the right page (nothing read) to the left (all read), lengthened so its tail always
// reaches the front edge of the book.
const RIBBON_SWING = 28;

function turned(count: number): Record<string, PartPose> {
  const parts: Record<string, PartPose> = {};
  for (let i = 0; i < BOOK.pages; i++) {
    parts[`page${i}`] = i < count ? { rotateZ: 179.4 - i * 0.35, y: BOOK.turnedY(i) } : { rotateZ: 0, y: BOOK.restY(i) };
  }
  return parts;
}

function ribbon(progress: number): PartPose {
  const angle = RIBBON_SWING * (1 - 2 * progress);
  return { rotateY: angle, scale: 1 / Math.cos((angle * Math.PI) / 180) };
}

// One leaf turns every second chapter, so the sixteenth chapter has turned all eight.
const pagesRead = (chapter: number) => Math.round(((chapter + 1) * BOOK.pages) / BOOK.sections);

// Every pop-up turns to `facing`, the state camera's orbit angle, so the standing one shows the reader its broad face and
// the outgoing one folds away along the same bearing. The cameras stay within ±90°, so no turn between states wraps.
function spread(pages: number, up: Popup, progress: number, facing: number): Record<string, PartPose> {
  const pops = POPUPS.map((name): [string, PartPose] => [name, { ...(name === up ? RAISED : FOLDED), rotateY: facing }]);
  return { ...turned(pages), ...Object.fromEntries(pops), ribbon: ribbon(progress) };
}

/**
 * Formations the cubes cycle through on the beats of a chapter, in two disjoint groups. Even chapters cycle the first
 * group and odd chapters the second, so whatever beat a chapter's last card lands on, the next chapter's first card
 * re-targets the cubes to a formation of the other group. The intro cycles the second group (chapter 0 opens the
 * first); the intro base uses the fan and the end base the bound book, which neither group holds. Each group runs from
 * cubes building a diagram beside the spread to cubes settling onto the pages, and is four long, so the wrap from the
 * eighth view back to the first still changes formation.
 */
export const BOOK_BODIES = [
  ["book:rise", "book:tower", "book:skyline", "book:settle"],
  ["book:spiral", "book:arch", "book:wheel", "book:letters"],
] as const;

const bodyOf = (chapter: number) => must(BOOK_BODIES[chapter % BOOK_BODIES.length], "chapter body");

// Chapter cameras walk round the spread, from a low look along the pages to a high look down into the gutter.
const cams: CamTuple[] = [
  [34, -18, 22.5, 2.75],
  [-28, -26, 22.5, 2.6],
  [62, -12, 22, 2.8],
  [-56, -22, 22.5, 2.7],
  [14, -28, 23, 2.7],
  [-12, -10, 22, 2.85],
  [86, -24, 23, 2.7],
  [-80, -14, 22, 2.75],
];

const drive = { wheel: 180 };

export const bookStates: StateTable = {
  hero: st("Reading", [24, -16, 21, 2.9], { formation: "book:orbit", parts: spread(0, "popWheel", 0, 24), spin: { wheel: 120 }, labels: ["book"] }),
  intro: st("Opening", [-22, -22, 22.5, 2.7], { formation: "book:fan", parts: spread(0, "popStage", 0, -22), spin: drive, glow: 1.4, light: 9 }),
  end: st("Finished", [28, -14, 22.5, 2.8], {
    dark: true,
    formation: "book:bound",
    parts: spread(BOOK.pages, "popStage", 1, 28),
    spin: { wheel: 360 },
    glow: 2.8,
    light: 16,
  }),
};

for (let k = 0; k < BOOK.sections; k++) {
  // Every fourth chapter is read on a dark stage, with the spine gem and the rim glow turned up.
  const night = k % 4 === 3;
  const tone = k % 3;
  const cam = must(cams[k % cams.length], "chapter camera");
  bookStates[`s${k}`] = st(`Chapter ${String(k + 1).padStart(2, "0")}`, cam, {
    dark: night,
    formation: must(bodyOf(k)[Math.floor(k / 2) % 4], "chapter formation"),
    parts: spread(pagesRead(k), must(POPUPS[k % POPUPS.length], "chapter pop-up"), (k + 1) / BOOK.sections, cam[0]),
    spin: drive,
    glow: night ? 2.5 : 1.2 + tone * 0.35,
    light: night ? 14 : 8 + tone * 2,
    labels: [`sec-${k}`],
  });
}

nearerOnDesktop(bookStates, 0.9);
// Two chapters swing their cubes furthest left at laptop widths; they settle a touch further back so the
// enlarged framing still keeps clear of the text column (news-stage-geometry.test.ts, blog text overlap).
fitOnDesktop(bookStates, { s1: [0, 1.02], s7: [0, 1.03] });
addBeatViews(bookStates, "intro", { body: bodyOf(1) });
addBeatViews(bookStates, "end", { body: bodyOf(0) });
for (let k = 0; k < BOOK.sections; k++) addBeatViews(bookStates, `s${k}`, { body: bodyOf(k) });
