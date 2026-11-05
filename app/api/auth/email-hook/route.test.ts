import { Buffer } from "node:buffer";
import { createHmac } from "node:crypto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { AuthEmail } from "@/lib/auth-email";
import { site } from "@/lib/content";
import { must } from "@/lib/must";
import { POST } from "./route";

const mocks = vi.hoisted(() => ({
  mailAuth: vi.fn<(mail: AuthEmail) => Promise<boolean>>(),
  emailReady: vi.fn<() => boolean>(),
}));

vi.mock("@/lib/mailers", () => ({ mailAuth: mocks.mailAuth }));
vi.mock("@/lib/email", () => ({ emailReady: mocks.emailReady }));

const KEY = Buffer.from("spectrum-web-co-route-test-key");
const SECRET = `v1,whsec_${KEY.toString("base64")}`;

type HookRequestOptions = {
  secret?: Buffer;
  signed?: boolean;
  url?: string;
  headers?: Record<string, string>;
  signatureBody?: string;
};

function rawHookRequest(
  body: string,
  {
    secret = KEY,
    signed = true,
    url = "https://www.spectrumweb.co/api/auth/email-hook",
    headers: extraHeaders = {},
    signatureBody = body,
  }: HookRequestOptions = {},
) {
  const id = "msg_route_test";
  const ts = String(Math.floor(Date.now() / 1000));
  const headers: Record<string, string> = {
    "content-type": "application/json",
    "webhook-id": id,
    "webhook-timestamp": ts,
    ...extraHeaders,
  };
  if (signed)
    headers["webhook-signature"] = `v1,${createHmac("sha256", secret).update(`${id}.${ts}.${signatureBody}`).digest("base64")}`;
  return new Request(url, { method: "POST", headers, body });
}

function hookRequest(payload: unknown, options: HookRequestOptions = {}) {
  return rawHookRequest(JSON.stringify(payload), options);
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

function linkOf(mail: AuthEmail) {
  if ("confirmationUrl" in mail.props) return new URL(mail.props.confirmationUrl);
  if ("actionLink" in mail.props) return new URL(mail.props.actionLink);
  throw new Error(`${mail.template} has no action link`);
}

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

describe("POST /api/auth/email-hook canonical links", () => {
  const hostileRequest = {
    url: "https://request-attacker.example/api/auth/email-hook",
    headers: {
      host: "host-attacker.example",
      origin: "https://origin-attacker.example",
      forwarded: "proto=https;host=forwarded-attacker.example",
      "x-forwarded-host": "forwarded-attacker.example",
      "x-forwarded-proto": "http",
    },
  };

  it.each([undefined, "", " \t "])(
    "uses the public fallback rather than webhook authority when the setting is %j",
    async (setting) => {
      vi.stubEnv("NEXT_PUBLIC_SITE_URL", setting);
      for (const type of ["magiclink", "recovery"]) {
        mocks.mailAuth.mockClear();
        const res = await POST(hookRequest(payload({ email_action_type: type, redirect_to: "" }), hostileRequest));
        expect(res.status).toBe(200);
        expect(mocks.mailAuth).toHaveBeenCalledTimes(1);
        const link = linkOf(must(mocks.mailAuth.mock.calls[0], "mailAuth call")[0]);
        expect(link.origin).toBe(new URL(site.url).origin);
        expect(link.pathname).toBe("/auth/confirm");
        expect(Object.fromEntries(link.searchParams)).toEqual({
          token_hash: "pkce_hash_for_new",
          type,
          next: "/account",
        });
        expect(link.href).not.toContain("attacker.example");
      }
    },
  );

  it("normalizes the configured public origin and preserves a signed same-app return path", async () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", " https://public.example/deployment?ignored=1#ignored ");
    const res = await POST(
      hookRequest(
        payload({
          email_action_type: "magiclink",
          redirect_to: "https://public.example/auth/callback?next=%2Fguides%2Fagents%3Fref%3Dmail",
        }),
        hostileRequest,
      ),
    );
    expect(res.status).toBe(200);
    expect(mocks.mailAuth).toHaveBeenCalledTimes(1);
    const link = linkOf(must(mocks.mailAuth.mock.calls[0], "mailAuth call")[0]);
    expect(`${link.origin}${link.pathname}`).toBe("https://public.example/auth/confirm");
    expect(Object.fromEntries(link.searchParams)).toEqual({
      token_hash: "pkce_hash_for_new",
      type: "magiclink",
      next: "/guides/agents?ref=mail",
    });
    expect(link.hash).toBe("");
  });

  it.each([
    "https://os.swcstudio.space/auth/callback?next=%2Fworkspace",
    "http://localhost:3000/auth/callback?next=%2Faccount",
    "https://request-attacker.example/auth/callback?next=%2Faccount",
  ])("never carries a cross-app redirect into the link and falls back to /account: %s", async (redirect_to) => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", undefined);
    const res = await POST(hookRequest(payload({ email_action_type: "magiclink", redirect_to }), hostileRequest));
    expect(res.status).toBe(200);
    expect(mocks.mailAuth).toHaveBeenCalledTimes(1);
    const link = linkOf(must(mocks.mailAuth.mock.calls[0], "mailAuth call")[0]);
    expect(link.origin).toBe(new URL(site.url).origin);
    expect(link.pathname).toBe("/auth/confirm");
    expect(Object.fromEntries(link.searchParams)).toEqual({
      token_hash: "pkce_hash_for_new",
      type: "magiclink",
      next: "/account",
    });
  });

  it("keeps both email-change recipients on the app's own confirm route", async () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "");
    const redirect_to = "https://os.swcstudio.space/auth/callback";
    const event = payload(
      { email_action_type: "email_change", redirect_to, token_hash_new: "pkce_hash_for_current" },
      { new_email: "priya.raman@harbourlogistics.com.au" },
    );
    const res = await POST(hookRequest(event, hostileRequest));
    expect(res.status).toBe(200);
    expect(sentTo()).toEqual([
      ["ChangeEmail", "priya@harbourlogistics.com.au"],
      ["ChangeEmail", "priya.raman@harbourlogistics.com.au"],
    ]);
    const links = mocks.mailAuth.mock.calls.map(([mail]) => linkOf(mail));
    expect(links.map((link) => Object.fromEntries(link.searchParams))).toEqual([
      { token_hash: "pkce_hash_for_current", type: "email_change", next: "/account" },
      { token_hash: "pkce_hash_for_new", type: "email_change", next: "/account" },
    ]);
    for (const link of links) {
      expect(link.origin).toBe(new URL(site.url).origin);
      expect(link.pathname).toBe("/auth/confirm");
    }
  });
});

describe("POST /api/auth/email-hook raw signed protocol", () => {
  it("verifies whitespace, escapes and split multibyte UTF-8 without reserializing the body", async () => {
    const body = ` \n${JSON.stringify(
      payload({ email_action_type: "magiclink", redirect_to: "" }, { pad: "café 雪\n\"quoted\"\\escaped" }),
      null,
      2,
    ).replace("café", "caf\\u00e9")}\r\n`;
    const signed = rawHookRequest(body);
    const bytes = Buffer.from(body);
    const split = bytes.indexOf(Buffer.from("雪")) + 1;
    const stream = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(bytes.subarray(0, split));
        controller.enqueue(bytes.subarray(split, split + 1));
        controller.enqueue(bytes.subarray(split + 1));
        controller.close();
      },
    });
    const res = await POST(new Request(signed.url, {
      method: "POST",
      headers: signed.headers,
      body: stream,
      duplex: "half",
    } as RequestInit));
    expect(res.status).toBe(200);
    expect(mocks.mailAuth).toHaveBeenCalledTimes(1);
    expect(linkOf(must(mocks.mailAuth.mock.calls[0], "mailAuth call")[0]).searchParams.get("token_hash")).toBe("pkce_hash_for_new");
    expect(stream.locked).toBe(false);
  });

  it("rejects a signature for reserialized JSON even when the parsed payload would be identical", async () => {
    const signatureBody = JSON.stringify(payload({ email_action_type: "magiclink" }));
    const res = await POST(rawHookRequest(` \n${signatureBody}\r\n`, { signatureBody }));
    expect(res.status).toBe(401);
    expect((await res.json()).error.http_code).toBe(401);
    expect(mocks.emailReady).not.toHaveBeenCalled();
    expect(mocks.mailAuth).not.toHaveBeenCalled();
  });

  it.each(["", "{broken", "null", "[]", "42"])(
    "rejects signed malformed or unusable payload %j before email configuration or delivery",
    async (body) => {
      const res = await POST(rawHookRequest(body));
      expect(res.status).toBe(400);
      expect((await res.json()).error.http_code).toBe(400);
      expect(mocks.emailReady).not.toHaveBeenCalled();
      expect(mocks.mailAuth).not.toHaveBeenCalled();
    },
  );

  it("checks the signature before parsing malformed JSON", async () => {
    const res = await POST(rawHookRequest("{broken", { signed: false }));
    expect(res.status).toBe(401);
    expect(mocks.emailReady).not.toHaveBeenCalled();
    expect(mocks.mailAuth).not.toHaveBeenCalled();
  });

  it.each([true, false])("keeps the BOM in signature input (signed with BOM: %s)", async (signedWithBom) => {
    const json = JSON.stringify(payload({ email_action_type: "magiclink" }));
    const res = await POST(rawHookRequest(`\uFEFF${json}`, { signatureBody: signedWithBom ? `\uFEFF${json}` : json }));
    // The exact signed BOM reaches JSON.parse, which rejects it; removing it before verification would change the verdict.
    expect(res.status).toBe(signedWithBom ? 400 : 401);
    expect((await res.json()).error.http_code).toBe(signedWithBom ? 400 : 401);
    expect(mocks.emailReady).not.toHaveBeenCalled();
    expect(mocks.mailAuth).not.toHaveBeenCalled();
  });
});

describe("POST /api/auth/email-hook body limit", () => {
  const LIMIT = 32 * 1024;
  const sized = (bytes: number) => {
    const base = payload({ email_action_type: "magiclink" }, { pad: "" });
    const pad = bytes - Buffer.byteLength(JSON.stringify(base));
    return payload({ email_action_type: "magiclink" }, { pad: "x".repeat(pad) });
  };

  it("verifies the signature over the exact body at the limit and refuses one byte more with 413 before verifying", async () => {
    expect((await POST(hookRequest(sized(LIMIT)))).status).toBe(200);
    const over = await POST(hookRequest(sized(LIMIT + 1)));
    expect(over.status).toBe(413);
    expect(await over.json()).toEqual({ error: { http_code: 413, message: "Payload too large" } });
    // The refusal comes first: an unsigned oversize body is 413, not 401.
    expect((await POST(hookRequest(sized(LIMIT + 1), { signed: false }))).status).toBe(413);
    expect(mocks.mailAuth).toHaveBeenCalledTimes(1);
  });

  it("refuses a chunked oversize body that declares no length", async () => {
    const chunk = new TextEncoder().encode("x".repeat(LIMIT / 2 + 1));
    const body = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(chunk);
        controller.enqueue(chunk);
        controller.close();
      },
    });
    const res = await POST(new Request("https://www.spectrumweb.co/api/auth/email-hook", { method: "POST", body, duplex: "half" } as RequestInit));
    expect(res.status).toBe(413);
  });
});

describe("POST /api/auth/email-hook early body refusals", () => {
  const LIMIT = 32 * 1024;

  it("refuses a declared oversized body without pulling it or checking email configuration", async () => {
    const pull = vi.fn();
    const stream = new ReadableStream<Uint8Array>({ pull }, { highWaterMark: 0 });
    const res = await POST(new Request("https://request-attacker.example/api/auth/email-hook", {
      method: "POST",
      headers: { "content-length": String(LIMIT + 1) },
      body: stream,
      duplex: "half",
    } as RequestInit));
    expect(res.status).toBe(413);
    expect((await res.json()).error.http_code).toBe(413);
    expect(pull).not.toHaveBeenCalled();
    expect(stream.locked).toBe(false);
    expect(mocks.emailReady).not.toHaveBeenCalled();
    expect(mocks.mailAuth).not.toHaveBeenCalled();
  });

  it.each([undefined, "1"])("cancels actual oversized bytes with Content-Length %j before sending", async (length) => {
    const base = payload({ email_action_type: "magiclink" }, { pad: "" });
    const body = JSON.stringify({
      ...base,
      user: { ...base.user, pad: "x".repeat(LIMIT + 1 - Buffer.byteLength(JSON.stringify(base))) },
    });
    const signed = rawHookRequest(body);
    if (length !== undefined) signed.headers.set("content-length", length);
    const bytes = Buffer.from(body);
    const cancel = vi.fn();
    let chunk = 0;
    const stream = new ReadableStream<Uint8Array>({
      pull(controller) {
        controller.enqueue(chunk++ === 0 ? bytes.subarray(0, LIMIT) : bytes.subarray(LIMIT));
      },
      cancel,
    }, { highWaterMark: 0 });
    const res = await POST(new Request(signed.url, {
      method: "POST",
      headers: signed.headers,
      body: stream,
      duplex: "half",
    } as RequestInit));
    expect(res.status).toBe(413);
    expect((await res.json()).error.http_code).toBe(413);
    expect(cancel).toHaveBeenCalledTimes(1);
    expect(stream.locked).toBe(false);
    expect(mocks.emailReady).not.toHaveBeenCalled();
    expect(mocks.mailAuth).not.toHaveBeenCalled();
  });
});
