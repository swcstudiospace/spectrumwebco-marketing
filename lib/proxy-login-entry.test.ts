import { NextRequest } from "next/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("../config/login-entry", () => ({
  loginEntry: {
    canonical: "https://www.spectrumweb.co",
    aliases: ["login-alt.example.test"],
    entries: [{ name: "primary", url: "https://www.spectrumweb.co" }],
    health: {
      path: "/login",
      expectStatus: [200, 302],
      marker: "Sign in",
      timeoutMs: 3000,
      intervalMs: 10000,
      unhealthyAfter: 3,
      healthyAfter: 5,
    },
    pinnedEntry: null,
  },
}));

import { proxy } from "../proxy";

describe("proxy alias redirect", () => {
  it("moves an alias login request to the canonical host, path and query intact", async () => {
    const res = await proxy(new NextRequest("https://login-alt.example.test/login?next=%2Fguides&state=abc"));
    expect(res.status).toBe(302);
    expect(res.headers.get("location")).toBe("https://www.spectrumweb.co/login?next=%2Fguides&state=abc");
  });

  it("does not redirect the canonical host", async () => {
    const res = await proxy(new NextRequest("https://www.spectrumweb.co/login?next=%2Fguides"));
    expect(res.headers.get("location")).toBeNull();
  });
});
