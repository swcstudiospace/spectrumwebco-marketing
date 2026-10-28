import { afterEach, describe, expect, it, vi } from "vitest";

// PR-27 P1: copying .env.example used to leave BLANK values that shadowed
// code defaults through `??` (blank NEXT_PUBLIC_SITE_URL made `new
// URL("")` throw; blank CONVEX_URL disabled the documented fallback). The
// readers now treat a blank or whitespace-only value as unset. Both modules
// below read env at import/call time with a cached client in server.ts, so
// each case stubs first and resets the module registry before importing.
// Dynamic import is the point here: a static import would pin the module to
// the ambient env and could never observe the stubbed values.
afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe("blank env fallback", () => {
  it("falls back to the default site url on a blank value", async () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "");
    vi.resetModules();
    expect((await import("./content")).site.url).toBe("https://www.spectrumweb.co");
  });

  it("falls back to the default site url on a whitespace-only value", async () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "   ");
    vi.resetModules();
    expect((await import("./content")).site.url).toBe("https://www.spectrumweb.co");
  });

  it("keeps an explicitly set site url", async () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://example.test");
    vi.resetModules();
    expect((await import("./content")).site.url).toBe("https://example.test");
  });

  it("falls back from a blank CONVEX_URL to NEXT_PUBLIC_CONVEX_URL", async () => {
    vi.stubEnv("CONVEX_URL", "");
    vi.stubEnv("NEXT_PUBLIC_CONVEX_URL", "https://example-123.convex.cloud");
    vi.resetModules();
    expect((await import("./convex/server")).convexClient()).not.toBeNull();
  });

  it("returns null when both convex urls are blank", async () => {
    vi.stubEnv("CONVEX_URL", "  ");
    vi.stubEnv("NEXT_PUBLIC_CONVEX_URL", "");
    vi.resetModules();
    expect((await import("./convex/server")).convexClient()).toBeNull();
  });

  it("refuses Convex in an offline preview build even with a saved CONVEX_URL", async () => {
    vi.stubEnv("NEXT_PUBLIC_CONVEX_OFFLINE", "1");
    vi.stubEnv("CONVEX_URL", "https://saved-server.convex.cloud");
    vi.stubEnv("NEXT_PUBLIC_CONVEX_URL", "https://saved-preview.convex.cloud");
    vi.resetModules();
    const server = await import("./convex/server");
    expect(server.convexClient()).toBeNull();
    await expect(server.convexCall("mutation", "meetings:book", {})).rejects.toBeInstanceOf(
      server.ConvexUnavailable,
    );
  });
});
