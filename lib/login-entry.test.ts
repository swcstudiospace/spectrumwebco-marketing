import { describe, expect, it } from "vitest";
import { safeNext } from "./http";
import {
  advance,
  chooseRoute,
  entryRedirect,
  initialEntryState,
  maintenanceResponse,
  probeEntry,
  safeReturnPath,
  transitionLine,
  type EntryState,
  type HealthConfig,
  type Probe,
} from "./login-entry";

const CONFIG = { canonical: "https://www.spectrumweb.co", aliases: ["login-alt.example.test", "login-alt.example.test:8443"] };
const HEALTH: HealthConfig = {
  path: "/login",
  expectStatus: [200, 302],
  marker: "Sign in",
  timeoutMs: 3000,
  intervalMs: 10000,
  unhealthyAfter: 3,
  healthyAfter: 5,
};
const OK: Probe = { ok: true };
const FAIL: Probe = { ok: false, reason: "timeout" };

function run(probes: Probe[]) {
  let state: EntryState = initialEntryState;
  const transitions: string[] = [];
  for (const probe of probes) {
    const next = advance(state, probe, HEALTH);
    state = next.state;
    if (next.transition) transitions.push(`${next.transition.from}->${next.transition.to}:${next.transition.reason}`);
  }
  return { state, transitions };
}

describe("safeReturnPath", () => {
  it("keeps same-origin paths with queries intact", () => {
    expect(safeReturnPath("/account", "/x")).toBe("/account");
    expect(safeReturnPath("/guides/agents?ref=mail&utm=a%20b", "/x")).toBe("/guides/agents?ref=mail&utm=a%20b");
    expect(safeReturnPath("/login?next=%2Fguides%3Fa%3D1%26b%3D2", "/x")).toBe("/login?next=%2Fguides%3Fa%3D1%26b%3D2");
  });

  it("rejects every off-origin spelling the browser would follow", () => {
    for (const value of [
      "//evil.example",
      "/\\evil.example",
      "/%2F%2Fevil.example",
      "/%5Cevil.example",
      "/\t/evil.example",
      "/%09/evil.example",
      "/\n/evil.example",
      "https://evil.example/",
      "javascript:alert(1)",
      "evil.example",
      "",
      "/" + "a".repeat(600),
    ]) {
      expect(safeReturnPath(value, "/fallback"), value).toBe("/fallback");
    }
    expect(safeReturnPath(null, "/fallback")).toBe("/fallback");
  });

  it("is what safeNext uses, so the login page and auth callbacks inherit the rule", () => {
    expect(safeNext("/\\evil.example")).toBe("/account");
    expect(safeNext("/\t/evil.example")).toBe("/account");
    expect(safeNext("/guides")).toBe("/guides");
  });
});

describe("entryRedirect", () => {
  it("sends an alias GET to the canonical host with path and query byte-for-byte", () => {
    const redirect = entryRedirect({ method: "GET", url: "https://login-alt.example.test/login?next=%2Fguides%3Fa%3D1%26b%3D2&state=x" }, CONFIG);
    expect(redirect).toEqual({
      status: 302,
      location: "https://www.spectrumweb.co/login?next=%2Fguides%3Fa%3D1%26b%3D2&state=x",
    });
  });

  it("uses 307 for non-GET so the method survives the hop", () => {
    const redirect = entryRedirect({ method: "POST", url: "https://login-alt.example.test/login" }, CONFIG);
    expect(redirect?.status).toBe(307);
  });

  it("never lets a query choose another host", () => {
    const redirect = entryRedirect({ method: "GET", url: "https://login-alt.example.test/login?next=https://evil.example/&host=evil.example" }, CONFIG);
    expect(new URL(redirect?.location ?? "").host).toBe("www.spectrumweb.co");
    expect(redirect?.location).toContain("next=https://evil.example/&host=evil.example");
  });

  it("is inert for the canonical host, unknown hosts and an empty alias list", () => {
    expect(entryRedirect({ method: "GET", url: "https://www.spectrumweb.co/login" }, CONFIG)).toBeNull();
    expect(entryRedirect({ method: "GET", url: "https://unknown.example.test/login" }, CONFIG)).toBeNull();
    expect(entryRedirect({ method: "GET", url: "https://login-alt.example.test/login" }, { ...CONFIG, aliases: [] })).toBeNull();
  });

  it("is single-hop even when the canonical host is listed as an alias", () => {
    const hop = entryRedirect({ method: "GET", url: "https://www.spectrumweb.co/login" }, { ...CONFIG, aliases: ["www.spectrumweb.co"] });
    expect(hop).toBeNull();
  });
});

describe("failover state", () => {
  it("marks unhealthy only after the configured consecutive failures", () => {
    const two = run([FAIL, FAIL]);
    expect(two.state.health).toBe("healthy");
    expect(two.transitions).toEqual([]);
    const three = run([FAIL, FAIL, FAIL]);
    expect(three.state.health).toBe("unhealthy");
    expect(three.transitions).toEqual(["healthy->unhealthy:timeout"]);
  });

  it("does not flap under alternating failure and success", () => {
    const flap = run([FAIL, OK, FAIL, OK, FAIL, OK, FAIL, OK]);
    expect(flap.transitions).toEqual([]);
    expect(flap.state.health).toBe("healthy");
  });

  it("recovers only after the configured consecutive successes", () => {
    const down = run([FAIL, FAIL, FAIL]);
    const four = advance(down.state, OK, HEALTH);
    let state = four.state;
    for (let i = 0; i < 3; i += 1) state = advance(state, OK, HEALTH).state;
    expect(state.health).toBe("unhealthy");
    const fifth = advance(state, OK, HEALTH);
    expect(fifth.state.health).toBe("healthy");
    expect(fifth.transition).toEqual({ from: "unhealthy", to: "healthy", reason: "recovered" });
    expect(four.transition).toBeNull();
  });
});

describe("chooseRoute", () => {
  const entries = [
    { name: "primary", url: "https://www.spectrumweb.co" },
    { name: "secondary", url: "https://second.example.test" },
  ];
  const healthy = { primary: { health: "healthy", failures: 0, successes: 0 }, secondary: { health: "healthy", failures: 0, successes: 0 } } as const;
  const primaryDown = { ...healthy, primary: { health: "unhealthy", failures: 0, successes: 0 } } as const;

  it("prefers the first healthy entry in config order", () => {
    expect(chooseRoute(entries, healthy, null)?.name).toBe("primary");
    expect(chooseRoute(entries, primaryDown, null)?.name).toBe("secondary");
  });

  it("keeps a manual pin even when the pinned entry is unhealthy", () => {
    expect(chooseRoute(entries, primaryDown, "primary")?.name).toBe("primary");
    expect(chooseRoute(entries, healthy, "secondary")?.name).toBe("secondary");
  });

  it("returns null when nothing is healthy so the maintenance page is served", () => {
    const allDown = { primary: primaryDown.primary, secondary: { health: "unhealthy", failures: 0, successes: 0 } } as const;
    expect(chooseRoute(entries, allDown, null)).toBeNull();
  });
});

describe("probeEntry", () => {
  function fetcherReturning(response: Response | Error) {
    return async (url: string, init: { redirect: "manual"; signal: AbortSignal }) => {
      expect(url).toBe("https://www.spectrumweb.co/login");
      expect(init.redirect).toBe("manual");
      if (response instanceof Error) throw response;
      return response;
    };
  }

  it("passes a 200 that carries the marker", async () => {
    expect(await probeEntry("https://www.spectrumweb.co", HEALTH, fetcherReturning(new Response("<h1>Sign in</h1>", { status: 200 })))).toEqual({ ok: true });
  });

  it("fails a 200 without the marker", async () => {
    expect(await probeEntry("https://www.spectrumweb.co", HEALTH, fetcherReturning(new Response("maintenance", { status: 200 })))).toEqual({ ok: false, reason: "marker" });
  });

  it("accepts a redirect as proof the route answered", async () => {
    expect(await probeEntry("https://www.spectrumweb.co", HEALTH, fetcherReturning(new Response(null, { status: 302 })))).toEqual({ ok: true });
  });

  it("fails an unexpected status and a timeout", async () => {
    expect(await probeEntry("https://www.spectrumweb.co", HEALTH, fetcherReturning(new Response("x", { status: 500 })))).toEqual({ ok: false, reason: "status" });
    const timeout = Object.assign(new Error("slow"), { name: "TimeoutError" });
    expect(await probeEntry("https://www.spectrumweb.co", HEALTH, fetcherReturning(timeout))).toEqual({ ok: false, reason: "timeout" });
    expect(await probeEntry("https://www.spectrumweb.co", HEALTH, fetcherReturning(new Error("reset")))).toEqual({ ok: false, reason: "network" });
  });
});

describe("transition log and maintenance", () => {
  it("logs timestamp, entry, transition and reason with no URL, query or cookie", () => {
    const line = transitionLine(new Date("2026-10-15T09:00:00.000Z"), "primary", { from: "healthy", to: "unhealthy", reason: "timeout" });
    expect(line).toBe("2026-10-15T09:00:00.000Z level=warn entry=primary transition=healthy->unhealthy reason=timeout");
    expect(line).not.toMatch(/https?:|\?|cookie|token/i);
  });

  it("serves 503 with Retry-After and no internal detail", async () => {
    const res = maintenanceResponse();
    expect(res.status).toBe(503);
    expect(res.headers.get("retry-after")).toBe("60");
    expect(res.headers.get("cache-control")).toBe("no-store");
    const body = await res.text();
    expect(body).toContain("Sign-in is briefly unavailable");
    expect(body).not.toMatch(/https?:\/\/|\d+\.\d+\.\d+\.\d+|vercel|stack|Error/i);
  });
});
