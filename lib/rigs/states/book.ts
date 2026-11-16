import { must } from "@/lib/must";
import { addBeatViews, nearerOnDesktop } from "@/lib/rigs/states/listing-windows";
import { st, type CamTuple, type StateTable } from "@/lib/rigs/states/util";
import type { PartPose } from "@/lib/rigs/types";

export const BOOK = {
  pages: 8,
  sections: 16,
  y: 2.35,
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

const cams: CamTuple[] = [
  [30, -26, 17.5, 2.7],
  [-26, -30, 17, 2.6],
  [42, -22, 18, 2.8],
  [-38, -28, 17.5, 2.7],
  [16, -34, 16.5, 2.5],
  [-14, -24, 18, 2.7],
];

const drive = { gearA: 180, gearB: -270 };

export const bookStates: StateTable = {
  hero: st("Reading", [22, -18, 19.5, 2.8], { formation: "book:orbit", parts: turned(0), labels: ["book"] }),
  intro: st("Opening", [-20, -28, 17.5, 2.7], { formation: "book:rise", parts: turned(0), spin: drive, glow: 1.3, light: 8 }),
  end: st("Finished", [28, -12, 21, 3], {
    dark: true,
    formation: "book:spiral",
    parts: turned(BOOK.pages),
    spin: { gearA: 360, gearB: -540 },
    glow: 2.6,
    light: 15,
  }),
};

for (let k = 0; k < BOOK.sections; k++) {
  bookStates[`s${k}`] = st(`Chapter ${String(k + 1).padStart(2, "0")}`, must(cams[k % cams.length], "chapter camera"), {
    formation: k % 3 === 2 ? "book:spiral" : "book:rise",
    parts: turned(Math.min(k + 1, BOOK.pages)),
    spin: drive,
    glow: 1.2 + (k % 3) * 0.3,
    light: 8 + (k % 3) * 2,
    labels: [`sec-${k}`],
  });
}

/** Formations the cubes cycle through on the beats of a chapter. */
export const BOOK_BODY = ["book:rise", "book:spiral"] as const;

nearerOnDesktop(bookStates, 0.96);
for (const key of Object.keys(bookStates)) if (key !== "hero") addBeatViews(bookStates, key, { body: BOOK_BODY });
