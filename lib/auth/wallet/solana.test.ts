import { GoTrueClient } from "@supabase/auth-js";
import { describe, expect, it } from "vitest";
import { normalizeWalletError } from "./errors";
import { fromLegacyProvider, fromWalletStandard, signInSolana, type LegacySolana, type SolanaStep, type StandardWallet } from "./solana";

const ORIGIN = "https://www.spectrumweb.co";
const STATEMENT = "Sign in to Spectrum Web Co.";
const ADDRESS = "7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU";
const SIGNATURE = Uint8Array.from([1, 2, 3, 4]);
const SIGNATURE_B64URL = "AQIDBA";

type Posted = { chain?: string; message?: string; signature?: string };

// A real GoTrueClient with an injected fetch: auth-js itself builds the message and calls the wallet.
function gotrue(log: string[] = []) {
  const posted: Posted[] = [];
  const impl = new GoTrueClient({
    url: "https://gotrue.test/auth/v1",
    headers: {},
    storageKey: "solana-grant",
    persistSession: false,
    autoRefreshToken: false,
    detectSessionInUrl: false,
    fetch: async (_url, init) => {
      log.push("grant");
      posted.push(JSON.parse(String(init?.body)));
      return new Response(JSON.stringify({ code: 400, error_code: "validation_failed", msg: "stop here" }), { status: 400, headers: { "content-type": "application/json" } });
    },
  });
  return { impl: { auth: impl }, posted };
}

function phantom(log: string[]): LegacySolana & { inputs: unknown[] } {
  const inputs: unknown[] = [];
  return {
    inputs,
    async connect() {
      log.push("connect");
      return { publicKey: { toBase58: () => ADDRESS } };
    },
    async signIn(...received) {
      log.push("signIn");
      inputs.push(...received);
      return { account: { address: ADDRESS, publicKey: new Uint8Array(32), chains: [], features: [] }, signedMessage: new TextEncoder().encode("the signed message"), signature: SIGNATURE };
    },
    async disconnect() {
      log.push("disconnect");
    },
  };
}

// Solflare and Backpack have no signIn and publicKey is null until connect() has run.
function solflare(log: string[], signed: "bytes" | "object" = "bytes"): LegacySolana {
  const self: LegacySolana = {
    publicKey: null,
    async connect() {
      log.push("connect");
      self.publicKey = { toBase58: () => ADDRESS };
      return undefined;
    },
    async signMessage(message) {
      log.push(`signMessage:${self.publicKey ? "connected" : "disconnected"}`);
      expect(message).toBeInstanceOf(Uint8Array);
      return signed === "bytes" ? SIGNATURE : { signature: SIGNATURE, publicKey: self.publicKey };
    },
  };
  return self;
}

describe("fromLegacyProvider", () => {
  it("connects a Phantom-like wallet before anything else and hands auth-js its signIn", async () => {
    const log: string[] = [];
    const wallet = phantom(log);
    const adapter = await fromLegacyProvider(wallet);
    expect(log).toEqual(["connect"]);
    expect(typeof adapter.wallet.signIn).toBe("function");

    const grant = gotrue(log);
    const steps: SolanaStep[] = [];
    await signInSolana({ adapter, client: grant.impl, origin: ORIGIN, statement: STATEMENT, onStep: (s) => steps.push(s) });
    expect(log.slice(0, 2)).toEqual(["connect", "signIn"]);
    expect(wallet.inputs).toEqual([expect.objectContaining({ domain: "www.spectrumweb.co", uri: "https://www.spectrumweb.co/", version: "1", statement: STATEMENT })]);
    expect(grant.posted).toEqual([{ chain: "solana", message: "the signed message", signature: SIGNATURE_B64URL }]);
  });

  // The regression of the old panel: it passed window.solflare without connect(), so publicKey.toBase58() failed.
  it("connects a wallet without signIn first, so auth-js can read the public key and sign", async () => {
    const log: string[] = [];
    const adapter = await fromLegacyProvider(solflare(log));
    const grant = gotrue(log);
    await signInSolana({ adapter, client: grant.impl, origin: ORIGIN, statement: STATEMENT });
    expect(log.slice(0, 2)).toEqual(["connect", "signMessage:connected"]);
    expect(grant.posted).toHaveLength(1);
    expect(grant.posted[0]?.message).toContain(`www.spectrumweb.co wants you to sign in with your Solana account:\n${ADDRESS}\n`);
    expect(grant.posted[0]?.message).toContain("URI: https://www.spectrumweb.co/");
    expect(grant.posted[0]?.message).toContain(`\n${STATEMENT}\n`);
    expect(grant.posted[0]?.signature).toBe(SIGNATURE_B64URL);
  });

  it("accepts the { signature } object some wallets answer with", async () => {
    const adapter = await fromLegacyProvider(solflare([], "object"));
    const grant = gotrue();
    await signInSolana({ adapter, client: grant.impl, origin: ORIGIN, statement: STATEMENT });
    expect(grant.posted[0]?.signature).toBe(SIGNATURE_B64URL);
  });

  it("fails as a locked wallet when connect leaves no public key", async () => {
    const wallet: LegacySolana = { async connect() {}, async signMessage() { return SIGNATURE; } };
    const failed = await fromLegacyProvider(wallet).catch((e: unknown) => e);
    expect(normalizeWalletError(failed, { step: "connecting", online: true })).toBe("wallet_locked");
  });

  it("fails as an unsupported account when the wallet can neither signIn nor signMessage", async () => {
    const wallet: LegacySolana = { async connect() { return { publicKey: { toBase58: () => ADDRESS } }; } };
    const failed = await fromLegacyProvider(wallet).catch((e: unknown) => e);
    expect(normalizeWalletError(failed, { step: "connecting", online: true })).toBe("unsupported_account");
    const bare = await fromLegacyProvider({}).catch((e: unknown) => e);
    expect(normalizeWalletError(bare, { step: "connecting", online: true })).toBe("unsupported_account");
  });

  it("lets a declined connection through without signing anything", async () => {
    const log: string[] = [];
    const wallet: LegacySolana = {
      async connect() {
        throw Object.assign(new Error("User rejected the request."), { code: 4001 });
      },
      async signMessage() {
        log.push("signMessage");
        return SIGNATURE;
      },
    };
    const failed = await fromLegacyProvider(wallet).catch((e: unknown) => e);
    expect(normalizeWalletError(failed, { step: "connecting", online: true })).toBe("request_rejected");
    expect(log).toEqual([]);
  });
});

function standardWallet(features: Record<string, unknown>, log: string[]): StandardWallet {
  const self: StandardWallet = {
    name: "Test",
    accounts: [],
    features: {
      "standard:connect": {
        async connect() {
          log.push("standard:connect");
          Object.assign(self, { accounts: [{ address: ADDRESS }] });
          return { accounts: self.accounts };
        },
      },
      "standard:disconnect": {
        async disconnect() {
          log.push("standard:disconnect");
        },
      },
      ...features,
    },
  };
  return self;
}

describe("fromWalletStandard", () => {
  it("wraps solana:signIn and connects first", async () => {
    const log: string[] = [];
    const wallet = standardWallet(
      {
        "solana:signIn": {
          async signIn(...inputs: unknown[]) {
            log.push("solana:signIn");
            expect(inputs).toHaveLength(1);
            return [{ account: { address: ADDRESS }, signedMessage: new TextEncoder().encode("standard message"), signature: SIGNATURE }];
          },
        },
      },
      log,
    );
    const adapter = await fromWalletStandard(wallet);
    const grant = gotrue(log);
    await signInSolana({ adapter, client: grant.impl, origin: ORIGIN, statement: STATEMENT });
    expect(log.slice(0, 2)).toEqual(["standard:connect", "solana:signIn"]);
    expect(grant.posted).toEqual([{ chain: "solana", message: "standard message", signature: SIGNATURE_B64URL }]);
  });

  it("turns a wallet that only has solana:signMessage into publicKey plus signMessage", async () => {
    const log: string[] = [];
    const wallet = standardWallet(
      {
        "solana:signMessage": {
          async signMessage(...inputs: { account: { address: string }; message: Uint8Array }[]) {
            log.push("solana:signMessage");
            expect(inputs[0]?.account.address).toBe(ADDRESS);
            expect(inputs[0]?.message).toBeInstanceOf(Uint8Array);
            return [{ signedMessage: inputs[0]?.message, signature: SIGNATURE }];
          },
        },
      },
      log,
    );
    const adapter = await fromWalletStandard(wallet);
    expect(adapter.wallet.signIn).toBeUndefined();
    const grant = gotrue(log);
    await signInSolana({ adapter, client: grant.impl, origin: ORIGIN, statement: STATEMENT });
    expect(log.slice(0, 2)).toEqual(["standard:connect", "solana:signMessage"]);
    expect(grant.posted[0]?.message).toContain(`your Solana account:\n${ADDRESS}\n`);
    expect(grant.posted[0]?.signature).toBe(SIGNATURE_B64URL);
  });

  it("fails as an unsupported account when it offers neither signing feature, or no connect", async () => {
    const none = await fromWalletStandard(standardWallet({}, [])).catch((e: unknown) => e);
    expect(normalizeWalletError(none, { step: "connecting", online: true })).toBe("unsupported_account");
    const noConnect = await fromWalletStandard({ name: "x", accounts: [], features: {} }).catch((e: unknown) => e);
    expect(normalizeWalletError(noConnect, { step: "connecting", online: true })).toBe("unsupported_account");
  });

  it("fails as a locked wallet when connect returns no account", async () => {
    const wallet: StandardWallet = { name: "x", accounts: [], features: { "standard:connect": { async connect() { return { accounts: [] }; } } } };
    const failed = await fromWalletStandard(wallet).catch((e: unknown) => e);
    expect(normalizeWalletError(failed, { step: "connecting", online: true })).toBe("wallet_locked");
  });
});

describe("signInSolana", () => {
  it("moves to verifying when the wallet has answered, before the grant request goes out", async () => {
    const log: string[] = [];
    const adapter = await fromLegacyProvider(phantom(log));
    await signInSolana({ adapter, client: gotrue(log).impl, origin: ORIGIN, statement: STATEMENT, onStep: (s) => log.push(`step:${s}`) });
    expect(log).toEqual(["connect", "step:signing", "signIn", "step:verifying", "grant"]);
  });

  it("signs for the canonical origin even when the page is somewhere else", async () => {
    const wallet = phantom([]);
    await signInSolana({ adapter: await fromLegacyProvider(wallet), client: gotrue().impl, origin: "https://www.spectrumweb.co", statement: STATEMENT });
    expect(wallet.inputs[0]).toMatchObject({ domain: "www.spectrumweb.co", uri: "https://www.spectrumweb.co/" });
  });

  it("lets go of the wallet after a successful grant only, and never fails because of it", async () => {
    const log: string[] = [];
    const ok = { async signInWithWeb3() { return { error: null }; } };
    const adapter = await fromLegacyProvider({ ...phantom(log), async disconnect() { log.push("disconnect"); throw new Error("wallet closed"); } });
    const result = await signInSolana({ adapter, client: { auth: ok }, origin: ORIGIN, statement: STATEMENT });
    expect(result.error).toBeNull();
    await Promise.resolve();
    expect(log).toContain("disconnect");

    const log2: string[] = [];
    const failedAdapter = await fromLegacyProvider(phantom(log2));
    const failed = await signInSolana({ adapter: failedAdapter, client: { auth: { async signInWithWeb3() { return { error: { code: "validation_failed" } }; } } }, origin: ORIGIN, statement: STATEMENT });
    expect(failed.error).toEqual({ code: "validation_failed" });
    await Promise.resolve();
    expect(log2).not.toContain("disconnect");
  });
});
