import { afterEach, describe, expect, it, vi } from "vitest";
import { CSP_REPORT_GROUP, CSP_REPORT_PATH, ENFORCED_CSP, reportOnlyCsp } from "@/lib/csp";
import { must } from "@/lib/must";
import nextConfig from "../next.config";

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

  it("sends violation reports to the collector through report-uri and report-to", () => {
    expect(directive(policy, "report-uri")).toEqual([CSP_REPORT_PATH]);
    expect(directive(policy, "report-to")).toEqual([CSP_REPORT_GROUP]);
  });
});

// next.config.ts reads the two origins when Next calls headers() during the build, so each case stubs the env first.
describe("next.config CSP headers", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  const reportOnly = async () => {
    const routes = await must(nextConfig.headers, "next.config headers")();
    return routes.flatMap((route) => route.headers).find((header) => header.key === "Content-Security-Policy-Report-Only")?.value ?? "";
  };

  it("allows the build's Convex and Supabase origins in the served report-only policy", async () => {
    vi.stubEnv("NEXT_PUBLIC_CONVEX_URL", "https://example-123.convex.cloud");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://project.supabase.co");
    expect(directive(await reportOnly(), "connect-src")).toEqual(expect.arrayContaining([
      "https://example-123.convex.cloud",
      "wss://example-123.convex.cloud",
      "https://project.supabase.co",
      "wss://project.supabase.co",
    ]));
  });

  it("serves a policy without them when the build has no origin, matching a client that never connects", async () => {
    vi.stubEnv("NEXT_PUBLIC_CONVEX_URL", "");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");
    const connect = directive(await reportOnly(), "connect-src");
    expect(connect).toContain("'self'");
    expect(connect.some((source) => source.includes("convex") || source.includes("supabase"))).toBe(false);
  });

  it("names the report-to group's endpoint with a Reporting-Endpoints header", async () => {
    const routes = await must(nextConfig.headers, "next.config headers")();
    const header = routes.flatMap((route) => route.headers).find((entry) => entry.key === "Reporting-Endpoints");
    expect(header?.value).toBe(`${CSP_REPORT_GROUP}="${CSP_REPORT_PATH}"`);
  });
});
