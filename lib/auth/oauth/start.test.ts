import { describe, expect, it } from "vitest";
import { callbackUrl, isOAuthProvider, oauthOptions, startHref } from "./start";

const NEXTS = ["/account", "/a?x=1&y=2", "/p#frag", "/with space", "/pct%2Fslash", "/a&next=/evil"];

describe("isOAuthProvider", () => {
  it("accepts exactly google and x", () => {
    expect(isOAuthProvider("google")).toBe(true);
    expect(isOAuthProvider("x")).toBe(true);
    for (const value of ["", "GOOGLE", "X", "facebook", "x/", "google ", "twitter"]) expect(isOAuthProvider(value), JSON.stringify(value)).toBe(false);
  });
});

describe("startHref and callbackUrl", () => {
  it("round-trip next unchanged through the query string", () => {
    for (const next of NEXTS) {
      const start = new URL(startHref("google", next), "https://site.test");
      expect(start.pathname).toBe("/auth/start/google");
      expect(start.searchParams.get("next")).toBe(next);
      expect([...start.searchParams.keys()]).toEqual(["next"]);

      const callback = new URL(callbackUrl("https://site.test", next, "x"));
      expect(callback.pathname).toBe("/auth/callback");
      expect(callback.searchParams.get("next")).toBe(next);
      expect(callback.searchParams.get("provider")).toBe("x");
    }
  });
});

describe("oauthOptions", () => {
  it("asks Google, and only Google, to show the account chooser", () => {
    expect(oauthOptions("google", "https://site.test", "/account").queryParams).toEqual({ prompt: "select_account" });
    expect(oauthOptions("x", "https://site.test", "/account").queryParams).toBeUndefined();
  });

  it("never sets skipBrowserRedirect, which the server would forward to the identity provider", () => {
    for (const provider of ["google", "x"] as const) expect(oauthOptions(provider, "https://site.test", "/account")).not.toHaveProperty("skipBrowserRedirect");
  });

  it("points redirectTo at the callback with the provider", () => {
    const { redirectTo } = oauthOptions("x", "https://site.test", "/a?b=1");
    expect(redirectTo).toBe(callbackUrl("https://site.test", "/a?b=1", "x"));
  });
});
