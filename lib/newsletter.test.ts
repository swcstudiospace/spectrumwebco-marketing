import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type * as Rpc from "@/lib/supabase/rpc";
import { confirm, isToken, unsubscribe } from "./newsletter";

const mocks = vi.hoisted(() => ({
  rpc: vi.fn<(fn: string, args: Record<string, unknown>) => Promise<unknown>>(),
  welcome: vi.fn<(to: string, unsubscribeUrl: string) => Promise<boolean>>(),
}));

vi.mock("@/lib/supabase/rpc", async (importOriginal) => ({ ...(await importOriginal<typeof Rpc>()), rpc: mocks.rpc }));
vi.mock("@/lib/mailers", () => ({ mailNewsletterConfirm: vi.fn(), mailNewsletterWelcome: mocks.welcome }));

const TOKEN = "3f1c2b8e-0a4d-4c5e-9f6a-1b2c3d4e5f60";
const BASE = "https://www.spectrumweb.co";

beforeEach(() => {
  vi.clearAllMocks();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("isToken", () => {
  it("accepts a UUID and rejects anything else, including null", () => {
    expect(isToken(TOKEN)).toBe(true);
    expect(isToken(TOKEN.toUpperCase())).toBe(true);
    expect(isToken(null)).toBe(false);
    expect(isToken("")).toBe(false);
    expect(isToken(`${TOKEN}x`)).toBe(false);
  });
});

describe("unsubscribe", () => {
  it("returns true only when the store reports the subscription unsubscribed", async () => {
    mocks.rpc.mockResolvedValueOnce({ status: "unsubscribed" });
    expect(await unsubscribe(TOKEN)).toBe(true);
    expect(mocks.rpc).toHaveBeenCalledWith("site_newsletter_unsubscribe", { p_token: TOKEN });

    for (const status of ["missing", "none", "pending", "confirmed"]) {
      mocks.rpc.mockResolvedValueOnce({ status });
      expect(await unsubscribe(TOKEN)).toBe(false);
    }
  });
});

describe("confirm", () => {
  it("returns false and mails nothing when the store does not confirm the subscription", async () => {
    mocks.rpc.mockResolvedValueOnce({ status: "missing" });
    expect(await confirm(TOKEN, BASE)).toBe(false);
    expect(mocks.welcome).not.toHaveBeenCalled();
  });

  it("sends the welcome mail with the unsubscribe link and returns true", async () => {
    mocks.rpc.mockResolvedValueOnce({ status: "confirmed", email: "ada@example.com", token: TOKEN });
    mocks.welcome.mockResolvedValueOnce(true);
    expect(await confirm(TOKEN, BASE)).toBe(true);
    expect(mocks.welcome).toHaveBeenCalledWith("ada@example.com", `${BASE}/newsletter/unsubscribe?token=${TOKEN}`);
  });

  it("still returns true when the welcome mail rejects, and logs the failure", async () => {
    mocks.rpc.mockResolvedValueOnce({ status: "confirmed", email: "ada@example.com", token: TOKEN });
    mocks.welcome.mockRejectedValueOnce(new Error("smtp down"));
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(await confirm(TOKEN, BASE)).toBe(true);
    expect(log).toHaveBeenCalledWith("newsletter welcome failed", { hop: "newsletter-welcome" });
  });

  it("still returns true when the welcome mail reports failure, and logs it", async () => {
    mocks.rpc.mockResolvedValueOnce({ status: "confirmed", email: "ada@example.com", token: TOKEN });
    mocks.welcome.mockResolvedValueOnce(false);
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(await confirm(TOKEN, BASE)).toBe(true);
    expect(log).toHaveBeenCalledWith("newsletter welcome failed", { hop: "newsletter-welcome" });
  });
});
