import type { AuthErrorCode } from "../core/errors";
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
// navigate. Nothing else is capped: a retry waits for the whole of the previous clear (see `cleanup`).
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

  // Every clear runs after the one before it, and a new attempt waits for the whole chain: the loader hands every
  // attempt the same connector, so a clear that is still closing the list, disconnecting or removing storage would
  // otherwise take the next attempt's connection with it (or hand it the dying session). The chain never rejects
  // (clearQuietly swallows) and is not capped: what bounds it is the library's own publish timeout on the
  // disconnect, the picker's connecting-step timer and the visitor's Cancel, which ends a start() that is waiting
  // without touching the chain.
  let cleanup: Promise<void> = Promise.resolve();
  // Wakes a start() that is waiting for the chain when the run is cancelled, so Cancel is prompt.
  let wake: (() => void) | null = null;

  const stale = (token: number) => token !== run;
  // A function, not a comparison: narrowing cannot see that other callbacks move the stage while this one awaits.
  const idle = () => stage === "idle";

  // Every way a run is abandoned goes through here.
  function invalidate() {
    run += 1;
    wake?.();
  }

  async function clearQuietly(target: Relay) {
    await target.clear().catch(() => undefined);
  }

  function scheduleClear(target: Relay | null): Promise<void> {
    if (target) cleanup = cleanup.then(() => clearQuietly(target));
    return cleanup;
  }

  // Waits for every earlier clear, or until this run is cancelled: a cancelled start() must not start anything.
  async function settled(token: number) {
    let release: () => void = () => undefined;
    const cancelled = new Promise<void>((done) => {
      release = done;
    });
    wake = release;
    await Promise.race([cleanup, cancelled]);
    if (wake === release) wake = null;
    return !stale(token);
  }

  // The clear after a verified sign-in is the one the page does not wait out: it navigates away next and nothing
  // retries. The chain keeps running in the background.
  async function clearBeforeNavigating(target: Relay) {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const budget = new Promise<void>((done) => {
      timer = setTimeout(done, CLEAR_BUDGET_MS);
    });
    await Promise.race([scheduleClear(target), budget]);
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
    void scheduleClear(target);
    deps.emit(isDecline(code) ? { type: "declined" } : { type: "failed", code });
  }

  async function start() {
    if (stage !== "idle") return;
    stage = "starting";
    run += 1;
    const token = run;
    deps.emit({ type: "connecting" });
    try {
      if (!(await settled(token))) return;
      // Whatever stopped the library from loading or starting (a failed chunk, a syntax error on an old browser,
      // an unreachable relay) is the same thing to the visitor.
      const loaded = await deps.load().catch(() => {
        throw new WalletFlowError("wallet_library_failed");
      });
      if (stale(token)) return;
      relay = loaded;
      const connected = loaded.restored() ?? (await loaded.connect());
      if (stale(token)) {
        // Cancelled while the wallet was still answering: the approval that arrived late is not kept, unless a newer
        // attempt already owns the shared connector: that attempt clears it itself.
        if (idle()) void scheduleClear(loaded);
        return;
      }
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
    // Rebuilt in place, never awaited: GoTrue accepts an Issued At up to ten minutes old.
    if (!prepared || now() - prepared.preparedAt > PREPARED_MESSAGE_MAX_AGE_MS) prepared = prepareEvm({ origin: deps.origin, statement: deps.statement, account, now, random: deps.random });
    const message = prepared;
    stage = "signing";
    // The wallet request goes out in this same tick: iOS only follows the wallet app's deep link from inside the tap.
    const signature = requestSignature(active.provider, message);
    deps.emit({ type: "signing" });
    void finish(token, active, message, signature);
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
    if (relay.restored()) return;
    invalidate();
    stage = "idle";
    relay = null;
    prepared = null;
    account = null;
    deps.emit({ type: "lost" });
  }

  async function cancel() {
    // Once the signature is posted the grant can still create a session, so the run is not cancellable: it finishes
    // and reports, and the picker acts on that even if it has been unmounted meanwhile.
    if (stage === "verifying" || stage === "finishing") return;
    invalidate();
    const target = relay;
    stage = "idle";
    relay = null;
    prepared = null;
    account = null;
    await scheduleClear(target);
  }

  function leave() {
    if (stage === "starting" || stage === "ready") void cancel();
  }

  return { start, sign, recheck, cancel, leave };
}
