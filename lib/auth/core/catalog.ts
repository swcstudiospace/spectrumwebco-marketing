// The full error catalog, wallet lane included. Client code reaches this module only through a dynamic import (see
// ./errors.ts, the wallet panel and the sign-in screen), and only for a wallet failure, so the wallet codes, table and
// copy stay out of the /login chunk. The server imports it statically: the event route validates against
// authErrorCodes, and the login page resolves the copy of a wallet failure it receives in the URL.
import { oauthCodes } from "@/lib/auth/oauth/codes";
import { oauthMessages } from "@/lib/auth/oauth/messages";
import { smsCodes } from "@/lib/auth/sms/codes";
import { smsMessages } from "@/lib/auth/sms/messages";
import { supabaseCodes as walletSupabaseCodes, walletCodes } from "@/lib/auth/wallet/codes";
import { walletMessages } from "@/lib/auth/wallet/messages";
import { commonCodes, failure, type AuthErrorCode } from "./errors";
import { commonMessages } from "./messages";
import type { AuthFailure, AuthMessage } from "./types";

export { walletSupabaseCodes };

export const authErrorCodes = [...commonCodes, ...oauthCodes, ...walletCodes, ...smsCodes] as const;

export function isAuthErrorCode(value: string): value is AuthErrorCode {
  return (authErrorCodes as readonly string[]).includes(value);
}

// Spread order is irrelevant for typing: a code missing from any lane fails to compile here.
export const authMessages: Record<AuthErrorCode, AuthMessage> = { ...commonMessages, ...oauthMessages, ...walletMessages, ...smsMessages };

// The failure a wallet panel reports when its picker cannot load. Each wallet failure built outside the lazy wallet
// lane is named here, so its code is never a literal in the /login chunk.
export function walletLibraryFailure(): AuthFailure {
  return failure("wallet_library_failed", "wallet");
}

// The failure the sign-in screen reports when a wallet hand-off has nothing left to resume.
export function walletConnectionFailure(): AuthFailure {
  return failure("connection_timeout", "wallet");
}
