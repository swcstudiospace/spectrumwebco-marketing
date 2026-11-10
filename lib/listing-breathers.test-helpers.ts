import { CARDS_PER_BREATHER } from "./listing-breathers";
import { listingWindowScene } from "./rigs/states/listing-windows";

export type StageWindow = { scene: string; breather: boolean };

/** The archive's stage windows in document order: a group is a chapter, a breather is the empty window between groups. */
export function archiveWindows(html: string, base: string): StageWindow[] {
  return [...html.matchAll(/<(?:section|div)\b[^>]*\bdata-scene="([^"]*)"[^>]*>/g)]
    .filter(([, scene]) => scene === base || scene.startsWith(`${base}-`))
    .map(([tag, scene]) => ({ scene, breather: /\bchapter--breather\b/.test(tag) }));
}

/** The windows a listing of `count` cards needs: a group, then a breather before each later group. */
export function expectedWindows(base: string, count: number): StageWindow[] {
  const groups = Math.ceil(count / CARDS_PER_BREATHER);
  return Array.from({ length: Math.max(0, 2 * groups - 1) }, (_, k) => ({ scene: listingWindowScene(base, k), breather: k % 2 === 1 }));
}
