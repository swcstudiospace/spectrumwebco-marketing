import { afterEach, describe, expect, it, vi } from "vitest";
import type * as ReactTypes from "react";
import type { AuthFlow } from "@/lib/auth/core/use-auth-flow";

describe("wallet panel failure loading", () => {
  afterEach(() => {
    vi.doUnmock("react");
    vi.doUnmock("@/lib/auth/core/catalog");
    vi.resetModules();
  });

  for (const action of ["current", "retry", "unmount"] as const) {
    for (const outcome of ["resolve", "reject"] as const) {
      it(`${action === "current" ? "reports" : "ignores"} a catalog ${outcome} for ${action}`, async () => {
        vi.resetModules();
        let cleanup = () => {};
        vi.doMock("react", async (importOriginal) => ({
          ...await importOriginal<typeof ReactTypes>(),
          useState: (initial: unknown) => [initial, vi.fn()],
          useRef: (initial: unknown) => ({ current: initial }),
          useLayoutEffect: (effect: () => () => void) => { cleanup = effect(); },
        }));

        const loading = Promise.withResolvers<void>();
        const catalog = Promise.withResolvers<{ walletLibraryFailure: () => unknown }>();
        vi.doMock("@/lib/auth/core/catalog", () => {
          loading.resolve();
          return catalog.promise;
        });

        // Load after registering the per-test React and catalog mocks.
        const { WalletPanel } = await import("@/components/auth/wallet/WalletPanel");
        const fail = vi.fn();
        const reset = vi.fn();
        const element = WalletPanel({ flow: { fail, reset } as unknown as AuthFlow, next: "/" });
        const boundary = element.props as { onCatch: () => void; onRetry: () => void };
        boundary.onCatch();
        await loading.promise;
        if (action === "retry") boundary.onRetry();
        else if (action === "unmount") cleanup();
        if (outcome === "resolve") catalog.resolve({ walletLibraryFailure: () => ({}) });
        else catalog.reject(new Error("catalog unavailable"));
        const settled = Promise.withResolvers<void>();
        setImmediate(settled.resolve);
        await settled.promise;
        if (action === "current") expect(fail).toHaveBeenCalledOnce();
        else expect(fail).not.toHaveBeenCalled();
        if (action === "retry") expect(reset).toHaveBeenCalledOnce();
      });
    }
  }
});
