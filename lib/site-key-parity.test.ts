import { afterEach, describe, expect, it, vi } from "vitest";
import { siteKey as edgeKey } from "@/convex/lib/keys";
import { siteKey as nodeKey } from "@/lib/tavus";

afterEach(() => vi.unstubAllEnvs());

describe("site key parity (D-12)", () => {
  it("derives the same key for each purpose in node and in Web Crypto", async () => {
    vi.stubEnv("SITE_SERVER_SECRET", "parity-test-secret");
    for (const purpose of ["tavus", "notify"] as const) {
      expect(await edgeKey(purpose)).toBe(nodeKey(purpose));
    }
  });
});
