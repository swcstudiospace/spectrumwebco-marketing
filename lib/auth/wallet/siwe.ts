import { WalletFlowError } from "./errors";

export type Hex = `0x${string}`;

const ADDRESS = /^0x[a-fA-F0-9]{40}$/;
const EOA_SIGNATURE = /^0x[0-9a-fA-F]{130}$/;
const NONCE_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
const NONCE_LENGTH = 16;
const MIN_NONCE_LENGTH = 8;

export type SiweInput = {
  origin: string;
  address: string;
  chainId: number;
  // One line: EIP-4361 puts it between blank lines.
  statement: string;
  issuedAt: Date;
  nonce: string;
};

// The EIP-4361 message in the exact layout of @supabase/auth-js createSiweMessage (a test posts both through a
// real GoTrueClient and compares them), so GoTrue parses it the same way. The address is lower-cased as auth-js
// does: GoTrue stores the identity under the address as written, so a checksummed address on one path would
// create a second user for the same wallet. Domain and URI come from the one origin the wallet is told about.
// There is deliberately no Expiration Time: GoTrue enforces one only together with a Not Before, so it would add
// nothing, and a tight expiry measured on a phone whose clock is off would make skewed clocks fail more often.
// GoTrue's real limit is Issued At within plus or minus ten minutes of its own clock (see docs/auth/wallets.md).
export function buildSiweMessage(input: SiweInput): string {
  const { origin, address, chainId, statement, issuedAt, nonce } = input;
  if (!ADDRESS.test(address)) throw new WalletFlowError("unsupported_account");
  if (!Number.isInteger(chainId)) throw new Error("chain id must be an integer");
  if (statement.includes("\n")) throw new Error("statement must be one line");
  if (nonce.length < MIN_NONCE_LENGTH) throw new Error("nonce is too short");
  const url = new URL(origin);
  const line = statement ? `${statement}\n` : "";
  return `${url.host} wants you to sign in with your Ethereum account:\n${address.toLowerCase()}\n\n${line}\nURI: ${url.href}\nVersion: 1\nChain ID: ${chainId}\nNonce: ${nonce}\nIssued At: ${issuedAt.toISOString()}`;
}

// GoTrue never checks it (it has no server nonce), but EIP-4361 wants one and it makes each message unique.
// Rejection sampling keeps the 62-letter alphabet unbiased. There is deliberately no Math.random fallback.
export function newNonce(source: Pick<Crypto, "getRandomValues"> | undefined = globalThis.crypto): string {
  if (!source || typeof source.getRandomValues !== "function") throw new WalletFlowError("wallet_env_unsupported");
  const limit = 256 - (256 % NONCE_ALPHABET.length);
  let nonce = "";
  while (nonce.length < NONCE_LENGTH) {
    for (const byte of source.getRandomValues(new Uint8Array(NONCE_LENGTH))) {
      if (byte < limit && nonce.length < NONCE_LENGTH) nonce += NONCE_ALPHABET[byte % NONCE_ALPHABET.length];
    }
  }
  return nonce;
}

// personal_sign takes the message as 0x-prefixed UTF-8 bytes.
export function toHex(message: string): Hex {
  return `0x${Array.from(new TextEncoder().encode(message), (byte) => byte.toString(16).padStart(2, "0")).join("")}`;
}

// 65 bytes: r, s and v of an ecrecover signature. A contract wallet (EIP-1271, EIP-6492) answers with something
// else, which GoTrue cannot verify, so it is refused before a round trip.
export function isEoaSignature(value: unknown): value is Hex {
  return typeof value === "string" && EOA_SIGNATURE.test(value);
}
