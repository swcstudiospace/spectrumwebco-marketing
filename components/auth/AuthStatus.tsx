import type { AuthStatusValue } from "@/lib/auth/core/use-auth-flow";

// The one live region for sign-in feedback. The reference id is a data attribute, not visible text: it is
// for support tooling and the Support details panel, and it adds no copy to the screen.
export function AuthStatus({ status }: { status: AuthStatusValue | null }) {
  const tone = status && status.tone !== "neutral" ? ` auth__status--${status.tone}` : "";
  return (
    <p className={`auth__status${tone}`} role="status" aria-live="polite" data-ref={status?.ref}>
      {status?.text}
    </p>
  );
}
