import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { serverSupabase } from "@/lib/supabase/server";
import { POST } from "./route";

vi.mock("@/lib/supabase/server", () => ({ serverSupabase: vi.fn() }));

const signOut = vi.fn();
const call = () => POST(new Request("https://elsewhere.test/auth/signout", { method: "POST" }));

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://site.test");
  vi.clearAllMocks();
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
  });

  it("is never cached, because it clears session cookies", async () => {
    expect((await call()).headers.get("cache-control")).toContain("no-store");
  });

  it("still sends the member home when signing out throws", async () => {
    signOut.mockRejectedValue(new Error("network"));
    const res = await call();
    expect(res.status).toBe(303);
    expect(res.headers.get("location")).toBe("https://site.test/");
    expect(res.headers.get("cache-control")).toContain("no-store");
  });
});
