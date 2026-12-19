import { describe, expect, it } from "vitest";
import { ENFORCED_CSP, reportOnlyCsp } from "@/lib/csp";

const directive = (policy: string, name: string) => policy.split("; ").find((part) => part.startsWith(`${name} `))?.slice(name.length + 1).split(" ") ?? [];

describe("enforced CSP", () => {
  it("carries only directives that cannot break a page", () => {
    expect(ENFORCED_CSP).toBe("object-src 'none'; base-uri 'self'");
  });
});

describe("report-only CSP", () => {
  const policy = reportOnlyCsp({ convexUrl: "https://loyal-scorpion-703.ap-southeast-2.convex.cloud", supabaseUrl: "https://xpfoidcvbwmpbwodjvqb.supabase.co/auth/v1" });

  it("allows the configured Convex and Supabase origins, as https and wss, in connect-src only", () => {
    const connect = directive(policy, "connect-src");
    expect(connect).toEqual(expect.arrayContaining([
      "https://loyal-scorpion-703.ap-southeast-2.convex.cloud",
      "wss://loyal-scorpion-703.ap-southeast-2.convex.cloud",
      "https://xpfoidcvbwmpbwodjvqb.supabase.co",
      "wss://xpfoidcvbwmpbwodjvqb.supabase.co",
    ]));
    expect(directive(policy, "script-src").join(" ")).not.toContain("convex");
  });

  it("drops an unset, malformed or non-https origin instead of widening the policy", () => {
    for (const value of [undefined, "", "not a url", "http://insecure.convex.cloud", "javascript:alert(1)"]) {
      const connect = directive(reportOnlyCsp({ convexUrl: value, supabaseUrl: value }), "connect-src");
      expect(connect.some((source) => source.includes("insecure") || source.startsWith("javascript"))).toBe(false);
      expect(connect).toContain("'self'");
    }
  });

  it("pins script origins to self and the two third-party script hosts, with no eval and no wildcard", () => {
    const script = directive(policy, "script-src");
    expect(script).toEqual(["'self'", "'unsafe-inline'", "https://challenges.cloudflare.com", "https://va.vercel-scripts.com"]);
  });

  it("closes object, base and ancestor vectors and keeps forms and frames on the site", () => {
    expect(directive(policy, "object-src")).toEqual(["'none'"]);
    expect(directive(policy, "base-uri")).toEqual(["'self'"]);
    expect(directive(policy, "frame-ancestors")).toEqual(["'self'"]);
    expect(directive(policy, "form-action")).toEqual(["'self'"]);
    expect(directive(policy, "default-src")).toEqual(["'self'"]);
  });
});
