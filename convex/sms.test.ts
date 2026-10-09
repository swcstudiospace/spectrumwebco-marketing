/// <reference types="vite/client" />
import { convexTest } from "convex-test";
import { makeFunctionReference } from "convex/server";
import { beforeEach, describe, expect, it } from "vitest";
import schema from "./schema";

const modules = {
  "./_generated/api.js": async () => ({}),
  ...import.meta.glob(["./sms.ts", "./lib/*.ts"]),
};

const SECRET = "sms-test-secret";
const consentFor = makeFunctionReference<"query", Record<string, unknown>, Record<string, unknown> | null>("sms:consentFor");
const recordConsent = makeFunctionReference<"mutation", Record<string, unknown>, { ok: boolean }>("sms:recordConsent");
const recordStop = makeFunctionReference<"mutation", Record<string, unknown>, { ok: boolean }>("sms:recordStop");

beforeEach(() => {
  process.env.SITE_SERVER_SECRET = SECRET;
});

describe("sms express opt-in", () => {
  it("returns null before any opt-in is stored", async () => {
    const t = convexTest(schema, modules);
    expect(await t.query(consentFor, { secret: SECRET, phone: "61412345678" })).toBeNull();
  });

  it("stores kinds per number and keeps STOP sticky until a fresh opt-in", async () => {
    const t = convexTest(schema, modules);
    expect(await t.mutation(recordConsent, { secret: SECRET, phone: "61412345678", kinds: ["card"] })).toEqual({ ok: true });
    expect(await t.query(consentFor, { secret: SECRET, phone: "61412345678" })).toMatchObject({
      phone: "61412345678",
      kinds: ["card"],
      stopped: false,
    });
    expect(await t.mutation(recordStop, { secret: SECRET, phone: "61412345678" })).toEqual({ ok: true });
    expect(await t.query(consentFor, { secret: SECRET, phone: "61412345678" })).toMatchObject({ stopped: true });
    expect(await t.mutation(recordConsent, { secret: SECRET, phone: "61412345678", kinds: ["deck"] })).toEqual({ ok: true });
    expect(await t.query(consentFor, { secret: SECRET, phone: "61412345678" })).toMatchObject({
      kinds: ["card", "deck"],
      stopped: false,
    });
  });

  it("records STOP even for numbers that never opted in", async () => {
    const t = convexTest(schema, modules);
    expect(await t.mutation(recordStop, { secret: SECRET, phone: "61499999999" })).toEqual({ ok: true });
    expect(await t.query(consentFor, { secret: SECRET, phone: "61499999999" })).toMatchObject({ stopped: true, kinds: [] });
  });
});
