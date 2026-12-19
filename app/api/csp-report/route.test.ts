import { afterEach, beforeEach, describe, expect, it, type MockInstance, vi } from "vitest";
import { POST } from "./route";

// Each request comes from its own address unless a test passes one, so the module-level rate limiter only trips on purpose.
let client = 0;

function post(body: unknown, contentType: string, address?: string) {
  client += 1;
  return POST(
    new Request("https://www.spectrumweb.co/api/csp-report", {
      method: "POST",
      headers: { "content-type": contentType, "x-forwarded-for": address ?? `198.51.100.${client}` },
      body: typeof body === "string" ? body : JSON.stringify(body),
    }),
  );
}

describe("POST /api/csp-report", () => {
  let log: MockInstance<typeof console.warn>;

  beforeEach(() => {
    log = vi.spyOn(console, "warn").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("logs a report-uri violation with the blocked origin and document path only", async () => {
    const res = await post(
      {
        "csp-report": {
          "document-uri": "https://www.spectrumweb.co/account?token=secret",
          "violated-directive": "script-src-elem 'self'",
          "effective-directive": "script-src-elem",
          "blocked-uri": "https://evil.example/x.js?k=secret",
          disposition: "report",
        },
      },
      "application/csp-report",
    );
    expect(res.status).toBe(204);
    expect(log).toHaveBeenCalledWith("csp violation", { directive: "script-src-elem", blocked: "https://evil.example", document: "https://www.spectrumweb.co", disposition: "report" });
  });

  it("logs each csp-violation of a Reporting API batch and skips other report types", async () => {
    const res = await post(
      [
        { type: "csp-violation", body: { documentURL: "https://www.spectrumweb.co/", effectiveDirective: "connect-src", blockedURL: "wss://x.example/s", disposition: "report" } },
        { type: "csp-violation", body: { documentURL: "https://www.spectrumweb.co/blog", effectiveDirective: "script-src-elem", blockedURL: "inline", disposition: "report" } },
        { type: "deprecation", body: { id: "x" } },
      ],
      "application/reports+json",
    );
    expect(res.status).toBe(204);
    expect(log.mock.calls).toEqual([
      ["csp violation", { directive: "connect-src", blocked: "wss://x.example", document: "https://www.spectrumweb.co", disposition: "report" }],
      ["csp violation", { directive: "script-src-elem", blocked: "inline", document: "https://www.spectrumweb.co", disposition: "report" }],
    ]);
  });

  it("rejects malformed and non-CSP bodies without logging", async () => {
    expect((await post("{", "application/csp-report")).status).toBe(400);
    expect((await post({ hello: "world" }, "application/json")).status).toBe(400);
    expect((await post([{ type: "deprecation", body: { id: "x" } }], "application/reports+json")).status).toBe(400);
    expect(log).not.toHaveBeenCalled();
  });

  it("rejects a body over the size bound", async () => {
    expect((await post({ "csp-report": { "blocked-uri": "x".repeat(20_000) } }, "application/csp-report")).status).toBe(413);
  });

  it("rate limits one client after 60 reports and ignores forged x-forwarded-for prefixes", async () => {
    const report = { "csp-report": { "effective-directive": "img-src", "blocked-uri": "https://x.example/a.png" } };
    for (let i = 0; i < 60; i += 1) {
      expect((await post(report, "application/csp-report", `198.51.100.${i}, 203.0.113.7`)).status).toBe(204);
    }
    // The limiter reads the last hop the platform appends: rotating the client-controlled prefix cannot escape the bucket.
    expect((await post(report, "application/csp-report", "192.0.2.55, 203.0.113.7")).status).toBe(429);
    expect((await post(report, "application/csp-report", "203.0.113.8")).status).toBe(204);
  });
});
