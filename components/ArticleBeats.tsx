import { Chapter } from "@/components/Spine";
import { chunkSection } from "@/lib/case-study-reading";
import { isDark } from "@/lib/rigs/states";
import { beatViewScene } from "@/lib/rigs/states/listing-windows";
import type { RigName } from "@/lib/rigs/types";

type ArticleSection = { id: string; title: string; html: string };

const pad = (n: number) => String(n).padStart(2, "0");

// One beat per unit. A sticky block (a heading, or a paragraph ending in ":") joins the block after it, so it
// sits alone only when it ends the section. Splits fall only between top-level blocks, so a list, table or pre
// stays whole.
const beatsOf = (html: string) => chunkSection(html, { targetWords: 1, maxWords: 1, minTailWords: 0 });

/**
 * The article intro as a run of lead beats. Each beat after the first takes the next view of `scene`, so the
 * stage moves on with every card the way the landing page does. Blank HTML renders nothing.
 */
export function IntroBeats({ rig, scene, chapter, html }: { rig: RigName; scene: string; chapter: string; html: string }) {
  return (
    <>
      {beatsOf(html).map((block, b) => {
        const view = beatViewScene(scene, b);
        return (
          <Chapter key={b} scene={view} chapter={chapter} wide dark={isDark(rig, view)}>
            <div className="prose prose--lead" data-prose dangerouslySetInnerHTML={{ __html: block }} />
          </Chapter>
        );
      })}
    </>
  );
}

/**
 * Every section of an article, one beat per unit. The first beat carries the section's anchor, its `NN / NN`
 * eyebrow and its title; an empty section still gets that beat. Beats take successive views of the section's
 * scene, so consecutive cards never share a stage state and the stage follows the scroll. Sections past the rig's
 * last chapter state share that state as their base, so the views carry on from where the previous section stopped
 * instead of starting over on the base key the previous card already used.
 */
export function ArticleBeats({
  rig,
  sections,
  sceneOf,
}: {
  rig: RigName;
  sections: readonly ArticleSection[];
  sceneOf: (sectionIndex: number) => string;
}) {
  const used = new Map<string, number>();
  return (
    <>
      {sections.flatMap((section, k) => {
        const units = beatsOf(section.html);
        const beats = units.length ? units : [""];
        const base = sceneOf(k);
        const start = used.get(base) ?? 0;
        used.set(base, start + beats.length);
        return beats.map((block, b) => {
          const view = beatViewScene(base, start + b);
          return (
            <Chapter key={`${section.id}-${b}`} id={b === 0 ? section.id : undefined} scene={view} chapter={section.title} wide dark={isDark(rig, view)}>
              {b === 0 ? (
                <>
                  <p className="eyebrow" data-reveal>
                    {pad(k + 1)} / {pad(sections.length)}
                  </p>
                  <h2 className="chapter__title" data-split>
                    {section.title}
                  </h2>
                </>
              ) : null}
              {block ? <div className="prose" data-prose dangerouslySetInnerHTML={{ __html: block }} /> : null}
            </Chapter>
          );
        });
      })}
    </>
  );
}
