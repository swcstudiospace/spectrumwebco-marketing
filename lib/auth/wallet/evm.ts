import type { Web3Credentials } from "@supabase/supabase-js";
import { WalletFlowError } from "./errors";
import { buildSiweMessage, isEoaSignature, newNonce, toHex, type Hex } from "./siwe";

export type EvmProvider = { request(args: { method: string; params?: unknown }): Promise<unknown> };
export type WalletClient = { auth: { signInWithWeb3(credentials: Web3Credentials): Promise<{ error: unknown }> } };
export type EvmStep = "connecting" | "signing" | "verifying";
export type EvmAccount = { address: string; chainId: number };
export type PreparedSiwe = { message: string; address: string; preparedAt: number };

// Everything sign-in asks a wallet for. No transaction, approval, spender, value or network switch can leave this
// module, whatever the caller passes.
const ALLOWED_METHODS: readonly string[] = ["eth_requestAccounts", "eth_chainId", "personal_sign"];

export function guardProvider(provider: EvmProvider): EvmProvider {
  return {
    request(args) {
      if (!ALLOWED_METHODS.includes(args.method)) return Promise.reject(new Error("method not allowed for sign-in"));
      return provider.request(args);
    },
  };
}

function parseChainId(value: unknown): number {
  const id = typeof value === "string" && /^0x[0-9a-fA-F]{1,16}$/.test(value) ? parseInt(value, 16) : value;
  if (typeof id !== "number" || !Number.isSafeInteger(id) || id < 1) throw new WalletFlowError("wallet_env_unsupported");
  return id;
}

// `chainId` is passed in by the relay, whose account already carries it; an injected provider is asked.
export async function connectEvm(provider: EvmProvider, chainId?: number): Promise<EvmAccount> {
  const guarded = guardProvider(provider);
  const accounts = await guarded.request({ method: "eth_requestAccounts" });
  const address = Array.isArray(accounts) ? accounts[0] : undefined;
  if (typeof address !== "string" || address === "") throw new WalletFlowError("wallet_locked");
  return { address, chainId: chainId ?? parseChainId(await guarded.request({ method: "eth_chainId" })) };
}

export type PrepareInput = { origin: string; statement: string; account: EvmAccount; now?: () => number; random?: Pick<Crypto, "getRandomValues"> };

// Pure, so the relay can build the message ahead of the tap that signs it.
export function prepareEvm({ origin, statement, account, now = Date.now, random }: PrepareInput): PreparedSiwe {
  const preparedAt = now();
  const message = buildSiweMessage({ origin, address: account.address, chainId: account.chainId, statement, issuedAt: new Date(preparedAt), nonce: newNonce(random) });
  return { message, address: account.address.toLowerCase(), preparedAt };
}

// The provider is called in the same tick as the caller, with nothing awaited first: iOS only follows the
// wallet app's deep link from inside the user's tap.
export async function requestSignature(provider: EvmProvider, prepared: PreparedSiwe): Promise<Hex> {
  const signature = await guardProvider(provider).request({ method: "personal_sign", params: [toHex(prepared.message), prepared.address] });
  if (!isEoaSignature(signature)) throw new WalletFlowError("unsupported_account");
  return signature;
}

// The error is returned as GoTrue gave it, for the caller to normalise.
export function verifyEvm(client: WalletClient, message: string, signature: Hex): Promise<{ error: unknown }> {
  return client.auth.signInWithWeb3({ chain: "ethereum", message, signature });
}

export type SignInEvmInput = Omit<PrepareInput, "account"> & { provider: EvmProvider; client: WalletClient; onStep?: (step: EvmStep) => void };

// Connect, build the message ourselves, one personal_sign, then the web3 grant. A rejection from the wallet
// throws before the grant, so the caller can tell which step failed from the last onStep it saw.
export async function signInEvm({ provider, client, origin, statement, onStep, now, random }: SignInEvmInput): Promise<{ error: unknown }> {
  onStep?.("connecting");
  const account = await connectEvm(provider);
  onStep?.("signing");
  const prepared = prepareEvm({ origin, statement, account, now, random });
  const signature = await requestSignature(provider, prepared);
  onStep?.("verifying");
  return verifyEvm(client, prepared.message, signature);
}
