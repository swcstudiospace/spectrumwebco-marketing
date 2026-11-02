import { beforeEach, describe, expect, it, vi } from "vitest";
import type * as Rpc from "@/lib/supabase/rpc";
import { RpcError } from "@/lib/supabase/rpc";
import { GET, POST } from "./route";

const mocks = vi.hoisted(() => ({
  rpc: vi.fn<(fn: string, args: Record<string, unknown>) => Promise<unknown>>(),
}));

vi.mock("@/lib/supabase/rpc", async (importOriginal) => ({
  ...(await importOriginal<typeof Rpc>()),
  rpc: mocks.rpc,
}));

const TOKEN = "3f1c2b8e-0a4d-4c5e-9f6a-1b2c3d4e5f60";

const request = (query: string) => new Request(`https://site.test/newsletter/unsubscribe?${query}`);
const post = (query: string) => POST(request(query));
const get = (query: string) => GET(request(query));

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "");
  vi.clearAllMocks();
});

describe("newsletter unsubscribe: the token opt-out", () => {
  it("POST answers 200 and calls the unsubscribe RPC with the token when the opt-out succeeds", async () => {
    mocks.rpc.mockResolvedValue({ status: "unsubscribed" });
    const res = await post(`token=${TOKEN}`);
    expect(res.status).toBe(200);
    expect(mocks.rpc).toHaveBeenCalledWith("site_newsletter_unsubscribe", { p_token: TOKEN });
  });

  it("POST answers 400 when the token is unknown, so unsubscribe() returned false", async () => {
    mocks.rpc.mockResolvedValue({ status: "missing" });
    expect((await post(`token=${TOKEN}`)).status).toBe(400);
  });

  it("POST answers 400 without calling the store when the token is malformed", async () => {
    expect((await post("token=not-a-token")).status).toBe(400);
    expect((await post("")).status).toBe(400);
    expect(mocks.rpc).not.toHaveBeenCalled();
  });

  it("POST answers 503, not 400, when the store is unavailable", async () => {
    mocks.rpc.mockRejectedValue(new RpcError("db_unavailable", "db_unavailable"));
    expect((await post(`token=${TOKEN}`)).status).toBe(503);
  });

  it("GET redirects with status=unsubscribed when the opt-out succeeds", async () => {
    mocks.rpc.mockResolvedValue({ status: "unsubscribed" });
    const res = await get(`token=${TOKEN}`);
    expect(res.headers.get("location")).toBe("https://site.test/newsletter?status=unsubscribed");
  });

  it("GET redirects with status=invalid for an unknown or malformed token", async () => {
    mocks.rpc.mockResolvedValue({ status: "none" });
    expect((await get(`token=${TOKEN}`)).headers.get("location")).toBe("https://site.test/newsletter?status=invalid");
    expect((await get("token=bad")).headers.get("location")).toBe("https://site.test/newsletter?status=invalid");
  });

  it("GET redirects with status=failed, not invalid, when the store is unavailable", async () => {
    mocks.rpc.mockRejectedValue(new RpcError("db_unavailable", "db_unavailable"));
    expect((await get(`token=${TOKEN}`)).headers.get("location")).toBe("https://site.test/newsletter?status=failed");
  });
});
