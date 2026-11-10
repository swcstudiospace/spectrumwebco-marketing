import { gzipSync } from "node:zlib";
import { expect, test, type Page, type Response } from "@playwright/test";
import { authMessages } from "@/lib/auth/core/catalog";
import { relayCopy } from "@/lib/auth/wallet/messages";
import { auth } from "@/lib/content";
import { APP_ORIGIN, WAIT_TIMEOUT, NAVIGATION_TIMEOUT, fake, guardHermetic, key, openLogin, press, stubAccount, waitForRequest } from "./support/login";

// Wallet sign-in on a phone: the sheet, the open-in-wallet links, injected Ethereum and Solana wallets, the wallet
// browser shortcut and the failures. Mock wallets are installed before the page loads; the app talks to the fake
// Supabase, so nothing leaves the machine and no wallet extension is needed.

test.describe.configure({ timeout: 180_000 });
// Sign-in does not depend on the 3D stage, and software WebGL saturates a shared machine: with WebGL off the page
// takes its CSS fallback.
test.use({ launchOptions: { args: ["--disable-3d-apis"] } });

const CHECKSUMMED = "0xAb5801a7D398351b8bE11C439e05C5B3259aeC9B";
const SOLFLARE_ADDRESS = "SoLfLaReAddReSs1111111111111111111111111111";
const ORIGIN = APP_ORIGIN;
const METAMASK_BROWSER_UA = "Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36 MetaMaskMobile";

const PROFILES = [
  { name: "320x640", use: { viewport: { width: 320, height: 640 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 } },
  { name: "390x844", use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 } },
  { name: "desktop", use: { viewport: { width: 1440, height: 900 } } },
] as const;

type EthereumMock = {
  // Legacy flags on window.ethereum, such as { isMetaMask: true }.
  flags?: Record<string, boolean>;
  // Install window.ethereum. Defaults to true unless `announce` is given.
  injected?: boolean;
  // EIP-6963 wallets that answer eip6963:requestProvider.
  announce?: { name: string; rdns: string }[];
  // method -> EIP-1193 error code to throw instead of answering.
  reject?: Record<string, number>;
  // Methods whose request never settles: a wallet app that is never opened, or a prompt nobody answers.
  hang?: string[];
  signature?: string;
};

// Every request the page makes of a wallet is recorded outside the page, so the list survives the navigation a
// successful sign-in triggers.
async function installEthereum(page: Page, options: EthereumMock = {}) {
  const calls: string[] = [];
  await page.exposeFunction("__recordEth", (method: string) => calls.push(method));
  await page.addInitScript(
    ({ flags, injected, announce, reject, hang, signature, address }) => {
      const make = (extra: Record<string, unknown>) => ({
        ...extra,
        async request({ method }: { method: string }) {
          Reflect.get(window, "__recordEth")(method);
          if (hang.includes(method)) return new Promise(() => undefined);
          const code = reject[method];
          if (code !== undefined) throw Object.assign(new Error(`rejected ${method}`), { code });
          if (method === "eth_requestAccounts") return [address];
          if (method === "eth_chainId") return "0x1";
          if (method === "personal_sign") return signature;
          throw Object.assign(new Error(`unsupported method ${method}`), { code: 4200 });
        },
        on() {},
        removeListener() {},
      });
      if (injected) Object.defineProperty(window, "ethereum", { configurable: true, value: make(flags) });
      const providers = announce.map((item) => ({ item, provider: make({ providerName: item.name }) }));
      window.addEventListener("eip6963:requestProvider", () => {
        for (const { item, provider } of providers) {
          window.dispatchEvent(new CustomEvent("eip6963:announceProvider", { detail: { info: { uuid: `${item.rdns}-uuid`, name: item.name, rdns: item.rdns, icon: "" }, provider } }));
        }
      });
    },
    {
      flags: options.flags ?? {},
      injected: options.injected ?? !options.announce,
      announce: options.announce ?? [],
      reject: options.reject ?? {},
      hang: options.hang ?? [],
      signature: options.signature ?? `0x${"b".repeat(130)}`,
      address: CHECKSUMMED,
    },
  );
  return calls;
}

// A Wallet Standard wallet registered the way @wallet-standard/wallet's registerWallet does: it offers itself to
// an app that is already listening and answers wallet-standard:app-ready for one that starts later.
async function installStandardSolana(page: Page, options: { withSignIn: boolean }) {
  const calls: string[] = [];
  await page.exposeFunction("__recordStd", (method: string) => calls.push(method));
  await page.addInitScript(
    ({ withSignIn, address }) => {
      const record = (method: string) => Reflect.get(window, "__recordStd")(method);
      const publicKey = new Uint8Array(32).fill(1);
      const account = { address, publicKey, chains: ["solana:mainnet"], features: ["solana:signMessage"] };
      const wallet: { version: string; name: string; icon: string; chains: string[]; accounts: unknown[]; features: Record<string, unknown> } = {
        version: "1.0.0",
        name: "Mock Standard",
        icon: "data:image/png;base64,iVBORw0KGgo=",
        chains: ["solana:mainnet"],
        accounts: [],
        features: {
          "standard:connect": {
            version: "1.0.0",
            async connect() {
              record("standard:connect");
              wallet.accounts = [account];
              return { accounts: wallet.accounts };
            },
          },
          "standard:disconnect": {
            version: "1.0.0",
            async disconnect() {
              record("standard:disconnect");
            },
          },
          ...(withSignIn
            ? {
                "solana:signIn": {
                  version: "1.0.0",
                  async signIn(input: { domain: string; uri: string; statement?: string; issuedAt?: string }) {
                    record("solana:signIn");
                    const message = [`${input.domain} wants you to sign in with your Solana account:`, address, "", input.statement ?? "", "", "Version: 1", `URI: ${input.uri}`, `Issued At: ${input.issuedAt ?? new Date().toISOString()}`].join("\n");
                    return [{ account, signedMessage: new TextEncoder().encode(message), signature: new Uint8Array(64).fill(7) }];
                  },
                },
              }
            : {
                "solana:signMessage": {
                  version: "1.0.0",
                  async signMessage(...inputs: { message: Uint8Array }[]) {
                    record("solana:signMessage");
                    return inputs.map(({ message }) => ({ signedMessage: message, signature: new Uint8Array(64).fill(7) }));
                  },
                },
              }),
        },
      };
      const register = (api: { register: (w: unknown) => void }) => api.register(wallet);
      try {
        window.dispatchEvent(new CustomEvent("wallet-standard:register-wallet", { detail: register }));
      } catch {
        // An app that is not listening yet is covered by app-ready below.
      }
      window.addEventListener("wallet-standard:app-ready", (event) => register((event as CustomEvent).detail));
    },
    { withSignIn: options.withSignIn, address: SOLFLARE_ADDRESS },
  );
  return calls;
}

// A Solflare-like window provider: no signIn, and the public key is null until connect().
async function installSolflare(page: Page) {
  const calls: string[] = [];
  await page.exposeFunction("__recordSolflare", (method: string) => calls.push(method));
  await page.addInitScript((address) => {
    const record = (method: string) => Reflect.get(window, "__recordSolflare")(method);
    const wallet = {
      isSolflare: true,
      publicKey: null as { toBase58: () => string } | null,
      async connect() {
        record("connect");
        wallet.publicKey = { toBase58: () => address };
        return undefined;
      },
      async disconnect() {
        record("disconnect");
      },
      async signMessage() {
        record(wallet.publicKey ? "signMessage:connected" : "signMessage:disconnected");
        return new Uint8Array(64).fill(9);
      },
    };
    Object.defineProperty(window, "solflare", { configurable: true, value: wallet });
  }, SOLFLARE_ADDRESS);
  return calls;
}

// The "Other wallets" relay talks to third-party servers (Reown and WalletConnect). In this spec those hosts are
// BLOCKED, not allowed: every request to them is aborted, so nothing leaves the machine, and the hermetic guard
// still fails on any other external host. What the real servers do is covered in docs/auth/wallets.md.
const BLOCKED_HOSTS = ["api.web3modal.org", "pulse.walletconnect.org", "verify.walletconnect.org", "secure.walletconnect.org", "rpc.walletconnect.org", "relay.walletconnect.org"];
// Present in the lazy relay chunks and in nothing we ship before "Other wallets" is tapped: the wallet list's custom element.
const RELAY_MARKER = "w3m-modal";

const isBlockedHost = (url: string) => BLOCKED_HOSTS.includes(new URL(url).hostname);

async function blockWalletConnect(page: Page) {
  const attempts: string[] = [];
  await page.route((url) => BLOCKED_HOSTS.includes(url.hostname), (route) => {
    attempts.push(route.request().url());
    return route.abort();
  });
  await page.routeWebSocket((url) => BLOCKED_HOSTS.includes(url.hostname), (socket) => {
    attempts.push(socket.url());
    void socket.close();
  });
  return attempts;
}

const sheet = (page: Page) => page.getByRole("dialog");

async function openWallets(page: Page) {
  await openLogin(page);
  await key(page, "wallet").focus();
  await press(key(page, "wallet"), page);
}

async function expectSheet(page: Page) {
  await expect(sheet(page)).toBeVisible({ timeout: NAVIGATION_TIMEOUT });
}

const walletButton = (page: Page, id: string) => sheet(page).locator(`button[data-wallet="${id}"]`);
const walletLink = (page: Page, id: string) => sheet(page).locator(`a[data-wallet="${id}"]`);

function landing(next = "/account") {
  return `${ORIGIN}/login?next=${encodeURIComponent(next)}&wallet=1`;
}

async function pressSegment(page: Page, label: string) {
  await press(sheet(page).getByRole("button", { name: label }), page);
}

type Posted = { chain?: string; message?: string; signature?: string };

async function grant(): Promise<Posted> {
  const request = await waitForRequest("POST", "/auth/v1/token", "browser");
  expect(request.query.grant_type).toBe("web3");
  return request.body as Posted;
}

for (const profile of PROFILES) {
  test.describe(`wallet sign-in, ${profile.name}`, () => {
    test.use(profile.use);

    let leaks: () => string[];
    let pageErrors: string[];
    let walletConnectBlocked: boolean;

    test.beforeEach(async ({ page }) => {
      await fake.reset();
      ({ leaks } = guardHermetic(page));
      pageErrors = [];
      walletConnectBlocked = false;
      page.on("pageerror", (err) => pageErrors.push(err.message));
    });

    test.afterEach(async () => {
      // The blocked relay hosts are the only ones a test may name; a request is still recorded before it is aborted.
      expect(leaks().filter((url) => !(walletConnectBlocked && isBlockedHost(url))), "requests that left for another host").toEqual([]);
      expect(await fake.unhandled(), "requests the fake does not implement").toEqual([]);
      // The library does not catch its own fetches: one it makes to a blocked host surfaces as this TypeError.
      expect(pageErrors.filter((message) => !(walletConnectBlocked && message === "Failed to fetch")), "page errors").toEqual([]);
    });

    test("without a wallet the sheet lists the open-in-wallet links and a way forward", async ({ page }) => {
      await openWallets(page);
      await expectSheet(page);

      // Ethereum is the default chain: the curated links in order, built from the canonical origin.
      const eth = await sheet(page).locator("a[data-wallet]").evaluateAll((anchors) => anchors.map((a) => [a.getAttribute("data-wallet"), a.getAttribute("href"), a.textContent]));
      expect(eth.map(([id]) => id)).toEqual(["metamask", "coinbase", "trust", "okx"]);
      const links = Object.fromEntries(eth.map(([id, href, text]) => [id, { href: String(href), text: String(text) }]));

      expect(links.metamask?.href).toBe(`https://link.metamask.io/dapp/${landing().replace(/^https?:\/\//, "")}`);
      expect(new URL(links.coinbase?.href ?? "").searchParams.get("cb_url")).toBe(landing());
      const trust = new URL(links.trust?.href ?? "");
      expect([trust.host, trust.pathname, trust.searchParams.get("coin_id"), trust.searchParams.get("url")]).toEqual(["link.trustwallet.com", "/open_url", "60", landing()]);
      const okx = new URL(links.okx?.href ?? "");
      expect(okx.host).toBe("web3.okx.com");
      expect(new URL(okx.searchParams.get("deeplink") ?? "").searchParams.get("dappUrl")).toBe(landing());
      expect(links.metamask?.text).toContain("MetaMask");
      expect(links.okx?.text).toContain("OKX Wallet");

      await pressSegment(page, auth.methods.solana);
      await expect(walletLink(page, "phantom")).toBeVisible();
      const sol = await sheet(page).locator("a[data-wallet]").evaluateAll((anchors) => anchors.map((a) => [a.getAttribute("data-wallet"), a.getAttribute("href")]));
      expect(sol.map(([id]) => id)).toEqual(["phantom", "solflare", "backpack", "trust", "okx"]);
      const hrefs = Object.fromEntries(sol.map(([id, href]) => [id, new URL(String(href))]));
      expect(hrefs.phantom?.host).toBe("phantom.com");
      expect(decodeURIComponent(hrefs.phantom?.pathname.slice("/ul/browse/".length) ?? "")).toBe(landing());
      expect(hrefs.phantom?.searchParams.get("ref")).toBe(ORIGIN);
      expect(hrefs.solflare?.pathname.startsWith("/ul/v1/browse/")).toBe(true);
      expect(hrefs.solflare?.searchParams.get("ref")).toBe(ORIGIN);
      expect(hrefs.backpack?.host).toBe("backpack.app");
      expect(hrefs.trust?.searchParams.get("coin_id")).toBe("501");

      // The old dead end is gone: the sheet explains what to do, and the catch-all (the e2e build has a dummy
      // project id) is offered for Ethereum with its third-party notice, and not for Solana.
      const text = (await sheet(page).textContent()) ?? "";
      expect(text).not.toMatch(/not logged into any wallets/i);
      expect(text).not.toMatch(/No wallet found in this browser/i);
      await expect(sheet(page).locator('[data-relay="open"]')).toHaveCount(0);
      await pressSegment(page, auth.methods.ethereum);
      await expect(sheet(page).locator('[data-relay="open"]')).toHaveText(relayCopy.open);
      await expect(sheet(page).locator('[data-relay="notice"]')).toHaveText(relayCopy.notice);
      expect(await fake.requests({ path: "/auth/v1/token" })).toEqual([]);
    });

    test("keyboard: Tab stays in the sheet, Escape closes it and focus returns to the key", async ({ page }) => {
      await openWallets(page);
      await expectSheet(page);
      const inside = () => sheet(page).evaluate((el) => el.contains(document.activeElement));
      // The sheet takes focus in a mount effect, which can land after the sheet is already visible. Wait for it so
      // the first Tab tests the trap rather than racing the focus move.
      await expect.poll(inside).toBe(true);
      for (let i = 0; i < 24; i++) {
        await page.keyboard.press("Tab");
        expect(await inside(), `Tab ${i}`).toBe(true);
      }
      for (let i = 0; i < 24; i++) {
        await page.keyboard.press("Shift+Tab");
        expect(await inside(), `Shift+Tab ${i}`).toBe(true);
      }
      await page.keyboard.press("Escape");
      await expect(sheet(page)).toHaveCount(0);
      await expect(key(page, "wallet")).toBeFocused();
      // Closing leaves an inline way back, and the page scrolls again.
      await expect(page.getByRole("button", { name: "Choose a wallet" })).toBeVisible();
      expect(await page.evaluate(() => document.body.style.overflow)).not.toBe("hidden");
    });

    test("every control is at least 44px tall and nothing passes the viewport edge", async ({ page }) => {
      await openWallets(page);
      await expectSheet(page);
      for (const label of [auth.methods.ethereum, auth.methods.solana]) {
        await pressSegment(page, label);
        const controls = await sheet(page).locator("a, button").all();
        expect(controls.length).toBeGreaterThan(3);
        for (const control of controls) {
          const box = await control.boundingBox();
          expect(box?.height ?? 0, `${await control.textContent()} height`).toBeGreaterThanOrEqual(43.5);
        }
        const overflow = await page.evaluate(() => {
          const limit = window.innerWidth + 1;
          return Array.from(document.querySelectorAll(".wallet-overlay, .wallet-overlay *"))
            .filter((el) => el.getBoundingClientRect().right > limit || el.getBoundingClientRect().left < -1)
            .map((el) => `${el.tagName}.${(el as HTMLElement).className}`);
        });
        expect(overflow, "elements outside the viewport").toEqual([]);
      }
    });

    test("reduced motion removes every animation and transition from the sheet", async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await openWallets(page);
      await expectSheet(page);
      // app/globals.css clamps every duration to 0.01ms under reduced motion, so anything above 1ms is motion.
      const moving = await page.evaluate(() =>
        Array.from(document.querySelectorAll(".wallet-overlay, .wallet-overlay *"))
          .map((el) => ({ el, style: getComputedStyle(el) }))
          .filter(({ style }) => [...style.animationDuration.split(","), ...style.transitionDuration.split(",")].some((d) => parseFloat(d) > 0.001))
          .map(({ el }) => `${el.tagName}.${(el as HTMLElement).className}`),
      );
      expect(moving).toEqual([]);
    });

    test("an injected Ethereum wallet signs in with a lower-case address and asks for nothing else", async ({ page }) => {
      const calls = await installEthereum(page, { flags: { isMetaMask: true } });
      await stubAccount(page);
      await openWallets(page);
      await expectSheet(page);
      await expect(walletButton(page, "metamask")).toBeVisible();
      await press(walletButton(page, "metamask"), page);

      const posted = await grant();
      expect(posted.chain).toBe("ethereum");
      expect(posted.message).toContain(` wants you to sign in with your Ethereum account:\n${CHECKSUMMED.toLowerCase()}\n`);
      expect(posted.message).not.toContain(CHECKSUMMED);
      expect(posted.message).toContain(auth.statement);
      expect(posted.message?.startsWith(`${new URL(ORIGIN).host} wants you`)).toBe(true);
      expect(posted.message).toContain(`URI: ${ORIGIN}/`);
      expect(posted.signature).toHaveLength(132);
      await expect(page).toHaveURL(/\/account$/, { timeout: WAIT_TIMEOUT });
      expect(calls).toEqual(["eth_requestAccounts", "eth_chainId", "personal_sign"]);
    });

    test("two EIP-6963 wallets are both listed by name", async ({ page }) => {
      await installEthereum(page, { announce: [{ name: "Alpha Wallet", rdns: "com.example.alpha" }, { name: "Beta Wallet", rdns: "com.example.beta" }] });
      await openWallets(page);
      await expectSheet(page);
      await expect(sheet(page).locator("button.wallet-item")).toHaveText([/Alpha Wallet/, /Beta Wallet/]);
    });

    test("a Wallet Standard Solana wallet with signIn connects, then signs in", async ({ page }) => {
      const calls = await installStandardSolana(page, { withSignIn: true });
      await stubAccount(page);
      await openWallets(page);
      await expectSheet(page);
      // Wallets that only exist for Solana switch the list to Solana by themselves.
      await expect(sheet(page).locator("button.wallet-item")).toHaveText([/Mock Standard/]);
      await press(sheet(page).locator("button.wallet-item"), page);
      const posted = await grant();
      expect(posted.chain).toBe("solana");
      expect(posted.message).toContain(SOLFLARE_ADDRESS);
      await expect(page).toHaveURL(/\/account$/, { timeout: WAIT_TIMEOUT });
      expect(calls.slice(0, 2)).toEqual(["standard:connect", "solana:signIn"]);
    });

    test("a Wallet Standard wallet that only signs messages works through publicKey and signMessage", async ({ page }) => {
      const calls = await installStandardSolana(page, { withSignIn: false });
      await stubAccount(page);
      await openWallets(page);
      await expectSheet(page);
      await press(sheet(page).locator("button.wallet-item"), page);
      const posted = await grant();
      expect(posted.chain).toBe("solana");
      expect(posted.message).toContain(`your Solana account:\n${SOLFLARE_ADDRESS}\n`);
      await expect(page).toHaveURL(/\/account$/, { timeout: WAIT_TIMEOUT });
      expect(calls.slice(0, 2)).toEqual(["standard:connect", "solana:signMessage"]);
    });

    test("a Solflare-like window wallet without signIn is connected before it is asked to sign", async ({ page }) => {
      const calls = await installSolflare(page);
      await stubAccount(page);
      await openWallets(page);
      await expectSheet(page);
      await press(walletButton(page, "solflare"), page);
      const posted = await grant();
      expect(posted.chain).toBe("solana");
      expect(posted.message).toContain(`your Solana account:\n${SOLFLARE_ADDRESS}\n`);
      await expect(page).toHaveURL(/\/account$/, { timeout: WAIT_TIMEOUT });
      expect(calls.slice(0, 2)).toEqual(["connect", "signMessage:connected"]);
    });

    test("a declined request goes quietly back to the list", async ({ page }) => {
      const calls = await installEthereum(page, { flags: { isMetaMask: true }, reject: { eth_requestAccounts: 4001 } });
      await openWallets(page);
      await expectSheet(page);
      await press(walletButton(page, "metamask"), page);
      await expect.poll(() => calls.length, { timeout: WAIT_TIMEOUT }).toBeGreaterThan(0);
      // Back on the list, enabled and ready for another try, with no error anywhere.
      await expect(walletButton(page, "metamask")).toBeEnabled();
      await expect(sheet(page).locator(".wallet-banner")).toHaveCount(0);
      await expect(page.locator("p.auth__status--error")).toHaveCount(0);
      expect(await fake.requests({ path: "/auth/v1/token" })).toEqual([]);
      await press(walletButton(page, "metamask"), page);
      await expect.poll(() => calls.length, { timeout: WAIT_TIMEOUT }).toBeGreaterThan(1);
    });

    test("leaving the wallet panel while a wallet never answers frees every other method", async ({ page }) => {
      const calls = await installEthereum(page, { flags: { isMetaMask: true }, hang: ["eth_requestAccounts"] });
      await openWallets(page);
      await expectSheet(page);
      await press(walletButton(page, "metamask"), page);
      await expect.poll(() => calls.length, { timeout: WAIT_TIMEOUT }).toBeGreaterThan(0);
      // The request is open and the flow is busy: the other keys wait.
      await page.keyboard.press("Escape");
      await expect(sheet(page)).toHaveCount(0);
      await expect(key(page, "email")).toBeDisabled();
      await press(page.getByRole("button", { name: "Trouble signing in?" }), page);
      await expect(key(page, "email")).toBeEnabled();
      await expect(key(page, "google")).not.toHaveAttribute("aria-disabled", "true");
      await page.locator("#auth-recovery-email").fill("owner@example.com");
      await expect(page.getByRole("button", { name: "Send recovery link" })).toBeEnabled();
    });

    // The grant is already on its way to Supabase, so it may still save a session: leaving the panel must not cancel it.
    test("leaving the wallet panel while the signature is being verified still signs in", async ({ page }) => {
      await installEthereum(page, { flags: { isMetaMask: true } });
      await stubAccount(page);
      await fake.config({ overrides: { "POST /auth/v1/token": { delayMs: 8_000, once: true } } });
      await openWallets(page);
      await expectSheet(page);
      await press(walletButton(page, "metamask"), page);
      await grant();
      await page.keyboard.press("Escape");
      await expect(sheet(page)).toHaveCount(0);
      await press(page.getByRole("button", { name: "Trouble signing in?" }), page);
      await expect(page.locator("#auth-recovery-email")).toBeVisible();
      // Still waiting on Supabase: the keys stay locked and the run is not given up.
      await expect(key(page, "email")).toBeDisabled();
      await expect(page).toHaveURL(/\/account$/, { timeout: WAIT_TIMEOUT });
      const cookies = await page.context().cookies();
      expect(cookies.some((cookie) => /-auth-token(\.\d+)?$/.test(cookie.name)), "the session cookie is saved").toBe(true);
    });

    test("leaving the wallet panel while the signature is being verified, a refused grant still unlocks every method with a message", async ({ page }) => {
      await installEthereum(page, { flags: { isMetaMask: true } });
      await fake.config({ overrides: { "POST /auth/v1/token": { status: 400, body: { code: 400, error_code: "validation_failed", msg: "Invalid message" }, delayMs: 4_000, once: true } } });
      await openWallets(page);
      await expectSheet(page);
      await press(walletButton(page, "metamask"), page);
      await grant();
      await page.keyboard.press("Escape");
      await expect(sheet(page)).toHaveCount(0);
      await press(page.getByRole("button", { name: "Trouble signing in?" }), page);
      await expect(key(page, "email")).toBeDisabled();
      await expect(page.locator("p.auth__status--error")).toBeVisible({ timeout: WAIT_TIMEOUT });
      await expect(key(page, "email")).toBeEnabled();
      await expect(key(page, "google")).not.toHaveAttribute("aria-disabled", "true");
      expect((await page.context().cookies()).some((cookie) => /-auth-token(\.\d+)?$/.test(cookie.name))).toBe(false);
    });

    // The run that posted the refused grant is over. A hand-off link that leaves this page open starts another run, and
    // leaving the panel then must give that one up: nothing is in flight, so nothing may stay locked.
    test("after a refused grant, an open-in-wallet link that keeps the page open does not lock the other methods when the panel is left", async ({ page }) => {
      await installEthereum(page, { flags: { isMetaMask: true } });
      // A wallet app that does not take the page over: the tap reaches the picker and the page stays where it is.
      await page.addInitScript(() => {
        document.addEventListener(
          "click",
          (event) => {
            if (event.target instanceof Element && event.target.closest("a[data-wallet]")) event.preventDefault();
          },
          true,
        );
      });
      await fake.config({ overrides: { "POST /auth/v1/token": { status: 400, body: { code: 400, error_code: "validation_failed", msg: "Invalid message" }, once: true } } });
      await openWallets(page);
      await expectSheet(page);
      await press(walletButton(page, "metamask"), page);
      await grant();
      await expect(page.locator("p.auth__status--error")).toBeVisible({ timeout: WAIT_TIMEOUT });
      await expect(walletLink(page, "metamask")).toBeVisible();

      // The picker records the hand-off and waits for the wallet app, which never comes.
      await press(walletLink(page, "metamask"), page);
      await expect(sheet(page).getByRole("button", { name: "Cancel" })).toBeVisible();
      await expect(key(page, "email")).toBeDisabled();
      await page.keyboard.press("Escape");
      await expect(sheet(page)).toHaveCount(0);
      await press(page.getByRole("button", { name: "Trouble signing in?" }), page);
      await expect(key(page, "email")).toBeEnabled();
      await expect(key(page, "google")).not.toHaveAttribute("aria-disabled", "true");
      await page.locator("#auth-recovery-email").fill("owner@example.com");
      await expect(page.getByRole("button", { name: "Send recovery link" })).toBeEnabled();
      expect((await page.context().cookies()).some((cookie) => /-auth-token(\.\d+)?$/.test(cookie.name))).toBe(false);
    });

    test("a wallet with a request already open says so and offers a way on", async ({ page }) => {
      await installEthereum(page, { flags: { isMetaMask: true }, reject: { eth_requestAccounts: -32002 } });
      await openWallets(page);
      await expectSheet(page);
      await press(walletButton(page, "metamask"), page);
      await expect(sheet(page).locator(".wallet-banner")).toHaveText(authMessages.request_pending.text, { timeout: WAIT_TIMEOUT });
      await expect(page.locator("p.auth__status--error")).toHaveText(authMessages.request_pending.text);
      await expect(walletButton(page, "metamask")).toBeEnabled();
      // The rest of the sheet is still usable.
      await expect(walletLink(page, "coinbase")).toBeVisible();
    });

    test("a signature that is not from a plain wallet account is refused before Supabase sees it", async ({ page }) => {
      // 66 bytes: what a contract wallet answers with.
      await installEthereum(page, { flags: { isMetaMask: true }, signature: `0x${"c".repeat(132)}` });
      await openWallets(page);
      await expectSheet(page);
      await press(walletButton(page, "metamask"), page);
      await expect(sheet(page).locator(".wallet-banner")).toHaveText(authMessages.unsupported_account.text, { timeout: WAIT_TIMEOUT });
      expect(await fake.requests({ path: "/auth/v1/token" })).toEqual([]);
    });

    test("no wallet script is in the first JavaScript and the picker loads when the key is opened", async ({ page }) => {
      const seen: Response[] = [];
      page.on("response", (response) => {
        if (response.request().resourceType() === "script" && response.status() === 200) seen.push(response);
      });
      await openLogin(page);
      const initial = [...seen];
      const bodies = async (list: Response[]) => Promise.all(list.map(async (r) => ({ url: r.url(), text: await r.text().catch(() => "") })));
      const before = await bodies(initial);
      expect(before.length).toBeGreaterThan(0);
      expect(before.filter((b) => b.text.includes("eip6963:announceProvider")).map((b) => b.url), "initial scripts carrying wallet code").toEqual([]);
      const gzip = before.reduce((total, b) => total + gzipSync(b.text).length, 0);
      console.log(`[bundle] ${profile.name}: ${before.length} initial scripts, ${gzip} bytes gzip`);

      await key(page, "wallet").focus();
      await press(key(page, "wallet"), page);
      await expectSheet(page);
      const after = await bodies(seen.filter((r) => !initial.includes(r)));
      expect(after.some((b) => b.text.includes("eip6963:announceProvider")), "a script loaded after the tap carries the picker").toBe(true);
      console.log(`[bundle] ${profile.name}: picker chunks ${after.map((b) => `${gzipSync(b.text).length}`).join(" + ")} bytes gzip`);
    });

    test("nothing of the relay loads before the tap; the tap loads it, closes our sheet and opens the wallet list once", async ({ page }) => {
      walletConnectBlocked = true;
      const attempts = await blockWalletConnect(page);
      const scripts: Response[] = [];
      page.on("response", (response) => {
        if (response.request().resourceType() === "script" && response.status() === 200) scripts.push(response);
      });
      const bodies = async (list: Response[]) => Promise.all(list.map(async (r) => ({ url: r.url(), text: await r.text().catch(() => "") })));

      await openWallets(page);
      await expectSheet(page);
      const entry = sheet(page).locator('[data-relay="open"]');
      await expect(entry).toBeVisible();
      await expect(sheet(page).locator('[data-relay="notice"]')).toHaveText(relayCopy.notice);

      const before = await bodies([...scripts]);
      expect(before.filter((b) => b.text.includes(RELAY_MARKER)).map((b) => b.url), "scripts carrying the relay before the tap").toEqual([]);
      expect(attempts, "no third-party request before the tap").toEqual([]);
      const seenBefore = scripts.length;

      await press(entry, page);
      // Our sheet steps aside for the library's own wallet list, so two modals never fight over focus.
      await expect(page.locator(".wallet-sheet")).toHaveCount(0, { timeout: WAIT_TIMEOUT });
      await expect(page.getByText(relayCopy.listOpen)).toBeVisible();
      await expect(page.locator(RELAY_MARKER)).toHaveCount(1, { timeout: NAVIGATION_TIMEOUT });

      const lazy = await bodies(scripts.slice(seenBefore));
      expect(lazy.some((b) => b.text.includes(RELAY_MARKER)), "a script loaded after the tap carries the relay").toBe(true);
      console.log(`[bundle] ${profile.name}: relay chunks ${lazy.length} scripts, ${lazy.reduce((total, b) => total + gzipSync(b.text).length, 0)} bytes gzip`);
      expect(attempts.length, "the relay reached for its servers, and every request was aborted").toBeGreaterThan(0);
      expect(await fake.requests({ path: "/auth/v1/token" })).toEqual([]);
    });

    test("cancelling brings the sheet back, and a second tap does not build a second wallet list", async ({ page }) => {
      walletConnectBlocked = true;
      await blockWalletConnect(page);
      await openWallets(page);
      await expectSheet(page);
      await press(sheet(page).locator('[data-relay="open"]'), page);
      await expect(page.locator(RELAY_MARKER)).toHaveCount(1, { timeout: NAVIGATION_TIMEOUT });

      // Close the library's list; the page then shows the wait with its Cancel button.
      await page.keyboard.press("Escape");
      const cancel = page.locator(".wallet-inline").getByRole("button", { name: "Cancel" });
      await expect(cancel).toBeVisible({ timeout: WAIT_TIMEOUT });
      await press(cancel, page);
      await expectSheet(page);

      await press(sheet(page).locator('[data-relay="open"]'), page);
      await expect(page.locator(".wallet-sheet")).toHaveCount(0, { timeout: WAIT_TIMEOUT });
      await expect(page.locator(RELAY_MARKER)).toHaveCount(1);
    });

    test("a relay that fails to load says so, and the links and every other sign-in method stay usable", async ({ page }) => {
      walletConnectBlocked = true;
      await blockWalletConnect(page);
      await openWallets(page);
      await expectSheet(page);
      // Every script requested from now on fails, which is a chunk that cannot be fetched on a bad connection.
      await page.route(/\/_next\/static\/.*\.js/, (route) => route.abort());
      await press(sheet(page).locator('[data-relay="open"]'), page);

      await expect(sheet(page).locator(".wallet-banner")).toHaveText(authMessages.wallet_library_failed.text, { timeout: NAVIGATION_TIMEOUT });
      await expect(walletLink(page, "metamask")).toBeVisible();
      await expect(sheet(page).locator('[data-relay="open"]')).toBeEnabled();
      await press(sheet(page).getByRole("button", { name: "Close" }), page);
      for (const id of ["google", "x", "email"] as const) await expect(key(page, id)).toBeEnabled();
      expect(await fake.requests({ path: "/auth/v1/token" })).toEqual([]);
    });
  });
}

test.describe("wallet browser", () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, userAgent: METAMASK_BROWSER_UA });

  test("shows one Continue action instead of the picker, and signs in with it", async ({ page }) => {
    await fake.reset();
    const { leaks } = guardHermetic(page);
    const calls = await installEthereum(page, { flags: { isMetaMask: true } });
    await stubAccount(page);
    // ?wallet=1 opens the wallet panel on load.
    await openLogin(page, "?wallet=1");
    const action = page.getByRole("button", { name: "Continue with MetaMask" });
    await expect(action).toBeVisible({ timeout: NAVIGATION_TIMEOUT });
    await expect(sheet(page)).toHaveCount(0);
    await press(action, page);
    const posted = await grant();
    expect(posted.chain).toBe("ethereum");
    await expect(page).toHaveURL(/\/account$/, { timeout: WAIT_TIMEOUT });
    expect(calls).toEqual(["eth_requestAccounts", "eth_chainId", "personal_sign"]);
    expect(leaks()).toEqual([]);
  });
});
