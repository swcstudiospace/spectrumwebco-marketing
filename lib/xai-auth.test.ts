import { afterEach, describe, expect, it, vi } from "vitest";
import { authorizeUrl, clearVoiceBearerCache, pkcePair, resolveVoiceBearer, surfaceError, XAI_CLIENT_ID } from "./xai-auth";

describe("Grok PKCE", () => {
  afterEach(() => {
    clearVoiceBearerCache();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("builds a public PKCE authorize URL and keeps the verifier off it", () => {
    const pair = pkcePair();
    const url = new URL(authorizeUrl(pair));
    expect(url.origin).toBe("https://auth.x.ai");
    expect(url.searchParams.get("client_id")).toBe(XAI_CLIENT_ID);
    expect(url.searchParams.get("code_challenge_method")).toBe("S256");
    expect(url.searchParams.get("code_challenge")).toBe(pair.challenge);
    expect(url.searchParams.get("redirect_uri")).toBe("http://127.0.0.1:56121/callback");
    expect(url.searchParams.get("plan")).toBe("generic");
    expect(url.searchParams.get("scope")).toContain("offline_access");
    expect(url.toString()).not.toContain(pair.verifier);
    expect(url.toString()).not.toContain("client_secret");
  });

  it("uses a refreshed subscription token and never substitutes the API key for OAuth", async () => {
    const fetcher = vi.fn().mockResolvedValue(Response.json({ access_token: "access-1", expires_in: 3600 }));
    vi.stubGlobal("fetch", fetcher);
    const oauth = await resolveVoiceBearer({ XAI_OAUTH_REFRESH_TOKEN: "refresh-1", XAI_API_KEY: "api-key" });
    expect(oauth).toEqual({ token: "access-1", source: "oauth", provider: "grok-super-heavy" });
    const body = new URLSearchParams(String(fetcher.mock.calls[0]?.[1]?.body));
    expect(body.get("grant_type")).toBe("refresh_token");
    expect(body.get("client_id")).toBe(XAI_CLIENT_ID);
    expect(String(fetcher.mock.calls[0]?.[0])).toBe("https://auth.x.ai/oauth2/token");
    fetcher.mockRejectedValueOnce(new Error("nope"));
    clearVoiceBearerCache();
    // OAuth is exclusive once configured (commit 6234df8): a failed refresh yields no bearer, never the API key.
    const failedRefresh = await resolveVoiceBearer({ XAI_OAUTH_REFRESH_TOKEN: "refresh-2", XAI_API_KEY: "api-key" });
    expect(failedRefresh).toBeNull();
    expect(await resolveVoiceBearer({ XAI_API_KEY: "api-key" })).toEqual({ token: "api-key", source: "api-key", provider: "grok-super-heavy" });
    expect(await resolveVoiceBearer({})).toBeNull();
  });
});

describe("surfaceError", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("redacts bearer tokens and long secret-shaped strings completely, with no fragments logged", () => {
    const logged = vi.spyOn(console, "error").mockImplementation(() => {});
    const secret = "xai-token-ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    const result = surfaceError(new Error(`refresh failed for ${secret}; Bearer ${secret}`), "oauth_refresh");
    expect(result.surfaced).toBe("refresh failed for [redacted]; Bearer [redacted]");
    expect(logged).toHaveBeenCalledWith("[security-degradation-logic] surfaceError", { hop: "oauth_refresh", msg: result.surfaced });
  });
});
