/// <reference types="vite/client" />
import { convexTest, type TestConvex } from "convex-test";
import { makeFunctionReference } from "convex/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import schema from "./schema";

type T = TestConvex<typeof schema>;
const modules = {
  "./_generated/api.js": async () => ({}),
  ...import.meta.glob(["./intake.ts"]),
};

const SECRET = "intake-test-secret";
const WRONG_SAME_LENGTH = "intake-test-secreX";
const recordIntake = makeFunctionReference<"mutation", Record<string, unknown>, null>("intake:recordIntake");
const recentIntake = makeFunctionReference<"query", Record<string, unknown>, Array<Record<string, unknown>>>(
  "intake:recentIntake",
);

const row = (over: Record<string, unknown> = {}) => ({
  secret: SECRET,
  kind: "contact",
  payload: { email: "ada@example.com" },
  ...over,
});

const withoutSecret = () => {
  const rest = { ...row() };
  Reflect.deleteProperty(rest, "secret");
  return rest;
};

let t: T;

beforeEach(() => {
  vi.stubEnv("SITE_SERVER_SECRET", SECRET);
  t = convexTest(schema, modules);
});
afterEach(() => {
  vi.unstubAllEnvs();
});

const storedRows = () => t.run((ctx) => ctx.db.query("intakeEvents").collect());

describe("intake:recordIntake", () => {
  it("stores a row when the secret matches", async () => {
    await t.mutation(recordIntake, row());
    const rows = await storedRows();
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ kind: "contact", payload: { email: "ada@example.com" } });
    expect(typeof rows[0].createdAt).toBe("number");
  });

  it("rejects an empty secret as unauthorized and writes nothing", async () => {
    await expect(t.mutation(recordIntake, row({ secret: "" }))).rejects.toThrow("unauthorized");
    expect(await storedRows()).toHaveLength(0);
  });

  it("rejects a wrong secret as unauthorized and writes nothing", async () => {
    await expect(t.mutation(recordIntake, row({ secret: WRONG_SAME_LENGTH }))).rejects.toThrow("unauthorized");
    await expect(t.mutation(recordIntake, row({ secret: "x" }))).rejects.toThrow("unauthorized");
    expect(await storedRows()).toHaveLength(0);
  });

  it("rejects a missing secret at argument validation and writes nothing", async () => {
    await expect(t.mutation(recordIntake, withoutSecret())).rejects.toThrow(/secret/);
    expect(await storedRows()).toHaveLength(0);
  });

  it("refuses every write as unauthorized when the environment secret is unset", async () => {
    vi.stubEnv("SITE_SERVER_SECRET", "");
    await expect(t.mutation(recordIntake, row({ secret: "" }))).rejects.toThrow("unauthorized");
    await expect(t.mutation(recordIntake, row())).rejects.toThrow("unauthorized");
    expect(await storedRows()).toHaveLength(0);
  });
});

describe("intake:recentIntake", () => {
  const seed = async () => {
    await t.mutation(recordIntake, row());
    await t.mutation(recordIntake, row({ kind: "newsletter", payload: { email: "grace@example.com" } }));
  };

  it("returns stored rows when the secret matches, filtered by kind", async () => {
    await seed();
    const all = await t.query(recentIntake, { secret: SECRET });
    expect(all).toHaveLength(2);
    const newsletters = await t.query(recentIntake, { secret: SECRET, kind: "newsletter" });
    expect(newsletters).toHaveLength(1);
    expect(newsletters[0]).toMatchObject({ kind: "newsletter", payload: { email: "grace@example.com" } });
  });

  it("rejects an empty secret as unauthorized", async () => {
    await seed();
    await expect(t.query(recentIntake, { secret: "" })).rejects.toThrow("unauthorized");
  });

  it("rejects a wrong secret as unauthorized", async () => {
    await seed();
    await expect(t.query(recentIntake, { secret: WRONG_SAME_LENGTH })).rejects.toThrow("unauthorized");
    await expect(t.query(recentIntake, { secret: "x" })).rejects.toThrow("unauthorized");
  });

  it("rejects a missing secret at argument validation", async () => {
    await seed();
    await expect(t.query(recentIntake, { kind: "contact" })).rejects.toThrow(/secret/);
  });

  it("refuses every read as unauthorized when the environment secret is unset", async () => {
    await seed();
    vi.stubEnv("SITE_SERVER_SECRET", "");
    await expect(t.query(recentIntake, { secret: "" })).rejects.toThrow("unauthorized");
    await expect(t.query(recentIntake, { secret: SECRET })).rejects.toThrow("unauthorized");
  });
});
