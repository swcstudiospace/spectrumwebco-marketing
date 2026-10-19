import { describe, expect, it } from "vitest";
import {
  roomBreakout,
  stageHeight,
  stageLayout,
  type StageLayoutResult,
  type StageRect,
} from "./stage-float";

function assertRect(rect: StageRect | null, expected: { x: number; y: number; w: number; h: number }, label: string) {
  expect(rect, label).not.toBeNull();
  expect({ x: rect!.x, y: rect!.y, w: rect!.w, h: rect!.h }, label).toEqual(expected);
}

function intersectsBand(r: StageRect, W: number): boolean {
  return r.x < 0.7 * W && r.x + r.w > 0.3 * W;
}

function overlaps(a: StageRect, b: StageRect): boolean {
  return a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
}

function insideStage(r: StageRect, W: number, H: number): boolean {
  return r.x >= 0 && r.y >= 0 && r.x + r.w <= W && r.y + r.h <= H;
}

// Invariants checked on every vector: (1) band rule with presenting
// exemptions and stripTop; (2) no sheet, alert plate, chapter frame or
// shared-slide rect intersects the PiP (the slide rides the frame rect);
// (3) iframeH >= 160 on presenting vectors; (4) the call bar (and compact
// row) lies inside the stage.
function checkInvariants(layout: StageLayoutResult, W: number, H: number, presenting: boolean) {
  const { m } = layout.density;
  // Strict band set: never crosses, in any mode.
  const strict: StageRect[] = [{ x: m, y: m, w: layout.identityW, h: layout.density.c }];
  if (layout.columns) strict.push(layout.columns.left, layout.columns.right);
  if (!presenting && layout.sheet?.kind === "side" && layout.sheet) strict.push(layout.sheet);
  for (const r of strict) expect(intersectsBand(r, W)).toBe(false);

  // Crossing rects must start at or below stripTop.
  const crossers: StageRect[] = [layout.callBar];
  if (layout.caption) crossers.push(layout.caption);
  if (layout.tabRow) crossers.push(layout.tabRow);
  if (layout.compactTabs && layout.compactCallBar) crossers.push(layout.compactTabs, layout.compactCallBar);
  if (!presenting && layout.sheet?.kind === "below" && layout.sheet) crossers.push(layout.sheet);
  for (const r of crossers) {
    if (intersectsBand(r, W)) expect(r.y).toBeGreaterThanOrEqual(layout.stripTop);
  }

  if (layout.pip && layout.sheet) expect(overlaps(layout.sheet, layout.pip)).toBe(false);
  if (layout.pip) expect(overlaps(layout.alert.rect, layout.pip)).toBe(false);
  // The chapter frame doubles as the shared-slide rect while sharing, so a
  // frame clear of the PiP keeps the slide and its iframe clear too.
  if (layout.pip && layout.frame) expect(overlaps(layout.frame, layout.pip)).toBe(false);

  if (presenting) expect(layout.iframeH ?? 0).toBeGreaterThanOrEqual(160);

  expect(insideStage(layout.callBar, W, H)).toBe(true);
  if (layout.compactTabs && layout.compactCallBar) {
    expect(insideStage(layout.compactTabs, W, H)).toBe(true);
    expect(insideStage(layout.compactCallBar, W, H)).toBe(true);
  }
}

describe("roomBreakout", () => {
  it("breaks out only while joined on wide viewports", () => {
    expect(roomBreakout({ joined: true, narrow: false, wide: true })).toBe(true);
    expect(roomBreakout({ joined: false, narrow: false, wide: true })).toBe(false);
    expect(roomBreakout({ joined: true, narrow: true, wide: false })).toBe(false);
    expect(roomBreakout({ joined: true, narrow: false, wide: false })).toBe(false);
  });
});

describe("stageHeight", () => {
  it("uses the narrow 62svh rule with a 432px floor", () => {
    expect(stageHeight({ narrow: true, stageW: 342, headerH: 60 })).toBe(
      "min(calc(100svh - 92px), max(432px, 62svh))",
    );
  });

  it("uses 9/16 at stageW >= 760 and 3/4 below", () => {
    expect(stageHeight({ narrow: false, stageW: 1320, headerH: 64 })).toBe(
      "min(743px, max(200px, calc(100svh - 128px)))",
    );
    expect(stageHeight({ narrow: false, stageW: 760, headerH: 64 })).toBe(
      "min(428px, max(200px, calc(100svh - 128px)))",
    );
    expect(stageHeight({ narrow: false, stageW: 759, headerH: 64 })).toBe(
      "min(569px, max(200px, calc(100svh - 128px)))",
    );
  });

  it("falls back to the viewport cap for unusable widths", () => {
    expect(stageHeight({ narrow: false, stageW: 0, headerH: 64 })).toBe(
      "max(200px, calc(100svh - 128px))",
    );
    expect(stageHeight({ narrow: false, stageW: Number.NaN, headerH: 64 })).toBe(
      "max(200px, calc(100svh - 128px))",
    );
  });
});

describe("stageLayout columns vectors", () => {
  it("1440x900 joined", () => {
    const l = stageLayout({ W: 1320, H: 743, narrow: false, presenting: false })!;
    expect(l.mode).toBe("columns");
    expect(l.zoneW).toBe(372);
    expect(l.columnW).toBe(320);
    expect(l.identity).toBe("full");
    assertRect(l.columns!.left, { x: 12, y: 64, w: 320, h: 623 }, "left column");
    assertRect(l.columns!.right, { x: 988, y: 64, w: 320, h: 623 }, "right column");
    expect(l.caption!.y).toBe(627);
    expect(l.caption!.h).toBe(60);
    expect(l.caption!.maxW).toBe(632);
    assertRect(l.callBar, { x: 12, y: 699, w: 1296, h: 32 }, "call bar");
    expect(l.stripTop).toBe(627);
    checkInvariants(l, 1320, 743, false);
  });

  it("1280x720 joined", () => {
    const l = stageLayout({ W: 1232, H: 592, narrow: false, presenting: false })!;
    expect(l.mode).toBe("columns");
    expect(l.zoneW).toBe(345);
    expect(l.columnW).toBe(320);
    assertRect(l.columns!.left, { x: 12, y: 64, w: 320, h: 472 }, "left column");
    expect(l.caption!.y).toBe(476);
    expect(l.caption!.h).toBe(60);
    expect(l.caption!.maxW).toBe(544);
    assertRect(l.callBar, { x: 12, y: 548, w: 1208, h: 32 }, "call bar");
    checkInvariants(l, 1232, 592, false);
  });

  it("1024x768", () => {
    const l = stageLayout({ W: 976, H: 549, narrow: false, presenting: false })!;
    expect(l.mode).toBe("columns");
    expect(l.zoneW).toBe(268);
    expect(l.columnW).toBe(268);
    assertRect(l.columns!.left, { x: 12, y: 64, w: 268, h: 429 }, "left column");
    expect(l.caption!.maxW).toBe(392);
    checkInvariants(l, 976, 549, false);
  });

  it("width edge in: 760x428 stays columns", () => {
    const l = stageLayout({ W: 760, H: 428, narrow: false, presenting: false })!;
    expect(l.mode).toBe("columns");
    expect(l.zoneW).toBe(204);
    expect(l.columnW).toBe(204);
    assertRect(l.columns!.left, { x: 12, y: 64, w: 204, h: 308 }, "left column");
    checkInvariants(l, 760, 428, false);
  });

  it("height edge in: 760x400 stays columns", () => {
    const l = stageLayout({ W: 760, H: 400, narrow: false, presenting: false })!;
    expect(l.mode).toBe("columns");
    assertRect(l.columns!.left, { x: 12, y: 64, w: 204, h: 280 }, "left column");
    expect(l.caption!.y).toBe(284);
    expect(l.caption!.maxW).toBe(304);
    assertRect(l.callBar, { x: 12, y: 356, w: 736, h: 32 }, "call bar");
    checkInvariants(l, 760, 400, false);
  });
});

describe("stageLayout tabs vectors", () => {
  it("width edge out: 759x569 falls to tabs", () => {
    const l = stageLayout({ W: 759, H: 569, narrow: false, presenting: false })!;
    expect(l.mode).toBe("tabs");
    expect(l.zoneW).toBe(203);
    expect(l.identity).toBe("full");
    checkInvariants(l, 759, 569, false);
  });

  it("height edge out: 760x399 falls to tabs", () => {
    const l = stageLayout({ W: 760, H: 399, narrow: false, presenting: false })!;
    expect(l.mode).toBe("tabs");
    assertRect(l.tabRow!, { x: 12, y: 311, w: 736, h: 32 }, "tab row");
    expect(l.caption!.y).toBe(239);
    expect(l.caption!.h).toBe(60);
    assertRect(l.sheet!, { x: 60, y: 200, w: 640, h: 99 }, "below sheet");
    expect(l.sheet!.kind).toBe("below");
    expect(l.stripTop).toBe(200);
    checkInvariants(l, 760, 399, false);
  });

  it("IDENTITY_MIN in: 640x480 keeps the full plate", () => {
    const l = stageLayout({ W: 640, H: 480, narrow: false, presenting: false })!;
    expect(l.mode).toBe("tabs");
    expect(l.zoneW).toBe(168);
    expect(l.identity).toBe("full");
    expect(l.caption!.y).toBe(320);
    expect(l.caption!.h).toBe(60);
    expect(l.caption!.withNameTag).toBe(false);
    checkInvariants(l, 640, 480, false);
  });

  it("IDENTITY_MIN out: 639x480 drops to the logo with a name tag", () => {
    const l = stageLayout({ W: 639, H: 480, narrow: false, presenting: false })!;
    expect(l.zoneW).toBe(167);
    expect(l.identity).toBe("logo");
    expect(l.caption!.y).toBe(300);
    expect(l.caption!.h).toBe(80);
    expect(l.caption!.withNameTag).toBe(true);
    checkInvariants(l, 639, 480, false);
  });

  it("SHEET_MIN in: 592x416 keeps the below sheet", () => {
    const l = stageLayout({ W: 592, H: 416, narrow: true, presenting: false })!;
    expect(l.zoneW).toBe(157);
    expect(l.identity).toBe("logo");
    assertRect(l.sheet!, { x: 8, y: 208, w: 576, h: 96 }, "below sheet");
    expect(l.sheet!.kind).toBe("below");
    checkInvariants(l, 592, 416, false);
  });

  it("SHEET_MIN out: 592x415 falls to the side sheet", () => {
    const l = stageLayout({ W: 592, H: 415, narrow: true, presenting: false })!;
    assertRect(l.sheet!, { x: 8, y: 8, w: 157, h: 295 }, "side sheet");
    expect(l.sheet!.kind).toBe("side");
    checkInvariants(l, 592, 415, false);
  });

  it("768x1024 tablet", () => {
    const l = stageLayout({ W: 720, H: 540, narrow: false, presenting: false })!;
    expect(l.mode).toBe("tabs");
    expect(l.zoneW).toBe(192);
    assertRect(l.tabRow!, { x: 12, y: 452, w: 696, h: 32 }, "tab row");
    expect(l.caption!.y).toBe(380);
    assertRect(l.sheet!, { x: 40, y: 270, w: 640, h: 170 }, "below sheet");
    checkInvariants(l, 720, 540, false);
  });

  it("390x844 phone", () => {
    const l = stageLayout({ W: 342, H: 523, narrow: true, presenting: false })!;
    expect(l.zoneW).toBe(82);
    assertRect(l.callBar, { x: 8, y: 471, w: 326, h: 44 }, "call bar");
    assertRect(l.tabRow!, { x: 8, y: 419, w: 326, h: 44 }, "tab row");
    expect(l.caption!.y).toBe(331);
    expect(l.caption!.h).toBe(80);
    assertRect(l.sheet!, { x: 8, y: 262, w: 326, h: 149 }, "below sheet");
    checkInvariants(l, 342, 523, false);
  });

  it("360x740 phone", () => {
    const l = stageLayout({ W: 312, H: 459, narrow: true, presenting: false })!;
    expect(l.zoneW).toBe(73);
    assertRect(l.callBar, { x: 8, y: 407, w: 296, h: 44 }, "call bar");
    assertRect(l.tabRow!, { x: 8, y: 355, w: 296, h: 44 }, "tab row");
    expect(l.caption!.y).toBe(267);
    assertRect(l.sheet!, { x: 8, y: 230, w: 296, h: 117 }, "below sheet");
    checkInvariants(l, 312, 459, false);
  });

  it("640x360 short landscape hides the caption and uses the side sheet", () => {
    const l = stageLayout({ W: 592, H: 268, narrow: true, presenting: false })!;
    assertRect(l.callBar, { x: 8, y: 216, w: 576, h: 44 }, "call bar");
    assertRect(l.tabRow!, { x: 8, y: 164, w: 576, h: 44 }, "tab row");
    expect(l.caption).toBeNull();
    expect(l.captionEligible).toBe(false);
    assertRect(l.sheet!, { x: 8, y: 8, w: 157, h: 148 }, "side sheet");
    checkInvariants(l, 592, 268, false);
  });

  it("568x320 short landscape", () => {
    const l = stageLayout({ W: 520, H: 228, narrow: true, presenting: false })!;
    expect(l.zoneW).toBe(136);
    assertRect(l.callBar, { x: 8, y: 176, w: 504, h: 44 }, "call bar");
    assertRect(l.tabRow!, { x: 8, y: 124, w: 504, h: 44 }, "tab row");
    expect(l.caption).toBeNull();
    assertRect(l.sheet!, { x: 8, y: 8, w: 136, h: 108 }, "side sheet");
    checkInvariants(l, 520, 228, false);
  });

  it("844x390 landscape stays tabs below 400px tall", () => {
    const l = stageLayout({ W: 796, H: 266, narrow: false, presenting: false })!;
    expect(l.mode).toBe("tabs");
    expect(l.zoneW).toBe(214);
    assertRect(l.callBar, { x: 12, y: 222, w: 772, h: 32 }, "call bar");
    assertRect(l.tabRow!, { x: 12, y: 178, w: 772, h: 32 }, "tab row");
    expect(l.caption).toBeNull();
    assertRect(l.sheet!, { x: 12, y: 12, w: 214, h: 154 }, "side sheet");
    checkInvariants(l, 796, 266, false);
  });
});

describe("stageLayout presenting vectors", () => {
  it("1440x900 chapter keeps the caption (regular a)", () => {
    const l = stageLayout({ W: 1320, H: 743, narrow: false, presenting: true })!;
    expect(l.present).toBe("regular");
    assertRect(l.frame!, { x: 12, y: 64, w: 1046, h: 507 }, "frame leaves a right gutter for the PiP");
    expect(l.frame!.headerH).toBe(32);
    expect(l.iframeH).toBe(459);
    assertRect(l.pip!, { x: 1070, y: 64, w: 238, h: 134 }, "pip");
    expect(l.caption!.y).toBe(583);
    assertRect(l.sheet!, { x: 340, y: 372, w: 640, h: 271 }, "below sheet");
    checkInvariants(l, 1320, 743, true);
  });

  it("1280x720 chapter (regular a)", () => {
    const l = stageLayout({ W: 1232, H: 592, narrow: false, presenting: true })!;
    expect(l.present).toBe("regular");
    assertRect(l.frame!, { x: 12, y: 64, w: 974, h: 356 }, "frame leaves a right gutter for the PiP");
    expect(l.iframeH).toBe(308);
    assertRect(l.pip!, { x: 998, y: 64, w: 222, h: 125 }, "pip");
    expect(l.caption!.y).toBe(432);
    assertRect(l.sheet!, { x: 296, y: 296, w: 640, h: 196 }, "below sheet");
    checkInvariants(l, 1232, 592, true);
  });

  it("768x1024 chapter (regular a)", () => {
    const l = stageLayout({ W: 720, H: 540, narrow: false, presenting: true })!;
    expect(l.present).toBe("regular");
    assertRect(l.frame!, { x: 12, y: 64, w: 540, h: 304 }, "frame leaves a right gutter for the PiP");
    expect(l.iframeH).toBe(256);
    assertRect(l.pip!, { x: 564, y: 64, w: 144, h: 81 }, "pip");
    expect(l.caption!.y).toBe(380);
    checkInvariants(l, 720, 540, true);
  });

  it("390x844 chapter starts below the PiP (regular b)", () => {
    const l = stageLayout({ W: 342, H: 523, narrow: true, presenting: true })!;
    expect(l.present).toBe("regular");
    assertRect(l.frame!, { x: 8, y: 149, w: 326, h: 262 }, "frame starts below the PiP");
    expect(l.iframeH).toBe(202);
    assertRect(l.pip!, { x: 190, y: 60, w: 144, h: 81 }, "pip");
    expect(l.caption).toBeNull();
    checkInvariants(l, 342, 523, true);
  });

  it("360x740 chapter stacks under the PiP (compact stacked)", () => {
    const l = stageLayout({ W: 312, H: 459, narrow: true, presenting: true })!;
    expect(l.present).toBe("compact");
    assertRect(l.frame!, { x: 8, y: 149, w: 296, h: 250 }, "frame stacked under the PiP at full width");
    expect(l.iframeH).toBe(250);
    assertRect(l.compactTabs!, { x: 8, y: 407, w: 129, h: 44 }, "compact tabs");
    assertRect(l.compactCallBar!, { x: 145, y: 407, w: 159, h: 44 }, "compact call bar");
    assertRect(l.pip!, { x: 160, y: 60, w: 144, h: 81 }, "pip");
    assertRect(l.sheet!, { x: 8, y: 60, w: 144, h: 339 }, "presenting side sheet");
    expect(l.sheet!.kind).toBe("present-side");
    expect(l.caption).toBeNull();
    checkInvariants(l, 312, 459, true);
  });

  it("640x360 chapter uses the compact rule", () => {
    const l = stageLayout({ W: 592, H: 268, narrow: true, presenting: true })!;
    expect(l.present).toBe("compact");
    assertRect(l.frame!, { x: 0, y: 0, w: 440, h: 208 }, "frame narrowed by the PiP width");
    expect(l.iframeH).toBe(208);
    assertRect(l.compactTabs!, { x: 8, y: 216, w: 255, h: 44 }, "compact tabs");
    assertRect(l.compactCallBar!, { x: 271, y: 216, w: 313, h: 44 }, "compact call bar");
    assertRect(l.pip!, { x: 440, y: 60, w: 144, h: 81 }, "pip");
    assertRect(l.sheet!, { x: 8, y: 60, w: 320, h: 148 }, "presenting side sheet");
    expect(l.sheet!.kind).toBe("present-side");
    expect(l.caption).toBeNull();
    checkInvariants(l, 592, 268, true);
  });

  it("568x320 chapter uses the compact rule", () => {
    const l = stageLayout({ W: 520, H: 228, narrow: true, presenting: true })!;
    expect(l.present).toBe("compact");
    assertRect(l.frame!, { x: 0, y: 0, w: 368, h: 168 }, "frame narrowed by the PiP width");
    expect(l.iframeH).toBe(168);
    assertRect(l.compactTabs!, { x: 8, y: 176, w: 223, h: 44 }, "compact tabs");
    assertRect(l.compactCallBar!, { x: 239, y: 176, w: 273, h: 44 }, "compact call bar");
    assertRect(l.pip!, { x: 368, y: 60, w: 144, h: 81 }, "pip");
    assertRect(l.sheet!, { x: 8, y: 60, w: 320, h: 108 }, "presenting side sheet");
    checkInvariants(l, 520, 228, true);
  });

  it("844x390 chapter uses the compact rule", () => {
    const l = stageLayout({ W: 796, H: 266, narrow: false, presenting: true })!;
    expect(l.present).toBe("compact");
    assertRect(l.frame!, { x: 0, y: 0, w: 640, h: 210 }, "frame narrowed by the PiP width");
    expect(l.iframeH).toBe(210);
    assertRect(l.compactTabs!, { x: 12, y: 222, w: 342, h: 32 }, "compact tabs");
    assertRect(l.compactCallBar!, { x: 366, y: 222, w: 418, h: 32 }, "compact call bar");
    assertRect(l.pip!, { x: 640, y: 64, w: 144, h: 81 }, "pip");
    assertRect(l.sheet!, { x: 12, y: 64, w: 320, h: 146 }, "presenting side sheet");
    checkInvariants(l, 796, 266, true);
  });
});

describe("stageLayout PiP clearance", () => {
  // Boundary vectors: while presenting, no chapter frame, iframe,
  // shared-slide rect or sheet intersects the PiP (WCAG 2.4.11), and the
  // iframe stays usable. The shared slide rides the frame rect, so the
  // frame assertion covers it.
  const vectors = [
    { viewport: "1440x900", W: 1320, H: 743, narrow: false },
    { viewport: "1280x720", W: 1232, H: 592, narrow: false },
    { viewport: "768x1024", W: 720, H: 540, narrow: false },
    { viewport: "390x844", W: 342, H: 523, narrow: true },
    { viewport: "360x740", W: 312, H: 459, narrow: true },
    { viewport: "640x360", W: 592, H: 268, narrow: true },
    { viewport: "568x320", W: 520, H: 228, narrow: true },
    { viewport: "844x390", W: 796, H: 266, narrow: false },
  ];
  for (const v of vectors) {
    it(`${v.viewport} keeps every overlay clear of the PiP`, () => {
      const l = stageLayout({ W: v.W, H: v.H, narrow: v.narrow, presenting: true })!;
      expect(l.pip).not.toBeNull();
      expect(l.frame).not.toBeNull();
      expect(overlaps(l.frame!, l.pip!)).toBe(false);
      if (l.sheet) expect(overlaps(l.sheet, l.pip!)).toBe(false);
      expect(overlaps(l.alert.rect, l.pip!)).toBe(false);
      expect(l.iframeH ?? 0).toBeGreaterThanOrEqual(160);
      expect(insideStage(l.frame!, v.W, v.H)).toBe(true);
    });
  }
});

describe("stageLayout compact stacking", () => {
  it("portrait phone stacks the frame under the PiP at full width", () => {
    const l = stageLayout({ W: 312, H: 459, narrow: true, presenting: true })!;
    expect(l.present).toBe("compact");
    expect(l.frame!.x).toBe(8);
    expect(l.frame!.w).toBe(296);
    assertRect(l.frame!, { x: 8, y: 149, w: 296, h: 250 }, "stacked frame");
    expect(l.iframeH).toBe(250);
    expect(l.frame!.y).toBeGreaterThanOrEqual(l.pip!.y + l.pip!.h);
    expect(l.compactTabs).not.toBeNull();
    // The stacked alert caps to the slot beside the PiP and never touches
    // the frame.
    expect(l.alert.maxH).toBe(81);
    expect(l.alert.rect.y).toBe(60);
    expect(l.alert.rect.y + l.alert.rect.h).toBeLessThanOrEqual(l.frame!.y);
    expect(overlaps(l.alert.rect, l.pip!)).toBe(false);
    checkInvariants(l, 312, 459, true);
  });

  it("short landscape stays side-by-side beside the PiP", () => {
    const l = stageLayout({ W: 520, H: 228, narrow: true, presenting: true })!;
    expect(l.present).toBe("compact");
    assertRect(l.frame!, { x: 0, y: 0, w: 368, h: 168 }, "side-by-side frame");
    expect(l.frame!.w).toBeLessThanOrEqual(l.pip!.x);
    checkInvariants(l, 520, 228, true);
  });

  it("stacks at 160 but stays side-by-side at 159", () => {
    const below = stageLayout({ W: 312, H: 368, narrow: true, presenting: true })!;
    expect(below.present).toBe("compact");
    assertRect(below.frame!, { x: 0, y: 0, w: 160, h: 308 }, "159 stays side-by-side");
    const at = stageLayout({ W: 312, H: 369, narrow: true, presenting: true })!;
    expect(at.present).toBe("compact");
    assertRect(at.frame!, { x: 8, y: 149, w: 296, h: 160 }, "160 stacks");
    expect(at.iframeH).toBe(160);
    checkInvariants(at, 312, 369, true);
  });
});

describe("stageLayout alert plate", () => {
  it("moves stripTop to the alert plate top while the alert shows", () => {
    const plain = stageLayout({ W: 760, H: 399, narrow: false, presenting: false })!;
    expect(plain.stripTop).toBe(200);
    const alerted = stageLayout({ W: 760, H: 399, narrow: false, presenting: false, alertOpen: true })!;
    expect(alerted.alert.slot).toBe("caption");
    assertRect(alerted.alert.rect, { x: 60, y: 203, w: 640, h: 96 }, "alert plate");
    expect(alerted.stripTop).toBe(203);
  });

  it("columns alert grows upward from the caption bottom", () => {
    const l = stageLayout({ W: 1320, H: 743, narrow: false, presenting: false, alertOpen: true })!;
    expect(l.alert.slot).toBe("caption");
    expect(l.alert.maxH).toBe(96);
    expect(l.alert.rect.y + l.alert.rect.h).toBe(687);
    expect(l.stripTop).toBe(l.alert.rect.y);
  });

  it("compact presenting always puts the alert plate in the left zone", () => {
    const l = stageLayout({ W: 520, H: 228, narrow: true, presenting: true, alertOpen: true })!;
    expect(l.present).toBe("compact");
    expect(l.alert.slot).toBe("left");
    assertRect(l.alert.rect, { x: 8, y: 60, w: 320, h: 96 }, "alert plate");
    expect(l.stripTop).toBe(60);
    expect(overlaps(l.alert.rect, l.pip!)).toBe(false);
  });

  it("short-landscape left-zone alert scrolls inside a 56px slot", () => {
    const l = stageLayout({ W: 520, H: 228, narrow: true, presenting: false })!;
    expect(l.alert.slot).toBe("left");
    assertRect(l.alert.rect, { x: 8, y: 60, w: 136, h: 56 }, "alert plate");
    expect(l.alert.maxH).toBe(56);
  });
});

describe("stageLayout null rule", () => {
  it("returns null for unusable widths or heights", () => {
    expect(stageLayout({ W: 0, H: 400, narrow: false, presenting: false })).toBeNull();
    expect(stageLayout({ W: -10, H: 400, narrow: false, presenting: false })).toBeNull();
    expect(stageLayout({ W: Number.NaN, H: 400, narrow: false, presenting: false })).toBeNull();
    expect(stageLayout({ W: 760, H: 0, narrow: false, presenting: false })).toBeNull();
    expect(stageLayout({ W: 760, H: -10, narrow: false, presenting: false })).toBeNull();
    expect(stageLayout({ W: 760, H: Number.NaN, narrow: false, presenting: false })).toBeNull();
  });
});
