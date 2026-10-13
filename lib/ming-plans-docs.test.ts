import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { BUILD_PLANS } from "./ming-plans";

// Body of one `## heading` section, up to the next `## `.
function section(text: string, heading: string) {
  const part = text.split(/^## /m).find((candidate) => candidate.startsWith(`${heading}\n`));
  return part ? part.slice(heading.length).trim() : "";
}

// Doc 07 pins its lines to the catalogue: "one form, one room, one agent,
// one recap inbox" in the doc against "one form, one room, one agent and one
// recap inbox" in BUILD_PLANS. Normalise the conjunction and the trailing
// period before comparing.
function normalise(line: string) {
  return line.replace(/\s+and\s+/g, ", ").replace(/\s*,\s*/g, ", ").replace(/\s+/g, " ").replace(/\.$/, "").trim();
}

function lineIn(sectionBody: string, label: string) {
  const line = sectionBody.split("\n").find((candidate) => candidate.startsWith(`${label}:`));
  if (!line) throw new Error(`07-sample-build-plans.md video-intake section has no ${label}: line`);
  return line.slice(label.length + 1).trim();
}

describe("sample build plans doc (D-16)", () => {
  const text = readFileSync(path.join(process.cwd(), "docs", "ming", "07-sample-build-plans.md"), "utf8");
  const videoIntake = section(text, "Plan: video-intake");

  it("pins the video-intake first slice to the catalogue", () => {
    const catalogue = BUILD_PLANS["video-intake"].firstSlice.replace(/^The first slice is /, "");
    expect(normalise(lineIn(videoIntake, "First slice"))).toBe(normalise(catalogue));
  });

  it("names the room-only venue with no calendar claim", () => {
    expect(lineIn(videoIntake, "Constraints")).toMatch(/one booking form, one room, one agent, one recap inbox/);
    expect(lineIn(videoIntake, "Constraints")).not.toMatch(/calendar/i);
  });
});
