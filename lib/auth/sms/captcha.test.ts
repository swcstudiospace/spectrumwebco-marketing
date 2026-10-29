import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { TURNSTILE_SCRIPT_URL, loadTurnstile, type TurnstileApi, type TurnstileDeps } from "./captcha";

type FakeScript = { src: string; removed: boolean; fire: (type: "load" | "error") => void };

function harness() {
  const scripts: FakeScript[] = [];
  const win: { turnstile?: TurnstileApi } = {};
  const document = {
    createElement() {
      const listeners: Record<string, () => void> = {};
      const script = {
        src: "",
        async: false,
        defer: false,
        removed: false,
        addEventListener: (type: string, listener: () => void) => void (listeners[type] = listener),
        remove() {
          script.removed = true;
        },
        fire: (type: "load" | "error") => listeners[type]?.(),
      };
      scripts.push(script);
      return script;
    },
    head: { appendChild: vi.fn() },
  };
  const api: TurnstileApi = { render: vi.fn(() => "w1"), reset: vi.fn(), remove: vi.fn(), getResponse: vi.fn() };
  const deps = { document, window: win, timeoutMs: 5000 } as unknown as TurnstileDeps;
  return { scripts, win, api, deps, document };
}

describe("loadTurnstile", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("appends the exact Cloudflare script once for concurrent calls", async () => {
    const { scripts, win, api, deps, document } = harness();
    const first = loadTurnstile(deps);
    const second = loadTurnstile(deps);
    expect(scripts).toHaveLength(1);
    expect(scripts[0].src).toBe(TURNSTILE_SCRIPT_URL);
    expect(document.head.appendChild).toHaveBeenCalledTimes(1);
    win.turnstile = api;
    scripts[0].fire("load");
    await expect(first).resolves.toBe(api);
    await expect(second).resolves.toBe(api);
  });

  it("reuses the result after success", async () => {
    const { scripts, win, api, deps } = harness();
    const first = loadTurnstile(deps);
    win.turnstile = api;
    scripts[0].fire("load");
    await first;
    await expect(loadTurnstile(deps)).resolves.toBe(api);
    expect(scripts).toHaveLength(1);
  });

  it("rejects when the script fails to load, and a later call tries again with a fresh script", async () => {
    const { scripts, win, api, deps } = harness();
    const failed = loadTurnstile(deps);
    scripts[0].fire("error");
    await expect(failed).rejects.toThrow();
    expect(scripts[0].removed).toBe(true);

    const retry = loadTurnstile(deps);
    expect(scripts).toHaveLength(2);
    win.turnstile = api;
    scripts[1].fire("load");
    await expect(retry).resolves.toBe(api);
  });

  it("rejects when the script loads without exposing the API", async () => {
    const { scripts, deps } = harness();
    const loading = loadTurnstile(deps);
    scripts[0].fire("load");
    await expect(loading).rejects.toThrow();
  });

  it("gives up after the timeout and can be retried", async () => {
    const { scripts, deps } = harness();
    const loading = loadTurnstile(deps);
    const assertion = expect(loading).rejects.toThrow(/timed out/);
    await vi.advanceTimersByTimeAsync(5000);
    await assertion;
    loadTurnstile(deps).catch(() => undefined);
    expect(scripts).toHaveLength(2);
  });
});
