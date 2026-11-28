// @vitest-environment happy-dom
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi, type Mock } from "vitest";
import { PhonePanel } from "./PhonePanel";
import type { AuthFlow } from "@/lib/auth/core/use-auth-flow";

// The widget is replaced by a button that hands the panel a controllable token, the way a solved Turnstile
// hands it a fresh single-use token. `turnstileEnabled` is forced on: WR-01 only bites with a site key.
const captcha = vi.hoisted(() => ({ token: "send-token" }));

vi.mock("./TurnstileWidget", () => ({
  turnstileEnabled: true,
  TurnstileWidget: ({ onToken, resetSignal }: { onToken: (token: string | null) => void; onError: () => void; resetSignal: number }) =>
    createElement(
      "div",
      { "data-testid": "turnstile", "data-reset": String(resetSignal) },
      createElement("button", { type: "button", "data-testid": "solve", onClick: () => onToken(captcha.token) }, "Solve"),
    ),
}));

vi.mock("next/link", () => ({
  default: ({ href, children }: { href: string; children: React.ReactNode }) => createElement("a", { href }, children),
}));

const supabase = vi.hoisted(() => ({
  signInWithOtp: vi.fn(),
  verifyOtp: vi.fn(),
}));

vi.mock("@/lib/supabase/load-browser", () => ({
  loadBrowserSupabase: vi.fn(async () => ({ auth: supabase })),
  preloadBrowserSupabase: vi.fn(),
}));

vi.mock("@/lib/auth/core/record-member", () => ({ recordMember: vi.fn(async () => undefined) }));

let flow: { begin: Mock; fail: Mock; reset: Mock; settle: Mock; succeed: Mock; busy: boolean };
let host: HTMLDivElement | undefined;
let root: Root | undefined;
let onCodeSent: Mock;

function mount(): void {
  const created = document.createElement("div");
  document.body.appendChild(created);
  host = created;
  root = createRoot(created);
  onCodeSent = vi.fn();
  act(() =>
    root?.render(
      createElement(PhonePanel, {
        flow: flow as unknown as AuthFlow,
        next: "/account",
        phone: "0412 345 678",
        onPhone: vi.fn(),
        codeSent: false,
        onCodeSent,
        onEditNumber: vi.fn(),
      }),
    ),
  );
}
function query<T extends HTMLElement>(selector: string): T {
  const el = host?.querySelector<T>(selector);
  if (!el) throw new Error(`missing ${selector}`);
  return el;
}

function exists(selector: string): boolean {
  return host?.querySelector(selector) !== null && host?.querySelector(selector) !== undefined;
}

function submitButton(): HTMLButtonElement {
  return query<HTMLButtonElement>('button[type="submit"]');
}

function solve(): void {
  act(() => query<HTMLButtonElement>('[data-testid="solve"]').click());
}

function turnstileReset(): string {
  return query('[data-testid="turnstile"]').dataset.reset ?? "";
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

function typeCode(value: string): void {
  const input = query<HTMLInputElement>("#auth-code");
  act(() => {
    Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value")?.set?.call(input, value);
    input.dispatchEvent(new Event("input", { bubbles: true }));
  });
}

beforeEach(() => {
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
  // Async continuations of a submit land between act steps; the tests assert outcomes, not the act log.
  vi.spyOn(console, "error").mockImplementation(() => {});
  captcha.token = "send-token";
  supabase.signInWithOtp.mockReset().mockResolvedValue({ error: null });
  supabase.verifyOtp.mockReset().mockResolvedValue({ error: null });
  flow = { begin: vi.fn(() => true), fail: vi.fn(), reset: vi.fn(), settle: vi.fn(), succeed: vi.fn(), busy: false };
});

afterEach(() => {
  if (root) act(() => root?.unmount());
  host?.remove();
  root = undefined;
  host = undefined;
  vi.restoreAllMocks();
});

describe("PhonePanel captcha token", () => {
  it("sends with the token and settles (nulls) it, so the code step starts tokenless", async () => {
    mount();
    // Without a token the send is gated, like the entry step always was.
    expect(submitButton().disabled).toBe(true);

    solve();
    expect(submitButton().disabled).toBe(false);

    act(() => submitButton().click());
    await settle(() => supabase.signInWithOtp.mock.calls.length === 1);
    expect(supabase.signInWithOtp).toHaveBeenCalledWith({
      phone: "+61412345678",
      options: { captchaToken: "send-token" },
    });
    expect(onCodeSent).toHaveBeenCalledOnce();

    // settleCaptcha nulls the token and bumps the widget reset: verify is gated until a fresh solve.
    await settle(() => exists("#auth-code") && turnstileReset() === "1");
    expect(submitButton().disabled).toBe(true);
    expect(host?.textContent).toContain("Complete the security check to continue.");
  });

  it("verifies with the code-step token and settles it after the attempt", async () => {
    supabase.verifyOtp.mockResolvedValue({ error: { message: "Invalid Token", status: 403, code: "otp_expired" } });
    mount();
    solve();
    act(() => submitButton().click());
    await settle(() => exists("#auth-code"));

    captcha.token = "verify-token";
    solve();
    typeCode("482915");
    expect(submitButton().disabled).toBe(false);

    act(() => submitButton().click());
    await settle(() => supabase.verifyOtp.mock.calls.length === 1);
    expect(supabase.verifyOtp).toHaveBeenCalledWith({
      phone: "+61412345678",
      token: "482915",
      type: "sms",
      options: { captchaToken: "verify-token" },
    });

    // The token is single-use: the attempt settles it, so a retry needs a fresh solve before verify re-enables.
    await settle(() => turnstileReset() === "2");
    expect(submitButton().disabled).toBe(true);
  });

  it("does not verify without a code-step token", async () => {
    mount();
    solve();
    act(() => submitButton().click());
    await settle(() => exists("#auth-code"));

    typeCode("482915");
    // No fresh solve in the code step: the button stays gated and a forced submit never reaches Supabase.
    expect(submitButton().disabled).toBe(true);
    act(() => submitButton().click());
    expect(supabase.verifyOtp).not.toHaveBeenCalled();
  });
});
