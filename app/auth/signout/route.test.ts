import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { serverSupabase } from "@/lib/supabase/server";
import { POST } from "./route";

vi.mock("@/lib/supabase/server", () => ({ serverSupabase: vi.fn() }));

const signOut = vi.fn();
const call = () => POST(new Request("https://elsewhere.test/auth/signout", { method: "POST" }));
const log = vi.spyOn(console, "error");

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://site.test");
  vi.clearAllMocks();
  log.mockImplementation(() => undefined);
  signOut.mockResolvedValue({ error: null });
  vi.mocked(serverSupabase).mockResolvedValue({ auth: { signOut } } as never);
});

afterEach(() => vi.unstubAllEnvs());

describe("POST /auth/signout", () => {
  it("signs out once and sends the member to the canonical home page with a 303", async () => {
    const res = await call();
    expect(signOut).toHaveBeenCalledTimes(1);
    expect(res.status).toBe(303);
    expect(res.headers.get("location")).toBe("https://site.test/");
    expect(log).not.toHaveBeenCalled();
  });

  it("is never cached, because it clears session cookies", async () => {
    expect((await call()).headers.get("cache-control")).toContain("no-store");
  });

  it("logs a sign-out the auth server refuses, and still sends the member home", async () => {
    signOut.mockResolvedValue({ error: new Error("refused") });
    const res = await call();
    expect(res.status).toBe(303);
    expect(res.headers.get("location")).toBe("https://site.test/");
    expect(log).toHaveBeenCalledWith("global sign-out failed", { hop: "signout", reason: "Error" });
  });

  it("logs a sign-out that throws, and still sends the member home", async () => {
    signOut.mockRejectedValue(new Error("network"));
    const res = await call();
    expect(res.status).toBe(303);
    expect(res.headers.get("location")).toBe("https://site.test/");
    expect(res.headers.get("cache-control")).toContain("no-store");
    expect(log).toHaveBeenCalledWith("global sign-out failed", { hop: "signout", reason: "Error" });
  });

  it("refuses a cross-origin post with a 403 and signs nobody out", async () => {
    const res = await POST(new Request("https://elsewhere.test/auth/signout", { method: "POST", headers: { origin: "https://evil.example" } }));
    expect(res.status).toBe(403);
    expect(res.headers.get("location")).toBeNull();
    expect(res.headers.get("cache-control")).toContain("no-store");
    expect(serverSupabase).not.toHaveBeenCalled();
    expect(signOut).not.toHaveBeenCalled();
  });

  it("refuses a post the browser marks cross-site, even without an Origin header", async () => {
    const res = await POST(new Request("https://elsewhere.test/auth/signout", { method: "POST", headers: { "sec-fetch-site": "cross-site" } }));
    expect(res.status).toBe(403);
    expect(signOut).not.toHaveBeenCalled();
  });

  it("signs out a post from its own origin", async () => {
    const res = await POST(new Request("https://elsewhere.test/auth/signout", { method: "POST", headers: { origin: "https://elsewhere.test", "sec-fetch-site": "same-origin" } }));
    expect(res.status).toBe(303);
    expect(signOut).toHaveBeenCalledTimes(1);
  });
});
