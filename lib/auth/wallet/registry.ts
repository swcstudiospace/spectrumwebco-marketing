import { backpackLink, coinbaseLink, metamaskLink, okxLink, phantomLink, solflareLink, trustLink, type Chain, type LinkArgs } from "./links";

export type WalletId = "metamask" | "coinbase" | "trust" | "rainbow" | "okx" | "zerion" | "phantom" | "solflare" | "backpack";

type Builder = (args: LinkArgs) => string;

export type WalletEntry = {
  id: WalletId;
  name: string;
  chains: readonly Chain[];
  rdns?: readonly string[];
  // Legacy window.ethereum flags. Any page script can set any of them: they only pick a name and a place in the list.
  flags?: readonly string[];
  // null: no documented open-in-wallet link, so the wallet is named when it is detected and left to the catch-all otherwise.
  link: Partial<Record<Chain, Builder>> | null;
  // Two letters shown instead of an icon: the registry makes no third-party request.
  monogram: string;
};

// The most spoofed flag goes last: Brave, Coinbase, Phantom and Rabby all set isMetaMask as well.
export const REGISTRY: readonly WalletEntry[] = [
  { id: "coinbase", name: "Coinbase Wallet", chains: ["ethereum"], rdns: ["com.coinbase.wallet"], flags: ["isCoinbaseWallet"], link: { ethereum: coinbaseLink }, monogram: "CB" },
  { id: "trust", name: "Trust Wallet", chains: ["ethereum", "solana"], rdns: ["com.trustwallet.app"], flags: ["isTrust", "isTrustWallet"], link: { ethereum: trustLink, solana: trustLink }, monogram: "TW" },
  { id: "rainbow", name: "Rainbow", chains: ["ethereum"], rdns: ["me.rainbow"], flags: ["isRainbow"], link: null, monogram: "RB" },
  { id: "okx", name: "OKX Wallet", chains: ["ethereum", "solana"], rdns: ["com.okex.wallet"], flags: ["isOkxWallet", "isOKExWallet"], link: { ethereum: okxLink, solana: okxLink }, monogram: "OK" },
  { id: "zerion", name: "Zerion", chains: ["ethereum"], rdns: ["io.zerion.wallet"], flags: ["isZerion"], link: null, monogram: "ZR" },
  { id: "phantom", name: "Phantom", chains: ["solana"], rdns: ["app.phantom"], flags: ["isPhantom"], link: { solana: phantomLink }, monogram: "PH" },
  { id: "solflare", name: "Solflare", chains: ["solana"], flags: ["isSolflare"], link: { solana: solflareLink }, monogram: "SF" },
  { id: "backpack", name: "Backpack", chains: ["solana"], flags: ["isBackpack"], link: { solana: backpackLink }, monogram: "BP" },
  { id: "metamask", name: "MetaMask", chains: ["ethereum"], rdns: ["io.metamask"], flags: ["isMetaMask"], link: { ethereum: metamaskLink }, monogram: "MM" },
];

// Display order per chain: detected wallets come first (detect.ts), then these.
export const EVM_ORDER: readonly WalletId[] = ["metamask", "coinbase", "trust", "rainbow", "okx", "zerion"];
export const SOLANA_ORDER: readonly WalletId[] = ["phantom", "solflare", "backpack", "trust", "okx"];

export const ORDER: Record<Chain, readonly WalletId[]> = { ethereum: EVM_ORDER, solana: SOLANA_ORDER };

export type ExcludedReason = "ended" | "no_documented_link" | "chain_not_live" | "contract_account" | "nothing_to_link" | "solana_only_unmaintained";

// Wallets deliberately not offered, with why. docs/auth/wallets.md prints this table.
export const excluded: readonly { id: string; name: string; reason: ExcludedReason }[] = [
  { id: "exodus", name: "Exodus", reason: "ended" },
  { id: "rabby", name: "Rabby", reason: "no_documented_link" },
  { id: "glow", name: "Glow", reason: "solana_only_unmaintained" },
  { id: "ledger-solana", name: "Ledger Wallet (Solana)", reason: "chain_not_live" },
  { id: "safe", name: "Safe", reason: "contract_account" },
  { id: "base-account", name: "Base Account", reason: "contract_account" },
  { id: "brave", name: "Brave Wallet", reason: "nothing_to_link" },
];

// Takes a plain string because the saved flow (and an announced wallet) hand back ids as strings.
export function entryById(id: string | null | undefined): WalletEntry | undefined {
  return REGISTRY.find((item) => item.id === id);
}

// For the display name and the list position of a detected wallet. A page script can claim any rdns, flag or
// name, so the result is never a reason to trust a provider.
export function matchDetected(info: { rdns?: string | null; flags?: readonly string[]; name?: string | null }): WalletId | null {
  const rdns = info.rdns?.toLowerCase();
  const byRdns = rdns ? REGISTRY.find((entry) => entry.rdns?.includes(rdns)) : undefined;
  if (byRdns) return byRdns.id;
  const flags = info.flags ?? [];
  // Both set isMetaMask for compatibility and neither is offered a link, so they are not matched to anything.
  if (flags.includes("isBraveWallet") || flags.includes("isRabby")) return null;
  const byFlag = REGISTRY.find((entry) => entry.flags?.some((flag) => flags.includes(flag)));
  if (byFlag) return byFlag.id;
  const name = info.name?.trim().toLowerCase();
  return (name ? REGISTRY.find((entry) => entry.name.toLowerCase() === name || entry.id === name) : undefined)?.id ?? null;
}

// The curated open-in-wallet links for a chain, in display order. Entries without a documented builder are left out.
export function registryLinks(chain: Chain, origin: string, next: string): { entry: WalletEntry; href: string }[] {
  const links: { entry: WalletEntry; href: string }[] = [];
  for (const id of ORDER[chain]) {
    const entry = entryById(id);
    const build = entry?.link?.[chain];
    if (entry && build) links.push({ entry, href: build({ origin, next, chain }) });
  }
  return links;
}
