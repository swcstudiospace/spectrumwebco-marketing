import { failure } from "./core/errors";
import type { AuthMethods } from "./core/methods";
import type { PendingFlow } from "./core/pending";
import type { AuthFailure, AuthFlowState } from "./core/types";
import type { OAuthProvider } from "./oauth/codes";
import { isOAuthProvider } from "./oauth/start";

// Google and X finish on the server, so nothing on the client ever sees a success and the record the tap saved is
// still there when the member signs out and opens /login again. A return from a provider arrives as a back,
// forward or reload navigation; a fresh navigation is a new visit, so the leftover is dropped instead of shown as
// a "you came back without finishing" hint.
export function isLeftoverOAuthRecord(pending: PendingFlow | null, navigationType: string | undefined): boolean {
  return pending !== null && isOAuthProvider(pending.method) && navigationType === "navigate";
}

// The page left for a provider or a wallet app and is visible again, but the record that would resume the flow is
// gone or expired: nothing will ever finish it, so it ends with the lane's timeout code instead of staying busy.
export async function stuckHandoffFailure(state: AuthFlowState, pending: PendingFlow | null): Promise<AuthFailure | null> {
  if (state.phase !== "handoff" || pending) return null;
  // Dynamic on purpose: the wallet code is built in the catalog chunk, so it stays out of the /login chunk.
  if (state.method === "wallet") {
    const { walletConnectionFailure } = await import("./core/catalog");
    return walletConnectionFailure();
  }
  return failure("interrupted_flow", state.method);
}

// The recovery route answers 200 whatever the address, and 429 with no body once an address is over its limit.
export function recoveryFailure(status: number): AuthFailure | null {
  if (status >= 200 && status < 300) return null;
  return failure(status === 429 ? "rate_limited" : "unexpected", "recovery");
}

// "A, B and C", for a sentence built from whichever methods are switched on.
function sentenceList(items: readonly string[]): string {
  return items.length < 2 ? (items[0] ?? "") : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
}

// The one line the server HTML carries until the page's scripts have started (and for good on a phone too old to
// run them): the keys that need scripts do nothing there, so the page says so and names what still works. The
// wallet links are plain anchors and only exist while `walletLinks` is true. Null when nothing needs scripts.
export function scriptsPendingNotice(methods: Pick<AuthMethods, "google" | "x" | "email" | "phone" | "wallet">, walletLinks: boolean): string | null {
  const needs = [methods.email && "Email", methods.phone && "text", methods.wallet && "wallet"].filter((name): name is string => typeof name === "string");
  if (needs.length === 0) return null;
  const works = [methods.google && "Google", methods.x && "X", methods.wallet && walletLinks && "the wallet app links below"].filter((name): name is string => typeof name === "string");
  const first = `${sentenceList(needs)} sign-in ${needs.length > 1 ? "need" : "needs"} this page’s scripts, which haven’t started.`;
  if (works.length === 0) return `${first} Reload the page, or open it in a newer browser.`;
  return `${first} ${sentenceList(works)} still ${works.length > 1 ? "work" : "works"}.`;
}

// What the one status region says between the tap on Google or X and the browser leaving the page.
export function openingStatus(provider: OAuthProvider): { text: string; tone: "neutral" } {
  return { text: `Opening ${provider === "x" ? "X" : "Google"}…`, tone: "neutral" };
}
