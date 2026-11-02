import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { guard } from "./guard";

const SECRET = "site-secret-value";

beforeEach(() => {
  vi.stubEnv("SITE_SERVER_SECRET", SECRET);
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("guard", () => {
  it("accepts the exact secret", () => {
    expect(() => guard(SECRET)).not.toThrow();
  });

  it("refuses a same-length wrong secret, a shorter or longer one, and an empty one", () => {
    expect(() => guard("site-secret-valuX")).toThrow("unauthorized");
    expect(() => guard("site-secret")).toThrow("unauthorized");
    expect(() => guard(`${SECRET}!`)).toThrow("unauthorized");
    expect(() => guard("")).toThrow("unauthorized");
  });

  it("refuses everything when the server secret is unset", () => {
    vi.stubEnv("SITE_SERVER_SECRET", "");
    expect(() => guard("")).toThrow("unauthorized");
    expect(() => guard(SECRET)).toThrow("unauthorized");
  });
});
