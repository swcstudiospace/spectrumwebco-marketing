import { describe, expect, it } from "vitest";
import { createDetent, DETENT, mergeStops, type Stop } from "./detent";

const STOPS: Stop[] = [
  { y: 1000, down: true, up: true },
  { y: 2200, down: true, up: true },
  { y: 3400, down: true, up: false },
  { y: 4600, down: false, up: true },
];

function flick(detent: ReturnType<typeof createDetent>, from: number, start: number, peak: number, frames: number) {
  let y = from;
  let t = start;
  const actions = [];
  for (let i = 0; i < frames; i++) {
    const delta = Math.max(1, Math.round(peak * Math.pow(0.9, i)));
    const action = detent.wheel(STOPS, y, delta, t);
    actions.push(action);
    if (action.kind === "native") y += delta;
    else if (action.kind === "glide" || action.kind === "set") y = action.to;
    t += 16;
  }
  return { y, t, actions };
}

describe("mergeStops", () => {
  it("clamps, sorts, drops the top and merges close stops", () => {
    expect(
      mergeStops(
        [
          { y: 900, down: true, up: false },
          { y: 5, down: true, up: true },
          { y: 910, down: false, up: true },
          { y: 9000, down: true, up: true },
        ],
        5000,
      ),
    ).toEqual([
      { y: 900, down: true, up: true },
      { y: 5000, down: true, up: true },
    ]);
  });
});

describe("createDetent", () => {
  it("lets ordinary scrolling through untouched", () => {
    const detent = createDetent();
    expect(detent.wheel(STOPS, 100, 80, 0)).toEqual({ kind: "native" });
    expect(detent.wheel(STOPS, 180, 80, 300)).toEqual({ kind: "native" });
  });

  it("catches a fast flick on the next text block and absorbs the momentum", () => {
    const detent = createDetent();
    const { y, actions } = flick(detent, 700, 0, 160, 60);
    expect(actions.find((a) => a.kind === "glide")).toEqual({ kind: "glide", to: 1000 });
    expect(y).toBeLessThanOrEqual(1000 + DETENT.give);
    expect(detent.holding()).toBe(1000);
  });

  it("needs a fresh push after the hold to move past, with a little give first", () => {
    const detent = createDetent();
    const { t } = flick(detent, 700, 0, 160, 40);
    const later = t + 400;
    const give = detent.wheel(STOPS, 1000, 45, later);
    expect(give.kind).toBe("set");
    if (give.kind === "set") expect(give.to).toBeGreaterThan(1000);
    expect(detent.wheel(STOPS, 1012, 50, later + 16)).toEqual({ kind: "native" });
    expect(detent.holding()).toBe(null);
  });

  it("springs back if the user stops short, and two slow nudges still get through", () => {
    const detent = createDetent();
    const { t } = flick(detent, 700, 0, 160, 40);
    const push = t + 400;
    expect(detent.wheel(STOPS, 1000, 60, push).kind).toBe("set");
    expect(detent.settle(1016, push + 100)).toBe(null);
    expect(detent.settle(1016, push + DETENT.spring + 1)).toEqual({ kind: "glide", to: 1000 });
    expect(detent.wheel(STOPS, 1000, 60, push + 420)).toEqual({ kind: "native" });
  });

  it("forgets an old nudge after a long pause", () => {
    const detent = createDetent();
    const { t } = flick(detent, 700, 0, 160, 40);
    const push = t + 400;
    detent.wheel(STOPS, 1000, 50, push);
    expect(detent.wheel(STOPS, 1000, 50, push + 5000).kind).toBe("set");
  });

  it("frees the page straight away when scrolling back the other way", () => {
    const detent = createDetent();
    flick(detent, 700, 0, 160, 10);
    expect(detent.wheel(STOPS, 1000, -40, 200)).toEqual({ kind: "native" });
    expect(detent.holding()).toBe(null);
  });

  it("releases a continuous mouse wheel spin after a short hold", () => {
    const detent = createDetent();
    let y = 900;
    let t = 0;
    let released = -1;
    for (let i = 0; i < 40; i++) {
      const action = detent.wheel(STOPS, y, 100, t);
      if (action.kind === "native") {
        if (detent.holding() === null && y >= 1000 && released < 0) released = t;
        y += 100;
      } else if (action.kind !== "hold") y = action.to;
      t += 40;
    }
    expect(released).toBeGreaterThanOrEqual(DETENT.hold);
    expect(released).toBeLessThan(DETENT.hold + 600);
  });

  it("predicts where chained mouse-wheel ticks will land", () => {
    const detent = createDetent();
    expect(detent.wheel(STOPS, 850, 100, 0).kind).toBe("native");
    expect(detent.wheel(STOPS, 860, 100, 30)).toEqual({ kind: "glide", to: 1000 });
  });

  it("uses one-way stops for tall blocks", () => {
    const detent = createDetent();
    expect(detent.wheel(STOPS, 4500, 200, 0)).toEqual({ kind: "native" });
    const up = createDetent();
    expect(up.wheel(STOPS, 4700, -200, 0)).toEqual({ kind: "glide", to: 4600 });
    const down = createDetent();
    expect(down.wheel(STOPS, 3300, 200, 0)).toEqual({ kind: "glide", to: 3400 });
  });

  it("drops the hold if the page was moved some other way", () => {
    const detent = createDetent();
    flick(detent, 700, 0, 160, 10);
    expect(detent.wheel(STOPS, 1500, 40, 2000)).toEqual({ kind: "native" });
  });
});
