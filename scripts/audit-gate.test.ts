import { describe, expect, it } from "vitest";
import { classify } from "./audit-gate.mjs";

const advisory = (id: string, severity: string) => ({ source: 1, name: "x", title: `t ${id}`, url: `https://github.com/advisories/${id}`, severity });

const report = {
  vulnerabilities: {
    zod: { via: [advisory("GHSA-aaaa-aaaa-aaaa", "high")] },
    "@reown/appkit": { via: ["zod", advisory("GHSA-aaaa-aaaa-aaaa", "high")] },
    ws: { via: [advisory("GHSA-bbbb-bbbb-bbbb", "high")] },
    semver: { via: [advisory("GHSA-cccc-cccc-cccc", "moderate")] },
  },
};

describe("audit gate classify", () => {
  it("blocks a high advisory with no exception and merges the packages that carry it", () => {
    const out = classify(report, { advisories: [{ id: "GHSA-aaaa-aaaa-aaaa" }] });
    expect(out.blocking.map((a) => a.id)).toEqual(["GHSA-bbbb-bbbb-bbbb"]);
    expect(out.accepted).toHaveLength(1);
    expect(out.accepted[0].packages).toEqual(["@reown/appkit", "zod"]);
  });

  it("ignores moderate advisories and string via entries", () => {
    const out = classify(report, { advisories: [{ id: "GHSA-aaaa-aaaa-aaaa" }, { id: "GHSA-bbbb-bbbb-bbbb" }] });
    expect(out.blocking).toEqual([]);
  });

  it("reports an exception that matches no advisory as stale", () => {
    const out = classify({ vulnerabilities: {} }, { advisories: [{ id: "GHSA-dddd-dddd-dddd" }] });
    expect(out.stale).toEqual(["GHSA-dddd-dddd-dddd"]);
  });

  it("keeps an advisory blocking when the exception scopes other packages", () => {
    const out = classify(report, { advisories: [{ id: "GHSA-aaaa-aaaa-aaaa", packages: ["other"] }] });
    expect(out.blocking.map((a) => a.id)).toContain("GHSA-aaaa-aaaa-aaaa");
    expect(out.accepted).toEqual([]);
  });
});
