"use client";

import type { ReactNode } from "react";
import { clearRelayStorage } from "@/lib/auth/wallet/relay";

// A real POST form, so sign-out works without JavaScript. With it, the WalletConnect data a wallet sign-in may have
// left on this device (an abandoned flow) is removed too, so the next visitor is not offered someone else's session.
// The clear never blocks or cancels the submit; storage that is blocked or missing is not a reason to stay signed in.
export function SignOutForm({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <form
      action="/auth/signout"
      method="post"
      className={className}
      data-reveal
      onSubmit={() => {
        try {
          clearRelayStorage().catch(() => undefined);
        } catch {
          // localStorage can throw on access (blocked storage); the sign-out itself still goes ahead.
        }
      }}
    >
      {children}
    </form>
  );
}
