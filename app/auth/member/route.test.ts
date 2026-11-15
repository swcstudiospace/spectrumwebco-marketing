import { beforeEach, describe, expect, it, vi } from "vitest";
import { ensureMember } from "@/lib/members";
import { serverSupabase } from "@/lib/supabase/server";
import { POST } from "./route";

vi.mock("@/lib/supabase/server", () => ({ serverSupabase: vi.fn() }));
vi.mock("@/lib/members", () => ({ ensureMember: vi.fn() }));

const SITE = "https://site.test";
const USER = { id: "user-1", phone: "+61400000000", user_metadata: {} };
const getUser = vi.fn();

function request(headers: Record<string, string> = {}) {
  return new Request(`${SITE}/auth/member`, { method: "POST", headers: { origin: SITE, ...headers } });
}

beforeEach(() => {
  vi.clearAllMocks();
  getUser.mockResolvedValue({ data: { user: USER }, error: null });
  vi.mocked(serverSupabase).mockResolvedValue({ auth: { getUser } } as never);
  vi.mocked(ensureMember).mockResolvedValue(true);
});

describe("POST /auth/member", () => {
  it("makes sure the signed-in visitor has a member row, and answers 204 with no body", async () => {
    const res = await POST(request());
    expect(res.status).toBe(204);
    expect(await res.text()).toBe("");
    expect(ensureMember).toHaveBeenCalledTimes(1);
    expect(ensureMember).toHaveBeenCalledWith(expect.anything(), USER);
  });

  it("answers 401 and writes nothing when there is no session", async () => {
    getUser.mockResolvedValue({ data: { user: null }, error: { message: "no session" } });
    const res = await POST(request());
    expect(res.status).toBe(401);
    expect(ensureMember).not.toHaveBeenCalled();
  });

  it("refuses a cross-site request before it reads the session", async () => {
    const res = await POST(request({ "sec-fetch-site": "cross-site" }));
    expect(res.status).toBe(403);
    expect(serverSupabase).not.toHaveBeenCalled();
    expect(ensureMember).not.toHaveBeenCalled();
  });

  it("refuses a request whose Origin is another site, before it reads the session", async () => {
    const res = await POST(request({ origin: "https://evil.test" }));
    expect(res.status).toBe(403);
    expect(serverSupabase).not.toHaveBeenCalled();
    expect(ensureMember).not.toHaveBeenCalled();
  });

  it("accepts a request with no origin headers, because sameOriginRequest allows an absent Origin", async () => {
    const res = await POST(new Request(`${SITE}/auth/member`, { method: "POST" }));
    expect(res.status).toBe(204);
    expect(ensureMember).toHaveBeenCalledTimes(1);
  });

  it("still answers 204 when ensureMember throws, and logs the failure without the user id", async () => {
    vi.mocked(ensureMember).mockRejectedValueOnce(new Error("write failed"));
    const info = vi.spyOn(console, "info").mockImplementation(() => {});
    try {
      const res = await POST(request());
      expect(res.status).toBe(204);
      const lines = info.mock.calls.map((call) => String(call[0]));
      expect(lines.some((line) => line.includes('"note":"member route"'))).toBe(true);
      expect(lines.join("\n")).not.toContain(USER.id);
    } finally {
      info.mockRestore();
    }
  });

  it("is never cached", async () => {
    expect((await POST(request())).headers.get("cache-control")).toContain("no-store");
  });
});
