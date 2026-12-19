import { getWallets } from "@wallet-standard/app";
import type { Environment } from "@/lib/auth/core/environment";
import type { EvmProvider } from "./evm";
import { entryById, matchDetected, ORDER, type WalletId } from "./registry";
import type { LegacySolana, StandardWallet } from "./solana";

type Common = { key: string; name: string; registryId: WalletId | null; icon: string | null };

// A discriminated union so each branch hands its adapter the provider type it needs, with no casts at the call site.
export type DetectedWallet =
  | (Common & { chain: "ethereum"; source: "eip6963" | "legacy"; provider: EvmProvider })
  | (Common & { chain: "solana"; source: "wallet-standard"; provider: StandardWallet })
  | (Common & { chain: "solana"; source: "window"; provider: LegacySolana });

// The window as far as detection goes. Everything else is read through a guarded lookup: an extension can
// install a getter that throws, and that must not take the panel down.
export type WalletWindow = {
  addEventListener(type: string, listener: (event: Event) => void): void;
  removeEventListener(type: string, listener: (event: Event) => void): void;
  dispatchEvent(event: Event): boolean;
};

type RegistryWallet = StandardWallet & { icon?: string; chains: readonly string[] };
export type WalletRegistry = { get(): readonly RegistryWallet[]; on(event: "register" | "unregister", listener: () => void): () => void };

const MAX_ICON_CHARS = 20 * 1024;
const MAX_NAME_CHARS = 40;

// An icon is untrusted page data from any script. Only an inline raster or SVG data URI is ever shown, and only
// through <img>, which runs no script.
export function sanitizeIcon(value: unknown): string | null {
  return typeof value === "string" && value.length <= MAX_ICON_CHARS && /^data:image\/(png|jpeg|webp|svg\+xml)[;,]/.test(value) ? value : null;
}

function guarded<T>(read: () => T): T | undefined {
  try {
    return read();
  } catch {
    return undefined;
  }
}

const readGlobal = (win: object, key: string): unknown => guarded(() => Reflect.get(win, key));
const readField = (holder: unknown, key: string): unknown => guarded(() => (holder && typeof holder === "object" ? Reflect.get(holder, key) : undefined));

function isEvmProvider(value: unknown): value is EvmProvider {
  return Boolean(value) && typeof value === "object" && typeof readField(value, "request") === "function";
}

function isLegacySolana(value: unknown): value is LegacySolana {
  return Boolean(value) && typeof value === "object" && typeof readField(value, "connect") === "function";
}

// Display text from a page script: one short line, no control characters.
function displayName(value: unknown): string {
  return typeof value === "string" ? [...value].filter((ch) => ch >= " " && ch !== "\u007f").join("").trim().slice(0, MAX_NAME_CHARS) : "";
}

const LEGACY_FLAGS = ["isMetaMask", "isCoinbaseWallet", "isBraveWallet", "isPhantom", "isRabby", "isTrust", "isTrustWallet", "isRainbow", "isOkxWallet", "isOKExWallet", "isZerion"];

function flagsOf(provider: unknown): string[] {
  return LEGACY_FLAGS.filter((flag) => readField(provider, flag) === true);
}

// The wallet's own name for itself, from the flags it sets. Display only: any script can set any flag, and
// Coinbase, Phantom, Trust, Brave and Rabby all set isMetaMask too, so the registry match (which ranks MetaMask last) decides.
export function evmName(provider: unknown, fallback: string): string {
  const flags = flagsOf(provider);
  if (flags.includes("isBraveWallet")) return "Brave Wallet";
  if (flags.includes("isRabby")) return "Rabby";
  const id = matchDetected({ flags });
  return (id ? entryById(id)?.name : displayName(readField(provider, "providerName"))) || fallback;
}

type Announcement = { info: { name: string; rdns: string | null; icon: string | null }; provider: EvmProvider };

function parseAnnouncement(event: Event): Announcement | null {
  const detail = readField(event, "detail");
  const provider = readField(detail, "provider");
  const info = readField(detail, "info");
  if (!isEvmProvider(provider) || !info || typeof info !== "object") return null;
  const rdns = readField(info, "rdns");
  return { info: { name: displayName(readField(info, "name")), rdns: typeof rdns === "string" ? rdns : null, icon: sanitizeIcon(readField(info, "icon")) }, provider };
}

function evmEntry(provider: EvmProvider, source: "eip6963" | "legacy", fallback: string, info?: Announcement["info"]): DetectedWallet {
  const name = info?.name || evmName(provider, fallback);
  const registryId = matchDetected({ rdns: info?.rdns, flags: flagsOf(provider) });
  return { key: `ethereum:${registryId ?? name}`, chain: "ethereum", source, name, registryId, icon: info?.icon ?? null, provider };
}

function legacyEvm(win: object): DetectedWallet[] {
  const found: DetectedWallet[] = [];
  const ethereum = readGlobal(win, "ethereum");
  const providers = readField(ethereum, "providers");
  // With several wallets installed window.ethereum is a multiplexer that lists them: show the wallets, not the wrapper.
  if (Array.isArray(providers) && providers.length > 0) {
    for (const provider of providers) if (isEvmProvider(provider)) found.push(evmEntry(provider, "legacy", "Ethereum wallet"));
  } else if (isEvmProvider(ethereum)) {
    found.push(evmEntry(ethereum, "legacy", "Ethereum wallet"));
  }
  const trust = readField(readGlobal(win, "trustwallet"), "ethereum");
  if (isEvmProvider(trust)) found.push({ ...evmEntry(trust, "legacy", "Trust Wallet"), name: "Trust Wallet", registryId: "trust", key: "ethereum:trust" });
  const okx = readGlobal(win, "okxwallet");
  if (isEvmProvider(okx)) found.push({ ...evmEntry(okx, "legacy", "OKX Wallet"), name: "OKX Wallet", registryId: "okx", key: "ethereum:okx" });
  return found;
}

function solanaEntry(provider: LegacySolana, name: string, registryId: WalletId | null): DetectedWallet {
  return { key: `solana:${registryId ?? name}`, chain: "solana", source: "window", name, registryId, icon: null, provider };
}

function legacySolana(win: object): DetectedWallet[] {
  const found: DetectedWallet[] = [];
  const add = (provider: unknown, name: string, registryId: WalletId | null) => {
    if (isLegacySolana(provider)) found.push(solanaEntry(provider, name, registryId));
  };
  const solana = readGlobal(win, "solana");
  add(readField(readGlobal(win, "phantom"), "solana"), "Phantom", "phantom");
  // Brave aliases braveSolana as window.solana with isPhantom set, so the flag alone does not name a wallet here.
  add(readGlobal(win, "braveSolana"), "Brave Wallet", null);
  add(solana, readField(solana, "isPhantom") === true ? "Phantom" : "Solana wallet", readField(solana, "isPhantom") === true ? "phantom" : null);
  add(readGlobal(win, "solflare"), "Solflare", "solflare");
  add(readGlobal(win, "backpack"), "Backpack", "backpack");
  add(readField(readGlobal(win, "okxwallet"), "solana"), "OKX Wallet", "okx");
  add(readField(readGlobal(win, "trustwallet"), "solana"), "Trust Wallet", "trust");
  return found;
}

function standardSolana(registry: WalletRegistry | null): DetectedWallet[] {
  const wallets = guarded(() => registry?.get()) ?? [];
  const found: DetectedWallet[] = [];
  for (const wallet of wallets) {
    const features = readField(wallet, "features");
    const chains = readField(wallet, "chains");
    if (!features || typeof features !== "object" || !Array.isArray(chains)) continue;
    const solana = chains.some((chain) => typeof chain === "string" && chain.startsWith("solana:"));
    const signs = "solana:signIn" in features || "solana:signMessage" in features;
    if (!solana || !("standard:connect" in features) || !signs) continue;
    const name = displayName(readField(wallet, "name")) || "Solana wallet";
    const registryId = matchDetected({ name });
    found.push({ key: `solana:${registryId ?? name}`, chain: "solana", source: "wallet-standard", name, registryId, icon: sanitizeIcon(readField(wallet, "icon")), provider: wallet });
  }
  return found;
}

function rank(wallet: DetectedWallet): number {
  const index = wallet.registryId ? ORDER[wallet.chain].indexOf(wallet.registryId) : -1;
  return index === -1 ? Number.MAX_SAFE_INTEGER : index;
}

// Curated wallets in curated order, then every other detected wallet by name.
function ordered(list: DetectedWallet[]): DetectedWallet[] {
  return [...list].sort((a, b) => rank(a) - rank(b) || a.name.localeCompare(b.name));
}

type Sources = { announced: readonly Announcement[]; registry: WalletRegistry | null };

// Merges every source into one list. Sources are listed best first (an announcement names and icons its wallet
// better than a window global; a Wallet Standard wallet beats the global of the same wallet), and a wallet seen
// again, by provider identity or by registry id on the same chain, is dropped.
function merge(win: object, { announced, registry }: Sources): DetectedWallet[] {
  const candidates = [
    ...announced.map((a) => evmEntry(a.provider, "eip6963", "Ethereum wallet", a.info)),
    ...legacyEvm(win),
    ...standardSolana(registry),
    ...legacySolana(win),
  ];
  const unique: DetectedWallet[] = [];
  for (const wallet of candidates) {
    const seen = unique.some((u) => u.chain === wallet.chain && (u.provider === wallet.provider || (wallet.registryId !== null && u.registryId === wallet.registryId)));
    if (seen) continue;
    // Two unknown wallets share a base key, so the key carries a counter: it only has to be unique.
    const same = unique.filter((u) => u.key.startsWith(`${wallet.chain}:${wallet.registryId ?? "other"}`)).length;
    unique.push({ ...wallet, key: `${wallet.chain}:${wallet.registryId ?? "other"}${same ? `:${same}` : ""}` });
  }
  return ordered(unique);
}

// A wallet that injects after the page's first scripts is picked up by one more read this long after the start.
export const LATE_RESCAN_MS = 300;

export type WatchOptions = {
  registry?: WalletRegistry | null;
  // Runs `run` after `ms` and returns the way to cancel it. Defaults to setTimeout.
  schedule?: (run: () => void, ms: number) => () => void;
};

function defaultSchedule(run: () => void, ms: number): () => void {
  const id = setTimeout(run, ms);
  return () => clearTimeout(id);
}

// Listens before it asks, so no announcement is missed. Every change calls back with the full, merged list,
// the first one synchronously. Returns a function that removes every listener and cancels the late read.
export function watchWallets(win: WalletWindow, onChange: (list: DetectedWallet[]) => void, options: WatchOptions = {}): () => void {
  const registry = options.registry === undefined ? (guarded(() => getWallets()) ?? null) : options.registry;
  const schedule = options.schedule ?? defaultSchedule;
  const announced: Announcement[] = [];
  const emit = () => onChange(merge(win, { announced, registry }));

  const onAnnounce = (event: Event) => {
    const next = parseAnnouncement(event);
    if (!next) return;
    const at = announced.findIndex((a) => a.provider === next.provider);
    if (at === -1) announced.push(next);
    else announced[at] = next;
    emit();
  };
  const onLateInjection = () => emit();

  win.addEventListener("eip6963:announceProvider", onAnnounce);
  // MetaMask announces a late injection here.
  win.addEventListener("ethereum#initialized", onLateInjection);
  const stops = (["register", "unregister"] as const).flatMap((event) => {
    const stop = guarded(() => registry?.on(event, emit));
    return stop ? [stop] : [];
  });
  guarded(() => win.dispatchEvent(new Event("eip6963:requestProvider")));
  emit();

  const cancelRescan = schedule(emit, LATE_RESCAN_MS);

  return () => {
    cancelRescan();
    win.removeEventListener("eip6963:announceProvider", onAnnounce);
    win.removeEventListener("ethereum#initialized", onLateInjection);
    for (const stop of stops) guarded(stop);
  };
}

// The one wallet to offer as a single "Continue with" action: the wallet whose browser this is, or the only
// wallet there is. Null when the user has a real choice to make, including when the browser interaction type
// is claimed but no matching wallet was injected: guessing list[0] there would offer a "Continue with" for a
// wallet this browser is not, and the injected-provider path would then sign with the wrong wallet. The full
// list is the honest fallback.
export function walletBrowserAction(env: Pick<Environment, "walletBrowser">, list: readonly DetectedWallet[]): DetectedWallet | null {
  if (env.walletBrowser) {
    const own = list.find((w) => w.registryId === env.walletBrowser && w.chain === "ethereum") ?? list.find((w) => w.registryId === env.walletBrowser);
    return own ?? null;
  }
  return list.length === 1 ? (list[0] ?? null) : null;
}
