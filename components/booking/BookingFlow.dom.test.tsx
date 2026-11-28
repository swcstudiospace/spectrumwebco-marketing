// @vitest-environment happy-dom
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BookingFlow } from "@/components/booking/BookingFlow";

const CARD_URL = `https://www.spectrumweb.co/meeting/${"a".repeat(32)}`;
const SLOT = "2030-01-01T10:00:00Z";

let container: HTMLDivElement | undefined;
let root: Root | undefined;

function json(payload: unknown, status = 200) {
  return new Response(JSON.stringify(payload), { status, headers: { "Content-Type": "application/json" } });
}

async function flush() {
  const { promise, resolve } = Promise.withResolvers<void>();
  setTimeout(resolve, 0);
  await act(async () => {
    await promise;
  });
}

async function mountBooked(emailed: boolean): Promise<HTMLDivElement> {
  vi.stubGlobal("fetch", async (input: string) => {
    if (input === "/api/meetings/slots") return json({ slots: [SLOT], now: true, live: true });
    if (input === "/api/meetings") {
      return json({ ok: true, status: "requested", cardUrl: CARD_URL, when: "2030-01-01", emailed, message: "You’re booked in." });
    }
    return json({ ok: false }, 404);
  });
  const host = document.createElement("div");
  document.body.appendChild(host);
  const created = createRoot(host);
  container = host;
  root = created;
  act(() => created.render(createElement(BookingFlow)));
  // Availability resolves asynchronously; flush until the slots are ready.
  for (let attempt = 0; attempt < 20 && !host.querySelector(".booking__day"); attempt += 1) {
    await flush();
  }
  expect(host.querySelector(".booking__day")).not.toBeNull();
  const day = host.querySelector<HTMLButtonElement>(".booking__day");
  const pick = async (button: HTMLButtonElement | null) => {
    expect(button).not.toBeNull();
    await act(async () => button?.click());
    await flush();
  };
  await pick(day);
  await pick(host.querySelector<HTMLButtonElement>(".booking__time"));
  const field = (id: string) => host.querySelector<HTMLInputElement>(`#${id}`);
  const name = field("book-name");
  const email = field("book-email");
  const consent = field("book-consent");
  expect(name).not.toBeNull();
  expect(email).not.toBeNull();
  expect(consent).not.toBeNull();
  // TanStack fields are controlled: drive them like a reader typing, so the
  // form state (not just the DOM value) carries the submission. The native
  // setter bypasses React's value tracker, as a real keystroke would.
  const setValue = (input: HTMLInputElement, value: string) => {
    const descriptor = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(input), "value");
    descriptor?.set?.call(input, value);
  };
  const type = async (input: HTMLInputElement | null, value: string) => {
    await act(async () => {
      if (!input) return;
      input.focus();
      setValue(input, value);
      input.dispatchEvent(new Event("input", { bubbles: true, cancelable: true }));
      input.blur();
    });
  };
  await type(name, "Priya Raman");
  await type(email, "priya@example.com");
  await act(async () => {
    if (consent) consent.click();
  });
  const form = host.querySelector<HTMLFormElement>("form.booking");
  expect(form).not.toBeNull();
  await act(async () => {
    form?.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
  });
  for (let attempt = 0; attempt < 20 && !host.querySelector(".booking--done"); attempt += 1) {
    await flush();
  }
  expect(host.querySelector(".booking--done")).not.toBeNull();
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
  vi.unstubAllGlobals();
});

describe("BookingFlow email copy (EC-23/REG-22)", () => {
  it("shows the emailed copy when the visitor mail went through", async () => {
    const host = await mountBooked(true);
    const copy = host.querySelector(".booking--done .body-copy");
    expect(copy?.textContent).toContain("We’ve emailed your video room link to priya@example.com.");
  });

  it("never claims the invitation was emailed when the mail leg failed", async () => {
    const host = await mountBooked(false);
    const copy = host.querySelector(".booking--done .body-copy");
    expect(copy?.textContent).not.toContain("We’ve emailed your video room link");
    expect(copy?.textContent).toContain("Your booking is confirmed.");
    // The booking itself still gives the join link on the page.
    expect(host.querySelector(".booking--done a[href]")?.getAttribute("href")).toBe(CARD_URL);
  });
});
