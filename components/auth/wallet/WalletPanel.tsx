"use client";

import { Component, useEffect, useLayoutEffect, useRef, useState, type ComponentType, type ReactNode } from "react";
import { failure } from "@/lib/auth/core/errors";
import type { AuthFlow } from "@/lib/auth/core/use-auth-flow";

type PickerProps = { flow: AuthFlow; next: string; autoOpen?: boolean };
type Loaded = { Picker: ComponentType<PickerProps> } | { error: unknown };

// The whole picker (detection, adapters, Wallet Standard, styles) is its own chunk, fetched when the wallet key
// is opened, so none of it is in the first JavaScript of /login. It needs the browser, so it never renders on the server.
// A failed fetch is thrown into the boundary below instead of next/dynamic's own path: a rejected React.lazy is
// cached for good, so "Try again" there could never fetch again. Here every attempt is a fresh import().
function LoadedPicker(props: PickerProps) {
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  useEffect(() => {
    let live = true;
    import("./WalletPicker").then(
      (mod) => live && setLoaded({ Picker: mod.WalletPicker }),
      (error: unknown) => live && setLoaded({ error }),
    );
    return () => {
      live = false;
    };
  }, []);
  if (!loaded) {
    return (
      <div className="auth__panel auth__panel--row">
        <p className="auth__hint">Opening your wallet options…</p>
      </div>
    );
  }
  if ("error" in loaded) throw loaded.error;
  return <loaded.Picker {...props} />;
}

// A picker that cannot load, or crashes, must not take the sign-in screen with it: Google, X and email stay usable.
// The full message goes through the flow, so the screen's one status region announces it once.
class WalletBoundary extends Component<{ onCatch: () => void; onRetry: () => void; children: ReactNode }, { failed: boolean }> {
  override state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  override componentDidCatch() {
    this.props.onCatch();
  }

  override render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="auth__panel auth__panel--row">
        <p className="auth__hint">The wallet options didn’t load.</p>
        <button
          type="button"
          className="btn btn--secondary"
          onClick={() => {
            this.props.onRetry();
            this.setState({ failed: false });
          }}
        >
          Try again
        </button>
      </div>
    );
  }
}

// `autoOpen` is for the login page when the link came from a wallet app (?wallet=1): the sheet then waits for
// detection and shows one "Continue with" action instead of the full list.
export function WalletPanel({ flow, next, autoOpen = false }: PickerProps) {
  const [attempt, setAttempt] = useState(0);
  const failureAttempt = useRef(0);
  useLayoutEffect(() => () => {
    failureAttempt.current += 1;
  }, []);
  const { fail, reset } = flow;
  return (
    <WalletBoundary
      onCatch={() => {
        const current = ++failureAttempt.current;
        // The code is a wallet code, so it is built in the catalog chunk and never sits in the /login chunk. If that
        // chunk cannot load either, the status falls back to the generic unexpected copy.
        void import("@/lib/auth/core/catalog").then(
          ({ walletLibraryFailure }) => {
            if (failureAttempt.current === current) fail(walletLibraryFailure());
          },
          () => {
            if (failureAttempt.current === current) fail(failure("unexpected", "wallet"));
          },
        );
      }}
      onRetry={() => {
        failureAttempt.current += 1;
        // A crash after a tap leaves the flow busy; a fresh attempt must be able to begin.
        reset();
        setAttempt((n) => n + 1);
      }}
    >
      <LoadedPicker key={attempt} flow={flow} next={next} autoOpen={autoOpen} />
    </WalletBoundary>
  );
}
