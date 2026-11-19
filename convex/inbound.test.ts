/// <reference types="vite/client" />
import { convexTest, type TestConvex } from "convex-test";
import { makeFunctionReference } from "convex/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import schema from "./schema";

type T = TestConvex<typeof schema>;
const modules = {
  "./_generated/api.js": async () => ({}),
  ...import.meta.glob(["./inbound.ts"]),
};

const SECRET = "inbound-test-secret";
const recordInbound = makeFunctionReference<"mutation", Record<string, unknown>, string>("inbound:recordInbound");

const row = (over: Record<string, unknown> = {}) => ({
  secret: SECRET,
  messageId: "m-1",
  threadId: "t-1",
  from: "ada@example.com",
  subject: "Hello",
  snippet: "a snippet",
  receivedAt: 1_760_000_000_000,
  ...over,
});

let t: T;

beforeEach(() => {
  vi.stubEnv("SITE_SERVER_SECRET", SECRET);
  t = convexTest(schema, modules);
});
afterEach(() => {
  vi.unstubAllEnvs();
});

describe("inbound:recordInbound", () => {
  it("stores a row when the secret matches", async () => {
    const id = await t.mutation(recordInbound, row());
    expect(typeof id).toBe("string");
    const rows = await t.run((ctx) => ctx.db.query("inboundEmails").collect());
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ messageId: "m-1", from: "ada@example.com", receivedAt: 1_760_000_000_000 });
  });

  it("rejects an empty secret and writes nothing", async () => {
    await expect(t.mutation(recordInbound, row({ secret: "" }))).rejects.toThrow("unauthorized");
    const rows = await t.run((ctx) => ctx.db.query("inboundEmails").collect());
    expect(rows).toHaveLength(0);
  });

  it("rejects a wrong secret and writes nothing", async () => {
    await expect(t.mutation(recordInbound, row({ secret: "wrong-secret-value!" }))).rejects.toThrow("unauthorized");
    await expect(t.mutation(recordInbound, row({ secret: "x" }))).rejects.toThrow("unauthorized");
    const rows = await t.run((ctx) => ctx.db.query("inboundEmails").collect());
    expect(rows).toHaveLength(0);
  });

  it("refuses every write when the environment secret is unset", async () => {
    vi.stubEnv("SITE_SERVER_SECRET", "");
    await expect(t.mutation(recordInbound, row({ secret: "" }))).rejects.toThrow("unauthorized");
    await expect(t.mutation(recordInbound, row())).rejects.toThrow("unauthorized");
  });

  it("keeps the messageId dedupe", async () => {
    const first = await t.mutation(recordInbound, row());
    const second = await t.mutation(recordInbound, row({ subject: "Changed" }));
    expect(second).toBe(first);
    const rows = await t.run((ctx) => ctx.db.query("inboundEmails").collect());
    expect(rows).toHaveLength(1);
    expect(rows[0].subject).toBe("Hello");
  });

  it("truncates an oversized subject and snippet before storing", async () => {
    await t.mutation(recordInbound, row({ subject: "s".repeat(10_000), snippet: "n".repeat(50_000) }));
    const rows = await t.run((ctx) => ctx.db.query("inboundEmails").collect());
    expect(rows[0].subject).toBe("s".repeat(300));
    expect(rows[0].snippet).toBe("n".repeat(1000));
  });
});
