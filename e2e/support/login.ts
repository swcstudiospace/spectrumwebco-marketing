import { expect, type Locator, type Page } from "@playwright/test";

export const WEB_PORT = Number(process.env.E2E_PORT ?? 3468);
export const FAKE_PORT = Number(process.env.E2E_FAKE_SUPABASE_PORT ?? process.env.FAKE_SUPABASE_PORT ?? 3481);
const FAKE_URL = `http://127.0.0.1:${FAKE_PORT}`;

// The shared Supabase project the app's .env.local names; no request in this suite may reach it.
const LIVE_REF = "xpfoidcvbwmpbwodjvqb";

// A slow shared machine takes tens of seconds to hydrate the login page next to the WebGL stage.
export const NAVIGATION_TIMEOUT = 60_000;
export const WAIT_TIMEOUT = 20_000;

export const PROFILES = [
  { name: "desktop", use: { viewport: { width: 1440, height: 900 } } },
  { name: "mobile 390x844", use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 } },
] as const;

// Next builds the absolute URLs a Route Handler sees (request.url, so the callback and login redirects) on
// "localhost", whatever host the request used. The PKCE verifier cookie belongs to one host, so a spec that
// follows a Google or X round trip opens the app on this origin (`test.use({ baseURL: APP_ORIGIN })`);
// the shared config's 127.0.0.1 would send the callback to a host without the cookie.
export const APP_ORIGIN = `http://localhost:${WEB_PORT}`;

// The cross-method sweep also runs on the smallest phone the design supports.
export const SWEEP_PROFILES = [...PROFILES, { name: "tiny 320x640", use: { viewport: { width: 320, height: 640 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 } }] as const;

export type RecordedRequest = {
  n: number;
  method: string;
  path: string;
  query: Record<string, string>;
  source: "browser" | "server";
  contentType: string | null;
  hasAuthorization: boolean;
  body: Record<string, unknown> | null;
  handled: boolean;
};

type Override = { status?: number; body?: unknown; headers?: Record<string, string>; once?: boolean; delayMs?: number };
export type FakeConfig = {
  settings?: { external?: Record<string, boolean | null> } & Record<string, unknown>;
  otpCode?: string;
  overrides?: Record<string, Override | null>;
  // The shape of every user the fake issues a session for; a null email or phone removes it, a null user clears the shape.
  user?: { id?: string; email?: string | null; phone?: string | null; user_metadata?: Record<string, unknown>; app_metadata?: Record<string, unknown>; identities?: unknown[] } | null;
};
type RequestFilter = { method?: string; path?: string; source?: RecordedRequest["source"] };

export const fake = {
  async reset() {
    const res = await fetch(`${FAKE_URL}/__control/reset`, { method: "POST" });
    expect(res.status, "fake reset").toBe(204);
  },
  async config(patch: FakeConfig) {
    const res = await fetch(`${FAKE_URL}/__control/config`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(patch) });
    expect(res.status, "fake config").toBe(204);
  },
  async requests(filter: RequestFilter = {}): Promise<RecordedRequest[]> {
    const res = await fetch(`${FAKE_URL}/__control/requests`);
    const all: RecordedRequest[] = await res.json();
    return all.filter((r) => (!filter.method || r.method === filter.method) && (!filter.path || r.path === filter.path) && (!filter.source || r.source === filter.source));
  },
  async profiles(): Promise<{ id: string; display_name: string | null }[]> {
    return (await fetch(`${FAKE_URL}/__control/profiles`)).json();
  },
  unhandled() {
    return this.requests().then((all) => all.filter((r) => !r.handled).map((r) => `${r.method} ${r.path}`));
  },
};

// Polls the fake until a request on `path` has been recorded (the browser gets there asynchronously).
export async function waitForRequest(method: string, path: string, source?: RecordedRequest["source"]): Promise<RecordedRequest> {
  let found: RecordedRequest | undefined;
  await expect
    .poll(
      async () => {
        found = (await fake.requests({ method, path, source }))[0];
        return Boolean(found);
      },
      { timeout: NAVIGATION_TIMEOUT, message: `${method} ${path} reaches the fake` },
    )
    .toBe(true);
  if (!found) throw new Error(`no ${method} ${path} recorded`);
  return found;
}

// Tap on the touch profile, click elsewhere.
export async function press(locator: Locator, page: Page) {
  // Playwright scrolls the target into view itself and retries when the stage re-pins the scroll (see e2e/mobile-fit.spec.ts).
  const touch = await page.evaluate(() => navigator.maxTouchPoints > 0);
  if (touch) await locator.tap({ timeout: NAVIGATION_TIMEOUT });
  else await locator.click({ timeout: NAVIGATION_TIMEOUT });
}

// Only the app and the fake may be reached; anything naming the live project is aborted so a leak cannot succeed.
export function guardHermetic(page: Page) {
  const allowed = new Set([`127.0.0.1:${WEB_PORT}`, `localhost:${WEB_PORT}`, `127.0.0.1:${FAKE_PORT}`]);
  const leaked: string[] = [];
  page.on("request", (req) => {
    const url = new URL(req.url());
    if (/^https?:$/.test(url.protocol) && !allowed.has(url.host)) leaked.push(req.url());
  });
  void page.route((url) => url.href.includes(LIVE_REF), (route) => {
    leaked.push(route.request().url());
    return route.abort();
  });
  return { leaks: () => leaked };
}

export async function openLogin(page: Page, query = "") {
  // domcontentloaded: the load event also waits for every stage asset, which a loaded machine delivers slowly.
  await page.goto(`/login${query}`, { timeout: NAVIGATION_TIMEOUT, waitUntil: "domcontentloaded" });
  const keys = page.locator(".auth__keys .auth-key");
  await expect(keys).toHaveCount(5, { timeout: NAVIGATION_TIMEOUT });
  // A tap before hydration is lost: React marks a host node with a __reactProps property once it owns it.
  await page.waitForFunction(() => Object.keys(document.querySelector(".auth__keys .auth-key") ?? {}).some((k) => k.startsWith("__reactProps")), undefined, { timeout: NAVIGATION_TIMEOUT });
  // The entry veil swallows pointer events until the page reveals itself.
  await page.waitForFunction(
    () => {
      const veil = document.querySelector("[data-veil]");
      if (!veil) return true;
      const style = getComputedStyle(veil);
      return style.pointerEvents === "none" || style.visibility === "hidden";
    },
    undefined,
    { timeout: NAVIGATION_TIMEOUT },
  );
  // The stage pins the page to the top for a moment after boot and undoes earlier scrolls (pinTop in
  // lib/motion/index.ts); once a scroll sticks, the page is free.
  await expect
    .poll(
      () =>
        page.evaluate(async () => {
          window.scrollTo({ top: 1, behavior: "instant" });
          await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
          return window.scrollY;
        }),
      { timeout: NAVIGATION_TIMEOUT, message: "page scroll is released" },
    )
    .toBe(1);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
}

const KEY_INDEX = { google: 0, x: 1, email: 2, phone: 3, wallet: 4 } as const;

// Matches button and anchor keys alike: Google and X may be same-tab links.
export function key(page: Page, id: keyof typeof KEY_INDEX) {
  return page.locator(".auth__keys .auth-key").nth(KEY_INDEX[id]);
}

// A fixed fake EIP-1193 provider. Calls are recorded outside the page so their order survives the navigation
// a successful sign-in triggers.
export async function mockEthereum(page: Page, options: { name?: "metamask" | "plain" } = {}) {
  const calls: string[] = [];
  await page.exposeFunction("__recordEth", (method: string) => calls.push(method));
  await page.addInitScript((metamask) => {
    Object.defineProperty(window, "ethereum", {
      configurable: true,
      value: {
        isMetaMask: metamask,
        async request({ method }: { method: string }) {
          Reflect.get(window, "__recordEth")(method);
          if (method === "eth_requestAccounts") return [`0x${"1".repeat(40)}`];
          if (method === "eth_chainId") return "0x1";
          if (method === "personal_sign") return `0x${"a".repeat(130)}`;
          throw Object.assign(new Error(`unsupported method ${method}`), { code: 4200 });
        },
        on() {},
        removeListener() {},
      },
    });
  }, options.name !== "plain");
  return calls;
}

export const SOLANA_ADDRESS = "1".repeat(32);

// A Phantom-like provider whose signIn returns the sign-in message the wallet itself would have shown.
export async function mockSolana(page: Page) {
  const calls: string[] = [];
  await page.exposeFunction("__recordSol", (method: string) => calls.push(method));
  await page.addInitScript((address) => {
    type SignInInput = { domain: string; uri: string; statement?: string; issuedAt?: string };
    const publicKey = { toBase58: () => address };
    Object.defineProperty(window, "solana", {
      configurable: true,
      value: {
        isPhantom: true,
        publicKey,
        async connect() {
          Reflect.get(window, "__recordSol")("connect");
          return { publicKey };
        },
        async signIn(input: SignInInput) {
          Reflect.get(window, "__recordSol")("signIn");
          const message = [
            `${input.domain} wants you to sign in with your Solana account:`,
            address,
            "",
            input.statement ?? "",
            "",
            "Version: 1",
            `URI: ${input.uri}`,
            `Issued At: ${input.issuedAt ?? new Date().toISOString()}`,
          ].join("\n");
          return { signedMessage: new TextEncoder().encode(message), signature: new Uint8Array(64).fill(7), account: { publicKey } };
        },
      },
    });
  }, SOLANA_ADDRESS);
  return calls;
}

// A real /account render would call Supabase REST tables the fake does not implement, and a successful sign-in
// navigates there.
export function stubAccount(page: Page) {
  return page.route((url) => url.pathname === "/account", (route) => route.fulfill({ status: 200, contentType: "text/html", body: "<!doctype html><title>stub</title>" }));
}
