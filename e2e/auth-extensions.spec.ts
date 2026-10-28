import { expect, test, type Page } from "@playwright/test";
import { WAIT_TIMEOUT, NAVIGATION_TIMEOUT, fake, guardHermetic, key, openLogin, press, stubAccount } from "./support/login";

// Desktop wallet extensions: what a browser with real extensions installed does to the picker. Mock providers are
// injected before the page loads (EIP-6963 announcements, the legacy window.ethereum and its providers array,
// Wallet Standard registration, Phantom-style and Solflare-style window globals); the app talks to the fake
// Supabase, so nothing leaves the machine. Every provider records the ordered methods it receives, outside the
// page, and every test ends by checking that the wallet was asked for a signature and nothing more.
// The phone-sized scenarios are in e2e/auth-wallet.spec.ts.

test.describe.configure({ timeout: 180_000 });
// Sign-in does not depend on the 3D stage, and software WebGL saturates a shared machine.
test.use({ launchOptions: { args: ["--disable-3d-apis"] }, viewport: { width: 1440, height: 900 } });

const ADDRESS = "0xAb5801a7D398351b8bE11C439e05C5B3259aeC9B";
const SOLANA_ADDRESS = "SoLaNaAddReSs11111111111111111111111111111";
const SIGNATURE = `0x${"b".repeat(130)}`;

type Call = { source: string; method: string; params: unknown };
type Behaviour = { reject: Record<string, number>; empty: boolean };
type Control = { announce(id: string): void; set(id: string, patch: Partial<Behaviour>): void; register(): void };

// Recorded outside the page so the list survives the navigation a successful sign-in triggers.
async function recorder(page: Page): Promise<Call[]> {
  const calls: Call[] = [];
  await page.exposeFunction("__swcRecord", (source: string, method: string, params: unknown) => {
    calls.push({ source, method, params });
  });
  return calls;
}

type EvmSpec = {
  id: string;
  name: string;
  rdns?: string;
  uuid?: string;
  flags?: Record<string, boolean>;
  // "load": answers every eip6963:requestProvider (and announces itself at load); "late": only when the test calls announce().
  announce?: "load" | "late";
  // "window": it is window.ethereum; "providers": it is listed in window.ethereum.providers, whose owner is a multiplexer.
  legacy?: "window" | "providers";
};
type EvmOptions = { wallets: EvmSpec[]; acceptAnything?: boolean };

async function installEvm(page: Page, options: EvmOptions): Promise<Call[]> {
  const calls = await recorder(page);
  await page.addInitScript(
    ({ wallets, acceptAnything, address, signature }) => {
      const record = (source: string, method: string, params: unknown) => {
        void Reflect.get(window, "__swcRecord")(source, method, params ?? null);
      };
      const state: Record<string, Behaviour> = {};
      const make = (id: string, extra: object) => {
        state[id] = { reject: {}, empty: false };
        return {
          ...extra,
          async request({ method, params }: { method: string; params?: unknown }) {
            record(id, method, params);
            const code = state[id]?.reject[method];
            if (code !== undefined) throw Object.assign(new Error(`rejected ${method}`), { code });
            if (method === "eth_requestAccounts") return state[id]?.empty ? [] : [address];
            if (method === "eth_chainId") return "0x1";
            if (method === "personal_sign") return signature;
            // The failure injection: a wallet that would also do whatever else it is asked.
            if (acceptAnything) return method.startsWith("wallet_") ? null : `0x${"d".repeat(64)}`;
            throw Object.assign(new Error(`unsupported method ${method}`), { code: 4200 });
          },
          on() {},
          removeListener() {},
        };
      };
      const providers = new Map(wallets.map((spec) => [spec.id, make(spec.id, { ...spec.flags, providerName: spec.name })]));
      const announce = (id: string) => {
        const spec = wallets.find((w) => w.id === id);
        const provider = providers.get(id);
        if (!spec || !provider) return;
        const info = { uuid: spec.uuid ?? `${spec.id}-uuid`, name: spec.name, rdns: spec.rdns ?? `com.example.${spec.id}`, icon: "" };
        window.dispatchEvent(new CustomEvent("eip6963:announceProvider", { detail: { info, provider } }));
      };
      const loaded = wallets.filter((w) => w.announce === "load");
      window.addEventListener("eip6963:requestProvider", () => loaded.forEach((w) => announce(w.id)));
      loaded.forEach((w) => announce(w.id));

      const single = wallets.find((w) => w.legacy === "window");
      const listed = wallets.flatMap((w) => (w.legacy === "providers" ? [providers.get(w.id)] : []));
      if (single) Object.defineProperty(window, "ethereum", { configurable: true, value: providers.get(single.id) });
      else if (listed.length > 0) Object.defineProperty(window, "ethereum", { configurable: true, value: make("multiplexer", { providers: listed }) });

      const control: Control = {
        announce,
        set: (id, patch) => {
          const current = state[id];
          if (current) state[id] = { ...current, ...patch };
        },
        register: () => undefined,
      };
      Object.defineProperty(window, "__swc", { value: control });
    },
    { wallets: options.wallets, acceptAnything: options.acceptAnything ?? false, address: ADDRESS, signature: SIGNATURE },
  );
  return calls;
}

type SolanaKind = "standard-signin" | "standard-message" | "phantom" | "solflare";

// Wallet Standard: registerWallet() offers the wallet to an app that is listening and answers
// wallet-standard:app-ready for one that starts later. "late" registers only when the test calls register().
async function installSolana(page: Page, kind: SolanaKind, registration: "load" | "late" = "load"): Promise<Call[]> {
  const calls = await recorder(page);
  await page.addInitScript(
    ({ kind, registration, address }) => {
      const record = (source: string, method: string, params?: unknown) => {
        void Reflect.get(window, "__swcRecord")(source, method, params ?? null);
      };
      const signature = new Uint8Array(64).fill(7);
      type SignInInput = { domain: string; uri: string; statement?: string; issuedAt?: string };
      // The sign-in message a wallet shows for a signIn call, in the layout auth-js builds for a signMessage wallet.
      const messageFor = (input: SignInInput) =>
        [`${input.domain} wants you to sign in with your Solana account:`, address, "", input.statement ?? "", "", "Version: 1", `URI: ${input.uri}`, `Issued At: ${input.issuedAt ?? new Date().toISOString()}`].join("\n");
      // Methods a sign-in must never reach, present on every wallet so a stray call would be recorded.
      const trap = (id: string) => ({
        signTransaction: async () => record(id, "signTransaction"),
        signAllTransactions: async () => record(id, "signAllTransactions"),
        signAndSendTransaction: async () => record(id, "signAndSendTransaction"),
        sendTransaction: async () => record(id, "sendTransaction"),
      });
      const control: Control = { announce: () => undefined, set: () => undefined, register: () => undefined };
      Object.defineProperty(window, "__swc", { value: control });

      if (kind === "standard-signin" || kind === "standard-message") {
        const publicKey = new Uint8Array(32).fill(1);
        const account = { address, publicKey, chains: ["solana:mainnet"], features: ["solana:signMessage"] };
        const wallet: { version: string; name: string; icon: string; chains: string[]; accounts: unknown[]; features: Record<string, unknown> } = {
          version: "1.0.0",
          name: "Standard Wallet",
          icon: "data:image/png;base64,iVBORw0KGgo=",
          chains: ["solana:mainnet"],
          accounts: [],
          features: {
            "standard:connect": {
              version: "1.0.0",
              async connect() {
                record("standard", "connect");
                wallet.accounts = [account];
                return { accounts: wallet.accounts };
              },
            },
            "standard:disconnect": {
              version: "1.0.0",
              async disconnect() {
                record("standard", "disconnect");
              },
            },
            "solana:signTransaction": { version: "1.0.0", signTransaction: trap("standard").signTransaction },
            "solana:signAndSendTransaction": { version: "1.0.0", signAndSendTransaction: trap("standard").signAndSendTransaction },
            ...(kind === "standard-signin"
              ? {
                  "solana:signIn": {
                    version: "1.0.0",
                    async signIn(input: SignInInput) {
                      record("standard", "signIn", { domain: input.domain, uri: input.uri });
                      return [{ account, signedMessage: new TextEncoder().encode(messageFor(input)), signature }];
                    },
                  },
                }
              : {
                  "solana:signMessage": {
                    version: "1.0.0",
                    async signMessage(...inputs: { message: Uint8Array }[]) {
                      record("standard", "signMessage", { message: new TextDecoder().decode(inputs[0]?.message) });
                      return inputs.map(({ message }) => ({ signedMessage: message, signature }));
                    },
                  },
                }),
          },
        };
        const register = (api: { register: (w: unknown) => void }) => api.register(wallet);
        const offer = () => {
          try {
            window.dispatchEvent(new CustomEvent("wallet-standard:register-wallet", { detail: register }));
          } catch {
            // An app that is not listening yet is covered by app-ready.
          }
        };
        control.register = offer;
        if (registration === "load") {
          offer();
          window.addEventListener("wallet-standard:app-ready", (event) => register((event as CustomEvent).detail));
        }
        return;
      }

      if (kind === "phantom") {
        const publicKey = { toBase58: () => address };
        const provider = {
          isPhantom: true,
          publicKey: null as typeof publicKey | null,
          ...trap("phantom"),
          async connect() {
            record("phantom", "connect");
            provider.publicKey = publicKey;
            return { publicKey };
          },
          async disconnect() {
            record("phantom", "disconnect");
          },
          // Phantom answers with one object, not an array.
          async signIn(input: SignInInput) {
            record("phantom", "signIn", { domain: input.domain, uri: input.uri });
            return { address, signedMessage: new TextEncoder().encode(messageFor(input)), signature };
          },
        };
        Object.defineProperty(window, "phantom", { configurable: true, value: { solana: provider } });
        return;
      }

      // Solflare: no signIn, and the public key is null until connect().
      const provider = {
        isSolflare: true,
        publicKey: null as { toBase58: () => string } | null,
        ...trap("solflare"),
        async connect() {
          record("solflare", "connect");
          provider.publicKey = { toBase58: () => address };
        },
        async disconnect() {
          record("solflare", "disconnect");
        },
        async signMessage(message: Uint8Array) {
          record("solflare", "signMessage", { connected: provider.publicKey !== null, message: new TextDecoder().decode(message) });
          return signature;
        },
      };
      Object.defineProperty(window, "solflare", { configurable: true, value: provider });
    },
    { kind, registration, address: SOLANA_ADDRESS },
  );
  return calls;
}

const swc = {
  announce: (page: Page, id: string) => page.evaluate((wallet) => Reflect.get(window, "__swc").announce(wallet), id),
  set: (page: Page, id: string, patch: Partial<Behaviour>) => page.evaluate(([wallet, change]) => Reflect.get(window, "__swc").set(wallet, change), [id, patch] as const),
  register: (page: Page) => page.evaluate(() => Reflect.get(window, "__swc").register()),
};

// Every method a sign-in may put to a wallet; anything else is a failure, whichever wallet or chain.
const ALLOWED = new Set(["eth_requestAccounts", "eth_chainId", "personal_sign", "connect", "disconnect", "signIn", "signMessage"]);
const FORBIDDEN = /^(eth_sendTransaction|eth_sendRawTransaction|eth_signTransaction|eth_sign|eth_signTypedData\w*|wallet_switchEthereumChain|wallet_addEthereumChain|wallet_requestPermissions|wallet_watchAsset|signTransaction|signAllTransactions|signAndSendTransaction|sendTransaction)$/;
const CONNECTS = new Set(["eth_requestAccounts", "connect"]);
const SIGNS = new Set(["personal_sign", "signIn", "signMessage"]);

// Never more than a signature, and the account is connected before anything is signed.
function expectSignatureOnly(calls: readonly Call[]) {
  expect(calls.filter((c) => FORBIDDEN.test(c.method)).map((c) => `${c.source}:${c.method}`), "forbidden wallet calls").toEqual([]);
  expect(calls.filter((c) => !ALLOWED.has(c.method)).map((c) => `${c.source}:${c.method}`), "calls outside the sign-in set").toEqual([]);
  for (const source of new Set(calls.map((c) => c.source))) {
    const methods = calls.filter((c) => c.source === source).map((c) => c.method);
    const firstSign = methods.findIndex((m) => SIGNS.has(m));
    if (firstSign === -1) continue;
    const firstConnect = methods.findIndex((m) => CONNECTS.has(m));
    expect(firstConnect, `${source}: connect before sign`).toBeGreaterThanOrEqual(0);
    expect(firstConnect, `${source}: connect before sign`).toBeLessThan(firstSign);
  }
}

const methodsOf = (calls: readonly Call[], source: string) => calls.filter((c) => c.source === source).map((c) => c.method);

const sheet = (page: Page) => page.getByRole("dialog");
const wallets = (page: Page) => sheet(page).locator("button.wallet-item");

async function openWallets(page: Page) {
  await openLogin(page);
  await key(page, "wallet").focus();
  await press(key(page, "wallet"), page);
  await expect(sheet(page)).toBeVisible({ timeout: NAVIGATION_TIMEOUT });
}

type Posted = { chain?: string; message?: string; signature?: string };

// The one web3 grant a successful sign-in makes, and the navigation that follows it.
async function signedIn(page: Page): Promise<Posted> {
  await expect(page).toHaveURL(/\/account$/, { timeout: NAVIGATION_TIMEOUT });
  const grants = await fake.requests({ method: "POST", path: "/auth/v1/token" });
  expect(grants, "web3 grants posted").toHaveLength(1);
  expect(grants[0]?.query.grant_type).toBe("web3");
  return (grants[0]?.body ?? {}) as Posted;
}

// The host the build saw (site.url) as the app itself prints it into its open-in-wallet links.
async function canonicalHost(page: Page, chain: "ethereum" | "solana"): Promise<string> {
  const link = sheet(page).locator(chain === "ethereum" ? 'a[data-wallet="coinbase"]' : 'a[data-wallet="phantom"]');
  const href = (await link.getAttribute("href")) ?? "";
  const url = new URL(href);
  return new URL(chain === "ethereum" ? (url.searchParams.get("cb_url") ?? "") : (url.searchParams.get("ref") ?? "")).host;
}

// The structure of a sign-in message: domain, one blank-bracketed statement line, URI. Never its wording.
function parseMessage(message: string) {
  const lines = message.split("\n");
  const head = /^(\S+) wants you to sign in with your (Ethereum|Solana) account:$/.exec(lines[0] ?? "");
  return {
    domain: head?.[1],
    kind: head?.[2],
    address: lines[1],
    blankBefore: lines[2],
    statement: lines[3],
    blankAfter: lines[4],
    uri: lines.find((line) => line.startsWith("URI: "))?.slice("URI: ".length),
  };
}

function expectCanonicalMessage(message: string, host: string, localHost: string, kind: "Ethereum" | "Solana") {
  const parsed = parseMessage(message);
  expect(parsed.kind).toBe(kind);
  expect(parsed.domain, "message domain").toBe(host);
  expect(new URL(parsed.uri ?? "").host, "message URI host").toBe(host);
  expect(host, "the canonical host is not the host the tests are served from").not.toBe(localHost);
  expect(host).not.toMatch(/^(localhost|127\.0\.0\.1)(:|$)/);
  // EIP-4361 and SIWS put one statement line between two blank lines: a newline inside it would break the layout.
  expect([parsed.blankBefore, parsed.blankAfter]).toEqual(["", ""]);
  expect(parsed.statement?.length ?? 0).toBeGreaterThan(0);
}

// Role- and attribute-based: the one live region, the support reference and the failure code the picker published.
async function expectFailureState(page: Page, code: string) {
  const supportCode = page.locator(".auth__support-list dd code").nth(1);
  await expect(supportCode).toHaveText(code, { timeout: WAIT_TIMEOUT });
  const ref = (await page.locator(".auth__support-list dd code").nth(0).textContent()) ?? "";
  expect(ref).toMatch(/^[a-z0-9]{6,16}$/);
  await expect(page.locator(".auth__ref code")).toHaveText(ref);
  await expect(page.locator(".auth__status[data-ref]")).toHaveAttribute("data-ref", ref);
  // While the dialog is open the rest of the page is hidden from assistive technology: the dialog's status is the only announcement.
  const live = await page.evaluate(() =>
    Array.from(document.querySelectorAll('[role="status"], [role="alert"], [aria-live]:not([aria-live="off"])'))
      .filter((el) => !el.closest('[aria-hidden="true"]'))
      .map((el) => (el.closest('[role="dialog"]') ? "dialog" : "page")),
  );
  expect(live, "live regions exposed to assistive technology").toEqual(["dialog"]);
  await expect(sheet(page).getByRole("status")).toHaveCount(1);
}

// Where focus is: a control inside the dialog, never the page behind it or nothing at all.
async function focusInDialog(page: Page) {
  return page.evaluate(() => {
    const dialog = document.querySelector('[role="dialog"]');
    const active = document.activeElement;
    return { inside: Boolean(dialog && active && dialog.contains(active)), tag: active?.tagName ?? "", wallet: active?.getAttribute("data-wallet") ?? null, className: active instanceof HTMLElement ? active.className : "" };
  });
}

test.describe("desktop wallet extensions", () => {
  let leaks: () => string[];
  let pageErrors: string[];
  let calls: Call[];

  test.beforeEach(async ({ page }) => {
    await fake.reset();
    ({ leaks } = guardHermetic(page));
    pageErrors = [];
    calls = [];
    page.on("pageerror", (err) => pageErrors.push(err.message));
  });

  test.afterEach(async () => {
    expect(leaks(), "requests that left for another host").toEqual([]);
    expect(await fake.unhandled(), "requests the fake does not implement").toEqual([]);
    expect(pageErrors, "page errors").toEqual([]);
    // The invariant of the whole file: whatever the scenario, no wallet was asked for more than a signature.
    expectSignatureOnly(calls);
  });

  test("a wallet announced before the panel opens and one announced after are listed ahead of the links, and the late one signs in alone", async ({ page }) => {
    calls = await installEvm(page, {
      wallets: [
        { id: "early", name: "Early Wallet", announce: "load" },
        { id: "late", name: "Late Wallet", announce: "late" },
      ],
    });
    await stubAccount(page);
    await openWallets(page);
    await expect(wallets(page)).toHaveCount(1);

    await swc.announce(page, "late");
    await expect(wallets(page)).toHaveCount(2);
    // "On this device" comes before the open-in-wallet links.
    const order = await sheet(page).evaluate((el) => {
      const first = el.querySelector("button.wallet-item");
      const link = el.querySelector("a.wallet-item");
      return first && link ? Boolean(first.compareDocumentPosition(link) & Node.DOCUMENT_POSITION_FOLLOWING) : null;
    });
    expect(order).toBe(true);

    await press(wallets(page).filter({ hasText: "Late Wallet" }), page);
    const posted = await signedIn(page);
    expect(posted.chain).toBe("ethereum");
    expect(methodsOf(calls, "late")).toEqual(["eth_requestAccounts", "eth_chainId", "personal_sign"]);
    expect(methodsOf(calls, "early")).toEqual([]);
  });

  test("several providers are listed once each, and the second one alone is asked to connect and sign", async ({ page }) => {
    calls = await installEvm(page, {
      wallets: [
        // The same wallet through both doors: announced, and listed in the legacy providers array.
        { id: "alpha", name: "Alpha Wallet", announce: "load", legacy: "providers" },
        { id: "beta", name: "Beta Wallet", announce: "load", uuid: "beta-one" },
        { id: "gamma", name: "Gamma Wallet", announce: "load" },
        // Only the legacy array knows this one.
        { id: "delta", name: "Delta Wallet", legacy: "providers" },
        // MetaMask announced by rdns and again, as a different object, through the legacy array by its flag.
        { id: "mm-announced", name: "MetaMask", rdns: "io.metamask", announce: "load" },
        { id: "mm-legacy", name: "MetaMask", flags: { isMetaMask: true }, legacy: "providers" },
      ],
    });
    await stubAccount(page);
    await openWallets(page);

    // The curated wallet first, then the rest by name; each wallet once.
    await expect(wallets(page)).toHaveCount(5);
    const names = await wallets(page).locator(".wallet-item__name").allTextContents();
    expect(new Set(names).size, "every wallet listed once").toBe(names.length);
    expect(names).toEqual(["MetaMask", "Alpha Wallet", "Beta Wallet", "Delta Wallet", "Gamma Wallet"]);

    await press(wallets(page).nth(1), page);
    const posted = await signedIn(page);
    expect(posted.chain).toBe("ethereum");
    expect(methodsOf(calls, "alpha")).toEqual(["eth_requestAccounts", "eth_chainId", "personal_sign"]);
    expect(calls.filter((c) => c.source !== "alpha"), "nothing reached another provider").toEqual([]);
    // The signature request names the connected account and carries the same message the grant posted.
    const sign = calls.find((c) => c.method === "personal_sign");
    const [hex, account] = (sign?.params ?? []) as [string, string];
    expect(account).toBe(ADDRESS.toLowerCase());
    expect(Buffer.from(hex.slice(2), "hex").toString("utf8")).toBe(posted.message);
  });

  test("a window.ethereum multiplexer that lists its wallets shows the wallets, never the wrapper, and routes to the chosen one", async ({ page }) => {
    calls = await installEvm(page, {
      wallets: [
        { id: "one", name: "One Wallet", legacy: "providers" },
        { id: "two", name: "Two Wallet", legacy: "providers" },
      ],
    });
    await stubAccount(page);
    await openWallets(page);
    await expect(wallets(page)).toHaveText([/One Wallet/, /Two Wallet/]);
    await press(wallets(page).nth(1), page);
    await signedIn(page);
    expect(methodsOf(calls, "two")).toEqual(["eth_requestAccounts", "eth_chainId", "personal_sign"]);
    expect(calls.filter((c) => c.source !== "two")).toEqual([]);
  });

  test("a window.ethereum alone, with no EIP-6963, is detected and signs in", async ({ page }) => {
    calls = await installEvm(page, { wallets: [{ id: "legacy", name: "Legacy Wallet", legacy: "window" }] });
    await stubAccount(page);
    await openWallets(page);
    await expect(wallets(page)).toHaveCount(1);
    await press(wallets(page).first(), page);
    const posted = await signedIn(page);
    expect(posted.chain).toBe("ethereum");
    expect(methodsOf(calls, "legacy")).toEqual(["eth_requestAccounts", "eth_chainId", "personal_sign"]);
  });

  test("failure injection: a wallet that would accept transactions, switches and permissions is never asked for any", async ({ page }) => {
    calls = await installEvm(page, { acceptAnything: true, wallets: [{ id: "eager", name: "Eager Wallet", legacy: "window" }] });
    await stubAccount(page);
    await openLogin(page);

    // Positive control: this mock records, and would answer, every one of these, so an empty list below means
    // the app did not ask rather than that the harness could not see it.
    const forbidden = ["eth_sendTransaction", "wallet_switchEthereumChain", "wallet_addEthereumChain", "wallet_requestPermissions", "eth_signTypedData_v4"];
    for (const method of forbidden) await page.evaluate((m) => (window as unknown as { ethereum: { request(args: { method: string; params: unknown[] }): Promise<unknown> } }).ethereum.request({ method: m, params: [] }), method);
    expect(calls.map((c) => c.method)).toEqual(forbidden);
    expect(calls.filter((c) => FORBIDDEN.test(c.method))).toHaveLength(forbidden.length);
    calls.length = 0;

    await key(page, "wallet").focus();
    await press(key(page, "wallet"), page);
    await expect(sheet(page)).toBeVisible({ timeout: NAVIGATION_TIMEOUT });
    await press(wallets(page).first(), page);
    await signedIn(page);
    expect(methodsOf(calls, "eager")).toEqual(["eth_requestAccounts", "eth_chainId", "personal_sign"]);
    expect(calls.filter((c) => FORBIDDEN.test(c.method))).toEqual([]);
  });

  test("the signed Ethereum message names the canonical host and one statement line, never the local host", async ({ page }) => {
    calls = await installEvm(page, { wallets: [{ id: "legacy", name: "Legacy Wallet", legacy: "window" }] });
    await stubAccount(page);
    await openWallets(page);
    const host = await canonicalHost(page, "ethereum");
    const served = new URL(page.url()).host;
    await press(wallets(page).first(), page);
    const posted = await signedIn(page);
    expectCanonicalMessage(posted.message ?? "", host, served, "Ethereum");
    expect(parseMessage(posted.message ?? "").address).toBe(ADDRESS.toLowerCase());
  });

  for (const kind of ["standard-signin", "standard-message", "phantom", "solflare"] as const) {
    test(`Solana ${kind}: connects first, signs once, and the message names the canonical host`, async ({ page }) => {
      // The standard wallet registers after the panel is open, the others are on the page from the start.
      calls = await installSolana(page, kind, "late");
      await stubAccount(page);
      await openWallets(page);
      if (kind.startsWith("standard")) await swc.register(page);
      const button = kind.startsWith("standard") ? wallets(page).filter({ hasText: "Standard Wallet" }) : sheet(page).locator(`button[data-wallet="${kind}"]`);
      // Wallets that only exist for Solana switch the list to Solana by themselves.
      await expect(button).toBeVisible({ timeout: WAIT_TIMEOUT });
      const host = await canonicalHost(page, "solana");
      const served = new URL(page.url()).host;
      await press(button, page);

      const posted = await signedIn(page);
      expect(posted.chain).toBe("solana");
      expectCanonicalMessage(posted.message ?? "", host, served, "Solana");
      expect(parseMessage(posted.message ?? "").address).toBe(SOLANA_ADDRESS);

      const source = kind.startsWith("standard") ? "standard" : kind;
      const sign = kind === "standard-signin" || kind === "phantom" ? "signIn" : "signMessage";
      expect(methodsOf(calls, source).slice(0, 2)).toEqual(["connect", sign]);
      expect(calls.filter((c) => c.method === sign)).toHaveLength(1);
      const signCall = calls.find((c) => c.method === sign);
      if (sign === "signIn") expect(signCall?.params).toEqual({ domain: host, uri: expect.stringContaining(`//${host}/`) });
      // A wallet without signIn is signed against after it was connected, never before.
      if (kind === "solflare") expect(signCall?.params).toMatchObject({ connected: true });
    });
  }

  test("a Solana wallet also carrying transaction methods is never asked to use them", async ({ page }) => {
    calls = await installSolana(page, "phantom");
    await stubAccount(page);
    await openLogin(page);
    // Positive control, as in the Ethereum failure injection.
    await page.evaluate(() => Reflect.get(window, "phantom").solana.signAndSendTransaction());
    await page.evaluate(() => Reflect.get(window, "phantom").solana.signTransaction());
    expect(calls.map((c) => c.method)).toEqual(["signAndSendTransaction", "signTransaction"]);
    expect(calls.every((c) => FORBIDDEN.test(c.method))).toBe(true);
    calls.length = 0;

    await key(page, "wallet").focus();
    await press(key(page, "wallet"), page);
    await expect(sheet(page)).toBeVisible({ timeout: NAVIGATION_TIMEOUT });
    await press(sheet(page).locator('button[data-wallet="phantom"]'), page);
    await signedIn(page);
    expect(methodsOf(calls, "phantom").slice(0, 2)).toEqual(["connect", "signIn"]);
  });

  // EIP-1193 codes the panel turns into a state of its own. Each case fails once, then the wallet recovers and a retry works.
  const FAILURES = [
    { name: "locked: 4100 on connect", patch: { reject: { eth_requestAccounts: 4100 } }, code: "wallet_locked" },
    { name: "locked: an empty account list", patch: { empty: true }, code: "wallet_locked" },
    { name: "locked: 4100 on sign", patch: { reject: { personal_sign: 4100 } }, code: "wallet_locked" },
    { name: "request pending: -32002 on connect", patch: { reject: { eth_requestAccounts: -32002 } }, code: "request_pending" },
    { name: "request pending: -32002 on sign", patch: { reject: { personal_sign: -32002 } }, code: "request_pending" },
  ] as const;

  for (const failure of FAILURES) {
    test(`${failure.name} reaches one status with a support reference, keeps focus in the dialog, and a retry works`, async ({ page }) => {
      calls = await installEvm(page, { wallets: [{ id: "flaky", name: "Flaky Wallet", legacy: "window" }] });
      await stubAccount(page);
      await openLogin(page);
      await swc.set(page, "flaky", failure.patch);
      await key(page, "wallet").focus();
      await press(key(page, "wallet"), page);
      await expect(sheet(page)).toBeVisible({ timeout: NAVIGATION_TIMEOUT });
      await press(wallets(page).first(), page);

      await expectFailureState(page, failure.code);
      expect(await fake.requests({ path: "/auth/v1/token" }), "nothing was posted for a failed attempt").toEqual([]);
      const focus = await focusInDialog(page);
      expect(focus.inside, `focus is inside the dialog (on ${focus.tag}.${focus.className})`).toBe(true);
      console.log(`[focus] ${failure.name}: ${focus.tag} class="${focus.className}" data-wallet=${focus.wallet}`);

      // The wallet recovers; the same control tries again.
      await swc.set(page, "flaky", { reject: {}, empty: false });
      await expect(wallets(page).first()).toBeEnabled();
      await press(wallets(page).first(), page);
      const posted = await signedIn(page);
      expect(posted.chain).toBe("ethereum");
      expect(methodsOf(calls, "flaky").filter((m) => m === "eth_requestAccounts").length, "the retry asked again").toBeGreaterThanOrEqual(2);
    });
  }

  // The plan asks for focus on the primary action after a failure. The sheet's focus repair (useSheet in
  // WalletPicker.tsx) takes the first focusable control in the dialog, which is the Close button in its header, so
  // this fails today; test.fail turns it into a tripwire that reports as soon as the picker is fixed.
  test("after a failure focus is on an action of the wallet list, not on the dismiss control", async ({ page }) => {
    test.fail(true, "WalletPicker focus repair lands on the header Close button after a failed attempt (LANE-DELTA)");
    calls = await installEvm(page, { wallets: [{ id: "flaky", name: "Flaky Wallet", legacy: "window" }] });
    await openLogin(page);
    await swc.set(page, "flaky", { reject: { eth_requestAccounts: 4100 } });
    await key(page, "wallet").focus();
    await press(key(page, "wallet"), page);
    await expect(sheet(page)).toBeVisible({ timeout: NAVIGATION_TIMEOUT });
    await press(wallets(page).first(), page);
    await expectFailureState(page, "wallet_locked");
    const focus = await focusInDialog(page);
    expect(focus.inside).toBe(true);
    expect(focus.className, "focus is not on the dismiss control").not.toContain("wallet-close");
  });

  for (const method of ["eth_requestAccounts", "personal_sign"] as const) {
    test(`a declined request (4001 on ${method}) goes back to the list without an error, and a retry works`, async ({ page }) => {
      calls = await installEvm(page, { wallets: [{ id: "picky", name: "Picky Wallet", legacy: "window" }] });
      await stubAccount(page);
      await openLogin(page);
      await swc.set(page, "picky", { reject: { [method]: 4001 } });
      await key(page, "wallet").focus();
      await press(key(page, "wallet"), page);
      await expect(sheet(page)).toBeVisible({ timeout: NAVIGATION_TIMEOUT });
      await press(wallets(page).first(), page);
      await expect.poll(() => calls.some((c) => c.method === method), { timeout: WAIT_TIMEOUT }).toBe(true);

      // A refusal is the visitor's own choice: no failure, no support reference, the wallet list ready again.
      await expect(wallets(page).first()).toBeEnabled({ timeout: WAIT_TIMEOUT });
      await expect(page.locator(".auth__ref")).toHaveCount(0);
      await expect(page.locator(".auth__support-list")).toHaveCount(0);
      await expect(sheet(page).locator(".wallet-banner")).toHaveCount(0);
      expect(await fake.requests({ path: "/auth/v1/token" })).toEqual([]);
      expect((await focusInDialog(page)).inside, "focus stays in the dialog").toBe(true);

      await swc.set(page, "picky", { reject: {} });
      await press(wallets(page).first(), page);
      await signedIn(page);
      expect(methodsOf(calls, "picky").filter((m) => m === "eth_requestAccounts").length).toBe(2);
    });
  }

  test("keyboard: Enter opens the picker, Tab and Shift+Tab stay inside it, Escape closes it and focus returns to the key", async ({ page }) => {
    calls = await installEvm(page, { wallets: [{ id: "kb", name: "Keyboard Wallet", legacy: "window" }] });
    await openLogin(page);
    await key(page, "wallet").focus();
    await expect(key(page, "wallet")).toBeFocused();
    const hiddenBefore = await page.evaluate(() => document.querySelectorAll('body > [aria-hidden="true"]').length);
    await page.keyboard.press("Enter");
    await expect(sheet(page)).toBeVisible({ timeout: NAVIGATION_TIMEOUT });
    // The dialog takes focus first, so a screen reader reads its name before its controls.
    await expect(sheet(page)).toBeFocused();

    const stops = new Set<string>();
    const reached = async () => page.evaluate(() => {
      const dialog = document.querySelector('[role="dialog"]');
      const active = document.activeElement;
      return { inside: Boolean(dialog && active && dialog.contains(active)), id: active ? `${active.tagName}:${active.getAttribute("data-wallet") ?? active.getAttribute("aria-label") ?? active.className}` : "" };
    });
    for (let i = 0; i < 30; i++) {
      await page.keyboard.press("Tab");
      const here = await reached();
      expect(here.inside, `Tab ${i}`).toBe(true);
      stops.add(here.id);
    }
    // The detected wallet is a stop of the cycle, and the cycle wraps rather than leaving the dialog.
    expect([...stops].some((id) => id.includes(":other"))).toBe(true);
    expect(stops.size).toBeLessThan(30);
    for (let i = 0; i < 30; i++) {
      await page.keyboard.press("Shift+Tab");
      expect((await reached()).inside, `Shift+Tab ${i}`).toBe(true);
    }

    await page.keyboard.press("Escape");
    await expect(sheet(page)).toHaveCount(0);
    await expect(key(page, "wallet")).toBeFocused();
    // The page behind is exposed to assistive technology again and scrolls again.
    expect(await page.evaluate(() => document.querySelectorAll('body > [aria-hidden="true"]').length)).toBe(hiddenBefore);
    expect(await page.evaluate(() => document.body.style.overflow)).not.toBe("hidden");
    expect(await fake.requests({ path: "/auth/v1/token" })).toEqual([]);
  });
});
