// Client-safe: this module is in the wallet client graph, so it takes the redirect guard from login-entry, not lib/http.
import { safeReturnPath } from "@/lib/login-entry";

export type Chain = "ethereum" | "solana";
export type LinkArgs = { origin: string; next: string; chain: Chain };

const LOOPBACK = ["localhost", "127.0.0.1"];

// The canonical origin the wallet app will load and sign for (site.url). https only, plus loopback for a local
// NEXT_PUBLIC_SITE_URL; only the unit tests exercise the loopback branch, no e2e build sets that variable.
export function walletLinkOrigin(raw: string): string {
  const url = new URL(raw);
  if (url.protocol === "https:" || (url.protocol === "http:" && LOOPBACK.includes(url.hostname))) return url.origin;
  throw new Error("wallet links need an https origin");
}

// Where every open-in-wallet link lands. `next` is the single user-influenced value, so it goes through the
// same guard as every other return path and an unsafe one becomes the default.
export function landingUrl(origin: string, next: string): string {
  return `${origin}/login?next=${encodeURIComponent(safeReturnPath(next, "/account"))}&wallet=1`;
}

const enc = encodeURIComponent;

// MetaMask wants the target without its scheme, appended as written.
export function metamaskLink({ origin, next }: LinkArgs): string {
  return `https://link.metamask.io/dapp/${landingUrl(origin, next).replace(/^https?:\/\//, "")}`;
}

export function coinbaseLink({ origin, next }: LinkArgs): string {
  return `https://go.cb-w.com/dapp?cb_url=${enc(landingUrl(origin, next))}`;
}

// 60 and 501 are the SLIP-44 ids of Ether and Solana. The Solana one has not been exercised on a device.
export function trustLink({ origin, next, chain }: LinkArgs): string {
  return `https://link.trustwallet.com/open_url?coin_id=${chain === "solana" ? 501 : 60}&url=${enc(landingUrl(origin, next))}`;
}

export function phantomLink({ origin, next }: LinkArgs): string {
  return `https://phantom.com/ul/browse/${enc(landingUrl(origin, next))}?ref=${enc(origin)}`;
}

export function solflareLink({ origin, next }: LinkArgs): string {
  return `https://solflare.com/ul/v1/browse/${enc(landingUrl(origin, next))}?ref=${enc(origin)}`;
}

// Backpack's own docs disagree on /ul/v1/browse/ versus /ul/browse/; v1 is the documented form.
export function backpackLink({ origin, next }: LinkArgs): string {
  return `https://backpack.app/ul/v1/browse/${enc(landingUrl(origin, next))}?ref=${enc(origin)}`;
}

// The okx:// URL is itself a query value, so the target is encoded once inside it and the whole URL again outside.
export function okxLink({ origin, next }: LinkArgs): string {
  return `https://web3.okx.com/download?deeplink=${enc(`okx://wallet/dapp/url?dappUrl=${enc(landingUrl(origin, next))}`)}`;
}
