// @vitest-environment happy-dom
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi, type Mock } from "vitest";
import { WalletPanel } from "@/components/auth/wallet/WalletPanel";
import type { AuthFlow } from "@/lib/auth/core/use-auth-flow";

// The picker chunk is replaced so its load can fail on demand. The factory runs on every import(), so a failed load
// and a later "Try again" load see different outcomes.
const picker = vi.hoisted(() => ({ fails: true }));

vi.mock("./WalletPicker", () => {
  if (picker.fails) throw new Error("picker chunk unavailable");
  return { WalletPicker: () => createElement("p", null, "picker ready") };
});

const FALLBACK = "The wallet options didn’t load.";

let flow: { fail: Mock; reset: Mock };
let host: HTMLDivElement | undefined;
let root: Root | undefined;

function mount(): void {
  const created = document.createElement("div");
  document.body.appendChild(created);
  host = created;
  root = createRoot(created);
  act(() => root?.render(createElement(WalletPanel, { flow: flow as unknown as AuthFlow, next: "/account" })));
}

function text(): string {
  return host?.textContent ?? "";
}

function tryAgain(): HTMLButtonElement {
  const button = Array.from(host?.querySelectorAll("button") ?? []).find((candidate) => candidate.textContent === "Try again");
  if (!button) throw new Error("Try again button missing");
  return button;
}

// Polls until the condition holds. Each step runs inside act so React commits the work scheduled since the last step.
async function settle(condition: () => boolean): Promise<void> {
  const deadline = Date.now() + 2000;
  while (!condition()) {
    if (Date.now() >= deadline) throw new Error("condition not met within 2000ms");
    await act(async () => {
      const { promise, resolve } = Promise.withResolvers<void>();
      setTimeout(resolve, 5);
      await promise;
    });
  }
}

describe("WalletPanel picker boundary", () => {
  beforeEach(() => {
    Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
    picker.fails = true;
    flow = { fail: vi.fn(), reset: vi.fn() };
    // React logs every caught render error; the tests assert the outcome, not the log.
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    if (root) act(() => root?.unmount());
    host?.remove();
    root = undefined;
    host = undefined;
    vi.restoreAllMocks();
  });

  it("shows the fallback with Try again and reports the wallet library failure when the picker chunk cannot load", async () => {
    mount();

    await settle(() => text().includes(FALLBACK));
    expect(tryAgain()).toBeTruthy();
    expect(text()).not.toContain("picker ready");

    await settle(() => flow.fail.mock.calls.length === 1);
    expect(flow.fail).toHaveBeenCalledWith(expect.objectContaining({ code: "wallet_library_failed", method: "wallet" }));
  });

  it("fetches the picker again on Try again and shows it once the chunk loads", async () => {
    mount();
    await settle(() => text().includes(FALLBACK));

    picker.fails = false;
    act(() => {
      tryAgain().click();
    });

    expect(flow.reset).toHaveBeenCalledOnce();
    await settle(() => text().includes("picker ready"));
    expect(text()).not.toContain(FALLBACK);
  });
});
