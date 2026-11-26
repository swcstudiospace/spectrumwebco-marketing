import { createServerClient } from "@supabase/ssr";
import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { proxy } from "../../proxy";

vi.mock("@supabase/ssr", () => ({ createServerClient: vi.fn() }));

type CookieAdapter = { setAll: (list: { name: string; value: string; options: object }[], headers: Record<string, string>) => void };

const NO_STORE = { "Cache-Control": "private, no-cache, no-store, must-revalidate, max-age=0", Expires: "0", Pragma: "no-cache" };

// getUser stands in for a token refresh: it writes a cookie through the adapter the proxy registered.
function refreshWith(headers: Record<string, string>) {
  vi.mocked(createServerClient).mockImplementation(((_url: string, _key: string, options: { cookies: CookieAdapter }) => ({
    auth: {
      getUser: async () => {
        options.cookies.setAll([{ name: "sb-token", value: "fresh", options: { path: "/" } }], headers);
        return { data: { user: null } };
      },
    },
  })) as never);
}

describe("proxy session refresh", () => {
  beforeEach(() => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://project.test");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "dummy-key");
    vi.mocked(createServerClient).mockReset();
  });

  it("sends the no-store headers of a cookie write on the response that carries the cookie", async () => {
    refreshWith(NO_STORE);
    const response = await proxy(new NextRequest("https://www.spectrumweb.co/account"));
    expect(response.cookies.get("sb-token")?.value).toBe("fresh");
    expect(response.headers.get("cache-control")).toBe(NO_STORE["Cache-Control"]);
    expect(response.headers.get("pragma")).toBe("no-cache");
    expect(response.headers.get("expires")).toBe("0");
  });

  it("carries every cookie of one setAll on the single response and keeps the no-store headers", async () => {
    vi.mocked(createServerClient).mockImplementation(((_url: string, _key: string, options: { cookies: CookieAdapter }) => ({
      auth: {
        getUser: async () => {
          options.cookies.setAll(
            [
              { name: "sb-token", value: "fresh", options: { path: "/" } },
              { name: "sb-refresh", value: "newer", options: { path: "/" } },
            ],
            NO_STORE,
          );
          return { data: { user: null } };
        },
      },
    })) as never);
    const response = await proxy(new NextRequest("https://www.spectrumweb.co/account"));
    expect(response.cookies.get("sb-token")?.value).toBe("fresh");
    expect(response.cookies.get("sb-refresh")?.value).toBe("newer");
    expect(response.headers.get("cache-control")).toBe(NO_STORE["Cache-Control"]);
  });

  it("adds no cache headers when no cookie was written", async () => {
    vi.mocked(createServerClient).mockImplementation((() => ({ auth: { getUser: async () => ({ data: { user: null } }) } })) as never);
    const response = await proxy(new NextRequest("https://www.spectrumweb.co/account"));
    expect(response.headers.get("cache-control")).toBeNull();
  });
});
