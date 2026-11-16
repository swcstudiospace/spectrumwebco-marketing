import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ArticleBeats } from "@/components/ArticleBeats";

const scenes = (html: string) => Array.from(html.matchAll(/data-scene="([^"]+)"/g), (m) => m[1]);

describe("ArticleBeats", () => {
  it("never repeats a scene between neighbouring cards when sections run past the rig's last chapter state", () => {
    // Three chapter states: sections 2, 3 and 4 all clamp to s2, and each has a single block.
    const sceneOf = (k: number) => `s${Math.min(k, 2)}`;
    const sections = Array.from({ length: 5 }, (_, k) => ({ id: `sec-${k}`, title: `Section ${k}`, html: `<p>Block ${k}</p>` }));
    const keys = scenes(renderToStaticMarkup(<ArticleBeats rig="book" sections={sections} sceneOf={sceneOf} />));
    expect(keys).toEqual(["s0", "s1", "s2", "s2~1", "s2~2"]);
    keys.slice(1).forEach((key, n) => expect(key, `card ${n + 1}`).not.toBe(keys[n]));
  });

  it("gives every block of a section its own view and keeps the anchor on the first", () => {
    const html = renderToStaticMarkup(
      <ArticleBeats rig="book" sections={[{ id: "intro", title: "Intro", html: "<p>One</p><p>Two</p><p>Three</p>" }]} sceneOf={() => "s0"} />,
    );
    expect(scenes(html)).toEqual(["s0", "s0~1", "s0~2"]);
    expect(html.match(/id="intro"/g)).toHaveLength(1);
  });
});
