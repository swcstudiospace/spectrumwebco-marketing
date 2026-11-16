// The scene contract between the case study page and its stage. The page tags each chapter or
// breather with one of these keys through `data-scene`; lib/rigs/states/casestudy.ts defines a state
// for every key this module can emit, so no chapter falls back to the hero state.
// Pure on purpose: no three import, so the page can use it from a server component.

// Content beats are the numbered scenes `s0` … `s47`: the cards and the empty breather windows
// between them, in reading order. Anything past the cap reuses the last beat.
export const CASESTUDY_MAX_BEATS = 48;

export const CASESTUDY_SCENES = {
  hero: "hero",
  faq: "faq",
  sources: "sources",
  related: "related",
  download: "download",
  back: "back",
} as const;

// Product blocks the gantry assembles; one more lands every second beat, so the build grows as the reader goes.
export const CASESTUDY_MODULES = 10;
const BEATS_PER_MODULE = 2;
// The hero already shows the base plate placed, so the first beat lands the next block.
const HERO_MODULES = 1;

// Label posts round the gantry (the two side consoles, the dispatch gate and the supply rack): one anchor `bay0` … `bay3` each.
export const CASESTUDY_BAYS = 4;

/** Clamps any number to a valid beat index: NaN and negatives land on the first beat, infinity on the last. */
export function beatIndex(n: number): number {
  return Number.isNaN(n) ? 0 : Math.min(CASESTUDY_MAX_BEATS - 1, Math.max(0, Math.floor(n)));
}

export function beatScene(n: number): string {
  return `s${beatIndex(n)}`;
}

/** Pylons raised at a beat; `null` is the hero. Always between 1 and CASESTUDY_MODULES. */
export function litModules(beat: number | null): number {
  if (beat === null) return HERO_MODULES;
  return Math.min(CASESTUDY_MODULES, HERO_MODULES + 1 + Math.floor(beatIndex(beat) / BEATS_PER_MODULE));
}

export const bayKey = (bay: number): string => `bay${bay}`;

/** Stage labels for a study's variant labels: one per bay, extra labels are dropped. */
export function bayLabels(labels: readonly string[]): { key: string; text: string }[] {
  return labels.slice(0, CASESTUDY_BAYS).map((text, bay) => ({ key: bayKey(bay), text }));
}
