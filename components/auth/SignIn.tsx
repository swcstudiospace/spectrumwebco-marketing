"use client";

import Link from "next/link";
import { useState } from "react";
import { fromSupabaseError } from "@/lib/auth/core/errors";
import type { AuthMethods } from "@/lib/auth/core/methods";
import type { AuthFailure } from "@/lib/auth/core/types";
import { useAuthFlow } from "@/lib/auth/core/use-auth-flow";
import { auth } from "@/lib/content";
import { browserSupabase } from "@/lib/supabase/browser";
import { AuthKeys, type AuthPanel } from "./AuthKeys";
import { AuthStatus } from "./AuthStatus";
import { EmailPanel } from "./EmailPanel";
import { PhonePanel } from "./phone/PhonePanel";
import { RecoveryPanel } from "./RecoveryPanel";
import { WalletPanel } from "./wallet/WalletPanel";

export function SignIn({ next, methods, failure }: { next: string; methods: AuthMethods; failure?: AuthFailure }) {
  const [panel, setPanel] = useState<AuthPanel | null>(null);
  const [phone, setPhone] = useState("");
  const [codeSent, setCodeSent] = useState(false);
  const flow = useAuthFlow(failure);

  const redirectTo = () => `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`;
  const toggle = (id: AuthPanel) => setPanel((current) => (current === id ? null : id));

  const oauth = async (provider: "google" | "x") => {
    if (!flow.begin(provider)) return;
    try {
      const { error } = await browserSupabase().auth.signInWithOAuth({ provider, options: { redirectTo: redirectTo() } });
      if (error) flow.fail(fromSupabaseError(error, { method: provider, online: navigator.onLine }));
      else flow.handoff();
    } catch (thrown) {
      flow.fail(fromSupabaseError(thrown, { method: provider, online: navigator.onLine }));
    }
  };

  return (
    <div className="auth" data-reveal>
      <AuthKeys methods={methods} panel={panel} busy={flow.busy} onOAuth={oauth} onPanel={toggle} />

      {panel === "email" ? <EmailPanel flow={flow} redirectTo={redirectTo} /> : null}
      {panel === "phone" ? <PhonePanel flow={flow} next={next} phone={phone} onPhone={setPhone} codeSent={codeSent} onCodeSent={() => setCodeSent(true)} /> : null}
      {panel === "wallet" ? <WalletPanel flow={flow} next={next} /> : null}

      <button type="button" className="auth__trouble text-link" onClick={() => toggle("recovery")} aria-expanded={panel === "recovery"}>
        Trouble signing in?
      </button>

      {panel === "recovery" ? <RecoveryPanel flow={flow} /> : null}

      <AuthStatus status={flow.status} />
      <p className="auth__terms">
        {auth.terms}{" "}
        <Link href="/terms" className="text-link">
          Terms
        </Link>
        {" and "}
        <Link href="/privacy" className="text-link">
          Privacy Policy
        </Link>
        .
      </p>
    </div>
  );
}
