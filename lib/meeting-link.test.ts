import { describe, expect, it, vi } from "vitest";
import { readEmailKey, stripFragment } from "./meeting-link";

const KEY = "b".repeat(32);

describe("readEmailKey", () => {
  it("returns the key when k carries a valid value", () => {
    expect(readEmailKey(`#k=${KEY}`)).toEqual({ present: true, key: KEY });
  });

  it("returns absent without strip for an empty or bare hash", () => {
    expect(readEmailKey("")).toEqual({ present: false, key: null });
    expect(readEmailKey("#")).toEqual({ present: false, key: null });
  });

  it("marks present with a null key for malformed values", () => {
    expect(readEmailKey("#k=")).toEqual({ present: true, key: null });
    expect(readEmailKey("#k=XYZ")).toEqual({ present: true, key: null });
    expect(readEmailKey(`#k=${"b".repeat(31)}`)).toEqual({ present: true, key: null });
    expect(readEmailKey(`#k=${"B".repeat(32)}`)).toEqual({ present: true, key: null });
    expect(readEmailKey(`#k=k=${KEY}`)).toEqual({ present: true, key: null });
  });

  it("ignores other parameters", () => {
    expect(readEmailKey("#other=1")).toEqual({ present: false, key: null });
  });

  it("parses the same with or without the hash mark", () => {
    expect(readEmailKey(`k=${KEY}`)).toEqual({ present: true, key: KEY });
  });

  it("takes the first value when k repeats", () => {
    expect(readEmailKey(`#k=${KEY}&k=${"c".repeat(32)}`)).toEqual({ present: true, key: KEY });
  });
});

describe("captureEmailKey", () => {
  // Each case re-imports an isolated module instance: the capture store is
  // module state, so a static import cannot isolate cases from each other.
  const TOKEN = "a".repeat(32);
  const location = (hash: string) => ({ hash, pathname: "/meeting/abc", search: "?state=x" });
  const history = () => {
    const replaceState = vi.fn();
    return { replaceState };
  };

  it("returns the captured key on a second call with a cleared hash", async () => {
    vi.resetModules();
    const { captureEmailKey } = await import("./meeting-link");
    const first = history();
    expect(captureEmailKey(TOKEN, location(`#k=${KEY}`), first)).toBe(KEY);
    expect(first.replaceState).toHaveBeenCalledTimes(1);
    expect(first.replaceState).toHaveBeenCalledWith(null, "", "/meeting/abc?state=x");
    const second = history();
    expect(captureEmailKey(TOKEN, location(""), second)).toBe(KEY);
    expect(second.replaceState).not.toHaveBeenCalled();
  });

  it("returns null for another token", async () => {
    vi.resetModules();
    const { captureEmailKey } = await import("./meeting-link");
    const seen = history();
    expect(captureEmailKey(TOKEN, location(`#k=${KEY}`), seen)).toBe(KEY);
    expect(captureEmailKey("c".repeat(32), location(""), history())).toBeNull();
  });

  it("clears a malformed key without storing it", async () => {
    vi.resetModules();
    const { captureEmailKey } = await import("./meeting-link");
    const seen = history();
    expect(captureEmailKey(TOKEN, location("#k=XYZ"), seen)).toBeNull();
    expect(seen.replaceState).toHaveBeenCalledTimes(1);
    expect(captureEmailKey(TOKEN, location(""), history())).toBeNull();
  });

  it("returns null when no hash was ever captured", async () => {
    vi.resetModules();
    const { captureEmailKey } = await import("./meeting-link");
    const seen = history();
    expect(captureEmailKey(TOKEN, location(""), seen)).toBeNull();
    expect(seen.replaceState).not.toHaveBeenCalled();
  });
});

describe("stripFragment", () => {
  it("leaves a plain URL untouched", () => {
    const event = { type: "pageview" as const, url: "https://www.spectrumweb.co/meeting/abc" };
    expect(stripFragment(event)).toEqual(event);
  });

  it("cuts a keyed URL at the hash", () => {
    expect(stripFragment({ type: "pageview" as const, url: `https://www.spectrumweb.co/meeting/abc#k=${KEY}` })).toEqual({
      type: "pageview",
      url: "https://www.spectrumweb.co/meeting/abc",
    });
  });
});
