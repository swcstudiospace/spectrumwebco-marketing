import { describe, expect, it } from "vitest";
import { evmName, LATE_RESCAN_MS, sanitizeIcon, walletBrowserAction, watchWallets, type DetectedWallet, type WalletRegistry } from "./detect";

const never = () => () => undefined;

// The first list watchWallets emits: everything already on the window or in the registry.
function listWallets(win: Parameters<typeof watchWallets>[0], registry: WalletRegistry | null = null): DetectedWallet[] {
  let first: DetectedWallet[] = [];
  watchWallets(win, (list) => (first = list), { registry, schedule: never })();
  return first;
}
const PNG = "data:image/png;base64,iVBORw0KGgo=";

type Listener = (event: Event) => void;

// A window that is an EventTarget plus whatever globals a wallet would install. `announcers` answer
// eip6963:requestProvider the way a wallet extension does.
function fakeWindow(globals: Record<string, unknown> = {}, announcers: { info: Record<string, unknown>; provider: unknown }[] = []) {
  const target = new EventTarget();
  const live: [string, Listener][] = [];
  const log: string[] = [];
  const announce = (detail: unknown) => target.dispatchEvent(new CustomEvent("eip6963:announceProvider", { detail }));
  const win = Object.assign(globals, {
    addEventListener(type: string, listener: Listener) {
      log.push(`add:${type}`);
      live.push([type, listener]);
      target.addEventListener(type, listener);
    },
    removeEventListener(type: string, listener: Listener) {
      log.push(`remove:${type}`);
      live.splice(0, live.length, ...live.filter(([t, l]) => t !== type || l !== listener));
      target.removeEventListener(type, listener);
    },
    dispatchEvent(event: Event) {
      log.push(`dispatch:${event.type}`);
      if (event.type === "eip6963:requestProvider") for (const a of announcers) announce(a);
      return true;
    },
  });
  return { win, live, log, announce };
}

function fakeRegistry(initial: unknown[] = []) {
  const wallets = [...initial];
  const listeners: { event: string; listener: () => void }[] = [];
  const registry: WalletRegistry = {
    get: () => wallets as ReturnType<WalletRegistry["get"]>,
    on(event, listener) {
      listeners.push({ event, listener });
      return () => {
        listeners.splice(0, listeners.length, ...listeners.filter((l) => l.listener !== listener));
      };
    },
  };
  return {
    registry,
    listeners,
    register(wallet: unknown) {
      wallets.push(wallet);
      for (const l of listeners.filter((x) => x.event === "register")) l.listener();
    },
  };
}

const evmProvider = (flags: Record<string, unknown> = {}) => ({ async request() { return null; }, ...flags });
const standardWallet = (name: string, features: string[], chains = ["solana:mainnet"], icon = PNG) => ({
  name,
  icon,
  chains,
  accounts: [],
  features: Object.fromEntries(features.map((f) => [f, {}])),
});
const names = (list: DetectedWallet[]) => list.map((w) => w.name);

describe("listWallets", () => {
  it("finds nothing on a window with no wallet", () => {
    expect(listWallets(fakeWindow().win)).toEqual([]);
  });

  it("finds a single window.ethereum and names it from its flag", () => {
    const provider = evmProvider({ isMetaMask: true });
    const [wallet] = listWallets(fakeWindow({ ethereum: provider }).win);
    expect(wallet).toMatchObject({ chain: "ethereum", source: "legacy", name: "MetaMask", registryId: "metamask", provider });
  });

  it("lists the wallets in window.ethereum.providers and not the multiplexer that holds them", () => {
    const coinbase = evmProvider({ isCoinbaseWallet: true, isMetaMask: true });
    const metamask = evmProvider({ isMetaMask: true });
    const multiplexer = { ...evmProvider({ isCoinbaseWallet: true }), providers: [coinbase, metamask] };
    const list = listWallets(fakeWindow({ ethereum: multiplexer }).win);
    expect(names(list)).toEqual(["MetaMask", "Coinbase Wallet"]);
    expect(list.map((w) => w.provider)).toEqual([metamask, coinbase]);
  });

  it("reads the vendor globals of Trust and OKX for Ethereum and Solana", () => {
    const trustEvm = evmProvider();
    const okx = Object.assign(evmProvider(), { solana: { connect: async () => undefined } });
    const trustSolana = { connect: async () => undefined };
    const list = listWallets(fakeWindow({ trustwallet: { ethereum: trustEvm, solana: trustSolana }, okxwallet: okx }).win);
    expect(list.map((w) => `${w.chain}:${w.registryId}`).sort()).toEqual(["ethereum:okx", "ethereum:trust", "solana:okx", "solana:trust"]);
  });

  it("reads Phantom, Solflare and Backpack from their window globals", () => {
    const phantom = { connect: async () => undefined, signIn: async () => [] };
    const solflare = { connect: async () => undefined };
    const backpack = { connect: async () => undefined };
    const list = listWallets(fakeWindow({ phantom: { solana: phantom }, solflare, backpack }).win);
    expect(list.map((w) => [w.name, w.source, w.registryId])).toEqual([
      ["Phantom", "window", "phantom"],
      ["Solflare", "window", "solflare"],
      ["Backpack", "window", "backpack"],
    ]);
  });

  it("counts window.solana and window.phantom.solana as one Phantom, and Brave's alias as Brave", () => {
    const phantom = { isPhantom: true, connect: async () => undefined };
    expect(names(listWallets(fakeWindow({ solana: phantom, phantom: { solana: phantom } }).win))).toEqual(["Phantom"]);
    const brave = { isPhantom: true, connect: async () => undefined };
    const list = listWallets(fakeWindow({ solana: brave, braveSolana: brave }).win);
    expect(list).toHaveLength(1);
    expect(list[0]).toMatchObject({ name: "Brave Wallet", registryId: null });
  });

  it("ignores a window.solana that cannot connect", () => {
    expect(listWallets(fakeWindow({ solana: { signMessage: async () => undefined } }).win)).toEqual([]);
  });

  it("lists a Wallet Standard Solana wallet, and lets it beat the window global of the same wallet", () => {
    const standard = standardWallet("Phantom", ["standard:connect", "solana:signIn"]);
    const legacy = { connect: async () => undefined, isPhantom: true };
    const { registry } = fakeRegistry([standard]);
    const list = listWallets(fakeWindow({ phantom: { solana: legacy } }).win, registry);
    expect(list).toHaveLength(1);
    expect(list[0]).toMatchObject({ source: "wallet-standard", registryId: "phantom", provider: standard, icon: PNG });
  });

  it("skips Wallet Standard wallets that are not usable for Solana sign-in", () => {
    const { registry } = fakeRegistry([
      standardWallet("NoConnect", ["solana:signIn"]),
      standardWallet("NoSigning", ["standard:connect"]),
      standardWallet("OtherChain", ["standard:connect", "solana:signMessage"], ["eip155:1"]),
      standardWallet("Fine", ["standard:connect", "solana:signMessage"]),
    ]);
    expect(names(listWallets(fakeWindow().win, registry))).toEqual(["Fine"]);
  });

  it("survives a throwing window.ethereum getter and a throwing registry", () => {
    const win = fakeWindow({ solflare: { connect: async () => undefined } }).win;
    Object.defineProperty(win, "ethereum", {
      get() {
        throw new Error("hostile");
      },
    });
    const registry: WalletRegistry = {
      get() {
        throw new Error("hostile");
      },
      on: () => () => undefined,
    };
    expect(names(listWallets(win, registry))).toEqual(["Solflare"]);
  });

  it("orders curated wallets by the curated order, then the rest by name", () => {
    const coinbase = evmProvider({ isCoinbaseWallet: true });
    const metamask = evmProvider({ isMetaMask: true });
    const zeta = evmProvider({ providerName: "Zeta" });
    const alpha = evmProvider({ providerName: "Alpha" });
    const list = listWallets(fakeWindow({ ethereum: { ...evmProvider(), providers: [zeta, coinbase, alpha, metamask] } }).win);
    expect(names(list)).toEqual(["MetaMask", "Coinbase Wallet", "Alpha", "Zeta"]);
  });

  it("gives every entry a distinct key, including two unknown wallets", () => {
    const list = listWallets(fakeWindow({ ethereum: { ...evmProvider(), providers: [evmProvider(), evmProvider()] } }).win);
    expect(list).toHaveLength(2);
    expect(new Set(list.map((w) => w.key)).size).toBe(2);
  });
});

describe("watchWallets", () => {
  it("listens for announcements before it asks for them", () => {
    const { win, log } = fakeWindow();
    const stop = watchWallets(win, () => undefined, { registry: null, schedule: never });
    expect(log.indexOf("add:eip6963:announceProvider")).toBeGreaterThanOrEqual(0);
    expect(log.indexOf("add:eip6963:announceProvider")).toBeLessThan(log.indexOf("dispatch:eip6963:requestProvider"));
    stop();
  });

  it("collects EIP-6963 announcements, deduplicating a provider announced twice and seen on window.ethereum", () => {
    const provider = evmProvider({ isMetaMask: true });
    const other = evmProvider();
    const announcement = { info: { uuid: "1", name: "MetaMask", rdns: "io.metamask", icon: PNG }, provider };
    const { win } = fakeWindow({ ethereum: provider }, [announcement, announcement, { info: { uuid: "2", name: "Rainbow", rdns: "me.rainbow", icon: "" }, provider: other }]);
    let latest: DetectedWallet[] = [];
    watchWallets(win, (list) => (latest = list), { registry: null, schedule: never });
    expect(latest.map((w) => [w.name, w.source, w.registryId, w.icon])).toEqual([
      ["MetaMask", "eip6963", "metamask", PNG],
      ["Rainbow", "eip6963", "rainbow", null],
    ]);
  });

  it("picks up an announcement that arrives after the subscription", () => {
    const { win, announce } = fakeWindow();
    const lists: DetectedWallet[][] = [];
    watchWallets(win, (list) => lists.push(list), { registry: null, schedule: never });
    expect(lists.at(-1)).toEqual([]);
    announce({ info: { uuid: "3", name: "Late Wallet", rdns: "com.example.late" }, provider: evmProvider() });
    expect(names(lists.at(-1) ?? [])).toEqual(["Late Wallet"]);
  });

  it("picks up a Wallet Standard wallet that registers later", () => {
    const { win } = fakeWindow();
    const fake = fakeRegistry();
    const lists: DetectedWallet[][] = [];
    watchWallets(win, (list) => lists.push(list), { registry: fake.registry, schedule: never });
    fake.register(standardWallet("Solflare", ["standard:connect", "solana:signIn"]));
    expect(names(lists.at(-1) ?? [])).toEqual(["Solflare"]);
  });

  it("removes every listener when stopped", () => {
    const { win, live } = fakeWindow();
    const fake = fakeRegistry();
    const stop = watchWallets(win, () => undefined, { registry: fake.registry, schedule: never });
    expect(live.length).toBeGreaterThan(0);
    expect(fake.listeners.length).toBeGreaterThan(0);
    stop();
    expect(live).toEqual([]);
    expect(fake.listeners).toEqual([]);
  });

  it("reads the window once more after a short delay, for wallets that inject late, and cancels that read on stop", () => {
    const { win } = fakeWindow();
    const pending: { run: () => void; ms: number; cancelled: boolean }[] = [];
    const lists: DetectedWallet[][] = [];
    const stop = watchWallets(win, (list) => lists.push(list), {
      registry: null,
      schedule(run, ms) {
        const entry = { run, ms, cancelled: false };
        pending.push(entry);
        return () => void (entry.cancelled = true);
      },
    });
    expect(pending.map((p) => p.ms)).toEqual([LATE_RESCAN_MS]);
    Object.assign(win, { solflare: { connect: async () => undefined } });
    pending[0]?.run();
    expect(names(lists.at(-1) ?? [])).toEqual(["Solflare"]);
    stop();
    expect(pending[0]?.cancelled).toBe(true);
  });

  it("treats an announced rdns and name as labels only: the provider and its capabilities are the ones announced", () => {
    const provider = evmProvider();
    const { win } = fakeWindow({}, [{ info: { uuid: "x", name: "  Evil\u0000 MetaMask".padEnd(100, "!"), rdns: "io.metamask", icon: "javascript:alert(1)" }, provider }]);
    let latest: DetectedWallet[] = [];
    watchWallets(win, (list) => (latest = list), { registry: null, schedule: never });
    expect(latest).toHaveLength(1);
    const wallet = latest[0];
    expect(wallet?.provider).toBe(provider);
    expect(wallet?.icon).toBeNull();
    expect(wallet?.name).not.toMatch(/[\u0000-\u001f]/);
    expect(wallet?.name.length).toBeLessThanOrEqual(40);
  });

  it("ignores malformed announcements", () => {
    const { win, announce } = fakeWindow();
    let latest: DetectedWallet[] = [];
    watchWallets(win, (list) => (latest = list), { registry: null, schedule: never });
    for (const detail of [null, {}, { info: null, provider: evmProvider() }, { info: { name: "x" }, provider: {} }, { info: { name: "x" }, provider: "nope" }]) announce(detail);
    expect(latest).toEqual([]);
  });
});

describe("sanitizeIcon", () => {
  it.each([
    [PNG, PNG],
    ["data:image/jpeg;base64,AAAA", "data:image/jpeg;base64,AAAA"],
    ["data:image/webp;base64,AAAA", "data:image/webp;base64,AAAA"],
    ["data:image/svg+xml;base64,PHN2Zz48L3N2Zz4=", "data:image/svg+xml;base64,PHN2Zz48L3N2Zz4="],
    ["data:image/svg+xml,%3Csvg%3E%3C/svg%3E", "data:image/svg+xml,%3Csvg%3E%3C/svg%3E"],
    ["javascript:alert(1)", null],
    ["https://example.com/icon.png", null],
    ["data:text/html;base64,PHNjcmlwdD4=", null],
    ["data:image/gif;base64,AAAA", null],
    [`data:image/png;base64,${"A".repeat(20 * 1024)}`, null],
    [undefined, null],
    [42, null],
    ["", null],
  ] as const)("%#", (input, expected) => {
    expect(sanitizeIcon(input)).toBe(expected);
  });
});

describe("evmName", () => {
  it.each([
    [{ isMetaMask: true }, "MetaMask"],
    [{ isMetaMask: true, isBraveWallet: true }, "Brave Wallet"],
    [{ isMetaMask: true, isCoinbaseWallet: true }, "Coinbase Wallet"],
    [{ isMetaMask: true, isRabby: true }, "Rabby"],
    [{ isCoinbaseWallet: true }, "Coinbase Wallet"],
    [{ isPhantom: true }, "Phantom"],
    [{ isRabby: true }, "Rabby"],
    [{ isTrust: true }, "Trust Wallet"],
    [{ providerName: "Acme" }, "Acme"],
    [{}, "Fallback"],
  ] as const)("%j is %s", (flags, expected) => {
    expect(evmName(flags, "Fallback")).toBe(expected);
  });
});

describe("walletBrowserAction", () => {
  const wallet = (chain: "ethereum" | "solana", registryId: DetectedWallet["registryId"], name: string): DetectedWallet =>
    chain === "ethereum"
      ? { key: `${chain}:${name}`, chain, source: "legacy", name, registryId, icon: null, provider: evmProvider() }
      : { key: `${chain}:${name}`, chain, source: "window", name, registryId, icon: null, provider: { connect: async () => undefined } };

  it("is null with several wallets and no wallet browser, and with none", () => {
    expect(walletBrowserAction({ walletBrowser: null }, [])).toBeNull();
    expect(walletBrowserAction({ walletBrowser: null }, [wallet("ethereum", "metamask", "MetaMask"), wallet("solana", "phantom", "Phantom")])).toBeNull();
  });

  it("is the only wallet when there is exactly one", () => {
    const only = wallet("ethereum", "coinbase", "Coinbase Wallet");
    expect(walletBrowserAction({ walletBrowser: null }, [only])).toBe(only);
  });

  it("is the wallet whose browser this is, preferring Ethereum", () => {
    const eth = wallet("ethereum", "metamask", "MetaMask");
    const sol = wallet("solana", "metamask", "MetaMask");
    expect(walletBrowserAction({ walletBrowser: "metamask" }, [sol, eth, wallet("solana", "phantom", "Phantom")])).toBe(eth);
  });

  it("is null when the wallet browser was not injected, leaving the full list instead of guessing list[0]", () => {
    expect(walletBrowserAction({ walletBrowser: "metamask" }, [wallet("ethereum", null, "Odd"), wallet("ethereum", "trust", "Trust")])).toBeNull();
    // Even with a single other wallet: the single action must never name a wallet this browser is not.
    const only = wallet("ethereum", "trust", "Trust");
    expect(walletBrowserAction({ walletBrowser: "metamask" }, [only])).toBeNull();
    expect(walletBrowserAction({ walletBrowser: "metamask" }, [])).toBeNull();
  });
});
