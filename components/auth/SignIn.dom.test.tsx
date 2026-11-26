// @vitest-environment happy-dom
import { afterEach, describe, expect, it } from "vitest";
import type { AuthMethod } from "@/lib/auth/core/types";
import { focusTarget } from "./SignIn";

let root: HTMLElement | undefined;

function renderKeys(ids: AuthMethod[]): HTMLElement[] {
  root = document.createElement("div");
  // No panel slots or notices in this fixture: the failure must fall through to the key fallback.
  root.innerHTML = `<div class="auth__keys">${ids.map((id) => `<button type="button" class="auth-key" data-id="${id}">${id}</button>`).join("")}</div>`;
  document.body.appendChild(root);
  return Array.from(root.querySelectorAll<HTMLElement>(".auth__keys .auth-key"));
}

afterEach(() => {
  root?.remove();
  root = undefined;
});

describe("focusTarget key fallback", () => {
  it("lands on the failed key in reduced settings instead of a negative index", () => {
    const keys = renderKeys(["email", "phone"]);
    expect(focusTarget(root!, "email")).toBe(keys[0]);
    expect(focusTarget(root!, "email")).not.toBeNull();
  });

  it("maps the second key correctly when two of five are disabled", () => {
    const keys = renderKeys(["email", "phone", "wallet"]);
    expect(focusTarget(root!, "phone")).toBe(keys[1]);
    expect(focusTarget(root!, "wallet")).toBe(keys[2]);
  });

  it("keeps the identity mapping when all five keys render", () => {
    const keys = renderKeys(["google", "x", "email", "phone", "wallet"]);
    expect(focusTarget(root!, "google")).toBe(keys[0]);
    expect(focusTarget(root!, "wallet")).toBe(keys[4]);
  });

  it("returns null when no key renders", () => {
    renderKeys([]);
    expect(focusTarget(root!, "email")).toBeNull();
  });
});
