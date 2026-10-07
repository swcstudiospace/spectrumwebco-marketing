import { Buffer } from "node:buffer";
import { createHmac } from "node:crypto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { AuthEmail } from "@/lib/auth-email";
import { POST } from "./route";

const mocks = vi.hoisted(() => ({
  mailAuth: vi.fn<(mail: AuthEmail) => Promise<boolean>>(),
  emailReady: vi.fn<() => boolean>(),
}));

vi.mock("@/lib/mailers", () => ({ mailAuth: mocks.mailAuth }));
vi.mock("@/lib/email", () => ({ emailReady: mocks.emailReady }));

const KEY = Buffer.from("spectrum-web-co-route-test-key");
const SECRET = `v1,whsec_${KEY.toString("base64")}`;

function hookRequest(payload: unknown, { secret = KEY, signed = true }: { secret?: Buffer; signed?: boolean } = {}) {
  const body = JSON.stringify(payload);
  const id = "msg_route_test";
  const ts = String(Math.floor(Date.now() / 1000));
  const headers: Record<string, string> = {
    "content-type": "application/json",
    "webhook-id": id,
    "webhook-timestamp": ts,
  };
  if (signed)
    headers["webhook-signature"] = `v1,${createHmac("sha256", secret).update(`${id}.${ts}.${body}`).digest("base64")}`;
  return new Request("https://www.spectrumweb.co/api/auth/email-hook", { method: "POST", headers, body });
}

const payload = (email_data: Record<string, string>, user: Record<string, string> = {}) => ({
  user: { id: "8484b834-f29e-4af2-bf42-80644d154f76", email: "priya@harbourlogistics.com.au", ...user },
  email_data: {
    token: "305805",
    token_hash: "pkce_hash_for_new",
    redirect_to: "https://www.spectrumweb.co/auth/callback?next=%2Faccount",
    site_url: "https://xpfoidcvbwmpbwodjvqb.supabase.co/auth/v1",
    token_new: "",
    token_hash_new: "",
    ...email_data,
  },
});

const sentTo = () => mocks.mailAuth.mock.calls.map(([mail]) => [mail.template, mail.to]);

beforeEach(() => {
  vi.stubEnv("SEND_EMAIL_HOOK_SECRET", SECRET);
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://www.spectrumweb.co");
  vi.spyOn(console, "error").mockImplementation(() => undefined);
  mocks.mailAuth.mockReset().mockResolvedValue(true);
  mocks.emailReady.mockReset().mockReturnValue(true);
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("POST /api/auth/email-hook", () => {
  it("sends a signed magic link and answers 200 {}", async () => {
    const res = await POST(hookRequest(payload({ email_action_type: "magiclink" })));
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toContain("application/json");
    expect(await res.json()).toEqual({});
    expect(sentTo()).toEqual([["MagicLink", "priya@harbourlogistics.com.au"]]);
  });

  it("rejects unsigned and wrongly signed requests with 401 and sends nothing", async () => {
    for (const req of [
      hookRequest(payload({ email_action_type: "magiclink" }), { signed: false }),
      hookRequest(payload({ email_action_type: "magiclink" }), { secret: Buffer.from("not-the-secret") }),
    ]) {
      const res = await POST(req);
      expect(res.status).toBe(401);
      expect(res.headers.get("content-type")).toContain("application/json");
      expect(await res.json()).toEqual({ error: { http_code: 401, message: "Invalid webhook signature" } });
    }
    expect(mocks.mailAuth).not.toHaveBeenCalled();
  });

  it("rejects everything while SEND_EMAIL_HOOK_SECRET is unset", async () => {
    vi.stubEnv("SEND_EMAIL_HOOK_SECRET", "");
    const res = await POST(hookRequest(payload({ email_action_type: "magiclink" })));
    expect(res.status).toBe(401);
    expect(mocks.mailAuth).not.toHaveBeenCalled();
  });

  it("sends both secure email change emails", async () => {
    const res = await POST(
      hookRequest(
        payload(
          { email_action_type: "email_change", token_new: "222222", token_hash_new: "pkce_hash_for_current" },
          { new_email: "priya.raman@harbourlogistics.com.au" },
        ),
      ),
    );
    expect(res.status).toBe(200);
    expect(sentTo()).toEqual([
      ["ChangeEmail", "priya@harbourlogistics.com.au"],
      ["ChangeEmail", "priya.raman@harbourlogistics.com.au"],
    ]);
  });

  it("returns an error JSON when sending fails", async () => {
    mocks.mailAuth.mockResolvedValueOnce(false);
    const res = await POST(hookRequest(payload({ email_action_type: "recovery" })));
    expect(res.status).toBe(500);
    expect(await res.json()).toEqual({ error: { http_code: 500, message: "Failed to send email" } });
  });

  it("returns an error JSON when Resend is not configured", async () => {
    mocks.emailReady.mockReturnValue(false);
    const res = await POST(hookRequest(payload({ email_action_type: "signup" })));
    expect(res.status).toBe(500);
    expect(mocks.mailAuth).not.toHaveBeenCalled();
  });

  it("returns 400 for unsupported action types", async () => {
    const res = await POST(hookRequest(payload({ email_action_type: "carrier_pigeon" })));
    expect(res.status).toBe(400);
    expect((await res.json()).error.http_code).toBe(400);
    expect(mocks.mailAuth).not.toHaveBeenCalled();
  });
});
