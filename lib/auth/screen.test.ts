import { describe, expect, it } from "vitest";
import type { AuthFlowPhase } from "./core/types";
import { PENDING_TTL_MS, type PendingFlow } from "./core/pending";
import { isLeftoverOAuthRecord, openingStatus, recoveryFailure, scriptsPendingNotice, stuckHandoffFailure } from "./screen";

const NOW = 1_800_000_000_000;
const record = (method: PendingFlow["method"]): PendingFlow => ({ v: 1, flowId: "abcdefghij234567", method, phase: "handoff", startedAt: NOW, expiresAt: NOW + PENDING_TTL_MS, returnTo: "/account" });

describe("isLeftoverOAuthRecord", () => {
  it.each(["google", "x"] as const)("drops a %s record on a fresh visit but keeps it on a return", (method) => {
    expect(isLeftoverOAuthRecord(record(method), "navigate")).toBe(true);
    for (const type of ["back_forward", "reload", "prerender", undefined]) expect(isLeftoverOAuthRecord(record(method), type)).toBe(false);
  });

  it("never drops a wallet hand-off, which has to survive a new tab opened from the wallet app", () => {
    expect(isLeftoverOAuthRecord(record("wallet"), "navigate")).toBe(false);
  });

  it("has nothing to drop without a record", () => {
    expect(isLeftoverOAuthRecord(null, "navigate")).toBe(false);
  });
});

describe("stuckHandoffFailure", () => {
  it("ends a wallet hand-off whose record is gone with the wallet timeout, and a provider hand-off with the interrupted flow", async () => {
    await expect(stuckHandoffFailure({ phase: "handoff", method: "wallet" }, null)).resolves.toMatchObject({ code: "connection_timeout", method: "wallet" });
    await expect(stuckHandoffFailure({ phase: "handoff", method: "google" }, null)).resolves.toMatchObject({ code: "interrupted_flow", method: "google" });
  });

  it("leaves a hand-off alone while its record can still resume it", async () => {
    await expect(stuckHandoffFailure({ phase: "handoff", method: "wallet" }, record("wallet"))).resolves.toBeNull();
  });

  it("leaves every other phase alone, including a request still in flight", async () => {
    const others: AuthFlowPhase[] = ["idle", "initiating", "returning", "success", "cancelled", "timeout", "offline", "rate_limited", "not_configured", "unsupported_env", "unexpected"];
    for (const phase of others) await expect(stuckHandoffFailure({ phase, method: "wallet" }, null)).resolves.toBeNull();
  });
});

describe("recoveryFailure", () => {
  it("accepts any 2xx", () => {
    expect(recoveryFailure(200)).toBeNull();
    expect(recoveryFailure(204)).toBeNull();
  });

  it("maps the limiter's 429 to the shared rate-limit failure, and anything else to unexpected", () => {
    expect(recoveryFailure(429)).toMatchObject({ code: "rate_limited", method: "recovery" });
    for (const status of [400, 401, 500, 503]) expect(recoveryFailure(status)).toMatchObject({ code: "unexpected", method: "recovery" });
  });
});

describe("scriptsPendingNotice", () => {
  const all = { google: true, x: true, email: true, phone: true, wallet: true };

  it("names every method that needs scripts and every one that still works", () => {
    const text = scriptsPendingNotice(all, true);
    for (const word of ["Email", "text", "wallet", "Google", "X", "wallet app links"]) expect(text).toContain(word);
  });

  it("only promises what is switched on", () => {
    const text = scriptsPendingNotice({ ...all, google: false, x: false, wallet: false, phone: false }, true) ?? "";
    expect(text).toContain("Email");
    expect(text).not.toMatch(/Google|X |wallet|text/);
  });

  it("says nothing when no method needs scripts", () => {
    expect(scriptsPendingNotice({ ...all, email: false, phone: false, wallet: false }, false)).toBeNull();
  });

  it("does not promise wallet links that are not rendered", () => {
    expect(scriptsPendingNotice({ ...all, google: false, x: false }, false)).not.toMatch(/links/);
  });
});

describe("openingStatus", () => {
  it("names the provider and stays neutral", () => {
    expect(openingStatus("google")).toEqual({ text: "Opening Google…", tone: "neutral" });
    expect(openingStatus("x")).toEqual({ text: "Opening X…", tone: "neutral" });
  });
});
