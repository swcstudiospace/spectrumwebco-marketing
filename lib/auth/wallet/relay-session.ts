import type { AuthErrorCode } from "@/lib/auth/core/errors";
import { normalizeWalletError, WalletFlowError, type WalletStep } from "./errors";
import { prepareEvm, requestSignature, verifyEvm, type PreparedSiwe, type WalletClient } from "./evm";
import { PREPARED_MESSAGE_MAX_AGE_MS } from "./flow";
import type { Relay } from "./relay";
import type { Hex } from "./siwe";

// What the picker needs to hear about, in the order a successful sign-in produces it:
// connecting, ready, signing, verifying, verified.
export type RelayEvent =
  | { type: "connecting" }
  // Connected, with the SIWE message prepared: the next tap signs it.
  | { type: "ready"; address: string }
  | { type: "signing" }
  | { type: "verifying" }
  | { type: "verified" }
  // The wallet session vanished while the page was away: offer to sign in again.
  | { type: "lost" }
  // The visitor declined in their wallet: back to the list, quietly.
  | { type: "declined" }
  | { type: "failed"; code: AuthErrorCode };

export type RelaySessionDeps = {
  // The lazy import point: called only from start().
  load: () => Promise<Relay>;
  client: WalletClient;
  origin: string;
  statement: string;
  emit: (event: RelayEvent) => void;
  online?: () => boolean;
  now?: () => number;
  random?: Pick<Crypto, "getRandomValues">;
};

export type RelaySession = {
  // Tap 1: load the library, open the wallet list (or pick up a stored session) and prepare the message.
  start: () => Promise<void>;
  // Tap 2: sign the prepared message. Synchronous up to the wallet request, so it stays inside the tap.
  sign: () => void;
  // The page came back to the foreground.
  recheck: () => void;
  // Gives the attempt up and clears the session.
  cancel: () => Promise<void>;
  // The visitor is leaving the page (pagehide). A connection that is still being made or waiting for the
  // sign tap is cleared, so a closed tab does not leave a wallet session for the next person on the device.
  // Signing and verifying are not: the wallet app may have taken the visitor away mid-request.
  leave: () => void;
};

// How long the page waits for the wallet to be told after a verified sign-in, because the next thing it does is
// navigate. Nothing else is capped: a retry waits for the whole of the previous clear (see Relay.clear).
export const CLEAR_BUDGET_MS = 2_000;

function isDecline(code: AuthErrorCode): boolean {
  return code === "request_rejected" || code === "cancelled";
}

export function createRelaySession(deps: RelaySessionDeps): RelaySession {
  const now = deps.now ?? Date.now;
  const online = deps.online ?? (() => true);
  let run = 0;
  let relay: Relay | null = null;
  let prepared: PreparedSiwe | null = null;
  let account: { address: string; chainId: number } | null = null;
  // "finishing" is the clear of a session that has already verified: like "verifying", nothing may cancel it.
  let stage: "idle" | "starting" | "ready" | "signing" | "verifying" | "finishing" = "idle";

  const stale = (token: number) => token !== run;

  // Clears go through the relay, which serialises them on the page's one connector (see Relay.clear), so none of
  // them needs ordering here. The clear after a verified sign-in is the one the page does not wait out: it
  // navigates away next and nothing retries. The clear keeps running in the background.
  async function clearBeforeNavigating(target: Relay) {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const budget = new Promise<void>((done) => {
      timer = setTimeout(done, CLEAR_BUDGET_MS);
    });
    await Promise.race([target.clear(), budget]);
    clearTimeout(timer);
  }

  // One place a run ends badly: the session is cleared, so a stale or half-approved one is never offered again.
  function fail(token: number, thrown: unknown, step: WalletStep) {
    if (stale(token)) return;
    const code = normalizeWalletError(thrown, { step, online: online() });
    const target = relay;
    stage = "idle";
    relay = null;
    prepared = null;
    account = null;
    void target?.clear();
    deps.emit(isDecline(code) ? { type: "declined" } : { type: "failed", code });
  }

  async function start() {
    if (stage !== "idle") return;
    stage = "starting";
    run += 1;
    const token = run;
    deps.emit({ type: "connecting" });
    try {
      // Whatever stopped the library from loading or starting (a failed chunk, a syntax error on an old browser,
      // an unreachable relay) is the same thing to the visitor.
      const loaded = await deps.load().catch(() => {
        throw new WalletFlowError("wallet_library_failed");
      });
      // Every attempt gets the same connector, so a clear still running (this session's earlier one, or one of a
      // session the hook has since dropped) is waited out first, and `relay` is set only afterwards: a Cancel during
      // the wait then has nothing of its own to clear and does not queue behind a clear that is none of its own.
      await loaded.idle();
      if (stale(token)) return;
      relay = loaded;
      // connect() waits again, because a clear can be queued after the wait above (a late approval's discard), and it
      // asks this run whether it was given up at the call that opens the wallet list and again on the wallet's answer.
      // A late approval is therefore refused (and dropped if nothing newer owns the connector) there, not here.
      const connected = loaded.restored() ?? (await loaded.connect({ cancelled: () => stale(token) }));
      if (stale(token)) return;
      account = connected;
      prepared = prepareEvm({ origin: deps.origin, statement: deps.statement, account: connected, now, random: deps.random });
      stage = "ready";
      deps.emit({ type: "ready", address: connected.address });
    } catch (thrown) {
      fail(token, thrown, "connecting");
    }
  }

  function sign() {
    if (stage !== "ready" || !relay || !account) return;
    const token = run;
    const active = relay;
    try {
      // Rebuilt in place, never awaited: GoTrue accepts an Issued At up to ten minutes old.
      if (!prepared || now() - prepared.preparedAt > PREPARED_MESSAGE_MAX_AGE_MS) prepared = prepareEvm({ origin: deps.origin, statement: deps.statement, account, now, random: deps.random });
      const message = prepared;
      stage = "signing";
      // The wallet request goes out in this same tick: iOS only follows the wallet app's deep link from inside the tap.
      const signature = requestSignature(active.provider, message);
      deps.emit({ type: "signing" });
      void finish(token, active, message, signature);
    } catch (thrown) {
      // The rebuild above is synchronous, so a missing crypto (an old phone off a secure context) throws
      // inside the tap instead of rejecting like the request below. Without this the sheet wedges on
      // "signing" until the 90 s timeout, with no error and no retry.
      fail(token, thrown, "signing");
    }
  }

  async function finish(token: number, active: Relay, message: PreparedSiwe, signature: Promise<Hex>) {
    let step: WalletStep = "signing";
    try {
      const signed = await signature;
      if (stale(token)) return;
      step = "verifying";
      stage = "verifying";
      deps.emit({ type: "verifying" });
      const { error } = await verifyEvm(deps.client, message.message, signed);
      if (error) throw error;
      stage = "finishing";
      relay = null;
      prepared = null;
      account = null;
      await clearBeforeNavigating(active);
      stage = "idle";
      deps.emit({ type: "verified" });
    } catch (thrown) {
      fail(token, thrown, step);
    }
  }

  function recheck() {
    if (!relay || (stage !== "ready" && stage !== "signing")) return;
    // Whether this attempt's own connection is still there, not whether a new attempt could adopt one: a connect that
    // an earlier attempt gave up and that still waits for its wallet says nothing about this attempt's session.
    if (relay.held()) return;
    run += 1;
    const target = relay;
    stage = "idle";
    relay = null;
    prepared = null;
    account = null;
    // What the library kept of the dropped session goes too, and so does the late approval of an earlier attempt that
    // is still on its way (the clear makes the relay refuse it): nothing may outlive the attempt that owned it.
    void target.clear();
    deps.emit({ type: "lost" });
  }

  async function cancel() {
    // Once the signature is posted the grant can still create a session, so the run is not cancellable: it finishes
    // and reports, and the picker acts on that even if it has been unmounted meanwhile.
    if (stage === "verifying" || stage === "finishing") return;
    run += 1;
    const target = relay;
    stage = "idle";
    relay = null;
    prepared = null;
    account = null;
    await target?.clear();
  }

  function leave() {
    if (stage === "starting" || stage === "ready") void cancel();
  }

  return { start, sign, recheck, cancel, leave };
}
