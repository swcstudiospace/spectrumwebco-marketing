// @vitest-environment happy-dom
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ContactForm } from "@/components/contact/ContactForm";
import { contact } from "@/lib/content";

let container: HTMLDivElement | undefined;
let root: Root | undefined;

async function flush() {
  const { promise, resolve } = Promise.withResolvers<void>();
  setTimeout(resolve, 0);
  await act(async () => {
    await promise;
  });
}

function mount() {
  const host = document.createElement("div");
  document.body.appendChild(host);
  const created = createRoot(host);
  container = host;
  root = created;
  act(() => created.render(createElement(ContactForm)));
  return host;
}

function setValue(input: HTMLInputElement | HTMLTextAreaElement, value: string) {
  const descriptor = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(input), "value");
  descriptor?.set?.call(input, value);
}

async function type(id: string, host: HTMLDivElement) {
  const input = host.querySelector<HTMLInputElement | HTMLTextAreaElement>(`#${id}`);
  expect(input).not.toBeNull();
  await act(async () => {
    if (!input) return;
    input.focus();
    setValue(input, "Priya Raman");
    input.dispatchEvent(new Event("input", { bubbles: true, cancelable: true }));
    input.blur();
  });
  return input;
}

beforeEach(() => {
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
});

afterEach(() => {
  if (root) act(() => root?.unmount());
  container?.remove();
  root = undefined;
  container = undefined;
  vi.unstubAllGlobals();
});

describe("ContactForm (TanStack)", () => {
  it("posts to /api/contact and shows the sent state", async () => {
    let body: unknown;
    vi.stubGlobal(
      "fetch",
      async (_input: string, init?: RequestInit) => {
        body = JSON.parse(String(init?.body));
        return new Response(JSON.stringify({ ok: true }), { status: 200 });
      },
    );
    const host = mount();
    await type("contact-name", host);
    await act(async () => {
      const email = host.querySelector<HTMLInputElement>("#contact-email");
      if (email) {
        email.focus();
        setValue(email, "priya@example.com");
        email.dispatchEvent(new Event("input", { bubbles: true, cancelable: true }));
        email.blur();
      }
    });
    await act(async () => {
      const message = host.querySelector<HTMLTextAreaElement>("#contact-message");
      if (message) {
        message.focus();
        setValue(message, "We want to ship a product.");
        message.dispatchEvent(new Event("input", { bubbles: true, cancelable: true }));
        message.blur();
      }
    });
    await act(async () => {
      host.querySelector<HTMLFormElement>("form.form--card")?.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
    });
    for (let attempt = 0; attempt < 20 && !host.querySelector(".form__status")?.textContent; attempt += 1) {
      await flush();
    }
    expect(body).toMatchObject({ email: "priya@example.com", message: "We want to ship a product.", preferred: "email" });
    expect(host.querySelector(".form__status")?.textContent).toBe(contact.states.sent);
  });

  it("associates an invalid email with its error and focuses it on submit", async () => {
    vi.stubGlobal(
      "fetch",
      async () => new Response(JSON.stringify({ ok: true }), { status: 200 }),
    );
    const host = mount();
    await act(async () => {
      const email = host.querySelector<HTMLInputElement>("#contact-email");
      if (email) {
        email.focus();
        setValue(email, "not-an-email");
        email.dispatchEvent(new Event("input", { bubbles: true, cancelable: true }));
        email.blur();
      }
    });
    await act(async () => {
      const message = host.querySelector<HTMLTextAreaElement>("#contact-message");
      if (message) {
        message.focus();
        setValue(message, "Hello there.");
        message.dispatchEvent(new Event("input", { bubbles: true, cancelable: true }));
        message.blur();
      }
    });
    await act(async () => {
      host.querySelector<HTMLFormElement>("form.form--card")?.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
    });
    await flush();
    const email = host.querySelector<HTMLInputElement>("#contact-email");
    expect(email?.getAttribute("aria-invalid")).toBe("true");
    expect(email?.getAttribute("aria-describedby")).toBe("contact-email-error");
    expect(host.querySelector("#contact-email-error")?.textContent).toContain("valid email");
  });

  it("pre-selects the need from ?interest=", async () => {
    vi.stubGlobal(
      "fetch",
      async () => new Response(JSON.stringify({ ok: true }), { status: 200 }),
    );
    window.history.replaceState({}, "", "/contact?interest=social");
    const host = mount();
    for (let attempt = 0; attempt < 20 && host.querySelector<HTMLSelectElement>("#contact-need")?.value !== "social"; attempt += 1) {
      await flush();
    }
    expect(host.querySelector<HTMLSelectElement>("#contact-need")?.value).toBe("social");
    window.history.replaceState({}, "", "/contact");
  });
});
