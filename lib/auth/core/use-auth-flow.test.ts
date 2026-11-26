// @vitest-environment happy-dom
import { act, createElement, useEffect } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { AuthFlow } from "./use-auth-flow";
import { useAuthFlow } from "./use-auth-flow";

vi.mock("./report", () => ({ reportAuthEvent: vi.fn() }));

let host: HTMLDivElement | undefined;
let root: Root | undefined;
let flow: AuthFlow | undefined;

function Probe(): null {
  const f = useAuthFlow();
  useEffect(() => {
    flow = f;
  });
  return null;
}

function mount(): void {
  host = document.createElement("div");
  document.body.appendChild(host);
  root = createRoot(host);
  act(() => root?.render(createElement(Probe)));
}

function unmount(): void {
  act(() => root?.unmount());
  host?.remove();
  root = undefined;
  host = undefined;
  flow = undefined;
}

function current(): AuthFlow {
  if (!flow) throw new Error("hook not mounted");
  return flow;
}

beforeEach(() => {
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
});

afterEach(() => {
  if (root) unmount();
});

describe("useAuthFlow succeed releases busy", () => {
  it("lets the next flow begin after succeed without a reload (Back-equivalent)", () => {
    mount();
    let first = false;
    act(() => {
      first = current().begin("email");
    });
    expect(first).toBe(true);
    expect(current().busy).toBe(true);

    let second = true;
    act(() => {
      second = current().begin("phone");
    });
    expect(second).toBe(false);

    act(() => current().succeed());
    expect(current().state.phase).toBe("success");

    // Back from /account to /login: the restored tree starts a new flow.
    let next = false;
    act(() => {
      next = current().begin("phone");
    });
    expect(next).toBe(true);
  });

  it("starts a fresh flow after unmount and remount", () => {
    mount();
    act(() => current().begin("wallet"));
    act(() => current().succeed());
    unmount();
    mount();

    let started = false;
    act(() => {
      started = current().begin("email");
    });
    expect(started).toBe(true);
  });
});
