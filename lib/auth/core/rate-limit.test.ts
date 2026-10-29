import { describe, expect, it } from "vitest";
import { createLimiter } from "./rate-limit";

const from = (address?: string) => new Request("https://www.spectrumweb.co/x", { headers: address ? { "x-forwarded-for": address } : {} });

describe("createLimiter", () => {
  it("allows max requests per window and refuses the next, then resets when the window passes", () => {
    const limited = createLimiter({ windowMs: 1000, max: 3, maxTracked: 10 });
    expect([1, 2, 3, 4].map(() => limited(from("203.0.113.1"), 0))).toEqual([false, false, false, true]);
    expect(limited(from("203.0.113.1"), 999)).toBe(true);
    expect(limited(from("203.0.113.1"), 1000)).toBe(false);
  });

  it("keys on the first forwarded address and keeps clients apart", () => {
    const limited = createLimiter({ windowMs: 1000, max: 1, maxTracked: 10 });
    expect(limited(from("203.0.113.1, 10.0.0.1"), 0)).toBe(false);
    expect(limited(from("203.0.113.1, 10.9.9.9"), 0)).toBe(true);
    expect(limited(from("203.0.113.2"), 0)).toBe(false);
  });

  it("falls back to x-real-ip, then to one shared bucket", () => {
    const limited = createLimiter({ windowMs: 1000, max: 1, maxTracked: 10 });
    const real = () => new Request("https://www.spectrumweb.co/x", { headers: { "x-real-ip": "203.0.113.7" } });
    expect(limited(real(), 0)).toBe(false);
    expect(limited(real(), 0)).toBe(true);
    expect(limited(from(), 0)).toBe(false);
    expect(limited(from(), 0)).toBe(true);
  });

  it("evicts the oldest tracked client once the map is full", () => {
    const limited = createLimiter({ windowMs: 1000, max: 1, maxTracked: 2 });
    limited(from("203.0.113.1"), 0);
    limited(from("203.0.113.2"), 0);
    limited(from("203.0.113.3"), 0);
    // The first client was forgotten, so it starts a fresh window instead of being refused.
    expect(limited(from("203.0.113.1"), 0)).toBe(false);
  });

  it("does not share counters between limiters", () => {
    const a = createLimiter({ windowMs: 1000, max: 1, maxTracked: 10 });
    const b = createLimiter({ windowMs: 1000, max: 1, maxTracked: 10 });
    a(from("203.0.113.1"), 0);
    expect(b(from("203.0.113.1"), 0)).toBe(false);
  });
});
