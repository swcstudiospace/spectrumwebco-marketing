"use client";

import { useEffect, useLayoutEffect, type FormEvent } from "react";
import { fromSupabaseError } from "@/lib/auth/core/errors";
import type { AuthFlow } from "@/lib/auth/core/use-auth-flow";
import { auth } from "@/lib/content";
import { loadBrowserSupabase, preloadBrowserSupabase } from "@/lib/supabase/load-browser";

export function EmailPanel({ flow, redirectTo }: { flow: AuthFlow; redirectTo: () => string }) {
  useEffect(preloadBrowserSupabase, []);
  // Focus runs inside the tap's task (a layout effect from a discrete click flushes synchronously): iOS only
  // raises the keyboard for focus() that happens in the same task as the tap.
  useLayoutEffect(() => {
    document.getElementById("auth-email")?.focus();
  }, []);

  const sendLink = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const email = String(new FormData(e.currentTarget).get("email") ?? "").trim();
    if (!email) return;
    if (!flow.begin("email")) return;
    try {
      const emailRedirectTo = redirectTo();
      const client = await loadBrowserSupabase();
      const { error } = await client.auth.signInWithOtp({ email, options: { emailRedirectTo, shouldCreateUser: true } });
      if (error) flow.fail(await fromSupabaseError(error, { method: "email", online: navigator.onLine }));
      else flow.settle({ text: auth.states.emailSent, tone: "ok" });
    } catch (thrown) {
      flow.fail(await fromSupabaseError(thrown, { method: "email", online: navigator.onLine }));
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
