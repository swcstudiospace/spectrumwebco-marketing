import type { SolanaWallet } from "@supabase/supabase-js";
import { WalletFlowError } from "./errors";
import type { WalletClient } from "./evm";

type SignIn = NonNullable<SolanaWallet["signIn"]>;
type SignInOutput = Awaited<ReturnType<SignIn>>;

// A wallet ready for auth-js, plus the way to let go of it afterwards.
export type SolanaAdapter = { wallet: SolanaWallet; disconnect: () => Promise<void> };
export type SolanaStep = "signing" | "verifying";

// The slice of a Wallet Standard wallet this module uses. detect.ts is the only file that touches the registry.
export type StandardWallet = { name: string; accounts: readonly { address: string }[]; features: Readonly<Record<string, unknown>> };

// A window provider: Phantom, Solflare, Backpack, Brave and the vendor globals.
export type LegacySolana = {
  connect?: () => Promise<unknown>;
  disconnect?: () => Promise<void>;
  signIn?: SignIn;
  signMessage?: (message: Uint8Array, encoding?: string) => Promise<unknown> | undefined;
  publicKey?: { toBase58?: () => string } | null;
};

type Method = (...args: unknown[]) => Promise<unknown>;

function featureMethod(wallet: StandardWallet, feature: string, name: string): Method | null {
  const holder = wallet.features[feature];
  const fn = holder && typeof holder === "object" ? Reflect.get(holder, name) : undefined;
  return typeof fn === "function" ? async (...args) => Reflect.apply(fn, holder, args) : null;
}

// Wallets answer a signature as bare bytes (Solflare, Backpack) or as { signature, publicKey } (Phantom). Anything
// else is a wallet this sign-in cannot use.
function signatureBytes(value: unknown): Uint8Array {
  if (value instanceof Uint8Array) return value;
  const inner = value && typeof value === "object" ? Reflect.get(value, "signature") : undefined;
  if (inner instanceof Uint8Array) return inner;
  throw new WalletFlowError("unsupported_account");
}

async function quietly(task: () => Promise<unknown>): Promise<void> {
  try {
    await task();
  } catch {
    // Letting go of a wallet is best effort: the sign-in already succeeded or already failed.
  }
}

// Connects first, always: a wallet without signIn has no publicKey until the user approves the connection, and
// auth-js builds its message from it.
export async function fromWalletStandard(wallet: StandardWallet): Promise<SolanaAdapter> {
  const connect = featureMethod(wallet, "standard:connect", "connect");
  const disconnectFeature = featureMethod(wallet, "standard:disconnect", "disconnect");
  if (!connect) throw new WalletFlowError("unsupported_account");
  await connect();
  const account = wallet.accounts[0];
  if (!account) throw new WalletFlowError("wallet_locked");
  const disconnect = () => quietly(async () => disconnectFeature?.());

  const signIn = featureMethod(wallet, "solana:signIn", "signIn");
  if (signIn) {
    // The wallet's output is validated by auth-js at runtime (signedMessage and signature), so this only satisfies the compiler.
    const signInOutput = (...inputs: Parameters<SignIn>) => signIn(...inputs) as Promise<SignInOutput>;
    return { wallet: { signIn: signInOutput }, disconnect };
  }
  const signMessage = featureMethod(wallet, "solana:signMessage", "signMessage");
  if (!signMessage) throw new WalletFlowError("unsupported_account");
  return {
    wallet: {
      publicKey: { toBase58: () => account.address },
      signMessage: async (message) => {
        const outputs = await signMessage({ account, message });
        return signatureBytes(Array.isArray(outputs) ? outputs[0] : outputs);
      },
    },
    disconnect,
  };
}

export async function fromLegacyProvider(provider: LegacySolana): Promise<SolanaAdapter> {
  if (typeof provider.connect !== "function") throw new WalletFlowError("unsupported_account");
  const connected = await provider.connect();
  const disconnect = () => quietly(async () => provider.disconnect?.());

  const signIn = provider.signIn;
  if (typeof signIn === "function") return { wallet: { signIn: (...inputs) => signIn.apply(provider, inputs) }, disconnect };

  // Phantom answers connect() with { publicKey }; the others set provider.publicKey.
  const answered = connected && typeof connected === "object" ? Reflect.get(connected, "publicKey") : undefined;
  const publicKey = (answered && typeof answered === "object" && "toBase58" in answered ? answered : provider.publicKey) ?? null;
  const signMessage = provider.signMessage;
  if (!publicKey || typeof publicKey.toBase58 !== "function" || typeof signMessage !== "function") throw new WalletFlowError(publicKey ? "unsupported_account" : "wallet_locked");
  const base58 = publicKey.toBase58.bind(publicKey);
  return {
    wallet: {
      publicKey: { toBase58: base58 },
      signMessage: async (message, encoding) => signatureBytes(await signMessage.call(provider, message, encoding)),
    },
    disconnect,
  };
}

// Reports when the wallet has answered, which is when the grant request starts.
function observed(wallet: SolanaWallet, onSigned: () => void): SolanaWallet {
  const { signIn, signMessage, publicKey } = wallet;
  return {
    ...(publicKey ? { publicKey } : {}),
    ...(signIn
      ? {
          signIn: async (...inputs: Parameters<SignIn>) => {
            const output = await signIn(...inputs);
            onSigned();
            return output;
          },
        }
      : {}),
    ...(signMessage
      ? {
          signMessage: async (message: Uint8Array, encoding?: string) => {
            const signature = await signMessage(message, encoding);
            // Only an adapter of this file reaches here, and it always answers bytes or throws.
            if (!signature) throw new WalletFlowError("unsupported_account");
            onSigned();
            return signature;
          },
        }
      : {}),
  };
}

export type SignInSolanaInput = { adapter: SolanaAdapter; client: WalletClient; origin: string; statement: string; onStep?: (step: SolanaStep) => void };

// auth-js builds the Sign-In-With-Solana message and asks the wallet to sign it; the message domain and URI are
// the canonical origin. Returns the grant's error as it came.
export async function signInSolana({ adapter, client, origin, statement, onStep }: SignInSolanaInput): Promise<{ error: unknown }> {
  onStep?.("signing");
  const result = await client.auth.signInWithWeb3({
    chain: "solana",
    statement,
    wallet: observed(adapter.wallet, () => onStep?.("verifying")),
    options: { url: new URL(origin).href },
  });
  if (!result.error) void adapter.disconnect();
  return result;
}
