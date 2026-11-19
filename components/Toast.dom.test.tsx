// @vitest-environment happy-dom
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { Toast } from "@/components/Toast";

let container: HTMLDivElement | undefined;
let root: Root | undefined;

function mount(): HTMLDivElement {
  const host = document.createElement("div");
  document.body.appendChild(host);
  const created = createRoot(host);
  container = host;
  root = created;
  act(() => created.render(createElement(Toast)));
  return host;
}

beforeEach(() => {
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
});

afterEach(() => {
  if (root) act(() => root?.unmount());
  container?.remove();
  root = undefined;
  container = undefined;
});

describe("Toast", () => {
  it("mounts the polite live region before the first toast", () => {
    const host = mount();
    const region = host.querySelector(".swc-toasts");
    expect(region).not.toBeNull();
    expect(region?.getAttribute("aria-live")).toBe("polite");
    expect(region?.children).toHaveLength(0);
  });

  it("announces a toast through the existing region without a nested role", () => {
    const host = mount();
    const region = host.querySelector(".swc-toasts");
    act(() => {
      window.dispatchEvent(new CustomEvent("swc:toast", { detail: { message: "Saved" } }));
    });
    expect(host.querySelector(".swc-toasts")).toBe(region);
    const toast = region?.querySelector(".swc-toast");
    expect(toast?.textContent).toContain("Saved");
    expect(toast?.hasAttribute("role")).toBe(false);
    expect(host.querySelectorAll("[role='status'], [aria-live]")).toHaveLength(1);
  });
});
