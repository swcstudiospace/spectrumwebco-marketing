import { describe, expect, it } from "vitest";
import { convexRegion } from "@/lib/convex/region";

describe("convexRegion", () => {
  it("reads the region out of a regional deployment URL", () => {
    expect(convexRegion("https://loyal-scorpion-703.ap-southeast-2.convex.cloud")).toBe("ap-southeast-2");
    expect(convexRegion("https://happy-animal-123.eu-west-1.convex.cloud/")).toBe("eu-west-1");
  });

  it("returns null for a URL with no region, an unset URL, or something else", () => {
    expect(convexRegion("https://doting-goshawk-680.convex.cloud")).toBeNull();
    expect(convexRegion("")).toBeNull();
    expect(convexRegion("https://example.com/ap-southeast-2.convex.cloud")).toBeNull();
    expect(convexRegion("http://loyal-scorpion-703.ap-southeast-2.convex.cloud")).toBeNull();
  });
});
