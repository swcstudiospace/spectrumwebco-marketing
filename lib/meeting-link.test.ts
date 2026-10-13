import { describe, expect, it, vi } from "vitest";
import { readEmailKey, stripFragment, takeEmailKey } from "./meeting-link";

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

describe("takeEmailKey", () => {
  const location = (hash: string) => ({ hash, pathname: "/meeting/abc", search: "?state=x" });
  const history = () => {
    const replaceState = vi.fn();
    return { replaceState };
  };

  it("returns the key and clears the fragment with the live path and search", () => {
    const seen = history();
    expect(takeEmailKey(location(`#k=${KEY}`), seen)).toBe(KEY);
    expect(seen.replaceState).toHaveBeenCalledTimes(1);
    expect(seen.replaceState).toHaveBeenCalledWith(null, "", "/meeting/abc?state=x");
  });

  it("clears a malformed k without returning it", () => {
    const seen = history();
    expect(takeEmailKey(location("#k=XYZ"), seen)).toBeNull();
    expect(seen.replaceState).toHaveBeenCalledTimes(1);
  });

  it("touches nothing when k is absent", () => {
    const seen = history();
    expect(takeEmailKey(location(""), seen)).toBeNull();
    expect(takeEmailKey(location("#other=1"), seen)).toBeNull();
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
