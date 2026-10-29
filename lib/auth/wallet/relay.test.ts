import { describe, expect, it, vi } from "vitest";
import { clearRelayStorage, connectError, createRelay, createRelayLoader, relayConfigured, shortAddress, type ClearDeps, type RelayImporter, type RelayOptions } from "./relay";

// The library is replaced so loading it is observable: the factory runs only when something imports it.
const library = vi.hoisted(() => ({ evaluated: vi.fn(), init: vi.fn() }));
vi.mock("@reown/appkit-universal-connector", () => {
  library.evaluated();
  return { UniversalConnector: { init: library.init } };
});

const ADDRESS = "0xAb5801a7D398351b8bE11C439e05C5B3259aeC9B";
const OPTIONS: RelayOptions = {
  projectId: "0123456789abcdef0123456789abcdef",
  origin: "https://www.spectrumweb.co",
  pageUrl: "https://www.spectrumweb.co/login?next=%2Faccount&wallet=1",
  themeVariables: { "--apkt-accent": "#7137ea", "--apkt-font-family": "inherit", "--apkt-z-index": 150 },
};

type Session = { namespaces: Record<string, { accounts: string[] }> };
const session = (address = ADDRESS, chain = "eip155:1"): Session => ({ namespaces: { eip155: { accounts: [`${chain}:${address}`] } } });

function storageOf(initial: Record<string, string>) {
  const data = new Map(Object.entries(initial));
  const storage: ClearDeps["storage"] = {
    get length() {
      return data.size;
    },
    key: (index) => [...data.keys()][index] ?? null,
    removeItem: (key) => void data.delete(key),
  };
  return { storage, data };
}

function indexedDbOf(outcome: "success" | "error" | "blocked" | "throws") {
  const deleted: string[] = [];
  const indexedDB: ClearDeps["indexedDB"] = {
    deleteDatabase(name) {
      if (outcome === "throws") throw new Error("denied");
      deleted.push(name);
      const request: IDBOpenDBRequest = {} as IDBOpenDBRequest;
      queueMicrotask(() => request[outcome === "success" ? "onsuccess" : outcome === "error" ? "onerror" : "onblocked"]?.(new Event("x") as never));
      return request;
    },
  };
  return { indexedDB, deleted };
}

describe("relayConfigured", () => {
  it("needs a non-blank project id", () => {
    expect(relayConfigured(undefined)).toBe(false);
    expect(relayConfigured("")).toBe(false);
    expect(relayConfigured("  \n")).toBe(false);
    expect(relayConfigured(OPTIONS.projectId)).toBe(true);
  });
});

describe("clearRelayStorage", () => {
  it("removes the library's keys and nothing else, and deletes the WalletConnect database", async () => {
    const { storage, data } = storageOf({
      "wc@2:client:0.3:session": "x",
      "@appkit/connection_status": "x",
      "@appkit-wallet/SOCIAL_USERNAME": "x",
      WALLETCONNECT_DEEPLINK_CHOICE: "x",
      "auth.flow.v1": "keep",
      "sb-ref-auth-token": "keep",
      theme: "keep",
    });
    const { indexedDB, deleted } = indexedDbOf("success");
    await clearRelayStorage({ storage, indexedDB });
    expect([...data.keys()].sort()).toEqual(["auth.flow.v1", "sb-ref-auth-token", "theme"]);
    expect(deleted).toEqual(["WALLET_CONNECT_V2_INDEXED_DB"]);
  });

  it("clears the browser's own storage when called with no argument, as sign-out does", async () => {
    const { storage, data } = storageOf({ "wc@2:client:0.3:session": "x", "sb-ref-auth-token": "keep" });
    const { indexedDB, deleted } = indexedDbOf("success");
    vi.stubGlobal("localStorage", storage);
    vi.stubGlobal("indexedDB", indexedDB);
    try {
      await clearRelayStorage();
    } finally {
      vi.unstubAllGlobals();
    }
    expect([...data.keys()]).toEqual(["sb-ref-auth-token"]);
    expect(deleted).toEqual(["WALLET_CONNECT_V2_INDEXED_DB"]);
  });

  it.each(["error", "blocked", "throws"] as const)("does not hang when the database delete is %s", async (outcome) => {
    const { storage } = storageOf({});
    await expect(clearRelayStorage({ storage, indexedDB: indexedDbOf(outcome).indexedDB })).resolves.toBeUndefined();
  });
});

describe("connectError", () => {
  it("puts the WalletConnect rejection code back", () => {
    expect(connectError(new Error("Error connecting to wallet: User rejected."))).toMatchObject({ code: 5000 });
  });

  it("marks an expired proposal as a timer", () => {
    expect(connectError(new Error("Error connecting to wallet: Proposal expired")).name).toBe("TimeoutError");
  });

  it("leaves anything else as it was", () => {
    const original = new Error("boom");
    expect(connectError(original)).toBe(original);
    expect(connectError("text")).toBeInstanceOf(Error);
  });
});

describe("shortAddress", () => {
  it("shows the start and the end of an address", () => {
    expect(shortAddress(ADDRESS)).toBe("0xAb58…eC9B");
  });

  it("never echoes anything that is not an address", () => {
    expect(shortAddress("not an address")).toBe("your account");
    expect(shortAddress("")).toBe("your account");
  });
});

// An attempt the visitor has not given up, and one whose Cancel the test can press.
const LIVE = { cancelled: () => false };
function cancellable() {
  const state = { cancelled: false };
  return { attempt: { cancelled: () => state.cancelled }, cancel: () => void (state.cancelled = true) };
}

function fakeConnector(overrides: { stored?: Session[]; current?: Session; connect?: () => Promise<{ session: Session }> } = {}) {
  const calls: string[] = [];
  const connector = {
    appKit: { close: vi.fn(async () => void calls.push("close")) },
    provider: { session: overrides.current, client: { session: { getAll: () => overrides.stored ?? [] } } },
    connect: overrides.connect ?? vi.fn(async () => ({ session: session() })),
    disconnect: vi.fn(async () => void calls.push("disconnect")),
    request: vi.fn(async () => `0x${"b".repeat(130)}`),
  };
  return { connector, calls };
}

type Init = Awaited<ReturnType<RelayImporter>>["UniversalConnector"]["init"];

function loaderWith(connector: ReturnType<typeof fakeConnector>["connector"], init = vi.fn<Init>(async () => connector)) {
  const importer: RelayImporter = vi.fn(async () => ({ UniversalConnector: { init } }));
  const { storage, data } = storageOf({ "wc@2:x": "1", keep: "1" });
  const { indexedDB, deleted } = indexedDbOf("success");
  return { importer, init, data, deleted, load: createRelayLoader(importer, () => ({ storage, indexedDB })) };
}

describe("createRelayLoader", () => {
  it("builds one connector however many taps there are, so there is one wallet list", async () => {
    const { connector } = fakeConnector();
    const { load, importer, init } = loaderWith(connector);
    const [first, second] = await Promise.all([load(OPTIONS), load(OPTIONS)]);
    expect(await load(OPTIONS)).toBe(first);
    expect(second).toBe(first);
    expect(importer).toHaveBeenCalledTimes(1);
    expect(init).toHaveBeenCalledTimes(1);
  });

  it("asks for Ethereum mainnet and personal_sign only, and tells the wallet where it is", async () => {
    const { connector } = fakeConnector();
    const { load, init } = loaderWith(connector);
    await load(OPTIONS);
    const config = init.mock.calls[0]?.[0];
    if (!config) throw new Error("the connector was not initialised");
    const redirect = (config.metadata as { redirect?: { universal?: string } }).redirect;
    expect(config.projectId).toBe(OPTIONS.projectId);
    expect(config.metadata.url).toBe(OPTIONS.origin);
    expect(redirect?.universal).toBe(OPTIONS.pageUrl);
    expect(config.networks).toHaveLength(1);
    expect(config.networks[0]).toMatchObject({ namespace: "eip155", methods: ["personal_sign"] });
    expect(config.networks[0]?.chains.map((chain) => chain.caipNetworkId)).toEqual(["eip155:1"]);
    expect(config.modalConfig?.themeVariables).toEqual(OPTIONS.themeVariables);
    expect(config.modalConfig?.features).toEqual({ email: false, socials: false, onramp: false, swaps: false, analytics: false });
    expect(config.modalConfig?.enableWalletGuide).toBe(false);
  });

  it("forgets a failed load, so the next tap tries again", async () => {
    const { connector } = fakeConnector();
    const init = vi.fn<Init>().mockRejectedValueOnce(new Error("ChunkLoadError")).mockResolvedValue(connector);
    const { load } = loaderWith(connector, init);
    await expect(load(OPTIONS)).rejects.toThrow("ChunkLoadError");
    await expect(load(OPTIONS)).resolves.toBeDefined();
    expect(init).toHaveBeenCalledTimes(2);
  });

  describe("the relay", () => {
    it("reads a session the wallet approved while the page was away, newest first", async () => {
      const { connector } = fakeConnector({ stored: [session("0x1111111111111111111111111111111111111111"), session(ADDRESS)] });
      const relay = await loaderWith(connector).load(OPTIONS);
      expect(relay.restored()).toEqual({ address: ADDRESS, chainId: 1 });
    });

    it("prefers the provider's own session, and has none when nothing is stored", async () => {
      const other = "0x2222222222222222222222222222222222222222";
      expect((await loaderWith(fakeConnector({ current: session(other), stored: [session(ADDRESS)] }).connector).load(OPTIONS)).restored()?.address).toBe(other);
      expect((await loaderWith(fakeConnector().connector).load(OPTIONS)).restored()).toBeNull();
    });

    it("ignores a session on another chain", async () => {
      const relay = await loaderWith(fakeConnector({ stored: [session(ADDRESS, "eip155:137")] }).connector).load(OPTIONS);
      expect(relay.restored()).toBeNull();
      expect(relay.held()).toBeNull();
    });

    it("resolves connect with the approved account", async () => {
      const relay = await loaderWith(fakeConnector().connector).load(OPTIONS);
      await expect(relay.connect(LIVE)).resolves.toEqual({ address: ADDRESS, chainId: 1 });
    });

    it("fails connect as an unsupported account when the wallet approved no Ethereum account", async () => {
      const { connector } = fakeConnector({ connect: async () => ({ session: session(ADDRESS, "eip155:10") }) });
      const relay = await loaderWith(connector).load(OPTIONS);
      await expect(relay.connect(LIVE)).rejects.toMatchObject({ walletCode: "unsupported_account" });
    });

    it("keeps the rejection code through the connector's own re-throw", async () => {
      const { connector } = fakeConnector({ connect: async () => Promise.reject(new Error("Error connecting to wallet: User rejected.")) });
      const relay = await loaderWith(connector).load(OPTIONS);
      await expect(relay.connect(LIVE)).rejects.toMatchObject({ code: 5000 });
    });

    it("sends personal_sign on mainnet and nothing else", async () => {
      const { connector } = fakeConnector();
      const relay = await loaderWith(connector).load(OPTIONS);
      await relay.provider.request({ method: "personal_sign", params: ["0x68", ADDRESS] });
      expect(connector.request).toHaveBeenCalledWith({ method: "personal_sign", params: ["0x68", ADDRESS] }, "eip155:1");
    });

    it("clears the list, the session and the stored keys, even when the wallet is slow to answer", async () => {
      const { connector, calls } = fakeConnector();
      connector.disconnect.mockRejectedValueOnce(new Error("no session"));
      const { load, data, deleted } = loaderWith(connector);
      await (await load(OPTIONS)).clear();
      expect(calls).toEqual(["close"]);
      expect(connector.disconnect).toHaveBeenCalledTimes(1);
      expect([...data.keys()]).toEqual(["keep"]);
      expect(deleted).toEqual(["WALLET_CONNECT_V2_INDEXED_DB"]);
    });

    const flush = () => new Promise<void>((done) => setTimeout(done, 0));

    function gatedDisconnects(connector: ReturnType<typeof fakeConnector>["connector"]) {
      const gates: (() => void)[] = [];
      const running = { now: 0, most: 0, started: 0 };
      connector.disconnect = vi.fn(async () => {
        running.started += 1;
        running.now += 1;
        running.most = Math.max(running.most, running.now);
        await new Promise<void>((open) => gates.push(open));
        running.now -= 1;
      });
      return { running, release: () => gates.shift()?.() };
    }

    // One connector serves every attempt on the page, so the order of its clears is a property of the relay, not of whoever asks.
    describe("clears on the one shared connector", () => {
      it("runs clears one at a time, in the order they were asked for", async () => {
        const { connector } = fakeConnector();
        const { running, release } = gatedDisconnects(connector);
        const relay = await loaderWith(connector).load(OPTIONS);
        const done: number[] = [];
        const first = relay.clear().then(() => done.push(1));
        const second = relay.clear().then(() => done.push(2));
        await flush();
        expect(running.started).toBe(1);
        release();
        await flush();
        expect(done).toEqual([1]);
        expect(running.started).toBe(2);
        release();
        await Promise.all([first, second]);
        expect(done).toEqual([1, 2]);
        expect(running.most).toBe(1);
      });

      it("holds connect back, and reports no stored session, while a clear is running, and offers it again only when it is over", async () => {
        const { connector } = fakeConnector({ stored: [session()] });
        const { release } = gatedDisconnects(connector);
        const connect = vi.spyOn(connector, "connect");
        const relay = await loaderWith(connector).load(OPTIONS);
        expect(relay.restored()).toEqual({ address: ADDRESS, chainId: 1 });
        expect(relay.held()).toEqual({ address: ADDRESS, chainId: 1 });
        const clearing = relay.clear();
        expect(relay.restored()).toBeNull();
        expect(relay.held()).toBeNull();
        const connecting = relay.connect(LIVE);
        await flush();
        expect(connect).not.toHaveBeenCalled();
        release();
        await clearing;
        await expect(connecting).resolves.toEqual({ address: ADDRESS, chainId: 1 });
        expect(connect).toHaveBeenCalledTimes(1);
        expect(relay.restored()).toEqual({ address: ADDRESS, chainId: 1 });
        expect(relay.held()).toEqual({ address: ADDRESS, chainId: 1 });
      });

      it("is idle only when every clear asked for so far has finished, including one asked for while waiting", async () => {
        const { connector } = fakeConnector();
        const { release } = gatedDisconnects(connector);
        const relay = await loaderWith(connector).load(OPTIONS);
        await relay.idle();
        void relay.clear();
        let idle = false;
        void relay.idle().then(() => {
          idle = true;
        });
        await flush();
        void relay.clear();
        release();
        await flush();
        expect(idle).toBe(false);
        release();
        await flush();
        expect(idle).toBe(true);
      });

      it("makes connect wait until every clear asked for so far has finished, including one asked for while it waits", async () => {
        const { connector } = fakeConnector();
        const { release } = gatedDisconnects(connector);
        const connect = vi.spyOn(connector, "connect");
        const relay = await loaderWith(connector).load(OPTIONS);
        void relay.clear();
        const connecting = relay.connect(LIVE);
        await flush();
        void relay.clear();
        release();
        await flush();
        expect(connect).not.toHaveBeenCalled();
        release();
        await expect(connecting).resolves.toEqual({ address: ADDRESS, chainId: 1 });
        expect(connect).toHaveBeenCalledTimes(1);
      });

      it("never rejects, and a clear that throws does not break the ones after it", async () => {
        const { connector } = fakeConnector();
        const { storage, data } = storageOf({ "wc@2:x": "1" });
        const removeItem = vi.fn(storage.removeItem).mockImplementationOnce(() => {
          throw new Error("storage is blocked");
        });
        const { indexedDB, deleted } = indexedDbOf("success");
        const relay = await createRelayLoader(vi.fn<RelayImporter>(async () => ({ UniversalConnector: { init: async () => connector } })), () => ({ storage: { ...storage, removeItem }, indexedDB }))(OPTIONS);
        await expect(relay.clear()).resolves.toBeUndefined();
        expect(data.size).toBe(1);
        await expect(relay.clear()).resolves.toBeUndefined();
        expect(data.size).toBe(0);
        expect(deleted).toEqual(["WALLET_CONNECT_V2_INDEXED_DB"]);
        expect(relay.restored()).toBeNull();
      });
    });

    // The connector is one per page, so what happens to an approval that comes back after the visitor gave its attempt
    // up is decided here, from the attempt's own liveness: refused, and dropped with its session unless a newer connect
    // owns the connector (it began and nothing has cleared since), because that one clears its own connection when it is done.
    describe("an attempt that was given up", () => {
      const OTHER = "0x2222222222222222222222222222222222222222";

      // Each connect() takes the next gate, so the test decides when (and how) every wallet answers.
      function gatedConnects() {
        const { connector } = fakeConnector();
        const gates: { open: (value: Session) => void; fail: (reason: unknown) => void }[] = [];
        connector.connect = vi.fn(
          () =>
            new Promise<{ session: Session }>((done, reject) => {
              gates.push({
                open: (approved) => {
                  connector.provider.session = approved;
                  done({ session: approved });
                },
                fail: reject,
              });
            }),
        );
        return { connector, gates };
      }

      it("never opens the wallet list when it is cancelled while it waits for a clear", async () => {
        const { connector } = gatedConnects();
        const { release } = gatedDisconnects(connector);
        const relay = await loaderWith(connector).load(OPTIONS);
        const { attempt, cancel } = cancellable();
        void relay.clear();
        const settled = relay.connect(attempt).then(() => "resolved", (thrown: unknown) => thrown);
        await flush();
        cancel();
        release();
        expect(await settled).toMatchObject({ walletCode: "cancelled" });
        expect(connector.connect).not.toHaveBeenCalled();
        expect(connector.disconnect).toHaveBeenCalledTimes(1);
      });

      it("is discarded with its session when nothing newer owns the connector, and connect rejects as cancelled", async () => {
        const { connector, gates } = gatedConnects();
        const { load, data, deleted } = loaderWith(connector);
        const relay = await load(OPTIONS);
        const { attempt, cancel } = cancellable();
        const settled = relay.connect(attempt).then(() => "resolved", (thrown: unknown) => thrown);
        await flush();
        cancel();
        await relay.clear();
        expect(connector.disconnect).toHaveBeenCalledTimes(1);
        gates[0]?.open(session(OTHER));
        expect(await settled).toMatchObject({ walletCode: "cancelled" });
        await flush();
        expect(connector.disconnect).toHaveBeenCalledTimes(2);
        expect(deleted).toHaveLength(2);
        expect([...data.keys()]).toEqual(["keep"]);
      });

      it("leaves a newer connect's session alone, and still rejects as cancelled", async () => {
        const { connector, gates } = gatedConnects();
        const { load, deleted } = loaderWith(connector);
        const relay = await load(OPTIONS);
        const first = cancellable();
        const late = relay.connect(first.attempt).then(() => "resolved", (thrown: unknown) => thrown);
        await flush();
        first.cancel();
        await relay.clear();
        const second = relay.connect(LIVE);
        await flush();
        expect(gates).toHaveLength(2);
        gates[1]?.open(session(ADDRESS));
        await expect(second).resolves.toEqual({ address: ADDRESS, chainId: 1 });
        gates[0]?.open(session(OTHER));
        expect(await late).toMatchObject({ walletCode: "cancelled" });
        await flush();
        expect(connector.disconnect).toHaveBeenCalledTimes(1);
        // No second storage wipe: the one from the cancel is the only one, and the newer session's keys were not touched.
        expect(deleted).toHaveLength(1);
      });

      it("is the same once a newer connect has begun but is still waiting for its own wallet", async () => {
        const { connector, gates } = gatedConnects();
        const relay = await loaderWith(connector).load(OPTIONS);
        const first = cancellable();
        const late = relay.connect(first.attempt).then(() => "resolved", (thrown: unknown) => thrown);
        await flush();
        first.cancel();
        await relay.clear();
        const second = relay.connect(LIVE);
        await flush();
        gates[0]?.open(session(OTHER));
        expect(await late).toMatchObject({ walletCode: "cancelled" });
        await flush();
        expect(connector.disconnect).toHaveBeenCalledTimes(1);
        gates[1]?.open(session(ADDRESS));
        await expect(second).resolves.toEqual({ address: ADDRESS, chainId: 1 });
      });

      it("is dropped once the newer connect has been cleared too, because nothing owns the connector any more", async () => {
        const { connector, gates } = gatedConnects();
        const relay = await loaderWith(connector).load(OPTIONS);
        const first = cancellable();
        const late = relay.connect(first.attempt).then(() => "resolved", (thrown: unknown) => thrown);
        await flush();
        first.cancel();
        await relay.clear();
        const second = cancellable();
        void relay.connect(second.attempt).catch(() => undefined);
        await flush();
        second.cancel();
        await relay.clear();
        expect(connector.disconnect).toHaveBeenCalledTimes(2);
        gates[0]?.open(session(OTHER));
        expect(await late).toMatchObject({ walletCode: "cancelled" });
        await flush();
        expect(connector.disconnect).toHaveBeenCalledTimes(3);
      });

      it("does not hand out a given-up connect's late session as a restored one while that connect is still being settled", async () => {
        const { connector, gates } = gatedConnects();
        const relay = await loaderWith(connector).load(OPTIONS);
        const { attempt, cancel } = cancellable();
        const settled = relay.connect(attempt).then(() => "resolved", (thrown: unknown) => thrown);
        await flush();
        cancel();
        await relay.clear();
        expect(relay.restored()).toBeNull();
        // The library stores the session a moment before connect() reports it: that is the window.
        connector.provider.session = session(OTHER);
        expect(relay.restored()).toBeNull();
        gates[0]?.open(session(OTHER));
        expect(await settled).toMatchObject({ walletCode: "cancelled" });
      });

      it("keeps a retry's own live connection held while an earlier, given-up connect still waits, though nothing is adoptable", async () => {
        const { connector, gates } = gatedConnects();
        const relay = await loaderWith(connector).load(OPTIONS);
        const first = cancellable();
        const given = relay.connect(first.attempt).then(() => "resolved", (thrown: unknown) => thrown);
        await flush();
        first.cancel();
        await relay.clear();
        const retry = relay.connect(LIVE);
        await flush();
        gates[1]?.open(session(ADDRESS));
        await expect(retry).resolves.toEqual({ address: ADDRESS, chainId: 1 });
        // The retry's session is there, so a return to the page keeps it ...
        expect(relay.held()).toEqual({ address: ADDRESS, chainId: 1 });
        // ... but a new attempt may not take it over while the first wallet could still be about to approve.
        expect(relay.restored()).toBeNull();
        gates[0]?.open(session(OTHER));
        expect(await given).toMatchObject({ walletCode: "cancelled" });
      });

      it("reports a held session gone once the library has dropped it, whatever else waits", async () => {
        const { connector, gates } = gatedConnects();
        const relay = await loaderWith(connector).load(OPTIONS);
        const first = cancellable();
        void relay.connect(first.attempt).catch(() => undefined);
        await flush();
        first.cancel();
        await relay.clear();
        const retry = relay.connect(LIVE);
        await flush();
        gates[1]?.open(session(ADDRESS));
        await retry;
        connector.provider.session = undefined;
        expect(relay.held()).toBeNull();
      });

      it("does not let a retry that is cancelled while a late approval's clear is pending open the wallet list or clear what is not its own", async () => {
        const { connector, gates } = gatedConnects();
        const { release } = gatedDisconnects(connector);
        const relay = await loaderWith(connector).load(OPTIONS);
        const first = cancellable();
        const late = relay.connect(first.attempt).then(() => "resolved", (thrown: unknown) => thrown);
        await flush();
        first.cancel();
        void relay.clear();
        const retry = cancellable();
        const retried = relay.connect(retry.attempt).then(() => "resolved", (thrown: unknown) => thrown);
        await flush();
        // The late approval queues its own clear while the retry is still waiting, then the retry is cancelled.
        gates[0]?.open(session(OTHER));
        await flush();
        retry.cancel();
        void relay.clear();
        for (let i = 0; i < 3; i += 1) {
          release();
          await flush();
        }
        expect(await late).toMatchObject({ walletCode: "cancelled" });
        expect(await retried).toMatchObject({ walletCode: "cancelled" });
        expect(connector.connect).toHaveBeenCalledTimes(1);
        expect(connector.disconnect).toHaveBeenCalledTimes(3);
      });

      it("does not touch a normal approval: no clear is asked for, so it resolves and nothing is disconnected", async () => {
        const { connector, gates } = gatedConnects();
        const relay = await loaderWith(connector).load(OPTIONS);
        const connecting = relay.connect(LIVE);
        await flush();
        gates[0]?.open(session(ADDRESS));
        await expect(connecting).resolves.toEqual({ address: ADDRESS, chainId: 1 });
        await flush();
        expect(connector.disconnect).not.toHaveBeenCalled();
      });

      it("does not discard anything when a second connect begins and nobody gave up", async () => {
        const { connector, gates } = gatedConnects();
        const relay = await loaderWith(connector).load(OPTIONS);
        const first = relay.connect(LIVE);
        const second = relay.connect(LIVE);
        await flush();
        expect(gates).toHaveLength(2);
        gates[1]?.open(session(ADDRESS));
        gates[0]?.open(session(OTHER));
        await expect(Promise.all([first, second])).resolves.toEqual([
          { address: OTHER, chainId: 1 },
          { address: ADDRESS, chainId: 1 },
        ]);
        await flush();
        expect(connector.disconnect).not.toHaveBeenCalled();
      });

      it("leaves a failed connect as it was: the wallet's own error, and no second clear", async () => {
        const { connector, gates } = gatedConnects();
        const relay = await loaderWith(connector).load(OPTIONS);
        const { attempt, cancel } = cancellable();
        const settled = relay.connect(attempt).then(() => "resolved", (thrown: unknown) => thrown);
        await flush();
        cancel();
        await relay.clear();
        gates[0]?.fail(new Error("Error connecting to wallet: User rejected."));
        expect(await settled).toMatchObject({ code: 5000 });
        await flush();
        expect(connector.disconnect).toHaveBeenCalledTimes(1);
      });
    });
  });
});

describe("createRelay", () => {
  it("never loads the library when no project id was configured at build time", async () => {
    vi.stubEnv("NEXT_PUBLIC_REOWN_PROJECT_ID", "");
    await expect(createRelay(OPTIONS)).rejects.toThrow("relay_not_configured");
    expect(library.evaluated).not.toHaveBeenCalled();
    expect(library.init).not.toHaveBeenCalled();
  });

  it("loads the library and starts it with the options once a project id is configured", async () => {
    vi.stubEnv("NEXT_PUBLIC_REOWN_PROJECT_ID", OPTIONS.projectId);
    library.init.mockRejectedValueOnce(new Error("stop here"));
    await expect(createRelay(OPTIONS)).rejects.toThrow("stop here");
    expect(library.evaluated).toHaveBeenCalledTimes(1);
    expect(library.init).toHaveBeenCalledWith(expect.objectContaining({ projectId: OPTIONS.projectId }));
  });
});
