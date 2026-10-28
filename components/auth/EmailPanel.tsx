"use client";

import type { FormEvent } from "react";
import { fromSupabaseError } from "@/lib/auth/core/errors";
import type { AuthFlow } from "@/lib/auth/core/use-auth-flow";
import { auth } from "@/lib/content";
import { browserSupabase } from "@/lib/supabase/browser";

export function EmailPanel({ flow, redirectTo }: { flow: AuthFlow; redirectTo: () => string }) {
  const sendLink = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const email = String(new FormData(e.currentTarget).get("email") ?? "").trim();
    if (!email) return;
    if (!flow.begin("email")) return;
    try {
      const { error } = await browserSupabase().auth.signInWithOtp({ email, options: { emailRedirectTo: redirectTo(), shouldCreateUser: true } });
      if (error) flow.fail(fromSupabaseError(error, { method: "email", online: navigator.onLine }));
      else flow.settle({ text: auth.states.emailSent, tone: "ok" });
    } catch (thrown) {
      flow.fail(fromSupabaseError(thrown, { method: "email", online: navigator.onLine }));
    }
  };

  return (
    <form className="auth__panel" onSubmit={sendLink}>
      <label className="field" htmlFor="auth-email">
        <span className="field__label">{auth.fields.email}</span>
        <input id="auth-email" className="field__input" type="email" name="email" autoComplete="email" required maxLength={200} />
      </label>
      <button type="submit" className="btn btn--primary" disabled={flow.busy}>
        <span className="btn__label">{auth.methods.email}</span>
      </button>
    </form>
  );
}
