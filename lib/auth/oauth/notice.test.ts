import { describe, expect, it } from "vitest";
import { androidChromeIntent, handoffUrl } from "./notice";

describe("handoffUrl", () => {
  it("encodes next so it survives as one parameter", () => {
    const url = new URL(handoffUrl("https://site.test", "/a?b=1&c=2#d"));
    expect(url.origin).toBe("https://site.test");
    expect(url.pathname).toBe("/login");
    expect(url.searchParams.get("next")).toBe("/a?b=1&c=2#d");
  });
});

describe("androidChromeIntent", () => {
  it("opens the same page in Chrome and falls back to the https URL", () => {
    const target = handoffUrl("https://site.test", "/a?b=1&c=2");
    const intent = androidChromeIntent(target);
    expect(intent).toMatch(/^intent:\/\/site\.test\/login\?next=/);
    const pairs = (intent ?? "").split("#Intent;")[1]?.split(";").filter(Boolean) ?? [];
    const fields = new Map(pairs.map((field): [string, string] => [field.slice(0, field.indexOf("=")), field.slice(field.indexOf("=") + 1)]));
    expect(fields.get("scheme")).toBe("https");
    expect(fields.get("package")).toBe("com.android.chrome");
    expect(decodeURIComponent(fields.get("S.browser_fallback_url") ?? "")).toBe(target);
    expect(intent?.endsWith(";end")).toBe(true);
  });

  it("is null for anything that is not an https URL", () => {
    expect(androidChromeIntent("http://site.test/login")).toBeNull();
    expect(androidChromeIntent("intent://site.test/login")).toBeNull();
    expect(androidChromeIntent("not a url")).toBeNull();
    expect(androidChromeIntent("")).toBeNull();
  });

  it("never lets a semicolon from the input end a field of the intent", () => {
    const intent = androidChromeIntent("https://site.test/a;package=evil?x=1;S.browser_fallback_url=https://evil.test");
    const fields = (intent ?? "").split("#Intent;")[1]?.split(";") ?? [];
    expect(fields).toHaveLength(4);
    expect(fields[1]).toBe("package=com.android.chrome");
    expect(fields.at(-1)).toBe("end");
  });
});
