import type { UniversalConnectorConfig } from "@reown/appkit-universal-connector";
import { WalletFlowError } from "./errors";
import type { EvmProvider } from "./evm";

// The catch-all for wallets that cannot be opened by a link or found on the page: WalletConnect through Reown's
// AppKit. It is only offered, and only built, when the project id is configured (the components read
// NEXT_PUBLIC_REOWN_PROJECT_ID themselves). This file is the ONLY place the library is named, and only through a
// dynamic import() made when the visitor taps "Other wallets", so none of its ~500 KB (gzip) is in a script fetched before that tap.

// Whitespace counts as unset, like a blank template value elsewhere in the app.
export function relayConfigured(projectId: string | undefined): boolean {
  return Boolean(projectId?.trim());
}

// Ethereum mainnet only, personal_sign only: Supabase needs an address and one signature, never a chain switch.
const CHAIN_ID = 1;
const CAIP_CHAIN = `eip155:${CHAIN_ID}`;

export type RelayAccount = { address: string; chainId: number };

export type Attempt = { cancelled: () => boolean };

export type Relay = {
  // Two questions about the stored session, which differ in what a connect that was given up may mean for them.
  // held(): does the session the library has stored exist right now? It is what an attempt asks about a connection it
  // already has (the visitor came back from the wallet app): null when the library has none, and while a clear is
  // running or queued (the stored session is then the one being dropped). Another attempt's connect that is still
  // waiting for its wallet does not change the answer: that connect is not what this attempt holds.
  held: () => RelayAccount | null;
  // restored(): may a new attempt take over the stored session instead of opening the wallet list? Stricter: while a
  // connect that was given up still waits for its wallet, whatever is stored may be that connect's late approval, which
  // the visitor refused, so nothing is adopted. Otherwise it is held().
  restored: () => RelayAccount | null;
  // Resolves once no clear is running or queued. Every Relay wraps the one connector of the page, so a new attempt
  // waits here before it takes ownership of anything. connect() waits as well: a clear queued after this is not missed.
  idle: () => Promise<void>;
  // Opens the wallet list and resolves once the wallet approved the connection. `attempt` is the caller's own liveness, asked
  // at the point of no return (the call that opens the list: a Cancel before it means the list never opens) and again
  // when the wallet answers (a late approval is refused with "cancelled", and its session is dropped unless a newer
  // connect owns the connector).
  connect: (attempt: Attempt) => Promise<RelayAccount>;
  // personal_sign over the session; guarded by evm.ts, so nothing but sign-in requests can pass.
  provider: EvmProvider;
  // Ends the session and removes everything the library stored. Clears run one at a time, in call order, and the
  // promise never rejects. It is not capped: what bounds it is the library's own publish timeout on the disconnect.
  clear: () => Promise<void>;
};

export type RelayOptions = {
  projectId: string;
  // The canonical site origin, shown to the wallet and used as the SIWE domain.
  origin: string;
  // The exact page the wallet should return to.
  pageUrl: string;
  themeVariables: Record<string, string | number>;
};

type SessionLike = { namespaces: Record<string, { accounts: string[] } | undefined> };

// The slice of UniversalConnector this file uses. A structural type so a test can inject a fake without the library.
type ConnectorLike = {
  // Private in the library's types, public at run time: it is how the wallet list is closed without a session.
  appKit?: { close: () => Promise<void> };
  provider: {
    session?: SessionLike;
    client: { session: { getAll: () => SessionLike[] } };
  };
  connect: () => Promise<{ session: SessionLike }>;
  disconnect: () => Promise<void>;
  request: (args: { method: string; params?: unknown }, chain: string) => Promise<unknown>;
};

export type RelayImporter = () => Promise<{ UniversalConnector: { init: (config: UniversalConnectorConfig) => Promise<ConnectorLike> } }>;

function accountOf(session: SessionLike | undefined): RelayAccount | null {
  const first = session?.namespaces.eip155?.accounts.find((account) => account.startsWith(`${CAIP_CHAIN}:`));
  const address = first?.split(":")[2];
  return address ? { address, chainId: CHAIN_ID } : null;
}

// UniversalConnector.connect rethrows with only the message ("Error connecting to wallet: User rejected."), so the
// WalletConnect error code is gone by the time it reaches us. The two cases a visitor causes are put back.
export function connectError(error: unknown): Error {
  const message = error instanceof Error ? error.message : "";
  if (/rejected/i.test(message)) return Object.assign(new Error(message), { code: 5000 });
  if (/expired|timed out|timeout/i.test(message)) return Object.assign(new Error(message), { name: "TimeoutError" });
  return error instanceof Error ? error : new Error("wallet connection failed");
}

// What the library keeps in localStorage; its core state (keychain, sessions, pairings) is in IndexedDB.
const STORAGE_KEYS = /^(wc@2|@appkit|WALLETCONNECT_)/;
const INDEXED_DB_NAME = "WALLET_CONNECT_V2_INDEXED_DB";

export type ClearDeps = {
  storage: Pick<Storage, "length" | "key" | "removeItem">;
  indexedDB: Pick<IDBFactory, "deleteDatabase">;
};

// Removes only what the library wrote. The database delete is queued by the browser until this page's own
// connection closes, which the navigation after a sign-in does, so nothing here waits for it to finish.
// Called with no argument it clears this browser's own storage, which is how sign-out uses it: a session a
// closed tab left behind must not be offered to the next visitor on a shared device.
export function clearRelayStorage(deps?: ClearDeps): Promise<void> {
  const { storage, indexedDB } = deps ?? { storage: localStorage, indexedDB: globalThis.indexedDB };
  const keys: string[] = [];
  for (let index = 0; index < storage.length; index += 1) {
    const key = storage.key(index);
    if (key !== null && STORAGE_KEYS.test(key)) keys.push(key);
  }
  for (const key of keys) storage.removeItem(key);
  return new Promise<void>((done) => {
    try {
      const request = indexedDB.deleteDatabase(INDEXED_DB_NAME);
      request.onsuccess = request.onerror = request.onblocked = () => done();
    } catch {
      done();
    }
  });
}

function connectorConfig(options: RelayOptions): UniversalConnectorConfig {
  // AppKit's Metadata type has no `redirect`; WalletConnect reads it from the object we hand over.
  const metadata = {
    name: "Spectrum Web Co",
    description: "Sign in with a wallet",
    url: options.origin,
    icons: [`${options.origin}/icon.png`],
    redirect: { universal: options.pageUrl },
  };
  return {
    projectId: options.projectId,
    metadata,
    networks: [
      {
        namespace: "eip155",
        chains: [
          {
            id: CHAIN_ID,
            chainNamespace: "eip155",
            caipNetworkId: CAIP_CHAIN,
            name: "Ethereum",
            nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 },
            rpcUrls: { default: { http: ["https://cloudflare-eth.com"] } },
          },
        ],
        methods: ["personal_sign"],
        events: ["accountsChanged", "chainChanged"],
      },
    ],
    modalConfig: {
      themeMode: "light",
      themeVariables: options.themeVariables,
      // Belt and braces: with no adapter there is no email, social, swap or on-ramp UI at all. Analytics stays
      // partly on regardless (INITIALIZE and CONNECT_SUCCESS go to pulse.walletconnect.org); see docs/auth/wallets.md.
      features: { email: false, socials: false, onramp: false, swaps: false, analytics: false },
      enableWalletGuide: false,
    },
  };
}

function relayOf(connector: ConnectorLike, deps: ClearDeps): Relay {
  // The gate lives here, on the object the loader caches, because the connector it protects is one per page: a
  // session object (and the hook that makes them) comes and goes with every tap and every remount of the panel,
  // and a clear that is still closing the list, disconnecting or removing storage would otherwise take the next
  // attempt's connection with it, or hand it the dying session. `tail` never rejects, so the chain cannot break.
  let tail: Promise<void> = Promise.resolve();
  let clears = 0;
  // Ownership of the connector, for an approval that arrives after the visitor gave the attempt up: `connects` numbers
  // every connect() that reached the connector, `owner` is the newest of them that nothing has cleared since (0: none).
  let connects = 0;
  let owner = 0;
  // Connects whose wallet has not been dealt with yet. The library stores an approved session a moment before connect()
  // reports it, so while a given-up attempt is in this list whatever is stored is its late session, not a restored one.
  const pending: Attempt[] = [];

  const idle = async () => {
    // A clear queued while waiting extends the wait: loop until the tail we woke on is the last one.
    while (clears > 0) await tail;
  };

  const relay: Relay = {
    // provider.session is only set by connect() and at init; a session the wallet approved while this page was
    // away lands in the sign client's store, so that is read as well (newest first).
    held: () => {
      if (clears > 0) return null;
      const stored = connector.provider.client.session.getAll();
      return accountOf(connector.provider.session) ?? accountOf(stored[stored.length - 1]);
    },
    restored: () => (pending.some((attempt) => attempt.cancelled()) ? null : relay.held()),
    idle,
    connect: async (attempt) => {
      // No gap between the last wait, the check and the call: a clear queued meanwhile would otherwise be missed, and
      // so would a Cancel that arrives while this waits, which is the point of asking the attempt itself.
      while (clears > 0) await tail;
      if (attempt.cancelled()) throw new WalletFlowError("cancelled");
      connects += 1;
      const mine = connects;
      owner = mine;
      pending.push(attempt);
      try {
        let session: SessionLike;
        try {
          ({ session } = await connector.connect());
        } catch (thrown) {
          throw connectError(thrown);
        }
        // The visitor gave this attempt up while the wallet was still deciding: the approval is not handed out. The
        // session it made is dropped too, unless a newer connect has begun and nothing has cleared since: that one
        // owns the connector now and clears it itself.
        if (attempt.cancelled()) {
          if (owner <= mine) void relay.clear();
          throw new WalletFlowError("cancelled");
        }
        const account = accountOf(session);
        if (!account) throw new WalletFlowError("unsupported_account");
        return account;
      } finally {
        pending.splice(pending.indexOf(attempt), 1);
      }
    },
    provider: { request: (args) => connector.request(args, CAIP_CHAIN) },
    clear: () => {
      owner = 0;
      clears += 1;
      tail = tail
        .then(async () => {
          // A wallet list left open (a timeout, a cancel) must not stay over the page.
          await connector.appKit?.close().catch(() => undefined);
          await connector.disconnect().catch(() => undefined);
          await clearRelayStorage(deps);
        })
        .catch(() => undefined)
        .then(() => {
          clears -= 1;
        });
      return tail;
    },
  };
  return relay;
}

// One connector, and so one AppKit modal element, per page: a second tap gets the same promise. A failed load
// clears it, so a flaky connection can be retried without a reload.
export function createRelayLoader(importer: RelayImporter, deps: () => ClearDeps) {
  let cached: Promise<Relay> | null = null;
  return (options: RelayOptions): Promise<Relay> => {
    if (!cached) {
      const loading = importer()
        .then(({ UniversalConnector }) => UniversalConnector.init(connectorConfig(options)))
        .then((connector) => relayOf(connector, deps()));
      loading.catch(() => {
        if (cached === loading) cached = null;
      });
      cached = loading;
    }
    return cached;
  };
}

// The only import of the library in the app. Turbopack puts it, and everything it pulls in, in chunks that are
// requested only when this runs. The cast is the one place the library's class meets our structural type.
// Build gate: next.config.ts always defines NEXT_PUBLIC_REOWN_PROJECT_ID (blank when unset), so this literal read is a
// constant and Turbopack drops the import() branch from the module graph: with no project id the library, and
// its licence obligations, are not in the output at all. All three parts are needed: the literal read (not a
// helper or variable), the import() INSIDE the branch (code after an early throw is still bundled) and the
// config define (an unset variable is not folded).
export const createRelay = createRelayLoader(
  async () => {
    if (process.env.NEXT_PUBLIC_REOWN_PROJECT_ID) {
      const { UniversalConnector } = await import("@reown/appkit-universal-connector");
      // The library declares appKit private; ConnectorLike exposes it as an optional public member, so no direct assignment fits.
      return { UniversalConnector: { init: async (config) => (await UniversalConnector.init(config)) as unknown as ConnectorLike } };
    }
    throw new Error("relay_not_configured");
  },
  () => ({ storage: localStorage, indexedDB }),
);

// "0x12ab…ab34": enough to recognise the account, never the whole address.
export function shortAddress(address: string): string {
  return /^0x[0-9a-fA-F]{40}$/.test(address) ? `${address.slice(0, 6)}…${address.slice(-4)}` : "your account";
}
