import { GoTrueClient } from "@supabase/auth-js";
import type { Web3Credentials } from "@supabase/supabase-js";
import { describe, expect, it } from "vitest";
import { connectEvm, guardProvider, prepareEvm, requestSignature, signInEvm, type EvmProvider, type EvmStep, type WalletClient } from "./evm";
import { normalizeWalletError } from "./errors";
import { buildSiweMessage, toHex } from "./siwe";

const CHECKSUMMED = "0xAb5801a7D398351b8bE11C439e05C5B3259aeC9B";
const ORIGIN = "https://www.spectrumweb.co";
const STATEMENT = "Sign in to Spectrum Web Co.";
const SIGNATURE = `0x${"b".repeat(130)}`;
const NOW = Date.parse("2026-10-28T03:04:05.000Z");
const RANDOM = { getRandomValues: <T extends ArrayBufferView | null>(array: T): T => array };

function provider(answers: Partial<Record<string, unknown | (() => never)>> = {}) {
  const calls: { method: string; params?: unknown }[] = [];
  const impl: EvmProvider = {
    async request(args) {
      calls.push(args);
      const answer = answers[args.method];
      if (typeof answer === "function") return answer();
      if (answer !== undefined) return answer;
      if (args.method === "eth_requestAccounts") return [CHECKSUMMED];
      if (args.method === "eth_chainId") return "0x1";
      if (args.method === "personal_sign") return SIGNATURE;
      throw new Error(`unexpected ${args.method}`);
    },
  };
  return { impl, calls, methods: () => calls.map((c) => c.method) };
}

function client(error: unknown = null) {
  const sent: Web3Credentials[] = [];
  const impl: WalletClient = {
    auth: {
      async signInWithWeb3(credentials) {
        sent.push(credentials);
        return { error };
      },
    },
  };
  return { impl, sent };
}

const rejects = (code: number) => () => {
  throw Object.assign(new Error("User rejected the request."), { code });
};

describe("signInEvm", () => {
  it("asks the wallet for nothing but the accounts, the chain and one personal_sign, in that order", async () => {
    const wallet = provider();
    await signInEvm({ provider: wallet.impl, client: client().impl, origin: ORIGIN, statement: STATEMENT, now: () => NOW, random: RANDOM });
    expect(wallet.methods()).toEqual(["eth_requestAccounts", "eth_chainId", "personal_sign"]);
  });

  it("signs the message it builds, with a lower-case address, and posts that message and signature", async () => {
    const wallet = provider({ eth_chainId: "0x89" });
    const grant = client();
    const result = await signInEvm({ provider: wallet.impl, client: grant.impl, origin: ORIGIN, statement: STATEMENT, now: () => NOW, random: RANDOM });
    expect(result.error).toBeNull();

    const prepared = prepareEvm({ origin: ORIGIN, statement: STATEMENT, account: { address: CHECKSUMMED, chainId: 137 }, now: () => NOW, random: RANDOM });
    expect(prepared.message).toContain(`\n${CHECKSUMMED.toLowerCase()}\n`);
    expect(prepared.message).not.toContain(CHECKSUMMED);
    expect(prepared.message).toContain("Chain ID: 137");
    expect(wallet.calls[2]).toEqual({ method: "personal_sign", params: [toHex(prepared.message), CHECKSUMMED.toLowerCase()] });
    expect(grant.sent).toEqual([{ chain: "ethereum", message: prepared.message, signature: SIGNATURE }]);
  });

  it("reports connecting, signing and verifying as it goes", async () => {
    const steps: EvmStep[] = [];
    await signInEvm({ provider: provider().impl, client: client().impl, origin: ORIGIN, statement: STATEMENT, onStep: (s) => steps.push(s), now: () => NOW, random: RANDOM });
    expect(steps).toEqual(["connecting", "signing", "verifying"]);
  });

  it("returns the grant's error untouched for the caller to normalise", async () => {
    const error = { name: "AuthApiError", code: "validation_failed", status: 400, message: "bad" };
    const result = await signInEvm({ provider: provider().impl, client: client(error).impl, origin: ORIGIN, statement: STATEMENT, now: () => NOW, random: RANDOM });
    expect(result.error).toBe(error);
    expect(normalizeWalletError(result.error, { step: "verifying", online: true })).toBe("signature_invalid");
  });

  it("never reaches personal_sign or Supabase when the wallet declines the connection", async () => {
    const wallet = provider({ eth_requestAccounts: rejects(4001) });
    const grant = client();
    const steps: EvmStep[] = [];
    const failed = await signInEvm({ provider: wallet.impl, client: grant.impl, origin: ORIGIN, statement: STATEMENT, onStep: (s) => steps.push(s) }).catch((e: unknown) => e);
    expect(normalizeWalletError(failed, { step: "connecting", online: true })).toBe("request_rejected");
    expect(wallet.methods()).toEqual(["eth_requestAccounts"]);
    expect(grant.sent).toEqual([]);
    expect(steps).toEqual(["connecting"]);
  });

  it("fails as a locked wallet when it returns no accounts", async () => {
    for (const none of [[], null, "0x", [""], [42]]) {
      const failed = await signInEvm({ provider: provider({ eth_requestAccounts: none }).impl, client: client().impl, origin: ORIGIN, statement: STATEMENT }).catch((e: unknown) => e);
      expect(normalizeWalletError(failed, { step: "connecting", online: true })).toBe("wallet_locked");
    }
  });

  it.each([`0x${"b".repeat(132)}`, `0x${"b".repeat(1000)}`, `0x${"b".repeat(128)}`, "0x", "", null, { signature: SIGNATURE }])("refuses the signature %# before any round trip", async (signature) => {
    const grant = client();
    const failed = await signInEvm({ provider: provider({ personal_sign: signature }).impl, client: grant.impl, origin: ORIGIN, statement: STATEMENT }).catch((e: unknown) => e);
    expect(normalizeWalletError(failed, { step: "signing", online: true })).toBe("unsupported_account");
    expect(grant.sent).toEqual([]);
  });

  it("fails as an unsupported environment when the chain id is not a number", async () => {
    for (const bad of ["0xzz", "", null, "1", 0]) {
      const failed = await signInEvm({ provider: provider({ eth_chainId: bad }).impl, client: client().impl, origin: ORIGIN, statement: STATEMENT }).catch((e: unknown) => e);
      expect(normalizeWalletError(failed, { step: "connecting", online: true })).toBe("wallet_env_unsupported");
    }
  });

  it("hands a real GoTrueClient the message and signature unchanged", async () => {
    const posted: { chain?: string; message?: string; signature?: string }[] = [];
    const gotrue = new GoTrueClient({
      url: "https://gotrue.test/auth/v1",
      headers: {},
      storageKey: "evm-grant",
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
      fetch: async (_url, init) => {
        posted.push(JSON.parse(String(init?.body)));
        return new Response(JSON.stringify({ code: 400, error_code: "validation_failed", msg: "stop here" }), { status: 400, headers: { "content-type": "application/json" } });
      },
    });
    const wallet = provider();
    const result = await signInEvm({ provider: wallet.impl, client: { auth: gotrue }, origin: ORIGIN, statement: STATEMENT, now: () => NOW, random: RANDOM });
    const expected = buildSiweMessage({ origin: ORIGIN, address: CHECKSUMMED, chainId: 1, statement: STATEMENT, issuedAt: new Date(NOW), nonce: "A".repeat(16) });
    expect(posted).toEqual([{ chain: "ethereum", message: expected, signature: SIGNATURE }]);
    expect(normalizeWalletError(result.error, { step: "verifying", online: true })).toBe("signature_invalid");
  });
});

describe("guardProvider", () => {
  it.each(["eth_sendTransaction", "eth_sendRawTransaction", "wallet_switchEthereumChain", "wallet_addEthereumChain", "eth_signTypedData_v4", "wallet_requestPermissions", "eth_sign"])("refuses %s", async (method) => {
    const wallet = provider();
    await expect(guardProvider(wallet.impl).request({ method, params: [] })).rejects.toThrow();
    expect(wallet.calls).toEqual([]);
  });

  it("passes the three sign-in methods through", async () => {
    const wallet = provider();
    const guarded = guardProvider(wallet.impl);
    await guarded.request({ method: "eth_requestAccounts" });
    await guarded.request({ method: "eth_chainId" });
    await guarded.request({ method: "personal_sign", params: ["0x00", CHECKSUMMED] });
    expect(wallet.methods()).toEqual(["eth_requestAccounts", "eth_chainId", "personal_sign"]);
  });
});

describe("connectEvm and requestSignature", () => {
  it("skips eth_chainId when the chain is already known", async () => {
    const wallet = provider();
    expect(await connectEvm(wallet.impl, 10)).toEqual({ address: CHECKSUMMED, chainId: 10 });
    expect(wallet.methods()).toEqual(["eth_requestAccounts"]);
  });

  it("calls personal_sign in the same tick, with nothing awaited first", async () => {
    const order: string[] = [];
    const impl: EvmProvider = {
      async request({ method }) {
        order.push(method);
        return SIGNATURE;
      },
    };
    const prepared = prepareEvm({ origin: ORIGIN, statement: STATEMENT, account: { address: CHECKSUMMED, chainId: 1 }, now: () => NOW, random: RANDOM });
    const pending = requestSignature(impl, prepared);
    order.push("after-call");
    await Promise.resolve();
    order.push("microtask");
    await pending;
    expect(order).toEqual(["personal_sign", "after-call", "microtask"]);
  });
});
