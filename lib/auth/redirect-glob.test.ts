import { describe, expect, it } from "vitest";
import { globToRegExp, isRedirectAllowed, matchesAllowEntry } from "./redirect-glob";

const SITE = "https://www.example.test";

describe("redirect allow-list globs (Supabase semantics: separators are . and /)", () => {
  it.each([
    // The documented examples.
    ["http://localhost:3000/*", "http://localhost:3000/foo", true],
    ["http://localhost:3000/*", "http://localhost:3000/foo/bar", false],
    ["http://localhost:3000/*", "http://localhost:3000/foo/", false],
    ["http://localhost:3000/**", "http://localhost:3000/foo", true],
    ["http://localhost:3000/**", "http://localhost:3000/foo/bar", true],
    ["http://localhost:3000/**", "http://localhost:3000/test/test?test=test", true],
    ["http://localhost:3000/?", "http://localhost:3000/a", true],
    ["http://localhost:3000/?", "http://localhost:3000/foo", false],
    ["http://localhost:3000/[!a-z]", "http://localhost:3000/1", true],
    ["http://localhost:3000/[!a-z]", "http://localhost:3000/a", false],
    // Exact entries and trailing slashes are literal.
    [`${SITE}/auth/confirm`, `${SITE}/auth/confirm`, true],
    [`${SITE}/auth/confirm`, `${SITE}/auth/confirm/`, false],
    [`${SITE}/auth/confirm/`, `${SITE}/auth/confirm`, false],
    // The query string is part of what is matched; the fragment is not.
    [`${SITE}/auth/callback`, `${SITE}/auth/callback?next=%2Faccount&provider=google`, false],
    [`${SITE}/auth/callback*`, `${SITE}/auth/callback?next=%2Faccount&provider=google`, true],
    [`${SITE}/auth/callback?next=%2Faccount&provider=google`, `${SITE}/auth/callback?next=%2Faccount&provider=google`, true],
    [`${SITE}/auth/callback`, `${SITE}/auth/callback#access_token=abc`, true],
    // Host wildcards stop at a dot; ** does not.
    ["https://*.vercel.app/**", "https://preview.vercel.app/auth/callback", true],
    ["https://*.vercel.app/**", "https://a.b.vercel.app/auth/callback", false],
    ["https://**.vercel.app/**", "https://a.b.vercel.app/auth/callback", true],
    ["https://*-team.vercel.app/**", "https://site-abc-team.vercel.app/x", true],
    ["https://*.example.test/**", "https://www.example.test.evil.example/x", false],
    // A path-only entry never covers the callback or the confirm URL.
    [`${SITE}/account`, `${SITE}/auth/callback?next=%2Faccount&provider=google`, false],
    [`${SITE}/account`, `${SITE}/auth/confirm`, false],
    [`${SITE}/account/**`, `${SITE}/auth/confirm`, false],
    // Escapes, sets, alternatives.
    [`${SITE}/a\\*b`, `${SITE}/a*b`, true],
    [`${SITE}/a\\*b`, `${SITE}/axb`, false],
    [`${SITE}/[ab]`, `${SITE}/a`, true],
    [`${SITE}/[ab]`, `${SITE}/c`, false],
    [`${SITE}/auth/{callback,confirm}`, `${SITE}/auth/confirm`, true],
    [`${SITE}/auth/{callback,confirm}`, `${SITE}/auth/start`, false],
  ])("%s against %s: %s", (entry, url, expected) => {
    expect(matchesAllowEntry(entry, url)).toBe(expected);
  });

  it("matches nothing, and never throws, for a pattern that does not compile", () => {
    for (const pattern of ["https://x/[", "https://x/[]", "https://x/{a,b", "https://x/\\"]) {
      expect(globToRegExp(pattern), pattern).toBeNull();
      expect(matchesAllowEntry(pattern, "https://x/a")).toBe(false);
    }
  });
});

describe("isRedirectAllowed", () => {
  const callback = `${SITE}/auth/callback?next=%2Faccount&provider=google`;

  it("always accepts a URL on the Site URL (same scheme, host and port), whatever the list says", () => {
    expect(isRedirectAllowed(callback, `${SITE}/`, "")).toBe(true);
    expect(isRedirectAllowed(`${SITE}/anything`, SITE, `${SITE}/account`)).toBe(true);
  });

  it("does not treat another scheme, host or port as the Site URL", () => {
    expect(isRedirectAllowed(callback, "http://www.example.test", "")).toBe(false);
    expect(isRedirectAllowed(callback, "https://www.example.test:8443", "")).toBe(false);
    expect(isRedirectAllowed(callback, "https://other.example", "")).toBe(false);
    expect(isRedirectAllowed(callback, "not a url", "")).toBe(false);
  });

  it("falls back to the comma-separated allow-list, ignoring blanks and spaces", () => {
    expect(isRedirectAllowed(callback, "https://other.example", ` https://*.vercel.app/** , ${SITE}/auth/callback* ,,`)).toBe(true);
    expect(isRedirectAllowed(callback, "https://other.example", `${SITE}/account`)).toBe(false);
  });
});
