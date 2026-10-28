"use client";

import dynamic from "next/dynamic";
import type { AuthFlow } from "@/lib/auth/core/use-auth-flow";

// The whole picker (detection, adapters, Wallet Standard, styles) is its own chunk, fetched when the wallet key
// is opened, so none of it is in the first JavaScript of /login. It needs the browser, so it never renders on the server.
const WalletPicker = dynamic(() => import("./WalletPicker").then((mod) => mod.WalletPicker), {
  ssr: false,
  loading: () => (
    <div className="auth__panel auth__panel--row">
      <p className="auth__hint">Opening your wallet options…</p>
    </div>
  ),
});

// `autoOpen` is for the login page when the link came from a wallet app (?wallet=1): the sheet then waits for
// detection and shows one "Continue with" action instead of the full list.
export function WalletPanel({ flow, next, autoOpen = false }: { flow: AuthFlow; next: string; autoOpen?: boolean }) {
  return <WalletPicker flow={flow} next={next} autoOpen={autoOpen} />;
}
