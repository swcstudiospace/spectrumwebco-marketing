import { describe, expect, it } from "vitest";
import { failure } from "./errors";
import { initialFlow, isBusy, phaseForCode, reduceFlow, type FlowEvent } from "./flow";
import type { AuthFlowPhase, AuthFlowState } from "./types";
import { must } from "@/lib/must";

const PHASES: AuthFlowPhase[] = ["idle", "initiating", "handoff", "returning", "success", "cancelled", "timeout", "offline", "rate_limited", "not_configured", "unsupported_env", "unexpected"];
const stateIn = (phase: AuthFlowPhase): AuthFlowState => Object.freeze({ phase, method: "google" as const });

describe("isBusy", () => {
  it.each(PHASES)("phase %s", (phase) => {
    expect(isBusy({ phase })).toBe(["initiating", "handoff", "returning", "success"].includes(phase));
  });
});

describe("reduceFlow transitions", () => {
  const f = failure("rate_limited", "email");
  const EVENTS: [string, FlowEvent][] = [
    ["begin", { type: "begin", method: "email" }],
    ["handoff", { type: "handoff" }],
    ["returning", { type: "returning" }],
    ["succeed", { type: "succeed" }],
    ["settle", { type: "settle" }],
    ["fail", { type: "fail", failure: f }],
    ["cancel", { type: "cancel" }],
    ["reset", { type: "reset" }],
  ];

  // Expected phase after each event from each phase; null means "unchanged".
  const EXPECT: Record<string, (from: AuthFlowPhase) => AuthFlowPhase | null> = {
    begin: (from) => (isBusy({ phase: from }) ? null : "initiating"),
    handoff: (from) => (from === "initiating" ? "handoff" : null),
    returning: (from) => (from === "idle" || from === "handoff" ? "returning" : null),
    succeed: (from) => (["initiating", "handoff", "returning"].includes(from) ? "success" : null),
    settle: (from) => (from === "initiating" ? "idle" : null),
    fail: () => "rate_limited",
    cancel: (from) => (from === "initiating" || from === "handoff" ? "cancelled" : null),
    reset: () => "idle",
  };

  for (const [name, event] of EVENTS) {
    it.each(PHASES)(`${name} from %s`, (from) => {
      const before = stateIn(from);
      const after = reduceFlow(before, event);
      const expected = must(EXPECT[name], "expectation for event")(from);
      if (expected === null) expect(after).toBe(before);
      else expect(after.phase).toBe(expected);
    });
  }

  it("never mutates its input", () => {
    const before = stateIn("initiating");
    for (const [, event] of EVENTS) reduceFlow(before, event);
    expect(before).toEqual({ phase: "initiating", method: "google" });
  });

  it("clears the failure on a new attempt and keeps it on fail", () => {
    const failed = reduceFlow(initialFlow, { type: "fail", failure: f });
    expect(failed).toEqual({ phase: "rate_limited", method: "email", failure: f });
    expect(reduceFlow(failed, { type: "begin", method: "email" }).failure).toBeUndefined();
  });

  it("returns to idle after settle and keeps the method", () => {
    expect(reduceFlow(stateIn("initiating"), { type: "settle" })).toEqual({ phase: "idle", method: "google" });
  });

  it("takes the method from a returning event", () => {
    expect(reduceFlow({ phase: "idle" }, { type: "returning", method: "x" })).toEqual({ phase: "returning", method: "x" });
  });
});

describe("phaseForCode", () => {
  it.each([
    ["rate_limited", "rate_limited"],
    ["not_configured", "not_configured"],
    ["unsupported_env", "unsupported_env"],
    ["timeout", "timeout"],
    ["offline", "offline"],
    ["cancelled", "cancelled"],
    ["network", "unexpected"],
    ["otp_invalid", "unexpected"],
    ["unexpected", "unexpected"],
  ] as const)("%s gives %s", (code, phase) => {
    expect(phaseForCode(code)).toBe(phase);
  });
});
